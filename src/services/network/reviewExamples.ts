import type { ConfigVendor } from './configParser.ts';
import type { RuleId } from './configHeuristic.ts';

/** Made-up configurations with common mistakes. Addresses are private or reserved for documentation. */
export const REVIEW_EXAMPLES: Array<{ id: 'mikrotik' | 'cisco'; name: string; config: string }> = [
  {
    id: 'mikrotik',
    name: 'MikroTik',
    config: `/interface wireless security-profiles
set [ find default=yes ] mode=dynamic-keys wpa2-pre-shared-key=warungkopi
/ip address
add address=192.168.10.1/24 interface=ether2
add address=192.168.10.129/25 interface=ether3
/ip dhcp-client
add interface=ether1
/ip dns
set allow-remote-requests=yes servers=9.9.9.9
/ip firewall filter
add action=accept chain=input dst-port=8291 protocol=tcp
/ip service
set telnet disabled=no
/snmp community
set [ find default=yes ] name=public`,
  },
  {
    id: 'cisco',
    name: 'Cisco',
    config: `hostname R1
enable password sekolah123
!
interface GigabitEthernet0/0
 ip address 192.168.10.1 255.255.255.0
 shutdown
!
interface GigabitEthernet0/1
 ip address 198.51.100.2 255.255.255.252
!
ip route 0.0.0.0 0.0.0.0 198.51.100.1
ip http server
snmp-server community public RO
access-list 101 permit ip any any
!
line vty 0 4
 password 7 0822455D0A16
 transport input telnet`,
  },
];

/** Commands that fix a finding. Words in <brackets> are for the reader to fill in. */
export const RULE_COMMANDS: Partial<Record<RuleId, Partial<Record<ConfigVendor, string>>>> = {
  'plain-secret': { cisco: 'no enable password\nenable secret <password>\nusername <user> secret <password>' },
  'weak-hash': { cisco: 'username <user> secret <password>\nline vty 0 4\n no password\n login local' },
  'snmp-default': {
    cisco: 'no snmp-server community public',
    mikrotik: '/snmp community set [find default=yes] name=<name> addresses=<monitor-ip>',
  },
  telnet: {
    cisco: 'line vty 0 4\n transport input ssh',
    mikrotik: '/ip service disable telnet',
    linux: 'iptables -D INPUT -p tcp --dport 23 -j ACCEPT',
  },
  'http-admin': { cisco: 'no ip http server', mikrotik: '/ip service disable www' },
  'dns-open': {
    mikrotik:
      '/ip firewall filter add chain=input protocol=udp dst-port=53 in-interface=<wan> action=drop place-before=0\n/ip firewall filter add chain=input protocol=tcp dst-port=53 in-interface=<wan> action=drop place-before=0',
  },
  'management-open': { mikrotik: '/ip service set winbox address=<lan>/24' },
  'default-accept': {
    linux:
      'iptables -A INPUT -i lo -j ACCEPT\niptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT\niptables -A INPUT -p tcp -s <lan>/24 --dport 22 -j ACCEPT\niptables -P INPUT DROP',
  },
  'nat-missing': {
    mikrotik: '/ip firewall nat add chain=srcnat out-interface=<wan> action=masquerade',
    cisco:
      'access-list 1 permit 192.168.10.0 0.0.0.255\ninterface <lan>\n ip nat inside\ninterface <wan>\n ip nat outside\nip nat inside source list 1 interface <wan> overload',
  },
  'ssh-weak': { cisco: 'ip ssh version 2', linux: 'PermitRootLogin no\nPasswordAuthentication no' },
  'interface-down': { cisco: 'interface <name>\n no shutdown' },
};
