import { contains, findGateway } from './labRouting.ts';
import type { LabObjective, LabScenario } from './labTypes.ts';
import type { MikrotikDevice } from './mikrotikCli.ts';
import { describeSubnet, parseCidr, parseIpv4 } from './subnetCalculator.ts';

/** Reserved for documentation, so a lab never points at a real server. */
const INTERNET = '203.0.113.10';
const LAN = '192.168.10.0/24';
const MODEM = '198.51.100.1';
const ADDRESSES = [
  { address: '198.51.100.2/30', interface: 'ether1' },
  { address: '192.168.10.1/24', interface: 'ether2' },
];

const mikrotik = (changes: Partial<MikrotikDevice> = {}): MikrotikDevice => ({
  kind: 'mikrotik',
  path: [],
  interfaces: [
    { name: 'ether1', comment: 'WAN', disabled: false },
    { name: 'ether2', comment: 'LAN', disabled: false },
  ],
  addresses: ADDRESSES,
  routes: [{ dst: '0.0.0.0/0', gateway: MODEM }],
  nat: [{ chain: 'srcnat', action: 'masquerade', outInterface: 'ether1', srcAddress: '', toAddresses: '' }],
  ...changes,
});

const isEnabled = (device: MikrotikDevice, name: string) =>
  device.interfaces.some((item) => item.name === name && !item.disabled);
const keepsAddresses = (device: MikrotikDevice) =>
  ADDRESSES.every((wanted) =>
    device.addresses.some((item) => item.address === wanted.address && item.interface === wanted.interface)
  );
const isDefault = ({ dst }: MikrotikDevice['routes'][number]) => dst === '0.0.0.0/0';
const hasDefaultRoute = (device: MikrotikDevice) => device.routes.some((item) => isDefault(item) && item.gateway === MODEM);
const hasNoWrongRoute = (device: MikrotikDevice) =>
  device.routes.every((item) => !isDefault(item) || item.gateway === MODEM) &&
  [MODEM, undefined].includes(findGateway(device.routes, INTERNET));

/** A fix that breaks something else is not a fix. */
const NETWORK_KEPT: LabObjective<MikrotikDevice> = {
  id: 'network-kept',
  label: { id: 'Port dan alamat router tetap seperti semula', en: 'The router keeps its ports and addresses' },
  isMet: (device) => isEnabled(device, 'ether1') && isEnabled(device, 'ether2') && keepsAddresses(device),
};

type NatRule = MikrotikDevice['nat'][number];
const coversLan = (cidr: string) =>
  cidr === '' || (contains(cidr, '192.168.10.0') && (parseCidr(cidr)?.prefix ?? 32) <= 24);
/** Whether packets from the LAN to the internet meet this rule. */
const meetsLanTraffic = ({ chain, outInterface, srcAddress }: NatRule) =>
  chain === 'srcnat' && ['', 'ether1'].includes(outInterface) && coversLan(srcAddress);
/** Limiting the rule by outgoing port or by the LAN addresses are both common and correct. */
const isLanNat = (rule: NatRule) =>
  meetsLanTraffic(rule) &&
  (rule.outInterface === 'ether1' || rule.srcAddress === LAN) &&
  (rule.action === 'masquerade' || (rule.action === 'src-nat' && rule.toAddresses === '198.51.100.2'));

/** What the router itself can ping. NAT does not matter for traffic that starts on the router. */
const mikrotikReaches = (device: MikrotikDevice, address: string): boolean => {
  const isNextTo = (host: string, port: string) =>
    isEnabled(device, port) && device.addresses.some((item) => item.interface === port && contains(item.address, host));
  if (address === '192.168.10.10') return isNextTo(address, 'ether2');
  if (address === MODEM) return isNextTo(address, 'ether1');
  const isOnInternet = address === INTERNET || describeSubnet(parseIpv4(address) ?? 0, 32).scope === 'public';
  return isOnInternet && isNextTo(MODEM, 'ether1') && findGateway(device.routes, address) === MODEM;
};

export const MIKROTIK_LABS: LabScenario<MikrotikDevice>[] = [
  {
    id: 'mikrotik-interface',
    vendor: 'mikrotik',
    level: 'basic',
    title: { id: 'Port LAN mati', en: 'The LAN port is off' },
    symptom: {
      id: 'Semua komputer di kantor tidak bisa menghubungi router, padahal kabelnya terpasang.',
      en: 'No computer in the office can reach the router, even though the cables are plugged in.',
    },
    goal: { id: 'Komputer kantor bisa terhubung ke router lagi.', en: 'The office computers can reach the router again.' },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'MikroTik', detail: '192.168.10.1', icon: 'router' },
      { name: 'Internet', icon: 'internet' },
    ],
    brokenLink: 0,
    hints: [
      { id: 'Cek dulu status semua port dengan /interface print.', en: 'Check the status of every port with /interface print.' },
      { id: 'Huruf X berarti port dimatikan. Port LAN adalah ether2.', en: 'The letter X means the port is disabled. The LAN port is ether2.' },
      { id: 'Nyalakan dengan: /interface enable ether2', en: 'Turn it on with: /interface enable ether2' },
    ],
    starters: ['/interface print', '/ip address print', 'ping 192.168.10.10'],
    objectives: [
      { id: 'lan-up', label: { id: 'Port ether2 menyala', en: 'Port ether2 is on' }, isMet: (device) => isEnabled(device, 'ether2') },
      {
        id: 'wan-up',
        label: { id: 'Port ether1 dan alamat router tidak berubah', en: 'Port ether1 and the router addresses are unchanged' },
        isMet: (device) => isEnabled(device, 'ether1') && keepsAddresses(device),
      },
    ],
    createDevice: () =>
      mikrotik({
        interfaces: [
          { name: 'ether1', comment: 'WAN', disabled: false },
          { name: 'ether2', comment: 'LAN', disabled: true },
        ],
      }),
    canReach: mikrotikReaches,
  },
  {
    id: 'mikrotik-route',
    vendor: 'mikrotik',
    level: 'basic',
    title: { id: 'Router tidak tahu jalan keluar', en: 'The router has no way out' },
    symptom: {
      id: 'Router bisa menghubungi modem penyedia internet di 198.51.100.1, tetapi tidak bisa membuka alamat lain di internet.',
      en: "The router reaches the provider's modem at 198.51.100.1, but no other address on the internet.",
    },
    goal: { id: `Router bisa melakukan ping ke ${INTERNET}.`, en: `The router can ping ${INTERNET}.` },
    nodes: [
      { name: 'MikroTik', detail: '198.51.100.2', icon: 'router' },
      { name: 'Modem', detail: '198.51.100.1', icon: 'router' },
      { name: 'Internet', detail: INTERNET, icon: 'internet' },
    ],
    brokenLink: 1,
    hints: [
      { id: 'Lihat daftar rute dengan /ip route print. Adakah rute untuk semua alamat (0.0.0.0/0)?', en: 'List the routes with /ip route print. Is there one for every address (0.0.0.0/0)?' },
      { id: 'Rute default butuh gateway, yaitu alamat modem: 198.51.100.1.', en: 'A default route needs a gateway, which is the modem: 198.51.100.1.' },
      { id: 'Tambahkan dengan: /ip route add dst-address=0.0.0.0/0 gateway=198.51.100.1', en: 'Add it with: /ip route add dst-address=0.0.0.0/0 gateway=198.51.100.1' },
    ],
    starters: ['/ip route print', '/ip address print', `ping ${INTERNET}`],
    objectives: [
      { id: 'default-route', label: { id: 'Ada rute default lewat 198.51.100.1', en: 'There is a default route through 198.51.100.1' }, isMet: hasDefaultRoute },
      {
        id: 'no-wrong-default',
        label: { id: 'Tidak ada rute lain yang salah arah', en: 'No other route points the wrong way' },
        isMet: hasNoWrongRoute,
      },
      NETWORK_KEPT,
    ],
    createDevice: () => mikrotik({ routes: [] }),
    canReach: mikrotikReaches,
  },
  {
    id: 'mikrotik-nat',
    vendor: 'mikrotik',
    level: 'intermediate',
    title: { id: 'Router online, laptop tidak', en: 'The router is online, the laptop is not' },
    symptom: {
      id: 'Router sendiri sudah bisa ping ke internet, tetapi laptop di jaringan lokal tetap tidak bisa membuka apa pun.',
      en: 'The router itself can ping the internet, but a laptop on the local network still cannot open anything.',
    },
    goal: { id: 'Laptop di 192.168.10.0/24 bisa memakai internet lewat router.', en: 'Laptops in 192.168.10.0/24 can use the internet through the router.' },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'MikroTik', detail: '198.51.100.2', icon: 'router' },
      { name: 'Internet', detail: INTERNET, icon: 'internet' },
    ],
    brokenLink: 1,
    hints: [
      { id: 'Alamat 192.168.x.x tidak dikenal di internet, jadi router harus menggantinya dengan alamatnya sendiri. Periksa /ip firewall nat print.', en: 'The internet does not know 192.168.x.x addresses, so the router must swap them for its own. Check /ip firewall nat print.' },
      { id: 'Aturannya ada di chain srcnat, dengan action masquerade, untuk paket yang keluar lewat ether1.', en: 'The rule goes in the srcnat chain, with action masquerade, for packets leaving through ether1.' },
      { id: 'Tambahkan dengan: /ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade', en: 'Add it with: /ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade' },
    ],
    starters: ['/ip firewall nat print', '/ip route print', `ping ${INTERNET}`],
    objectives: [
      {
        id: 'masquerade',
        label: { id: 'Paket dari LAN ke internet kena masquerade', en: 'Packets from the LAN to the internet are masqueraded' },
        // RouterOS stops at the first rule that fits, so an "accept" above the masquerade cancels it.
        isMet: (device) => {
          const first = device.nat.find((rule) => rule.action !== 'log' && meetsLanTraffic(rule));
          return first !== undefined && isLanNat(first);
        },
      },
      {
        id: 'scoped',
        label: { id: 'Tidak ada masquerade yang terlalu luas atau salah port', en: 'No masquerade rule is too broad or on the wrong port' },
        isMet: (device) => device.nat.every((rule) => rule.action !== 'masquerade' || isLanNat(rule)),
      },
      {
        id: 'still-routed',
        label: { id: 'Rute default tetap benar', en: 'The default route is still right' },
        isMet: (device) => hasDefaultRoute(device) && hasNoWrongRoute(device),
      },
      NETWORK_KEPT,
    ],
    createDevice: () => mikrotik({ nat: [] }),
    canReach: mikrotikReaches,
  },
];
