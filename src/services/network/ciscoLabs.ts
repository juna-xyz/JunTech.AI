import { toCidr, type CiscoDevice } from './ciscoCli.ts';
import { contains, findGateway } from './labRouting.ts';
import type { LabScenario } from './labTypes.ts';

const cisco = (changes: Partial<CiscoDevice>): CiscoDevice => ({
  kind: 'cisco',
  hostname: 'R1',
  mode: 'exec',
  selected: null,
  interfaces: [
    { name: 'GigabitEthernet0/0', address: '10.0.0.1', mask: '255.255.255.252', shutdown: false },
    { name: 'GigabitEthernet0/1', address: '192.168.10.1', mask: '255.255.255.0', shutdown: false },
  ],
  vlans: [],
  routes: [],
  ...changes,
});

const isPortUp = (device: CiscoDevice, name: string) => device.interfaces.some((item) => item.name === name && !item.shutdown);
/** A port only helps when it is on and still has the address that the other side expects. */
const keepsPort = (device: CiscoDevice, name: string, address: string, mask: string) =>
  device.interfaces.some((item) => item.name === name && !item.shutdown && item.address === address && item.mask === mask);
const keepsUplink = (device: CiscoDevice) => keepsPort(device, 'GigabitEthernet0/0', '10.0.0.1', '255.255.255.252');
const keepsLan = (device: CiscoDevice) => keepsPort(device, 'GigabitEthernet0/1', '192.168.10.1', '255.255.255.0');
const BRANCH = '192.168.30.0/24';
const hasBranchRoute = (device: CiscoDevice) =>
  device.routes.some((item) => toCidr(item.network, item.mask) === BRANCH && item.nextHop === '10.0.0.2');
const getVlan = (device: CiscoDevice, name: string) => device.interfaces.find((item) => item.name === name)?.vlan;

const ciscoReaches = (device: CiscoDevice, address: string): boolean => {
  const isNextTo = (host: string) =>
    device.interfaces.some((item) => !item.shutdown && item.address && item.mask && contains(toCidr(item.address, item.mask), host));
  if (address === '10.0.0.2' || address === '192.168.10.10') return isNextTo(address);
  const routes = device.routes.map(({ network, mask, nextHop }) => ({ dst: toCidr(network, mask), gateway: nextHop }));
  return address === '192.168.30.10' && isNextTo('10.0.0.2') && findGateway(routes, address) === '10.0.0.2';
};

export const CISCO_LABS: LabScenario<CiscoDevice>[] = [
  {
    id: 'cisco-interface',
    vendor: 'cisco',
    level: 'basic',
    title: { id: 'Router baru belum tersambung', en: 'The new router is not connected' },
    symptom: {
      id: 'Router baru sudah diberi alamat IP, tetapi komputer di jaringan 192.168.10.0/24 tidak mendapat balasan.',
      en: 'The new router already has an IP address, but computers in 192.168.10.0/24 get no reply.',
    },
    goal: { id: 'Port GigabitEthernet0/1 aktif dan alamatnya tetap benar.', en: 'Port GigabitEthernet0/1 is up and keeps its address.' },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'R1', detail: '192.168.10.1', icon: 'router' },
      { name: 'R2', detail: '10.0.0.2', icon: 'router' },
    ],
    brokenLink: 0,
    hints: [
      { id: 'Lihat status port dengan show ip interface brief.', en: 'Check the ports with show ip interface brief.' },
      { id: 'Status administratively down berarti port masih dimatikan. Masuk ke configure terminal, lalu pilih port-nya.', en: 'Administratively down means the port is still switched off. Enter configure terminal, then select the port.' },
      { id: 'Urutannya: configure terminal, interface g0/1, no shutdown', en: 'In order: configure terminal, interface g0/1, no shutdown' },
    ],
    starters: ['show ip interface brief', 'show ip route', 'ping 192.168.10.10'],
    objectives: [
      { id: 'port-up', label: { id: 'GigabitEthernet0/1 aktif', en: 'GigabitEthernet0/1 is up' }, isMet: (device) => isPortUp(device, 'GigabitEthernet0/1') },
      {
        id: 'address-kept',
        label: { id: 'Alamatnya tetap 192.168.10.1', en: 'Its address is still 192.168.10.1' },
        isMet: (device) => device.interfaces.some((item) => item.name === 'GigabitEthernet0/1' && item.address === '192.168.10.1' && item.mask === '255.255.255.0'),
      },
      {
        id: 'uplink-kept',
        label: { id: 'GigabitEthernet0/0 tetap aktif dan alamatnya sama', en: 'GigabitEthernet0/0 stays up with the same address' },
        isMet: keepsUplink,
      },
    ],
    createDevice: () =>
      cisco({
        interfaces: [
          { name: 'GigabitEthernet0/0', address: '10.0.0.1', mask: '255.255.255.252', shutdown: false },
          { name: 'GigabitEthernet0/1', address: '192.168.10.1', mask: '255.255.255.0', shutdown: true },
        ],
      }),
    canReach: ciscoReaches,
  },
  {
    id: 'cisco-vlan',
    vendor: 'cisco',
    level: 'basic',
    title: { id: 'Komputer kasir salah jaringan', en: 'The cashier computer is on the wrong network' },
    symptom: {
      id: 'Komputer kasir di port FastEthernet0/5 tidak bisa membuka server kasir. Server itu ada di VLAN 20.',
      en: 'The cashier computer on port FastEthernet0/5 cannot open the cashier server, which is in VLAN 20.',
    },
    goal: { id: 'Port kasir pindah ke VLAN 20 tanpa mengganggu port lain.', en: 'The cashier port moves to VLAN 20 without disturbing the others.' },
    nodes: [
      { name: 'PC', detail: 'Fa0/5', icon: 'laptop' },
      { name: 'SW1', icon: 'switch' },
      { name: 'Server', detail: 'VLAN 20', icon: 'server' },
    ],
    brokenLink: 1,
    hints: [
      { id: 'Lihat pembagian port dengan show vlan brief. Fa0/5 ada di VLAN berapa?', en: 'See how ports are assigned with show vlan brief. Which VLAN is Fa0/5 in?' },
      { id: 'Masuk ke port kasir dari configure terminal, lalu ubah access vlan-nya.', en: 'Select the cashier port from configure terminal, then change its access vlan.' },
      { id: 'Urutannya: configure terminal, interface f0/5, switchport access vlan 20', en: 'In order: configure terminal, interface f0/5, switchport access vlan 20' },
    ],
    starters: ['show vlan brief', 'show ip interface brief'],
    objectives: [
      { id: 'cashier-vlan', label: { id: 'Fa0/5 ada di VLAN 20', en: 'Fa0/5 is in VLAN 20' }, isMet: (device) => getVlan(device, 'FastEthernet0/5') === 20 },
      { id: 'cashier-up', label: { id: 'Fa0/5 tetap aktif', en: 'Fa0/5 stays up' }, isMet: (device) => isPortUp(device, 'FastEthernet0/5') },
      {
        id: 'others-kept',
        label: { id: 'Port lain tidak berubah', en: 'The other ports are unchanged' },
        isMet: (device) =>
          Object.entries({ 'FastEthernet0/1': 10, 'FastEthernet0/2': 10, 'FastEthernet0/6': 20 }).every(
            ([name, vlan]) => isPortUp(device, name) && getVlan(device, name) === vlan
          ),
      },
    ],
    createDevice: () =>
      cisco({
        hostname: 'SW1',
        interfaces: [
          { name: 'FastEthernet0/1', shutdown: false, vlan: 10 },
          { name: 'FastEthernet0/2', shutdown: false, vlan: 10 },
          { name: 'FastEthernet0/5', shutdown: false, vlan: 10 },
          { name: 'FastEthernet0/6', shutdown: false, vlan: 20 },
        ],
        vlans: [
          { id: 1, name: 'default' },
          { id: 10, name: 'KANTOR' },
          { id: 20, name: 'KASIR' },
        ],
      }),
    canReach: () => false,
  },
  {
    id: 'cisco-route',
    vendor: 'cisco',
    level: 'intermediate',
    title: { id: 'Kantor cabang tidak terjangkau', en: 'The branch office is unreachable' },
    symptom: {
      id: 'R1 bisa menghubungi router cabang di 10.0.0.2, tetapi komputer cabang di 192.168.30.0/24 tidak terjangkau.',
      en: 'R1 reaches the branch router at 10.0.0.2, but not the branch computers in 192.168.30.0/24.',
    },
    goal: { id: 'R1 bisa melakukan ping ke 192.168.30.10.', en: 'R1 can ping 192.168.30.10.' },
    nodes: [
      { name: 'R1', detail: '10.0.0.1', icon: 'router' },
      { name: 'R2', detail: '10.0.0.2', icon: 'router' },
      { name: 'Laptop', detail: '192.168.30.10', icon: 'laptop' },
    ],
    brokenLink: 1,
    hints: [
      { id: 'Periksa show ip route. Adakah baris untuk 192.168.30.0?', en: 'Check show ip route. Is there a line for 192.168.30.0?' },
      { id: 'R1 perlu diberi tahu bahwa 192.168.30.0/24 ada di belakang 10.0.0.2. Mask /24 ditulis 255.255.255.0.', en: 'R1 must be told that 192.168.30.0/24 sits behind 10.0.0.2. A /24 mask is written 255.255.255.0.' },
      { id: 'Urutannya: configure terminal, ip route 192.168.30.0 255.255.255.0 10.0.0.2', en: 'In order: configure terminal, ip route 192.168.30.0 255.255.255.0 10.0.0.2' },
    ],
    starters: ['show ip route', 'ping 10.0.0.2', 'ping 192.168.30.10'],
    objectives: [
      { id: 'branch-route', label: { id: 'Ada rute ke 192.168.30.0/24 lewat 10.0.0.2', en: 'There is a route to 192.168.30.0/24 through 10.0.0.2' }, isMet: hasBranchRoute },
      {
        id: 'no-wrong-route',
        label: { id: 'Tidak ada rute lain yang salah arah', en: 'No other route points the wrong way' },
        isMet: (device) => device.routes.every((item) => !contains(BRANCH, item.network) || item.nextHop === '10.0.0.2'),
      },
      {
        id: 'uplink-kept',
        label: { id: 'Kedua port tetap aktif dan alamatnya sama', en: 'Both ports stay up with the same address' },
        isMet: (device) => keepsUplink(device) && keepsLan(device),
      },
    ],
    createDevice: () => cisco({}),
    canReach: ciscoReaches,
  },
];
