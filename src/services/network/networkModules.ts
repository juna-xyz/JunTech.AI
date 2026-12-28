import type { LocalizedText } from '../../types/index.ts';
import type { LabId, LabNode } from './labTypes.ts';

export interface NetworkModule {
  id: string;
  level: 'basic' | 'intermediate';
  vendor: 'any' | 'mikrotik' | 'cisco' | 'linux';
  title: LocalizedText;
  summary: LocalizedText;
  /** Two to four nodes, drawn from left to right. */
  nodes: LabNode[];
  points: Array<{ heading: LocalizedText; body: LocalizedText }>;
  commands: Array<{ label: LocalizedText; lines: string[] }>;
  labId: LabId;
}

export type LevelFilter = 'all' | NetworkModule['level'];
export type VendorFilter = 'all' | NetworkModule['vendor'];

export const NETWORK_MODULES: NetworkModule[] = [
  {
    id: 'ipv4-subnetting',
    level: 'basic',
    vendor: 'any',
    title: { id: 'IPv4, CIDR, dan subnetting', en: 'IPv4, CIDR, and subnetting' },
    summary: {
      id: 'Cara membaca alamat IP dan membagi satu jaringan menjadi bagian kecil.',
      en: 'How to read an IP address and split one network into smaller parts.',
    },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'Switch', icon: 'switch' },
      { name: 'Router', detail: '192.168.10.1', icon: 'router' },
    ],
    points: [
      {
        heading: { id: 'Alamat IP adalah alamat perangkat', en: 'An IP address is a device address' },
        body: {
          id: 'IPv4 ditulis sebagai empat angka yang dipisah titik, masing-masing 0 sampai 255. Seperti alamat rumah, ada nama jalan (jaringan) dan nomor rumah (perangkat). Awalan 10, 172.16 sampai 172.31, dan 192.168 adalah alamat privat untuk jaringan lokal.',
          en: 'IPv4 is written as four numbers separated by dots, each from 0 to 255. Like a home address, one part names the street (the network) and one names the house (the device). Addresses starting with 10, 172.16 to 172.31, or 192.168 are private and used inside local networks.',
        },
      },
      {
        heading: { id: 'CIDR menunjukkan batasnya', en: 'CIDR marks the boundary' },
        body: {
          id: 'Angka setelah garis miring menyebut berapa bit di depan yang dipakai untuk jaringan, dari total 32 bit. Pada /24, tiga angka pertama adalah nama jaringan. Ini sama dengan subnet mask 255.255.255.0.',
          en: 'The number after the slash says how many of the 32 bits, counted from the front, belong to the network. With /24, the first three numbers name the network. It means the same as the subnet mask 255.255.255.0.',
        },
      },
      {
        heading: { id: 'Hitung isi jaringan', en: 'Count what fits' },
        body: {
          id: 'Jumlah alamat adalah 2 pangkat (32 dikurangi angka CIDR). Blok /24 punya 256 alamat, dan 254 bisa dipakai. Alamat pertama menandai jaringan. Alamat terakhir untuk broadcast, yaitu pesan ke semua perangkat.',
          en: 'The number of addresses is 2 to the power of (32 minus the CIDR number). A /24 has 256 addresses and 254 are usable. The first one names the network. The last one is the broadcast address, used to message every device.',
        },
      },
      {
        heading: { id: 'Subnetting membagi jaringan', en: 'Subnetting splits a network' },
        body: {
          id: 'Menaikkan angka CIDR memecah jaringan. Blok 192.168.10.0/24 bisa menjadi empat blok /26 yang dimulai dari .0, .64, .128, dan .192. Tiap blok punya 62 alamat untuk perangkat.',
          en: 'Raising the CIDR number cuts the network into pieces. 192.168.10.0/24 can become four /26 blocks that start at .0, .64, .128, and .192. Each block has 62 addresses for devices.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Lihat alamat di Linux', en: 'Show addresses on Linux' },
        lines: ['ip -4 address show', 'ip route show'],
      },
      {
        label: { id: 'Alamat /26 di router MikroTik', en: 'A /26 address on a MikroTik router' },
        lines: ['/ip address add address=192.168.10.1/26 interface=ether2', '/ip address print'],
      },
      {
        label: { id: 'Alamat /26 di router Cisco', en: 'A /26 address on a Cisco router' },
        lines: [
          'enable',
          'configure terminal',
          'interface GigabitEthernet0/0',
          ' ip address 192.168.10.1 255.255.255.192',
          ' no shutdown',
          'end',
          'show ip interface brief',
        ],
      },
    ],
    labId: 'cisco-interface',
  },
  {
    id: 'vlan-trunking',
    level: 'basic',
    vendor: 'cisco',
    title: { id: 'Switching, VLAN, dan trunking', en: 'Switching, VLANs, and trunking' },
    summary: {
      id: 'Memisahkan perangkat dalam satu switch, lalu membawa VLAN-nya lewat satu kabel.',
      en: 'Separate devices on one switch, then carry their VLANs over a single cable.',
    },
    nodes: [
      { name: 'PC A', detail: 'VLAN 10', icon: 'laptop' },
      { name: 'Switch A', icon: 'switch' },
      { name: 'Switch B', icon: 'switch' },
      { name: 'PC B', detail: 'VLAN 10', icon: 'laptop' },
    ],
    points: [
      {
        heading: { id: 'Switch mengantar di jaringan lokal', en: 'A switch delivers inside the local network' },
        body: {
          id: 'Switch mencatat alamat MAC (identitas kartu jaringan) yang ada di tiap port, lalu mengirim data hanya ke port tujuan. Kalau tujuan belum dikenal, data dikirim ke semua port lain di VLAN yang sama.',
          en: 'A switch notes which MAC address (the identity of a network card) sits on each port, then sends data only to the right port. If it does not know the destination yet, it sends the data to every other port in the same VLAN.',
        },
      },
      {
        heading: { id: 'VLAN membuat sekat', en: 'VLANs add walls' },
        body: {
          id: 'VLAN memecah satu switch menjadi beberapa jaringan terpisah, seperti ruangan berbeda dalam satu gedung. Perangkat di VLAN 10 tidak bisa langsung bicara dengan VLAN 20. Untuk itu perlu router atau switch layer 3.',
          en: 'A VLAN splits one switch into separate networks, like rooms in one building. A device in VLAN 10 cannot talk directly to VLAN 20. That takes a router or a layer 3 switch.',
        },
      },
      {
        heading: { id: 'Access port untuk perangkat akhir', en: 'Access ports are for end devices' },
        body: {
          id: 'Port ke komputer atau printer diatur sebagai access, sehingga hanya ikut satu VLAN data. Komputer tidak perlu tahu nomor VLAN-nya.',
          en: 'A port to a computer or printer is set to access mode, so it joins just one data VLAN. The computer does not need to know the VLAN number.',
        },
      },
      {
        heading: { id: 'Trunk membawa banyak VLAN', en: 'A trunk carries many VLANs' },
        body: {
          id: 'Kabel antar switch dibuat trunk. Setiap frame diberi tanda nomor VLAN (standar 802.1Q), kecuali native VLAN yang lewat tanpa tanda dan harus sama di kedua ujung. Sebagian switch lama perlu switchport trunk encapsulation dot1q sebelum switchport mode trunk.',
          en: 'The cable between switches is set as a trunk. Each frame is tagged with its VLAN number (the 802.1Q standard), except the native VLAN, which travels untagged and must match on both ends. Some older switches need switchport trunk encapsulation dot1q before switchport mode trunk.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Di kedua switch: VLAN dan port access', en: 'On both switches: VLAN and access port' },
        lines: [
          'enable',
          'configure terminal',
          'vlan 10',
          ' name STAFF',
          'exit',
          'interface FastEthernet0/1',
          ' switchport mode access',
          ' switchport access vlan 10',
          'end',
        ],
      },
      {
        label: {
          id: 'Di kedua switch: trunk (daftar allowed lama akan diganti)',
          en: 'On both switches: trunk (this replaces the old allowed list)',
        },
        lines: [
          'enable',
          'configure terminal',
          'interface GigabitEthernet0/1',
          ' switchport mode trunk',
          ' switchport trunk allowed vlan 10,20',
          'end',
        ],
      },
      {
        label: { id: 'Periksa hasilnya', en: 'Check the result' },
        lines: ['show vlan brief', 'show interfaces trunk'],
      },
    ],
    labId: 'cisco-vlan',
  },
  {
    id: 'static-routing',
    level: 'basic',
    vendor: 'any',
    title: { id: 'Static routing dan gateway', en: 'Static routing and gateways' },
    summary: {
      id: 'Bagaimana data menemukan jalan ke jaringan lain, dan cara menulis rutenya.',
      en: 'How data finds its way to another network, and how to write that route.',
    },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'Router A', detail: '10.0.0.1', icon: 'router' },
      { name: 'Router B', detail: '10.0.0.2', icon: 'router' },
      { name: 'Server', detail: '192.168.20.10', icon: 'server' },
    ],
    points: [
      {
        heading: { id: 'Gateway adalah pintu keluar', en: 'The gateway is the way out' },
        body: {
          id: 'Perangkat hanya bisa mengirim langsung ke alamat di jaringannya sendiri. Untuk alamat lain, data diserahkan ke default gateway, yaitu alamat router di jaringan itu, misalnya 192.168.10.1.',
          en: 'A device can send directly only to addresses in its own network. For anything else it hands the data to the default gateway, which is the router address on that network, for example 192.168.10.1.',
        },
      },
      {
        heading: { id: 'Router membaca tabel rute', en: 'A router reads its route table' },
        body: {
          id: 'Tabel rute berisi daftar tujuan dan ke mana data diteruskan, seperti papan penunjuk jalan. Jaringan yang tersambung langsung masuk otomatis. Kalau beberapa rute cocok, yang paling spesifik dipakai.',
          en: 'The route table lists destinations and where to send data next, like signposts. Directly connected networks appear on their own. When several routes match, the most specific one wins.',
        },
      },
      {
        heading: { id: 'Static route ditulis sendiri', en: 'A static route is written by hand' },
        body: {
          id: 'Kamu menyebut jaringan tujuan dan next hop, yaitu router tetangga yang akan menerima datanya. Rute 0.0.0.0/0 cocok dengan semua tujuan dan disebut default route. Contoh di sini menganggap alamat IP tiap port sudah terpasang.',
          en: 'You state the destination network and the next hop, which is the neighbouring router that takes the data. The route 0.0.0.0/0 matches every destination and is called the default route. The examples here assume each port already has its IP address.',
        },
      },
      {
        heading: { id: 'Jalan pulang juga perlu', en: 'The way back matters too' },
        body: {
          id: 'Balasan butuh rute sendiri. Kalau Router A tahu jalan ke 192.168.20.0/24 tetapi Router B tidak tahu jalan ke 192.168.10.0/24, ping tetap gagal. Pasang rute di kedua sisi.',
          en: 'Replies need their own route. If Router A knows the way to 192.168.20.0/24 but Router B has no route to 192.168.10.0/24, the ping still fails. Add a route on both sides.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Di Router A dengan Cisco IOS', en: 'On Router A with Cisco IOS' },
        lines: [
          'enable',
          'configure terminal',
          'ip route 192.168.20.0 255.255.255.0 10.0.0.2',
          'end',
          'show ip route',
        ],
      },
      {
        label: { id: 'Di Router A dengan MikroTik', en: 'On Router A with MikroTik' },
        lines: ['/ip route add dst-address=192.168.20.0/24 gateway=10.0.0.2', '/ip route print'],
      },
      {
        label: { id: 'Di Router A dengan Linux', en: 'On Router A with Linux' },
        lines: [
          'sudo sysctl -w net.ipv4.ip_forward=1',
          'sudo ip route add 192.168.20.0/24 via 10.0.0.2',
          'ip route show',
        ],
      },
    ],
    labId: 'cisco-route',
  },
  {
    id: 'mikrotik-routeros',
    level: 'intermediate',
    vendor: 'mikrotik',
    title: {
      id: 'MikroTik RouterOS v7: alamat, NAT, dan firewall',
      en: 'MikroTik RouterOS v7: address, NAT, and firewall',
    },
    summary: {
      id: 'Menyiapkan router dari port internet sampai aturan firewall dasar.',
      en: 'Set up a router, from the internet port to basic firewall rules.',
    },
    nodes: [
      { name: 'Laptop', detail: '192.168.88.10', icon: 'laptop' },
      { name: 'Router', detail: '192.168.88.1', icon: 'router' },
      { name: 'Internet', icon: 'internet' },
    ],
    points: [
      {
        heading: { id: 'Tentukan port luar dan dalam', en: 'Pick the outside and inside ports' },
        body: {
          id: 'Di contoh ini ether1 ke internet (WAN) dan ether2 ke jaringanmu (LAN), pada router tanpa konfigurasi bawaan. Router rumahan baru biasanya sudah punya NAT dan firewall, jadi jangan menambah aturan dobel. Isi laptop secara manual: 192.168.88.10/24, gateway 192.168.88.1, dan server DNS.',
          en: 'Here ether1 goes to the internet (WAN) and ether2 to your network (LAN), on a router with no default configuration. A new home router usually has NAT and a firewall already, so do not add the rules twice. Set the laptop by hand: 192.168.88.10/24, gateway 192.168.88.1, and a DNS server.',
        },
      },
      {
        heading: { id: 'Masquerade meminjamkan alamat WAN', en: 'Masquerade lends out the WAN address' },
        body: {
          id: 'Alamat 192.168.x.x tidak bisa dipakai di internet. Masquerade mengganti alamat asal paket dengan alamat port WAN, lalu meneruskan balasannya ke perangkat yang tepat. Seperti resepsionis yang mengantar surat balasan ke meja yang benar.',
          en: 'Addresses like 192.168.x.x do not work on the internet. Masquerade swaps the source address of a packet for the address of the WAN port, then passes the reply back to the right device. Think of a receptionist who takes a reply letter to the right desk.',
        },
      },
      {
        heading: { id: 'Urutan firewall menentukan hasil', en: 'Firewall order decides the result' },
        body: {
          id: 'Aturan dibaca dari atas dan berhenti di yang cocok. Terima dulu koneksi yang sudah berjalan, lalu izinkan pengelolaan dari LAN, baru buang yang datang dari WAN. Chain input melindungi router itu sendiri, bukan perangkat di belakangnya (itu tugas chain forward). IPv6 punya firewall terpisah.',
          en: 'Rules are read from the top and stop at the first match. Accept connections that are already running, then allow management from the LAN, then drop what arrives from the WAN. The input chain protects the router itself, not the devices behind it (that is the forward chain). IPv6 has a separate firewall.',
        },
      },
      {
        heading: { id: 'Pakai Safe Mode sebelum mengubah', en: 'Use Safe Mode before you change it' },
        body: {
          id: 'Tekan Ctrl+X sekali di terminal dan pastikan prompt menampilkan <SAFE>, terutama saat mengatur dari jauh. Kalau sambunganmu terputus, router membatalkan perubahan, walau bisa butuh sekitar 15 menit. Tekan Ctrl+X lagi untuk menyimpan perubahan dan keluar dari Safe Mode.',
          en: 'Press Ctrl+X once in the terminal and check that the prompt shows <SAFE>, above all when you work remotely. If your session is cut off, the router undoes the changes, although this can take around 15 minutes. Press Ctrl+X again to keep the changes and leave Safe Mode.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Alamat LAN, dan alamat WAN lewat DHCP', en: 'LAN address, and WAN address over DHCP' },
        lines: [
          '/ip address add address=192.168.88.1/24 interface=ether2',
          '/ip dhcp-client add interface=ether1 disabled=no',
        ],
      },
      {
        label: { id: 'NAT masquerade di port WAN', en: 'NAT masquerade on the WAN port' },
        lines: ['/ip firewall nat', 'add chain=srcnat out-interface=ether1 action=masquerade', 'print stats'],
      },
      {
        label: { id: 'Firewall input (aktifkan Safe Mode dulu)', en: 'Input firewall (turn on Safe Mode first)' },
        lines: [
          '/ip firewall filter',
          'add chain=input connection-state=established,related action=accept',
          'add chain=input in-interface=ether2 action=accept',
          'add chain=input in-interface=ether1 action=drop',
          'print',
        ],
      },
    ],
    labId: 'mikrotik-nat',
  },
  {
    id: 'cisco-ios',
    level: 'intermediate',
    vendor: 'cisco',
    title: {
      id: 'Dasar Cisco IOS: interface, VLAN, static route',
      en: 'Cisco IOS basics: interface, VLAN, static route',
    },
    summary: {
      id: 'Pindah mode di CLI, menyalakan interface, memasang rute, lalu menyimpannya.',
      en: 'Move between CLI modes, turn an interface on, add a route, then save it.',
    },
    nodes: [
      { name: 'Laptop', detail: '192.168.10.10', icon: 'laptop' },
      { name: 'Switch', detail: 'VLAN 10', icon: 'switch' },
      { name: 'Router', detail: '192.168.10.1', icon: 'router' },
    ],
    points: [
      {
        heading: { id: 'Kenali mode dari prompt', en: 'Read the mode from the prompt' },
        body: {
          id: 'Router> hanya untuk melihat hal dasar. Ketik enable untuk masuk ke Router#, lalu configure terminal untuk Router(config)#. Perintah exit naik satu tingkat, dan end langsung kembali ke Router#.',
          en: 'Router> only lets you view basic things. Type enable to reach Router#, then configure terminal for Router(config)#. The command exit goes up one level, and end jumps straight back to Router#.',
        },
      },
      {
        heading: { id: 'Nyalakan interface router', en: 'Turn the router interface on' },
        body: {
          id: 'Port router biasanya mati (administratively down) sampai kamu mengetik no shutdown. Status up/up berarti port dan protokolnya aktif. Periksa dengan show ip interface brief.',
          en: 'Router ports are usually off (administratively down) until you type no shutdown. A status of up/up means the port and its protocol are working. Check with show ip interface brief.',
        },
      },
      {
        heading: { id: 'VLAN di switch, rute di router', en: 'VLANs on switches, routes on routers' },
        body: {
          id: 'VLAN dibuat di switch. Static route dibuat di perangkat yang merutekan, yaitu router atau switch layer 3 (aktifkan dulu dengan ip routing). Contoh rutenya menuju 192.168.20.0/24 lewat router tetangga 10.0.0.2.',
          en: 'VLANs are created on a switch. Static routes go on whatever does the routing, a router or a layer 3 switch (turn it on there with ip routing). The example route reaches 192.168.20.0/24 through the neighbouring router 10.0.0.2.',
        },
      },
      {
        heading: { id: 'Simpan sebelum restart', en: 'Save before a restart' },
        body: {
          id: 'Perubahan langsung berlaku di running-config, tetapi belum tersimpan permanen. Salin ke startup-config supaya pengaturanmu tetap ada setelah perangkat dinyalakan ulang.',
          en: 'Changes take effect right away in the running-config, but that copy is not permanent. Copy it to the startup-config so your settings survive a restart.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Interface di router', en: 'Interface on the router' },
        lines: [
          'enable',
          'configure terminal',
          'interface GigabitEthernet0/0',
          ' ip address 192.168.10.1 255.255.255.0',
          ' no shutdown',
          'end',
          'show ip interface brief',
        ],
      },
      {
        label: { id: 'VLAN dan port access di switch', en: 'VLAN and access port on the switch' },
        lines: [
          'enable',
          'configure terminal',
          'vlan 10',
          ' name STAFF',
          'exit',
          'interface FastEthernet0/1',
          ' switchport mode access',
          ' switchport access vlan 10',
          'end',
          'show vlan brief',
        ],
      },
      {
        label: { id: 'Static route di router, lalu simpan', en: 'Static route on the router, then save' },
        lines: [
          'enable',
          'configure terminal',
          'ip route 192.168.20.0 255.255.255.0 10.0.0.2',
          'end',
          'show ip route',
          'copy running-config startup-config',
        ],
      },
    ],
    labId: 'cisco-interface',
  },
  {
    id: 'troubleshooting',
    level: 'intermediate',
    vendor: 'linux',
    title: {
      id: 'Troubleshooting: ping, traceroute, DNS, port',
      en: 'Troubleshooting: ping, traceroute, DNS, ports',
    },
    summary: {
      id: 'Mencari titik putus secara berurutan, dari kabel sampai layanan.',
      en: 'Find the broken spot step by step, from the cable up to the service.',
    },
    nodes: [
      { name: 'Laptop', icon: 'laptop' },
      { name: 'Router', detail: '192.168.10.1', icon: 'router' },
      { name: 'Internet', icon: 'internet' },
      { name: 'Server', detail: 'example.com', icon: 'server' },
    ],
    points: [
      {
        heading: { id: 'Periksa dari yang terdekat', en: 'Start with what is closest' },
        body: {
          id: 'Urutannya: kabel atau Wi-Fi tersambung, perangkat punya alamat IP, gateway menjawab ping, baru jaringan luar. Ubah satu hal setiap kali, supaya kamu tahu mana yang memperbaiki.',
          en: 'Go in order: the cable or Wi-Fi is connected, the device has an IP address, the gateway answers a ping, then the outside network. Change one thing at a time so you know what fixed it.',
        },
      },
      {
        heading: { id: 'Ping dan traceroute menelusuri jalan', en: 'Ping and traceroute follow the path' },
        body: {
          id: 'Ping mengirim pesan kecil dan menunggu balasan. Traceroute menampilkan router yang dilewati satu per satu. Tidak ada balasan belum tentu berarti putus, karena sebagian perangkat sengaja tidak menjawab.',
          en: 'Ping sends a small message and waits for a reply. Traceroute lists the routers along the way one by one. No reply does not always mean a broken link, because some devices are set not to answer.',
        },
      },
      {
        heading: { id: 'Cek DNS kalau nama gagal', en: 'Check DNS when names fail' },
        body: {
          id: 'DNS mengubah nama seperti example.com menjadi alamat IP, seperti daftar kontak mengubah nama menjadi nomor. Kalau alamat IP di luar menjawab tetapi nama gagal diterjemahkan, periksa server DNS.',
          en: 'DNS turns a name such as example.com into an IP address, as a contact list turns a name into a number. If outside IP addresses answer but names do not resolve, check the DNS server.',
        },
      },
      {
        heading: { id: 'Perangkat menjawab, layanan belum tentu', en: 'A reachable host may have a dead service' },
        body: {
          id: 'Layanan menunggu di port tertentu, misalnya 22 untuk SSH dan 443 untuk HTTPS. Ping tidak memeriksa port, jadi uji terpisah. Uji hanya perangkat milikmu atau yang pemiliknya sudah mengizinkan.',
          en: 'A service listens on a port, for example 22 for SSH and 443 for HTTPS. Ping does not check ports, so test them separately. Only test devices you own or have permission to test.',
        },
      },
    ],
    commands: [
      {
        label: { id: 'Dari laptop sampai gateway', en: 'From the laptop to the gateway' },
        lines: ['ip address show', 'ip route show', 'ping -c 4 192.168.10.1', 'ip neighbour show'],
      },
      {
        label: { id: 'DNS dan jalan ke luar', en: 'DNS and the path out' },
        lines: ['nslookup example.com', 'ping -c 4 example.com', 'traceroute example.com'],
      },
      {
        label: { id: 'Port di perangkat ini dan di server lain', en: 'Ports here and on another server' },
        lines: ['ss -tuln', 'nc -zv 192.168.10.20 22'],
      },
    ],
    labId: 'mikrotik-interface',
  },
];

/** A module for any vendor also belongs to each single vendor: it carries commands for them. */
export function filterModules(level: LevelFilter, vendor: VendorFilter): NetworkModule[] {
  return NETWORK_MODULES.filter(
    (item) =>
      (level === 'all' || item.level === level) &&
      (vendor === 'all' || item.vendor === vendor || item.vendor === 'any')
  );
}
