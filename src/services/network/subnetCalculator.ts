export type AddressScope =
  | 'private'
  | 'loopback'
  | 'link-local'
  | 'shared'
  | 'documentation'
  | 'multicast'
  | 'reserved'
  | 'public';

export interface SubnetInfo {
  address: string;
  prefix: number;
  network: string;
  /** Null for /31 and /32, which have no broadcast address. */
  broadcast: string | null;
  mask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  scope: AddressScope;
  /** The historical class of the address, A to E. */
  addressClass: 'A' | 'B' | 'C' | 'D' | 'E';
  addressBinary: string;
  maskBinary: string;
}

export interface VlsmNeed {
  name: string;
  hosts: number;
}

export interface VlsmAllocation extends VlsmNeed {
  /** Null when the block has no room left for this need. */
  subnet: SubnetInfo | null;
}

export interface VlsmPlan {
  fits: boolean;
  /** Ordered from the largest need to the smallest, which keeps every block aligned. */
  allocations: VlsmAllocation[];
  usedAddresses: number;
  totalAddresses: number;
}

const FULL_RANGE = 2 ** 32;
// A /31 only suits a link between two routers, so departments start at /30.
const SMALLEST_VLSM_PREFIX = 30;

const SCOPES: Array<[cidr: string, scope: AddressScope]> = [
  ['10.0.0.0/8', 'private'],
  ['172.16.0.0/12', 'private'],
  ['192.168.0.0/16', 'private'],
  ['127.0.0.0/8', 'loopback'],
  ['169.254.0.0/16', 'link-local'],
  ['100.64.0.0/10', 'shared'],
  // Protocol assignments, the retired 6to4 relay, and benchmarking
  ['192.0.0.0/24', 'reserved'],
  ['192.88.99.0/24', 'reserved'],
  ['198.18.0.0/15', 'reserved'],
  ['192.0.2.0/24', 'documentation'],
  ['198.51.100.0/24', 'documentation'],
  ['203.0.113.0/24', 'documentation'],
  ['224.0.0.0/4', 'multicast'],
  ['0.0.0.0/8', 'reserved'],
  ['240.0.0.0/4', 'reserved'],
];

/** Strict on purpose: "010" is octal in some tools, so leading zeros are rejected. */
export function parseIpv4(text: string): number | null {
  const parts = text.trim().split('.');
  if (parts.length !== 4 || !parts.every((part) => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)) {
    return null;
  }
  return parts.reduce((value, part) => value * 256 + Number(part), 0);
}

export function formatIpv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');
}

export function parsePrefix(text: string): number | null {
  const digits = text.trim().replace(/^\//, '');
  return /^\d{1,2}$/.test(digits) && Number(digits) <= 32 ? Number(digits) : null;
}

export function parseCidr(text: string): { ip: number; prefix: number } | null {
  const [address, prefixText, ...rest] = text.trim().split('/');
  const ip = parseIpv4(address);
  const prefix = prefixText === undefined ? null : parsePrefix(prefixText);
  return ip === null || prefix === null || rest.length > 0 ? null : { ip, prefix };
}

// JavaScript shifts wrap at 32 bits, so /0 needs its own case.
const toMask = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);

const toBinary = (value: number) =>
  [24, 16, 8, 0].map((shift) => ((value >>> shift) & 255).toString(2).padStart(8, '0')).join('.');

const countUsable = (prefix: number) => (prefix === 32 ? 1 : prefix === 31 ? 2 : 2 ** (32 - prefix) - 2);

function getScope(ip: number): AddressScope {
  const match = SCOPES.find(([cidr]) => {
    const range = parseCidr(cidr);
    return range !== null && ((ip & toMask(range.prefix)) >>> 0) === range.ip;
  });
  return match?.[1] ?? 'public';
}

function getClass(ip: number): SubnetInfo['addressClass'] {
  const first = ip >>> 24;
  if (first < 128) return 'A';
  if (first < 192) return 'B';
  if (first < 224) return 'C';
  return first < 240 ? 'D' : 'E';
}

export function describeSubnet(ip: number, prefix: number): SubnetInfo {
  const mask = toMask(prefix);
  const network = (ip & mask) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  const last = network + totalAddresses - 1;
  // RFC 3021 uses both /31 addresses as hosts. A /32 is a single host.
  const hasReservedEnds = prefix <= 30;
  return {
    address: formatIpv4(ip),
    prefix,
    network: formatIpv4(network),
    broadcast: hasReservedEnds ? formatIpv4(last) : null,
    mask: formatIpv4(mask),
    wildcard: formatIpv4(~mask >>> 0),
    firstHost: formatIpv4(hasReservedEnds ? network + 1 : network),
    lastHost: formatIpv4(hasReservedEnds ? last - 1 : last),
    totalAddresses,
    usableHosts: countUsable(prefix),
    scope: getScope(ip),
    addressClass: getClass(ip),
    addressBinary: toBinary(ip),
    maskBinary: toBinary(mask),
  };
}

export function rangesOverlap(a: { ip: number; prefix: number }, b: { ip: number; prefix: number }): boolean {
  const mask = toMask(Math.min(a.prefix, b.prefix));
  return ((a.ip & mask) >>> 0) === ((b.ip & mask) >>> 0);
}

/** The smallest block that holds the hosts, or null when even /0 is too small. */
export function prefixForHosts(hosts: number): number | null {
  for (let prefix = SMALLEST_VLSM_PREFIX; prefix >= 0; prefix -= 1) {
    if (countUsable(prefix) >= hosts) return prefix;
  }
  return null;
}

export function planVlsm(parentIp: number, parentPrefix: number, needs: VlsmNeed[]): VlsmPlan {
  const parentNetwork = (parentIp & toMask(parentPrefix)) >>> 0;
  const totalAddresses = 2 ** (32 - parentPrefix);
  const end = Math.min(parentNetwork + totalAddresses, FULL_RANGE);
  let cursor = parentNetwork;

  const allocations = [...needs]
    .sort((a, b) => b.hosts - a.hosts)
    .map((need): VlsmAllocation => {
      const prefix = prefixForHosts(need.hosts);
      const size = prefix === null ? Infinity : 2 ** (32 - prefix);
      if (prefix === null || cursor + size > end) return { ...need, subnet: null };
      const subnet = describeSubnet(cursor, prefix);
      cursor += size;
      return { ...need, subnet };
    });

  return {
    fits: allocations.every((item) => item.subnet !== null),
    allocations,
    usedAddresses: cursor - parentNetwork,
    totalAddresses,
  };
}
