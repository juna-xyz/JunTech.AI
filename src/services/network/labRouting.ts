import { parseCidr, parseIpv4, rangesOverlap } from './subnetCalculator.ts';

export function contains(cidr: string, address: string): boolean {
  const [range, ip] = [parseCidr(cidr), parseIpv4(address)];
  return range !== null && ip !== null && rangesOverlap(range, { ip, prefix: 32 });
}

/** The gateway of the most specific route, which is the one a router uses. */
export function findGateway(routes: Array<{ dst: string; gateway: string }>, address: string): string | undefined {
  return routes
    .filter(({ dst }) => contains(dst, address))
    .sort((a, b) => Number(b.dst.split('/')[1]) - Number(a.dst.split('/')[1]))[0]?.gateway;
}
