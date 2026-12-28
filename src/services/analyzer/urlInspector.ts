import type { RiskLevel, UrlInspectionFlag, UrlInspectionResult } from '../../types/index.ts';

interface OfficialBrandEntry {
  brandName: string;
  officialDomains: string[];
  /** Names a fake address puts between dots or hyphens, alone or glued to a word like "klaim". */
  names: string[];
  /** The name is also an everyday word, so it only counts next to a word like "klaim" or "login". */
  needsContext?: boolean;
}

const OFFICIAL_BRANDS: OfficialBrandEntry[] = [
  { brandName: 'BCA', officialDomains: ['bca.co.id', 'klikbca.com'], names: ['bca', 'klikbca', 'mybca'] },
  { brandName: 'BRI', officialDomains: ['bri.co.id'], names: ['bri', 'brimo', 'britama'] },
  { brandName: 'Bank Mandiri', officialDomains: ['bankmandiri.co.id', 'mandiri.co.id'], names: ['bankmandiri', 'livin', 'livinmandiri', 'mandirilivin'] },
  { brandName: 'Bank Mandiri', officialDomains: ['bankmandiri.co.id'], names: ['mandiri'], needsContext: true },
  { brandName: 'BNI', officialDomains: ['bni.co.id'], names: ['bni', 'bni46', 'wondr'] },
  { brandName: 'BSI', officialDomains: ['bankbsi.co.id'], names: ['bsi', 'bankbsi', 'bsimobile'] },
  { brandName: 'BTN', officialDomains: ['btn.co.id'], names: ['btn'], needsContext: true },
  { brandName: 'CIMB Niaga', officialDomains: ['cimbniaga.co.id'], names: ['cimb', 'cimbniaga'] },
  { brandName: 'Bank Danamon', officialDomains: ['danamon.co.id'], names: ['danamon'] },
  { brandName: 'SeaBank', officialDomains: ['seabank.co.id'], names: ['seabank'] },
  { brandName: 'Bank Jago', officialDomains: ['jago.com'], names: ['jago'], needsContext: true },
  { brandName: 'DANA', officialDomains: ['dana.id'], names: ['dana'], needsContext: true },
  { brandName: 'OVO', officialDomains: ['ovo.id'], names: ['ovo'] },
  { brandName: 'GoPay / Gojek', officialDomains: ['gopay.co.id', 'gojek.com'], names: ['gopay', 'gojek', 'gopaylater'] },
  { brandName: 'LinkAja', officialDomains: ['linkaja.id'], names: ['linkaja'] },
  { brandName: 'PayPal', officialDomains: ['paypal.com'], names: ['paypal'] },
  { brandName: 'Apple', officialDomains: ['apple.com', 'icloud.com'], names: ['appleid', 'icloud'] },
  { brandName: 'Netflix', officialDomains: ['netflix.com'], names: ['netflix'] },
  { brandName: 'Facebook', officialDomains: ['facebook.com'], names: ['facebook'] },
  { brandName: 'Instagram', officialDomains: ['instagram.com'], names: ['instagram'] },
  { brandName: 'JNE', officialDomains: ['jne.co.id'], names: ['jne', 'jneexpress'] },
  { brandName: 'J&T Express', officialDomains: ['jet.co.id', 'jntexpress.com'], names: ['jnt', 'jtexpress', 'jntexpress'] },
  { brandName: 'SiCepat', officialDomains: ['sicepat.com'], names: ['sicepat'] },
  { brandName: 'Pos Indonesia', officialDomains: ['posindonesia.co.id'], names: ['posindonesia'] },
  { brandName: 'PLN', officialDomains: ['pln.co.id'], names: ['pln'] },
  { brandName: 'Telkomsel', officialDomains: ['telkomsel.com'], names: ['telkomsel', 'mytelkomsel'] },
  { brandName: 'WhatsApp', officialDomains: ['whatsapp.com'], names: ['whatsapp'] },
  { brandName: 'DJP Pajak', officialDomains: ['pajak.go.id'], names: ['djp', 'djponline', 'coretax'] },
  { brandName: 'DJP Pajak', officialDomains: ['pajak.go.id'], names: ['pajak'], needsContext: true },
  { brandName: 'BPJS Kesehatan', officialDomains: ['bpjs-kesehatan.go.id'], names: ['bpjs', 'bpjskesehatan'] },
  { brandName: 'Bansos Kemensos', officialDomains: ['kemensos.go.id'], names: ['bansos', 'subsidi', 'kemensos'] },
  { brandName: 'Kemenkeu', officialDomains: ['kemenkeu.go.id'], names: ['kemenkeu'] },
  { brandName: 'Dukcapil', officialDomains: ['dukcapil.kemendagri.go.id'], names: ['dukcapil'] },
  { brandName: 'E-Tilang Kejaksaan', officialDomains: ['tilang.kejaksaan.go.id'], names: ['tilang', 'etilang'] },
  { brandName: 'Tokopedia', officialDomains: ['tokopedia.com', 'tokopedia.link'], names: ['tokopedia'] },
  { brandName: 'Shopee', officialDomains: ['shopee.co.id', 'shopee.com', 'shopee.sg', 'shp.ee'], names: ['shopee', 'shopeepay'] },
  { brandName: 'Lazada', officialDomains: ['lazada.co.id', 'lazada.com'], names: ['lazada'] },
  { brandName: 'Blibli', officialDomains: ['blibli.com'], names: ['blibli'] },
];

/** Words a scammer adds to a brand name to get a free address. */
const LURE_WORD =
  '(?:mobile|mbanking|banking|bank|online|link|resmi|official|poin|point|promo|hadiah|gift|reward|tagihan|klaim|claim|kaget|login|verifikasi|verify|verif|update|info|layanan|cs|center|care|klik|undian|bonus|aktivasi|nasabah|saldo|akun|account|pay|secure|app|id|indonesia|kpr|tarif|blokir|konfirmasi|bantuan|support|coretax|djp)';
const LURE_WORD_ONLY = new RegExp(`^${LURE_WORD}+$`);

const SHORTENER_DOMAINS = new Set([
  'bit.ly', 'tinyurl.com', 's.id', 'cutt.ly', 'rb.gy', 't.ly', 'v.gd',
  't.co', 'ow.ly', 'shorturl.at', 'rebrand.ly', 'tiny.cc', 'is.gd',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'site', 'click', 'icu', 'vip', 'buzz', 'sbs', 'bond', 'cyou', 'ru', 'shop', 'work',
  'cfd', 'tk', 'ml', 'ga', 'cf', 'gq', 'club', 'online', 'live',
]);

const TWO_PART_SUFFIXES = new Set([
  'co.id', 'go.id', 'ac.id', 'or.id', 'my.id', 'web.id', 'sch.id', 'biz.id', 'net.id', 'mil.id', 'desa.id',
  'co.uk', 'org.uk', 'com.au', 'co.jp', 'com.sg', 'com.my',
]);
/** Only agencies, schools, and campuses can register these. */
const RESTRICTED_SUFFIX = /\.(?:go|mil|desa|ac|sch)\.id$/;

const EXECUTABLE_EXT_REGEX = /\.(?:apk|xapk|apks|apkm|exe|msi|bat|scr)(?=$|[?#&/])/i;
/** Without encryption, these pages would send what the visitor types in the open. */
const SENSITIVE_PAGE_REGEX = /login|verif|claim|klaim|daftar|secure|update|bank|refund|otp|hadiah|subsidi/i;
const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const WEB_SCHEME_REGEX = /^(?:https?|hxxps?):\/\//i;
/** Browsers read a backslash in a web address as a slash. */
const toSlashes = (value: string) => value.replace(/\\/g, '/');
// Both end before closing punctuation, which belongs to the sentence and not to the link.
export const URL_WITH_SCHEME_REGEX = /(?:https?|hxxps?):[\\/]{2}(?:\[[\da-f:.]+\])?(?:[^\s<>"')\]]*[^\s<>"')\].,;:!?}|])?/gi;
export const BARE_DOMAIN_REGEX = /(?<![\w.@-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)(?![\w-])(?::\d+)?(?:[/?#](?:[^\s<>"')\]]*[^\s<>"')\].,;:!?}|])?)?/gi;
const DOMAIN_HOST_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})\.?$/i;

export function isStandaloneWebUrl(rawValue: string): boolean {
  const value = toSlashes(rawValue);
  if (/[\s\x00-\x1f\x7f<>"]/.test(value)) return false;
  const hasScheme = WEB_SCHEME_REGEX.test(value);
  const address = value.replace(WEB_SCHEME_REGEX, '');
  const authority = address.split(/[/?#]/, 1)[0];
  if (!authority || authority.endsWith(':')) return false;
  if (!hasScheme && (authority.includes('@') || (!authority.includes('.') && !authority.startsWith('[')))) {
    return false;
  }

  try {
    const { hostname } = new URL(`https://${address}`);
    return (
      DOMAIN_HOST_REGEX.test(hostname) ||
      IPV4_REGEX.test(hostname) ||
      hostname.startsWith('[')
    );
  } catch {
    return false;
  }
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function normalizeHomoglyphDigits(value: string): string {
  return value.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
}

function isOfficialHost(hostname: string, domains: string[]): boolean {
  return domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

function splitDomainStructure(hostname: string): { labels: string[]; sld: string; subdomainCount: number; tld: string } {
  const parts = hostname.split('.').filter(Boolean);
  const isTwoPart = parts.length >= 3 && TWO_PART_SUFFIXES.has(parts.slice(-2).join('.'));
  const labels = parts.slice(0, Math.max(1, parts.length - (isTwoPart ? 2 : 1)));
  return {
    labels,
    sld: labels[labels.length - 1] || '',
    subdomainCount: Math.max(0, labels.length - 1),
    tld: parts.length > 1 ? parts[parts.length - 1] : '',
  };
}

function defangUrl(rawUrl: string): string {
  return rawUrl
    .replace(/^https:\/\//i, 'hxxps://')
    .replace(/^http:\/\//i, 'hxxp://')
    .replace(/^hxxps:\/\//i, 'hxxps://')
    .replace(/^hxxp:\/\//i, 'hxxp://')
    .replace(/\.(?=[a-z0-9-]+\b)/gi, '[.]');
}

const BRAND_RULES = OFFICIAL_BRANDS.map((entry) => {
  const names = entry.names.map(normalizeHomoglyphDigits);
  return { entry, names, glued: new RegExp(`^${LURE_WORD}*(?:${names.join('|')})${LURE_WORD}*$`) };
});

function findImpersonatedBrand(hostname: string, labels: string[], sld: string): OfficialBrandEntry | null {
  if (RESTRICTED_SUFFIX.test(hostname) || OFFICIAL_BRANDS.some((entry) => isOfficialHost(hostname, entry.officialDomains))) {
    return null;
  }
  const tokens = labels.join('-').split('-').filter(Boolean).map(normalizeHomoglyphDigits);
  const compactHost = tokens.join('');
  const hasLureWord = tokens.some((token) => LURE_WORD_ONLY.test(token));

  const rule = BRAND_RULES.find(({ entry, names, glued }) => {
    const matches = tokens.filter((token) => glued.test(token));
    if (entry.needsContext) return matches.some((token) => hasLureWord || !names.includes(token));
    if (matches.length > 0 || names.some((name) => name.length >= 6 && compactHost.includes(name))) return true;

    return entry.officialDomains.some((domain) => {
      const core = domain.split('.')[0];
      return core.length >= 5 && levenshteinDistance(normalizeHomoglyphDigits(sld), core) <= (core.length >= 8 ? 2 : 1);
    });
  });
  return rule?.entry ?? null;
}

function decodePath(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export function inspectSingleUrl(rawUrl: string, language: 'id' | 'en' = 'id'): UrlInspectionResult {
  const isEn = language === 'en';
  const trimmed = rawUrl.trim();
  const address = toSlashes(trimmed);
  const hasExplicitScheme = WEB_SCHEME_REGEX.test(address);
  const hadInsecureHttp = /^h(?:tt|xx)p:\/\//i.test(address);
  const parseTarget = hasExplicitScheme ? address.replace(/^hxxp(s?):\/\//i, 'http$1://') : `https://${address}`;

  const rawAuthorityFull = parseTarget.match(/^https?:\/\/([^/?#]+)/i)?.[1] || '';
  const hasUserinfoSpoof = rawAuthorityFull.includes('@');
  const rawAuthority = rawAuthorityFull.split('@').pop()?.replace(/:\d+$/, '') || '';
  const hasNonAsciiHost = /[^\x20-\x7E]/.test(rawAuthority);

  let hostname = rawAuthority.toLowerCase();
  let pathname = '';
  let protocol = hadInsecureHttp ? 'http:' : hasExplicitScheme ? 'https:' : 'none';

  try {
    const parsed = new URL(parseTarget);
    hostname = parsed.hostname.toLowerCase();
    pathname = `${parsed.pathname}${parsed.search}`;
    if (hasExplicitScheme) protocol = parsed.protocol;
  } catch {
    hostname = rawAuthority.toLowerCase();
  }
  hostname = hostname.replace(/\.$/, '');

  const flags: UrlInspectionFlag[] = [];
  const verifiedBrand = OFFICIAL_BRANDS.find((entry) => isOfficialHost(hostname, entry.officialDomains));
  const { labels, sld, subdomainCount, tld } = splitDomainStructure(hostname);

  if (hasUserinfoSpoof) {
    flags.push({
      type: 'USERINFO_SPOOF',
      severity: 'CRITICAL',
      label: isEn ? 'Deceptive "@" Authority Spoofing' : 'Trik Kamuflase "@" pada Alamat Situs',
      detail: isEn
        ? `Text before "@" is treated as credentials; the browser actually connects to "${hostname || 'unknown host'}".`
        : `Bagian sebelum tanda "@" hanya dianggap kredensial; peramban sebenarnya membuka domain "${hostname || 'tidak diketahui'}".`,
    });
  }

  if (address !== trimmed) {
    flags.push({
      type: 'BACKSLASH_SPOOF',
      severity: 'CRITICAL',
      label: isEn ? 'Hidden Destination Behind "\\"' : 'Trik Kamuflase "\\" pada Alamat Situs',
      detail: isEn
        ? `A browser reads "\\" as "/", so this address opens "${hostname || 'unknown host'}" and not the name after it.`
        : `Peramban membaca "\\" sebagai "/", jadi alamat ini membuka "${hostname || 'tidak diketahui'}", bukan nama yang tertulis setelahnya.`,
    });
  }

  if (hostname.includes('xn--') || hasNonAsciiHost) {
    flags.push({
      type: 'PUNYCODE_HOMOGRAPH',
      severity: 'CRITICAL',
      label: isEn ? 'Unicode / Punycode Homograph' : 'Karakter Kamuflase (Homograph / Punycode)',
      detail: isEn
        ? 'Uses non-ASCII or xn-- characters designed to visually mimic a trusted domain.'
        : 'Menggunakan karakter mirip atau kode xn-- untuk menyamar seolah-olah domain resmi.',
    });
  }

  if (IPV4_REGEX.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'))) {
    flags.push({
      type: 'IP_ADDRESS_HOST',
      severity: 'CRITICAL',
      label: isEn ? 'Raw IP Address Host' : 'Tautan Menggunakan Alamat IP Langsung',
      detail: isEn
        ? 'Official banks and public services do not ask customers to log in via raw IP addresses.'
        : 'Layanan resmi tidak pernah meminta login nasabah melalui alamat IP angka mentah.',
    });
  }

  if (EXECUTABLE_EXT_REGEX.test(decodePath(pathname)) || EXECUTABLE_EXT_REGEX.test(address)) {
    flags.push({
      type: 'EXECUTABLE_DOWNLOAD',
      severity: 'CRITICAL',
      label: isEn ? 'Direct Executable / .APK File Link' : 'Tautan Unduhan Aplikasi / Berkas Berisiko (.APK/.EXE)',
      detail: isEn
        ? 'Points directly to an installable file outside verified app stores.'
        : 'Mengarah langsung ke berkas instalasi di luar toko aplikasi resmi.',
    });
  }

  const impersonated = findImpersonatedBrand(hostname, labels, sld);
  if (impersonated) {
    flags.push({
      type: 'BRAND_TYPOSQUAT',
      severity: 'CRITICAL',
      label: isEn
        ? `Possible ${impersonated.brandName} Impersonation / Typosquat`
        : `Dugaan Peniruan / Domain Tiruan ${impersonated.brandName}`,
      detail: isEn
        ? `Host mentions or resembles ${impersonated.brandName}, whereas the official domain is ${impersonated.officialDomains.join(' / ')}.`
        : `Nama domain meniru ${impersonated.brandName}, padahal domain resminya adalah ${impersonated.officialDomains.join(' / ')}.`,
    });
  }

  if (RISKY_TLDS.has(tld)) {
    flags.push({
      type: 'RISKY_TLD',
      severity: 'CRITICAL',
      label: isEn ? `Uncommon High-Abuse TLD (.${tld})` : `Ekstensi Domain Rawan Penyalahgunaan (.${tld})`,
      detail: isEn
        ? `The .${tld} extension is frequently abused for disposable phishing campaigns.`
        : `Ekstensi .${tld} sering dipakai pelaku penipuan karena murah dan mudah diganti.`,
    });
  }

  if (SHORTENER_DOMAINS.has(hostname.replace(/^www\./, ''))) {
    flags.push({
      type: 'URL_SHORTENER',
      severity: 'WARNING',
      label: isEn ? 'Shortened URL (Hidden Destination)' : 'Pemendek Tautan (Tujuan Tersembunyi)',
      detail: isEn
        ? 'Hides the true destination web address until opened. Verify independently first.'
        : 'Menyembunyikan alamat situs tujuan asli. Pastikan asal tautan terverifikasi sebelum dibuka.',
    });
  }

  if (subdomainCount >= 3) {
    flags.push({
      type: 'EXCESSIVE_SUBDOMAINS',
      severity: 'WARNING',
      label: isEn ? 'Deceptive Deep Subdomain Structure' : 'Subdomain Berlapis Berlebihan',
      detail: isEn
        ? `Contains ${subdomainCount} subdomain levels before the actual registered domain.`
        : `Memakai ${subdomainCount} lapisan subdomain untuk mengecoh pembaca agar mengira domain utama resmi.`,
    });
  }

  if (hadInsecureHttp) {
    flags.push({
      type: 'INSECURE_HTTP',
      severity: SENSITIVE_PAGE_REGEX.test(address) ? 'CRITICAL' : 'WARNING',
      label: isEn ? 'Unencrypted HTTP Link' : 'Tautan HTTP Tidak Terenkripsi',
      detail: isEn
        ? 'Uses plain HTTP without TLS/HTTPS encryption; never enter passwords or OTPs here.'
        : 'Tidak memakai enkripsi HTTPS; jangan pernah memasukkan kata sandi atau OTP di halaman ini.',
    });
  }

  const hasCrit = flags.some((f) => f.severity === 'CRITICAL');
  const riskLevel: RiskLevel = hasCrit ? 'HIGH' : flags.length > 0 ? 'MEDIUM' : 'LOW';

  return {
    rawUrl: trimmed,
    displayUrl: defangUrl(trimmed),
    hostname,
    protocol,
    riskLevel,
    matchedOfficialBrand: impersonated
      ? `${impersonated.brandName} (${impersonated.officialDomains[0]})`
      : verifiedBrand
        ? `${verifiedBrand.brandName} (${verifiedBrand.officialDomains[0]})`
        : undefined,
    isOfficialVerifiedDomain: Boolean(verifiedBrand) && flags.length === 0,
    flags,
  };
}
