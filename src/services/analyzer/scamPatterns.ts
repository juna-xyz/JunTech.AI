import { findRanges } from './textNormalizer.ts';
import type { NormalizedText, TextRange } from './textNormalizer.ts';

const ASK =
  '(?:kirim(?:kan|in)?|sebut(?:kan|in)?|baca(?:kan|in)?|balas|berikan|kasih|masuk(?:kan|in)|teruskan|infokan|minta|butuh|isi(?:kan)?|send|read|tell|reply|share|give|enter|forward|provide)';
/** What a real bank or friend never needs. "Pin lokasi" is a map marker, and a Wi-Fi password is house talk. */
const SECRET =
  '(?:[4-8]\\s*-?\\s*(?:digit|angka)|(?:kode|code)\\b[^.!?\\n]{0,25}\\b(?:sms|verifikasi|verification|keamanan|security|aktivasi)|[o0][\\s._-]*t[\\s._-]*p|(?<!(?:lokasi|location|map|drop)\\s)pin(?!\\s*(?:lokasi|location|point|poin|maps?|drop))|p\\.i\\.n|kata\\s+sandi|(?<!wi-?fi\\s)pass(?:word|code)(?!\\s*(?:nya\\s+)?wi-?fi)|cvv|(?:nomor|data)\\s+kartu|card\\s+number|(?:foto|selfie|photo)\\s+(?:ktp|id)|id\\s+(?:card\\s+)?photo|seed\\s+phrase|recovery\\s+code)';

const ASKS_FOR_SECRET = new RegExp(`\\b${ASK}\\b[^.!?\\n]{0,60}?\\b${SECRET}\\b|\\b${SECRET}\\b[^.!?\\n]{0,20}\\bberapa\\b`, 'gi');
const NEGATION = /(?:jangan|dilarang|hindari|tidak\s+(?:pernah|akan)|tanpa|never|don'?t|do\s+not|will\s+not)\s+(?:[\p{L}']+\s+){0,2}$/iu;

/** Every place where the message asks for a code or password. "Jangan berikan kode ini" is the opposite. */
export function findSecretRequests(text: NormalizedText): TextRange[] {
  return findRanges(text, ASKS_FOR_SECRET).filter(({ start }) => {
    const before = text.normalized.slice(0, text.charStart.indexOf(start));
    return !NEGATION.test(before.slice(-40));
  });
}

const KEEP_PRIVATE =
  /\b(?:jangan|never|don'?t|do\s+not)\s+(?:pernah\s+)?(?:di)?(?:berikan|bagikan|beritahu(?:kan)?|sebarkan|kasih|share|give|disclose|tell)\b|\brahasiakan\b/i;

/** A real code notice, or advice from a friend, says to keep the secret private and asks for nothing. */
export function isCodeNotice(text: NormalizedText): boolean {
  const { normalized } = text;
  const namesSecret =
    /\b(?:otp|pin|password|passcode|kata\s+sandi|cvv)\b/i.test(normalized) ||
    (/\b(?:kode|code)\b/i.test(normalized) && /(?<!\d)\d{3}[\s-]?\d{1,5}(?!\d)/.test(normalized));
  return namesSecret && KEEP_PRIVATE.test(normalized) && findSecretRequests(text).length === 0;
}

const NEW_NUMBER = /\b(?:nomor|no|number)\s+(?:hp\s+)?(?:baru|darurat|roaming|sementara)\b|\bnew\s+(?:emergency\s+|phone\s+)?number\b|\broaming\s+sim\b/i;
const MONEY_WORD = /\b(?:transfer|pinjam|kirim\s+uang|pulsa|talangan|send\s+money|lend)\b/i;
const URGENT_TRANSFER = new RegExp(
  [
    /\b(?:tolong(?:in)?|mohon|minta|bantu|bisa|boleh|please|help|can\s+you|could\s+you)\b[^.!?\n]{0,60}\btransfer\b[^!?\n]{0,90}\b(?:dulu|teman|temanku|friend|ganti(?:in)?|repay|pay\s+you\s+back|darurat)\b/,
    /\b(?:kirim\s+uang|pinjam(?:kan|in)?|transfer)\b[^.!?\n]{0,20}(?:\brp\.?\s?\d|\b\d[\d.,]*\s*(?:rb|ribu|jt|juta)\b)[^.!?\n]{0,40}\bdulu\b/,
    /\b(?:dp|uang\s+muka)\s+dulu\b|\brekening\s+pribadi\b/,
    /\bminta\s+pulsa\b/,
  ]
    .map((part) => part.source)
    .join('|'),
  'gi'
);

/** A sudden request for money, or a "new number" message that brings one. */
export function findMoneyRequests(text: NormalizedText): TextRange[] {
  const transfers = findRanges(text, URGENT_TRANSFER);
  const hasNewNumber = NEW_NUMBER.test(text.normalized) && MONEY_WORD.test(text.normalized);
  return hasNewNumber ? [...findRanges(text, NEW_NUMBER), ...transfers] : transfers;
}

export const EASY_MONEY =
  /\b(?:dijamin|pasti|guaranteed)\b[^.!?\n]{0,30}\b(?:profit|untung|cair|payout|return)\b|\btanpa\s+risiko\b|\bzero\s+risk\b|\btitip\s+dana\b|\bdeposit\s+(?:modal|awal)\b|\bactivation\s+deposit\b|\b(?:rp\.?\s?|\$\s?)?\d[\d.,]*\s*(?:ribu|rb|k)?\s*(?:\/|per\s+)\s*(?:tugas|task|like|video|ulasan|review|misi|klik)\b|\bcukup\s+(?:like|follow|subscribe)\b|\bpinjaman\b[^.!?\n]{0,40}\b(?:tanpa\s+(?:jaminan|bi)|cair)\b|\bcair\s+(?:dalam\s+)?\d+\s+menit\b/gi;

export const ACCOUNT_THREAT =
  /\b(?:akan|segera|will\s+be)\s+(?:di(?:putus|cabut|sita|bekukan|nonaktifkan|blokir)|disconnected|cut\s+off)\b[^.!?\n]{0,25}(?!\w)|\b(?:saldo|akun|rekening|account|balance)\b[^.!?\n]{0,20}\b(?:tertahan|dibekukan|on\s+hold|held)\b|\b(?:paket|kiriman|barang|parcel|package)\b[^.!?\n]{0,40}\b(?:ditahan|disita|seized)\b|\bdipidana\b|\b(?:pemutakhiran|pembaruan)\s+data\b|\b(?:klik|tekan|ketuk|click|tap|press)\b[^.!?\n]{0,50}\b(?:batalkan|refund|cancel)\b/gi;

const PRETEXT = '(?:foto|undangan|paket|resi|tagihan|tilang|surat|bukti|invitation|parcel|package|receipt|invoice|photo)';
export const FILE_BAIT = new RegExp(
  `\\b(?:buka|lihat|cek|unduh|open|view|download)\\b[^.!?\\n]{0,40}\\b(?:(?:file|berkas|lampiran|dokumen|attach(?:ed|ment))\\b[^.!?\\n]{0,30}\\b${PRETEXT}|${PRETEXT}\\b[^.!?\\n]{0,30}\\b(?:file|berkas|lampiran|attachment))\\b|\\binstal(?:l|kan)?\\s+dulu\\b|\\binstall\\s+(?:it\\s+)?first\\b`,
  'gi'
);
