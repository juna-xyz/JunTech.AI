import type { RiskLevel, UrlInspectionFlag, UrlInspectionResult } from '../../types/index.ts';

interface OfficialBrandEntry {
  brandName: string;
  officialDomains: string[];
  exactTokens: string[];
  compoundHints: string[];
}

const OFFICIAL_BRANDS: OfficialBrandEntry[] = [
  { brandName: 'BCA', officialDomains: ['bca.co.id', 'klikbca.com'], exactTokens: ['bca', 'klikbca', 'mybca'], compoundHints: ['klikbca', 'mybca'] },
  { brandName: 'BRI', officialDomains: ['bri.co.id'], exactTokens: ['bri', 'brimo'], compoundHints: ['brimo'] },
  { brandName: 'Bank Mandiri', officialDomains: ['bankmandiri.co.id', 'mandiri.co.id'], exactTokens: ['mandiri', 'bankmandiri', 'livin'], compoundHints: ['bankmandiri', 'livinmandiri'] },
  { brandName: 'BNI', officialDomains: ['bni.co.id'], exactTokens: ['bni', 'wondr'], compoundHints: ['bni46'] },
  { brandName: 'BSI', officialDomains: ['bankbsi.co.id'], exactTokens: ['bankbsi', 'bsimobile'], compoundHints: ['bankbsi', 'bsimobile'] },
  { brandName: 'Bank Danamon', officialDomains: ['danamon.co.id'], exactTokens: ['danamon'], compoundHints: ['danamon'] },
  { brandName: 'DANA', officialDomains: ['dana.id'], exactTokens: ['dana'], compoundHints: ['danaid', 'klaimdana', 'danakaget'] },
  { brandName: 'OVO', officialDomains: ['ovo.id'], exactTokens: ['ovo'], compoundHints: ['ovopay'] },
  { brandName: 'GoPay / Gojek', officialDomains: ['gopay.co.id', 'gojek.com'], exactTokens: ['gopay', 'gojek'], compoundHints: ['gopay', 'gojek'] },
  { brandName: 'JNE', officialDomains: ['jne.co.id'], exactTokens: ['jne'], compoundHints: ['jneexpress'] },
  { brandName: 'J&T Express', officialDomains: ['jet.co.id', 'jntexpress.com'], exactTokens: ['jnt', 'jtexpress'], compoundHints: ['jtexpress', 'jntexpress'] },
  { brandName: 'SiCepat', officialDomains: ['sicepat.com'], exactTokens: ['sicepat'], compoundHints: ['sicepat'] },
  { brandName: 'Pos Indonesia', officialDomains: ['posindonesia.co.id'], exactTokens: ['posindonesia'], compoundHints: ['posindonesia'] },
  { brandName: 'DJP Pajak', officialDomains: ['pajak.go.id'], exactTokens: ['pajak', 'djponline'], compoundHints: ['djponline', 'coretax'] },
  { brandName: 'BPJS Kesehatan', officialDomains: ['bpjs-kesehatan.go.id'], exactTokens: ['bpjs'], compoundHints: ['bpjskesehatan', 'bpjs'] },
  { brandName: 'Tokopedia', officialDomains: ['tokopedia.com'], exactTokens: ['tokopedia'], compoundHints: ['tokopedia'] },
  { brandName: 'Shopee', officialDomains: ['shopee.co.id'], exactTokens: ['shopee', 'shopeepay'], compoundHints: ['shopee', 'shopeepay'] },
];

const SHORTENER_DOMAINS = new Set([
  'bit.ly', 'tinyurl.com', 's.id', 'cutt.ly', 'rb.gy',
  't.co', 'ow.ly', 'shorturl.at', 'rebrand.ly', 'tiny.cc', 'is.gd',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'site', 'click', 'icu', 'vip', 'buzz',
  'cfd', 'tk', 'ml', 'ga', 'cf', 'gq', 'club', 'online', 'live',
]);

const TWO_PART_SUFFIXES = new Set([
  'co.id', 'go.id', 'ac.id', 'or.id', 'my.id', 'web.id', 'sch.id',
  'co.uk', 'org.uk', 'com.au', 'co.jp', 'com.sg',
]);

const DANA_CONTEXT_WORDS = new Set(['klaim', 'kaget', 'login', 'verif', 'verifikasi', 'akun', 'saldo', 'hadiah', 'resmi', 'official', 'id']);
const EXECUTABLE_EXT_REGEX = /\.(?:apk|exe|msi|bat|scr)(?:$|[?#])/i;
const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const WEB_SCHEME_REGEX = /^(?:https?|hxxps?):\/\//i;
export const URL_WITH_SCHEME_REGEX = /(?:https?|hxxps?):\/\/(?:\[[\da-f:.]+\])?[^\s<>"')\]]*/gi;
const BARE_DOMAIN_REGEX = /(?<![\w.@-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)(?![\w-])(?::\d+)?(?:[/?#][^\s<>"')\]]*)?/gi;
const DOMAIN_HOST_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})\.?$/i;

export function isStandaloneWebUrl(value: string): boolean {
  if (/[\s\x00-\x1f\x7f<>"\\]/.test(value)) return false;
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
  return value.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
}

function isOfficialHost(hostname: string, domains: string[]): boolean {
  return domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

function splitDomainStructure(hostname: string): { sld: string; subdomainCount: number; tld: string } {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length < 2) {
    return { sld: parts[0] || '', subdomainCount: 0, tld: '' };
  }
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  const isTwoPart = parts.length >= 3 && TWO_PART_SUFFIXES.has(lastTwo);
  const regIndex = isTwoPart ? parts.length - 3 : parts.length - 2;
  return {
    sld: parts[regIndex] || '',
    subdomainCount: Math.max(0, regIndex),
    tld: parts[parts.length - 1] || '',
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

export function extractCandidateUrls(text: string, allowBareDomain = false): Array<{ start: number; end: number; raw: string }> {
  const matches: Array<{ start: number; end: number; raw: string }> = [];
  const trimTrailing = (url: string) => url.replace(/[.,;:!?)]+$/g, '');

  for (const m of text.matchAll(URL_WITH_SCHEME_REGEX)) {
    const start = m.index ?? -1;
    if (start < 0) continue;
    const cleaned = trimTrailing(m[0]);
    if (isStandaloneWebUrl(cleaned)) matches.push({ start, end: start + cleaned.length, raw: cleaned });
  }

  if (allowBareDomain && matches.length === 0) {
    for (const m of text.matchAll(BARE_DOMAIN_REGEX)) {
      const start = m.index ?? -1;
      if (start < 0) continue;
      const cleaned = trimTrailing(m[0]);
      if (isStandaloneWebUrl(cleaned) && !/\.apk$/i.test(cleaned)) {
        matches.push({ start, end: start + cleaned.length, raw: cleaned });
      }
    }
  }

  const seen = new Set<string>();
  return matches.filter((item) => {
    const key = item.raw.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function findImpersonatedBrand(hostname: string, sld: string): OfficialBrandEntry | null {
  const tokens = hostname.split(/[.-]/).filter(Boolean);
  const dehomoglyphedSld = normalizeHomoglyphDigits(sld);
  const compactHost = normalizeHomoglyphDigits(hostname.replace(/[-.]/g, ''));

  for (const entry of OFFICIAL_BRANDS) {
    if (isOfficialHost(hostname, entry.officialDomains)) {
      return null;
    }

    if (entry.brandName === 'DANA') {
      const hasDanaToken = tokens.includes('dana') || tokens.includes('d4na');
      const hasContext = tokens.some((tok) => DANA_CONTEXT_WORDS.has(tok));
      if ((hasDanaToken && hasContext) || entry.compoundHints.some((h) => compactHost.includes(h))) {
        return entry;
      }
      continue;
    }

    if (entry.exactTokens.some((tok) => tokens.includes(tok))) {
      return entry;
    }

    if (entry.compoundHints.some((hint) => hint.length >= 5 && compactHost.includes(hint))) {
      return entry;
    }

    for (const domain of entry.officialDomains) {
      const brandCore = domain.split('.')[0];
      if (brandCore.length >= 4 && sld.length >= 4) {
        if (dehomoglyphedSld === brandCore || levenshteinDistance(dehomoglyphedSld, brandCore) <= (brandCore.length >= 6 ? 2 : 1)) {
          return entry;
        }
      }
    }
  }
  return null;
}

export function inspectSingleUrl(rawUrl: string, language: 'id' | 'en' = 'id'): UrlInspectionResult {
  const isEn = language === 'en';
  const trimmed = rawUrl.trim();
  const hasExplicitScheme = WEB_SCHEME_REGEX.test(trimmed);
  const hadInsecureHttp = /^hxx?p:\/\//i.test(trimmed);
  const parseTarget = hasExplicitScheme ? trimmed.replace(/^hxxp(s?):\/\//i, 'http$1://') : `https://${trimmed}`;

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

  const flags: UrlInspectionFlag[] = [];
  const verifiedBrand = OFFICIAL_BRANDS.find((entry) => isOfficialHost(hostname, entry.officialDomains));
  const { sld, subdomainCount, tld } = splitDomainStructure(hostname);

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

  if (EXECUTABLE_EXT_REGEX.test(pathname) || EXECUTABLE_EXT_REGEX.test(trimmed)) {
    flags.push({
      type: 'EXECUTABLE_DOWNLOAD',
      severity: 'CRITICAL',
      label: isEn ? 'Direct Executable / .APK File Link' : 'Tautan Unduhan Aplikasi / Berkas Berisiko (.APK/.EXE)',
      detail: isEn
        ? 'Points directly to an installable file outside verified app stores.'
        : 'Mengarah langsung ke berkas instalasi di luar toko aplikasi resmi.',
    });
  }

  const impersonated = findImpersonatedBrand(hostname, sld);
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

  if (SHORTENER_DOMAINS.has(hostname)) {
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

  if (hadInsecureHttp || protocol === 'http:') {
    flags.push({
      type: 'INSECURE_HTTP',
      severity: 'WARNING',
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

export function inspectUrlsInText(
  text: string,
  language: 'id' | 'en' = 'id',
  allowBareDomain = false
): UrlInspectionResult[] {
  const candidates = extractCandidateUrls(text, allowBareDomain);
  return candidates.map((item) => inspectSingleUrl(item.raw, language));
}
