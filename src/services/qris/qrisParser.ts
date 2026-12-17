import type {
  MerchantNameMatchResult,
  ParsedQrisData,
  QrInitiationMethod,
  QrisAcquirerInfo,
  QrisCriteriaCode,
} from '../../types/index.ts';
import { levenshteinDistance } from '../analyzer/urlInspector.ts';

interface TlvItem {
  tag: string;
  value: string;
}

const ACQUIRER_PREFIX_MAP: Array<{ prefix: string; name: string }> = [
  { prefix: 'ID.CO.GOPAY', name: 'GoPay' },
  { prefix: 'ID.CO.GOJEK', name: 'GoPay / Gojek' },
  { prefix: 'COM.GO-JEK', name: 'GoPay / Gojek' },
  { prefix: 'ID.DANA', name: 'DANA' },
  { prefix: 'ID.CO.OVO', name: 'OVO' },
  { prefix: 'COM.OVO', name: 'OVO' },
  { prefix: 'ID.CO.SHOPEE', name: 'ShopeePay' },
  { prefix: 'COM.AIRPAY', name: 'ShopeePay (AirPay)' },
  { prefix: 'ID.LINKAJA', name: 'LinkAja' },
  { prefix: 'ID.CO.TELKOMSEL', name: 'LinkAja / Telkomsel' },
  { prefix: 'ID.CO.BCA', name: 'Bank BCA' },
  { prefix: 'ID.CO.BRI', name: 'Bank BRI' },
  { prefix: 'ID.CO.BANKMANDIRI', name: 'Bank Mandiri' },
  { prefix: 'ID.CO.BNI', name: 'Bank BNI' },
  { prefix: 'ID.CO.BANKBSI', name: 'Bank Syariah Indonesia (BSI)' },
  { prefix: 'ID.CO.BSI', name: 'Bank Syariah Indonesia (BSI)' },
  { prefix: 'ID.CO.NOBUBANK', name: 'Bank Nobu' },
  { prefix: 'ID.CO.CIMBNIAGA', name: 'CIMB Niaga' },
  { prefix: 'ID.CO.PERMATABANK', name: 'Bank Permata' },
  { prefix: 'ID.CO.DANAMON', name: 'Bank Danamon' },
  { prefix: 'ID.CO.BTN', name: 'Bank BTN' },
  { prefix: 'ID.CO.OCBC', name: 'OCBC Indonesia' },
  { prefix: 'ID.CO.MAYBANK', name: 'Maybank Indonesia' },
  { prefix: 'ID.CO.FINPAY', name: 'Finpay / Telkom' },
  { prefix: 'ID.CO.TELKOM', name: 'Finpay / Telkom' },
  { prefix: 'ID.CO.MIDTRANS', name: 'Midtrans' },
  { prefix: 'ID.CO.XENDIT', name: 'Xendit' },
  { prefix: 'ID.CO.DOKU', name: 'DOKU' },
  { prefix: 'ID.CO.QRIS', name: 'QRIS Nasional (ASPI)' },
];

const MCC_LABEL_MAP: Record<string, { id: string; en: string }> = {
  '5812': { id: 'Restoran & Rumah Makan', en: 'Restaurants & Dining' },
  '5814': { id: 'Kafe, Kopi & Makanan Cepat Saji', en: 'Cafe, Coffee & Fast Food' },
  '5411': { id: 'Minimarket & Bahan Pangan', en: 'Grocery & Supermarket' },
  '5499': { id: 'Toko Makanan & Minuman', en: 'Food & Beverage Store' },
  '5311': { id: 'Toko Serba Ada', en: 'Department Store' },
  '5912': { id: 'Apotek & Kesehatan', en: 'Pharmacy & Health' },
  '5999': { id: 'Ritel Umum / Lainnya', en: 'General Retail / Misc.' },
  '8398': { id: 'Sosial, Donasi & Lembaga Amal', en: 'Charity, Social & Donation' },
  '8661': { id: 'Masjid & Organisasi Keagamaan', en: 'Mosque & Religious Organization' },
  '8299': { id: 'Pendidikan & Pelatihan', en: 'Education & Training' },
  '4121': { id: 'Transportasi & Taksi', en: 'Transport & Ride-Hailing' },
  '7299': { id: 'Jasa & Layanan Umum', en: 'General Services' },
  '9399': { id: 'Layanan Pemerintahan', en: 'Government Services' },
  '0000': { id: 'Tidak Ditentukan', en: 'Unspecified' },
};

const CURRENCY_MAP: Record<string, string> = {
  '360': 'IDR (Rupiah)',
  '840': 'USD (US Dollar)',
  '702': 'SGD (Singapore Dollar)',
  '458': 'MYR (Malaysian Ringgit)',
  '764': 'THB (Thai Baht)',
  '392': 'JPY (Japanese Yen)',
  '978': 'EUR (Euro)',
};

const GENERIC_MERCHANT_WORDS = new Set([
  'warung', 'toko', 'kedai', 'kafe', 'cafe', 'kopi', 'coffee', 'resto', 'restoran',
  'depot', 'rumah', 'makan', 'rm', 'masjid', 'mushola', 'musholla', 'yayasan',
  'donasi', 'infaq', 'infak', 'sedekah', 'amal', 'kasir', 'pt', 'cv', 'ud', 'tbk',
  'mart', 'minimarket', 'store', 'shop', 'official', 'id', 'indonesia',
]);

const VALID_CRITERIA = new Set<QrisCriteriaCode>(['UMI', 'UKE', 'UME', 'UBE', 'URE']);

/**
 * Computes EMVCo QRIS CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF).
 */
export function computeCrc16Ccitt(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffff;

  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Helper to append tag 63 (CRC-16) to a QRIS TLV body without tag 63.
 */
export function buildQrisPayloadWithCrc(bodyWithoutCrc: string): string {
  const withPrefix = `${bodyWithoutCrc}6304`;
  return `${withPrefix}${computeCrc16Ccitt(withPrefix)}`;
}

export function isQrisCandidate(raw: string): boolean {
  return raw.trim().startsWith('000201');
}

function parseTlvSequence(raw: string, stopAtCrc = false): { items: TlvItem[]; warnings: string[]; end: number } {
  const items: TlvItem[] = [];
  const warnings: string[] = [];
  const seenTags = new Set<string>();
  let offset = 0;

  while (offset < raw.length) {
    if (offset + 4 > raw.length) {
      warnings.push('Truncated TLV header near end of payload');
      break;
    }

    const tag = raw.slice(offset, offset + 2);
    const lenStr = raw.slice(offset + 2, offset + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) {
      warnings.push(`Invalid TLV tag/length at position ${offset}`);
      break;
    }

    if (seenTags.has(tag)) warnings.push(`Duplicate TLV tag ${tag}`);
    seenTags.add(tag);

    const len = Number.parseInt(lenStr, 10);
    const valueStart = offset + 4;
    const valueEnd = valueStart + len;

    if (valueEnd > raw.length) {
      warnings.push(`Tag ${tag} declares length ${len} exceeding payload size`);
      items.push({ tag, value: raw.slice(valueStart) });
      break;
    }

    items.push({ tag, value: raw.slice(valueStart, valueEnd) });
    offset = valueEnd;

    if (stopAtCrc && tag === '63') {
      if (offset < raw.length) {
        warnings.push('Trailing characters found after CRC tag 63');
      }
      break;
    }
  }

  return { items, warnings, end: offset };
}

function resolveAcquirerName(gui: string): string {
  const upper = gui.toUpperCase();
  for (const entry of ACQUIRER_PREFIX_MAP) {
    if (upper.startsWith(entry.prefix)) {
      return entry.name;
    }
  }
  return gui ? gui.toUpperCase() : 'Tidak Diketahui';
}

function parseCriteria(raw?: string): QrisCriteriaCode | undefined {
  if (!raw) return undefined;
  const upper = raw.trim().toUpperCase() as QrisCriteriaCode;
  return VALID_CRITERIA.has(upper) ? upper : 'UNKNOWN';
}

function formatIdrAmount(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function parseQrisPayload(raw: string): ParsedQrisData | null {
  const trimmed = raw.trim();
  if (!isQrisCandidate(trimmed)) return null;

  const { items, warnings, end } = parseTlvSequence(trimmed, true);

  const tagMap = new Map<string, string>();
  const acquirers: QrisAcquirerInfo[] = [];

  for (const item of items) {
    tagMap.set(item.tag, item.value);
    const tagNum = Number.parseInt(item.tag, 10);

    if (tagNum >= 26 && tagNum <= 45) {
      const sub = parseTlvSequence(item.value);
      warnings.push(...sub.warnings);
      const subMap = new Map(sub.items.map((s) => [s.tag, s.value]));
      const gui = subMap.get('00') || '';
      acquirers.push({
        tag: item.tag,
        gui,
        acquirerName: resolveAcquirerName(gui),
        merchantPan: subMap.get('01'),
        merchantId: subMap.get('02'),
        criteria: parseCriteria(subMap.get('03')),
      });
    }
  }

  let nmid: string | undefined;
  let criteria: QrisCriteriaCode | undefined = acquirers.find((a) => a.criteria)?.criteria;

  const tag51 = tagMap.get('51');
  if (tag51) {
    const sub51 = parseTlvSequence(tag51);
    warnings.push(...sub51.warnings);
    const subMap51 = new Map(sub51.items.map((s) => [s.tag, s.value]));
    nmid = subMap51.get('02');
    const c51 = parseCriteria(subMap51.get('03'));
    if (c51) criteria = c51;
  }

  const initRaw = tagMap.get('01');
  const initiationMethod: QrInitiationMethod =
    initRaw === '11' ? 'STATIC' : initRaw === '12' ? 'DYNAMIC' : 'UNKNOWN';

  const mcc = tagMap.get('52') || '0000';
  const mccEntry = MCC_LABEL_MAP[mcc] || {
    id: `Kode Kategori MCC ${mcc}`,
    en: `Merchant Category MCC ${mcc}`,
  };

  const currencyCode = tagMap.get('53') || '';
  const currencyLabel = CURRENCY_MAP[currencyCode] || (currencyCode ? `ISO ${currencyCode}` : '-');

  const amountRaw = tagMap.get('54');
  let transactionAmount: number | undefined;
  let transactionAmountFormatted: string | undefined;
  if (amountRaw && /^\d+(?:\.\d+)?$/.test(amountRaw)) {
    const parsedNum = Number.parseFloat(amountRaw);
    if (Number.isFinite(parsedNum) && parsedNum >= 0) {
      transactionAmount = parsedNum;
      transactionAmountFormatted =
        currencyCode === '360' ? formatIdrAmount(parsedNum) : `${currencyCode || 'CUR'} ${amountRaw}`;
    }
  }

  const merchantName = (tagMap.get('59') || '').trim();
  const merchantCity = (tagMap.get('60') || '').trim();
  const countryCode = (tagMap.get('58') || '').trim().toUpperCase();

  if (!/^\d{4}$/.test(tagMap.get('52') || '')) warnings.push('Missing or invalid merchant category');
  if (!/^\d{3}$/.test(currencyCode)) warnings.push('Missing or invalid currency');
  if (!/^[A-Z]{2}$/.test(countryCode)) warnings.push('Missing or invalid country');
  if (!merchantCity) warnings.push('Missing merchant city');
  if (!acquirers.some((a) => a.gui.trim() && (a.merchantPan?.trim() || a.merchantId?.trim())) && !nmid?.trim()) {
    warnings.push('Missing merchant account information');
  }
  if ((amountRaw !== undefined || initiationMethod === 'DYNAMIC') && !transactionAmount) {
    warnings.push('Missing or invalid transaction amount');
  }
  if (initRaw !== undefined && initiationMethod === 'UNKNOWN') warnings.push('Invalid initiation method');

  const crcDeclared = (tagMap.get('63') || '').toUpperCase();
  const crcComputed =
    items[items.length - 1]?.tag === '63' && trimmed.slice(end - 8, end - 4) === '6304'
      ? computeCrc16Ccitt(trimmed.slice(0, end - 4))
      : '';
  const crcValid = end === trimmed.length && /^[0-9A-F]{4}$/.test(crcDeclared) && crcDeclared === crcComputed;

  return {
    payloadFormatIndicator: tagMap.get('00') || '',
    initiationMethod,
    merchantName,
    merchantCity,
    postalCode: tagMap.get('61')?.trim() || undefined,
    countryCode,
    currencyCode,
    currencyLabel,
    transactionAmount,
    transactionAmountFormatted,
    mcc,
    mccLabelId: mccEntry.id,
    mccLabelEn: mccEntry.en,
    acquirers,
    nmid,
    criteria,
    crcDeclared,
    crcComputed,
    crcValid,
    parseWarnings: warnings,
  };
}

function tokenizeMerchantName(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2);
}

/**
 * Compares user-entered physical store/mosque name against QRIS Tag 59 Merchant Name.
 */
export function compareMerchantName(
  expectedStore: string,
  qrMerchantName: string,
  language: 'id' | 'en' = 'id'
): MerchantNameMatchResult {
  const isEn = language === 'en';
  const expectedClean = expectedStore.trim();
  const qrClean = qrMerchantName.trim();

  if (!expectedClean || !qrClean) {
    return {
      status: 'NONE',
      expectedName: expectedClean,
      qrMerchantName: qrClean,
      similarityScore: 0,
      headline: '',
      explanation: '',
    };
  }

  const normExp = expectedClean.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normQr = qrClean.toLowerCase().replace(/[^a-z0-9]/g, '');

  const expTokens = tokenizeMerchantName(expectedClean);
  const qrTokens = tokenizeMerchantName(qrClean);
  const expDistinct = expTokens.filter((t) => !GENERIC_MERCHANT_WORDS.has(t));
  const qrDistinct = qrTokens.filter((t) => !GENERIC_MERCHANT_WORDS.has(t));

  const checkTokens = expDistinct.length > 0 ? expDistinct : expTokens;
  const targetTokens = qrDistinct.length > 0 ? qrDistinct : qrTokens;

  let matchedCount = 0;
  for (const tok of checkTokens) {
    const exactOrNear = targetTokens.some(
      (target) =>
        target === tok ||
        (tok.length >= 4 && (target.includes(tok) || tok.includes(target))) ||
        (tok.length >= 4 && levenshteinDistance(tok, target) <= 1)
    );
    if (exactOrNear) matchedCount += 1;
  }

  const tokenRecall = checkTokens.length > 0 ? matchedCount / checkTokens.length : 0;
  const maxLen = Math.max(normExp.length, normQr.length, 1);
  const charSimilarity = 1 - levenshteinDistance(normExp, normQr) / maxLen;
  const score = Math.max(tokenRecall, charSimilarity);

  if (normExp === normQr || tokenRecall >= 0.8 || charSimilarity >= 0.78) {
    return {
      status: 'MATCH',
      expectedName: expectedClean,
      qrMerchantName: qrClean,
      similarityScore: Number(score.toFixed(2)),
      headline: isEn ? 'Merchant Name Matches Location' : 'Nama Merchant Cocok dengan Lokasi',
      explanation: isEn
        ? `QRIS merchant "${qrClean}" closely matches "${expectedClean}". Still confirm the payment amount before approving.`
        : `Nama merchant QRIS "${qrClean}" cocok dengan "${expectedClean}". Tetap pastikan nominal pembayaran sesuai sebelum konfirmasi.`,
    };
  }

  if (tokenRecall >= 0.4 || charSimilarity >= 0.48) {
    return {
      status: 'PARTIAL',
      expectedName: expectedClean,
      qrMerchantName: qrClean,
      similarityScore: Number(score.toFixed(2)),
      headline: isEn ? 'Partial Match — Confirm with Cashier' : 'Cocok Sebagian — Konfirmasi ke Kasir',
      explanation: isEn
        ? `QRIS shows "${qrClean}" while you entered "${expectedClean}". Some stores register under a legal entity or owner name—ask the cashier directly.`
        : `QRIS menampilkan "${qrClean}" sedangkan nama lokasi "${expectedClean}". Sebagian toko terdaftar atas nama badan usaha/pemilik—tanyakan langsung ke kasir.`,
    };
  }

  return {
    status: 'MISMATCH',
    expectedName: expectedClean,
    qrMerchantName: qrClean,
    similarityScore: Number(score.toFixed(2)),
    headline: isEn ? 'Merchant Name Mismatch — Possible Sticker Swap!' : 'Nama Merchant Tidak Cocok — Waspada Stiker Timpa!',
    explanation: isEn
      ? `QRIS points to "${qrClean}", which does not match "${expectedClean}". Pause payment and verify with the cashier or mosque administrator immediately.`
      : `QRIS mengarah ke "${qrClean}", berbeda jauh dari "${expectedClean}". Hentikan transaksi dan konfirmasi langsung ke kasir atau pengurus lokasi.`,
  };
}
