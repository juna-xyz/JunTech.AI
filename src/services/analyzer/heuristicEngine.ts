import type {
  AnalysisReport,
  AnalyzerInputMode,
  DetectedTactic,
  IndicatorCategory,
  ObservableIndicator,
  RiskLevel,
  SampleMessage,
  TriggerSpan,
} from '../../types/index.ts';
import { extractCandidateUrls, inspectUrlsInText } from './urlInspector.ts';

export const SAMPLE_MESSAGES_ID: SampleMessage[] = [
  {
    id: 'sample-apk',
    title: 'Kurir Paket (.APK)',
    scenarioType: 'WhatsApp Smishing',
    riskHint: 'HIGH',
    tacticTag: 'Malware .APK + Urgensi',
    preview: 'Paket tertahan, unduh LIHAT_FOTO_PAKET.apk...',
    fullText:
      'Selamat siang kak, kami dari kurir J&T Express mengabarkan paket atas nama Anda tertahan karena alamat kurang jelas. Silakan unduh dan pasang aplikasi cek resi resmi pada berkas LIHAT_FOTO_PAKET.apk berikut untuk melacak ulang paket Anda sebelum kami retur hari ini juga.',
  },
  {
    id: 'sample-bank',
    title: 'Peringatan Rekening Bank',
    scenarioType: 'SMS Phishing',
    riskHint: 'HIGH',
    tacticTag: 'Phishing URL + OTP + Panik',
    preview: 'Rekening akan dinonaktifkan dalam 1x24 jam...',
    fullText:
      'Pemberitahuan Resmi: Rekening Anda terdeteksi melakukan transaksi mencurigakan dan akan DINONAKTIFKAN dalam waktu 1x24 jam. Segera konfirmasi kepemilikan dan masukkan kode OTP Anda melalui tautan: http://bca-klik-verifikasi.xyz/login agar akun tidak diblokir permanen.',
  },
  {
    id: 'sample-hadiah',
    title: 'Undian Saldo Instan',
    scenarioType: 'Social Media Scam',
    riskHint: 'HIGH',
    tacticTag: 'Umpan Hadiah + Foto KTP',
    preview: 'Selamat! Terpilih menang saldo tunai Rp 25 juta...',
    fullText:
      'SELAMAT! Nomor WhatsApp Anda terpilih sebagai pemenang gebyar undian akhir tahun berhadiah saldo tunai Rp 25.000.000 tanpa diundi. Klaim hadiah Anda sekarang juga dengan mengirimkan foto KTP dan biaya administrasi ke admin resmi kami. Jangan beritahu siapa-siapa sebelum dana cair!',
  },
  {
    id: 'sample-safe',
    title: 'Pesan Aman (Kelompok Belajar)',
    scenarioType: 'Komunikasi Wajar',
    riskHint: 'LOW',
    tacticTag: 'Tanpa Indikator Bahaya',
    preview: 'Pengingat diskusi tugas keamanan siber sore ini...',
    fullText:
      'Halo teman-teman, mengingatkan kembali jadwal diskusi kelompok belajar mata kuliah Keamanan Siber hari ini pukul 16.00 WIB di ruang baca perpustakaan kampus. Jangan lupa bawa catatan presentasi masing-masing ya. Terima kasih!',
  },
];

export const SAMPLE_MESSAGES_EN: SampleMessage[] = [
  {
    id: 'sample-apk',
    title: 'Courier Package (.APK)',
    scenarioType: 'WhatsApp Smishing',
    riskHint: 'HIGH',
    tacticTag: 'Malicious .APK + Urgency',
    preview: 'Parcel held, install VIEW_PACKAGE_PHOTO.apk...',
    fullText:
      'Good afternoon, we from J&T Express courier inform you that your parcel is held because the street address is unclear. Please download and install the official tracking app from VIEW_PACKAGE_PHOTO.apk immediately before it is returned today.',
  },
  {
    id: 'sample-bank',
    title: 'Bank Account Alert',
    scenarioType: 'SMS Phishing',
    riskHint: 'HIGH',
    tacticTag: 'Phishing URL + OTP + Panic',
    preview: 'Account will be deactivated within 24 hours...',
    fullText:
      'Official Alert: Suspicious transaction activity was detected on your bank account and it will be DEACTIVATED within 24 hours. Confirm your identity immediately and enter your OTP code at http://bca-klik-verifikasi.xyz/login before permanent lockout.',
  },
  {
    id: 'sample-hadiah',
    title: 'Instant Cash Giveaway',
    scenarioType: 'Social Media Scam',
    riskHint: 'HIGH',
    tacticTag: 'Reward Bait + ID Harvest',
    preview: 'Congratulations! Won $2,000 cash prize...',
    fullText:
      'CONGRATULATIONS! Your WhatsApp number was selected as the winner of a $2,000 cash prize with no draw required. Claim your prize right now by sending your ID card photo and paying a small admin fee. Keep this strictly confidential until transfer!',
  },
  {
    id: 'sample-safe',
    title: 'Safe Message (Study Group)',
    scenarioType: 'Normal Conversation',
    riskHint: 'LOW',
    tacticTag: 'No Threat Indicators',
    preview: 'Reminder for campus cybersecurity study session...',
    fullText:
      'Hi everyone, quick reminder that our campus cybersecurity study group meets today at 4:00 PM in the university library reading room. Please bring your presentation notes and questions. See you there!',
  },
];

export function getSampleMessages(language: 'id' | 'en'): SampleMessage[] {
  return language === 'en' ? SAMPLE_MESSAGES_EN : SAMPLE_MESSAGES_ID;
}

export const SAMPLE_MESSAGES = SAMPLE_MESSAGES_ID;

interface NormalizedTextMapping {
  normalized: string;
  charStart: number[];
  charEnd: number[];
}

const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF\u00AD\u2060]/;

/**
 * Normalizes obfuscated text (strips zero-width chars, normalizes curly quotes and spaces)
 * while maintaining exact UTF-16 start/end index maps back to rawText.
 */
function buildNormalizedMapping(rawText: string): NormalizedTextMapping {
  const chars: string[] = [];
  const charStart: number[] = [];
  const charEnd: number[] = [];

  for (let i = 0; i < rawText.length; i += 1) {
    const ch = rawText[i];

    if (ZERO_WIDTH_REGEX.test(ch)) {
      // Extend previous character span so raw slice encompasses trailing zero-width chars
      if (charEnd.length > 0) {
        charEnd[charEnd.length - 1] = i + 1;
      }
      continue;
    }

    let mapped = ch;
    if (ch === '\u2018' || ch === '\u2019') mapped = "'";
    else if (ch === '\u201C' || ch === '\u201D') mapped = '"';
    else if (/\s/.test(ch)) mapped = ' ';

    if (mapped === ' ' && chars.length > 0 && chars[chars.length - 1] === ' ') {
      charEnd[charEnd.length - 1] = i + 1;
      continue;
    }

    chars.push(mapped);
    charStart.push(i);
    charEnd.push(i + 1);
  }

  return {
    normalized: chars.join(''),
    charStart,
    charEnd,
  };
}

function toRawRange(
  mapping: NormalizedTextMapping,
  normStart: number,
  normEnd: number,
  rawTextLength: number
): { start: number; end: number } {
  if (mapping.charStart.length === 0 || normStart >= normEnd) {
    return { start: 0, end: 0 };
  }
  const safeStartIdx = Math.max(0, Math.min(normStart, mapping.charStart.length - 1));
  const safeEndIdx = Math.max(safeStartIdx, Math.min(normEnd - 1, mapping.charEnd.length - 1));
  return {
    start: mapping.charStart[safeStartIdx],
    end: Math.min(rawTextLength, mapping.charEnd[safeEndIdx]),
  };
}

function collectRegexRanges(
  rawText: string,
  mapping: NormalizedTextMapping,
  regex: RegExp,
  trimTrailingPunct = false
): Array<{ start: number; end: number; text: string }> {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const globalRegex = new RegExp(regex.source, flags);
  const results: Array<{ start: number; end: number; text: string }> = [];

  for (const match of mapping.normalized.matchAll(globalRegex)) {
    if (match.index === undefined || !match[0]) continue;
    let normStart = match.index;
    let normEnd = match.index + match[0].length;
    let matchedNorm = match[0];

    if (trimTrailingPunct) {
      const stripped = matchedNorm.replace(/[.,;:!?)\]}]+$/, '');
      if (!stripped) continue;
      normEnd = normStart + stripped.length;
      matchedNorm = stripped;
    }

    const trimmedLeading = matchedNorm.length - matchedNorm.trimStart().length;
    const trimmedTrailing = matchedNorm.length - matchedNorm.trimEnd().length;
    normStart += trimmedLeading;
    normEnd -= trimmedTrailing;
    if (normStart >= normEnd) continue;

    const { start, end } = toRawRange(mapping, normStart, normEnd, rawText.length);
    if (start < end) {
      results.push({
        start,
        end,
        text: rawText.slice(start, end),
      });
    }
  }

  return results;
}

const SUSPICIOUS_TLD_PATTERN =
  /\.(?:xyz|top|club|click|site|ru|cfd|online|buzz|tk|ml|ga|cf|gq|icu|shop|vip|work)(?:[/?#:]|$)/i;
const BRAND_LOOKALIKE_PATTERN =
  /(?:bca-|bri-|mandiri-|bni-|bsi-|cimb-|dana-|gopay-|ovo-|shopee-|tokopedia-|lazada-|paypal-|klikbca-|subsidi-|bansos-|tilang-|dukcapil-|kemenkeu-|posindonesia-|cloudpay-)/i;
const IP_HOST_PATTERN = /^(?:https?|hxxps?):\/\/\d{1,3}(?:\.\d{1,3}){3}/i;
const SHORTENER_PATTERN =
  /^(?:https?|hxxps?):\/\/(?:www\.)?(?:bit\.ly|tinyurl\.com|s\.id|cutt\.ly|rb\.gy|t\.ly|shorturl\.at|is\.gd)\b/i;
const INSECURE_HTTP_ACTION_PATTERN =
  /^http:\/\/[^\s]*(?:login|verif|claim|daftar|secure|update|bank|refund|otp|hadiah|subsidi)/i;

interface SpanCandidate extends TriggerSpan {}

function mergeOverlappingSpans(candidates: SpanCandidate[]): TriggerSpan[] {
  const prioritized = [...candidates].sort((a, b) => {
    if (a.severity !== b.severity) {
      return a.severity === 'CRITICAL' ? -1 : 1;
    }
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: TriggerSpan[] = [];

  for (const candidate of prioritized) {
    if (candidate.start >= candidate.end) continue;
    const overlaps = accepted.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

interface IndicatorCopy {
  label: string;
  advice: string;
}

function getIndicatorCopy(
  id: string,
  lang: 'id' | 'en'
): IndicatorCopy {
  const copyMap: Record<string, { id: IndicatorCopy; en: IndicatorCopy }> = {
    'ind-urgency': {
      id: {
        label: 'Desakan Waktu & Urgensi Palsu',
        advice: 'Pelaku sengaja menciptakan tenggat waktu sempit agar Anda panik dan bertindak tanpa verifikasi.',
      },
      en: {
        label: 'Artificial Urgency & Time Pressure',
        advice: 'Attackers create artificial deadlines to trigger panic and rush decisions before verification.',
      },
    },
    'ind-credential': {
      id: {
        label: 'Permintaan Kredensial / OTP / Identitas',
        advice: 'Lembaga resmi tidak pernah meminta kode OTP, PIN, kata sandi, atau foto KTP lewat chat atau tautan.',
      },
      en: {
        label: 'Credential, OTP, or Identity Solicitation',
        advice: 'Legitimate institutions never ask for OTP codes, PINs, passwords, or ID photos via chat or links.',
      },
    },
    'ind-malicious-apk': {
      id: {
        label: 'Penyebaran Berkas Aplikasi Android (.APK)',
        advice: 'Berkas .apk dari pengirim tidak dikenal sering menyamar sebagai resi/tilang untuk mencuri SMS OTP perbankan.',
      },
      en: {
        label: 'Suspicious Android Package (.APK) Bait',
        advice: 'Unknown .apk files disguised as delivery receipts or tickets are commonly used to steal banking OTP SMS.',
      },
    },
    'ind-suspicious-domain': {
      id: {
        label: 'Tautan Domain Tidak Resmi / Phishing',
        advice: 'Domain tiruan atau ekstensi murah (.xyz, .club, .top) sering meniru portal resmi untuk mencuri data login.',
      },
      en: {
        label: 'Suspicious or Lookalike Phishing URL',
        advice: 'Lookalike domains or cheap extensions (.xyz, .club, .top) often mimic trusted portals to harvest credentials.',
      },
    },
    'ind-shortened-url': {
      id: {
        label: 'Tautan Dipersingkat (Tujuan Tersembunyi)',
        advice: 'Pemendek tautan menyembunyikan alamat web asli. Pastikan Anda memverifikasi situs resmi secara manual.',
      },
      en: {
        label: 'Shortened URL (Hidden Destination)',
        advice: 'URL shorteners hide the actual destination domain. Verify the official address independently before opening.',
      },
    },
    'ind-lure': {
      id: {
        label: 'Iming-iming Hadiah, Subsidi, atau Transfer Darurat',
        advice: 'Janji hadiah tanpa undian, subsidi instan, atau permintaan biaya admin awal adalah umpan klasik rekayasa sosial.',
      },
      en: {
        label: 'Financial Lure, Prize Bait, or Emergency Transfer',
        advice: 'Unsolicited prize claims, instant subsidies, or upfront admin fees are classic social engineering lures.',
      },
    },
    'ind-impersonation': {
      id: {
        label: 'Klaim Identitas Otoritas / Entitas Resmi',
        advice: 'Pelaku sering mencatut nama bank, kurir ekspedisi, instansi, atau rekan kerja untuk membangun kepercayaan instan.',
      },
      en: {
        label: 'Authority or Peer Identity Impersonation',
        advice: 'Scammers impersonate banks, couriers, agencies, or colleagues to manufacture instant trust.',
      },
    },
    'ind-secrecy': {
      id: {
        label: 'Desakan Kerahasiaan & Isolasi Korban',
        advice: 'Larangan bercerita kepada orang lain bertujuan mencegah keluarga atau teman menggagalkan penipuan.',
      },
      en: {
        label: 'Forced Secrecy & Victim Isolation',
        advice: 'Telling victims to keep requests secret prevents friends or family from intervening to spot the scam.',
      },
    },
    'ind-url-warning': {
      id: {
        label: 'Pola Tautan Memerlukan Kewaspadaan (HTTP / Subdomain Berlapis)',
        advice: 'Tautan memakai HTTP tanpa enkripsi atau subdomain berlapis yang perlu diverifikasi lewat situs resmi.',
      },
      en: {
        label: 'URL Structure Caution (HTTP / Deep Subdomains)',
        advice: 'The link uses unencrypted HTTP or layered subdomains; verify the root domain through official channels.',
      },
    },
  };

  return copyMap[id]?.[lang] ?? { label: id, advice: '' };
}

export function detectSocialEngineeringTactics(rawText: string): DetectedTactic[] {
  const mapping = buildNormalizedMapping(rawText.trim());
  const normalized = mapping.normalized;
  if (!normalized) return [];

  const tactics: DetectedTactic[] = [];

  const tacticUrgencyRegex =
    /\b(?:segera|dalam\s+(?:1x)?24\s+jam|1x24\s+jam|15\s+menit|hari\s+ini\s+juga|sebelum\s+diblokir|batas\s+waktu|sebelum\s+terlambat|sekarang\s+juga|menit\s+lagi|sebelum\s+kami\s+retur|sebelum\s+dibatalkan|urgent|immediately|within\s+24\s+hours|15\s+minutes|today\s+only|time\s+limit|expires\s+soon|act\s+now|right\s+now|hurry|asap|before\s+it\s+is\s+(?:returned|cancelled)|before\s+permanent\s+lockout)\b/i;
  const urgencyMatch = normalized.match(tacticUrgencyRegex);
  if (urgencyMatch) {
    tactics.push({
      type: 'URGENCY',
      titleId: 'Urgensi Waktu Palsu',
      titleEn: 'Artificial Urgency',
      matchedSnippet: urgencyMatch[0],
      explanationId:
        'Menciptakan kepanikan batas waktu semu agar korban bertindak tergesa-gesa tanpa sempat memverifikasi fakta.',
      explanationEn:
        'Creates artificial time pressure to rush the victim into impulsive action without pausing to verify facts.',
      severity: 'WARNING',
    });
  }

  const tacticAuthorityRegex =
    /\b(?:kami\s+dari\s+kurir|pihak\s+bank|kurir\s+j&t|j&t\s+express|jne|sicepat|pos\s+indonesia|kemenkeu|bpjs|polisi|surat\s+tilang|petugas\s+resmi|admin\s+resmi|layanan\s+nasabah|customer\s+service|pemberitahuan\s+resmi|nomor\s+darurat|official\s+alert|support\s+team|it\s+desk|security\s+department|tax\s+office|official\s+verification|new\s+emergency\s+number)\b/i;
  const authorityMatch = normalized.match(tacticAuthorityRegex);
  if (authorityMatch) {
    tactics.push({
      type: 'AUTHORITY_IMPERSONATION',
      titleId: 'Peniruan Otoritas / Identitas',
      titleEn: 'Authority Impersonation',
      matchedSnippet: authorityMatch[0],
      explanationId:
        'Mencatut nama bank, kurir logistik, instansi pemerintah, atau rekan kerja untuk memancing kepatuhan instan.',
      explanationEn:
        'Impersonates banks, courier services, government agencies, or colleagues to manufacture unearned trust.',
      severity: 'CRITICAL',
    });
  }

  const tacticFearRegex =
    /\b(?:diblokir|dinonaktifkan|terkunci\s+permanen|dibekukan|ancaman|sanksi|denda|penjara|hukum\s+pidana|disita|peringatan\s+keras|pelanggaran\s+hukum|transaksi\s+mencurigakan|blocked|deactivated|frozen|permanently\s+suspended|permanent\s+lockout|legal\s+action|penalty|arrest|violation|unrecognized\s+device|suspicious\s+(?:activity|transaction)|unauthorized\s+access)\b/i;
  const fearMatch = normalized.match(tacticFearRegex);
  if (fearMatch) {
    tactics.push({
      type: 'FEAR',
      titleId: 'Intimidasi & Rasa Takut',
      titleEn: 'Fear & Panic Pressure',
      matchedSnippet: fearMatch[0],
      explanationId:
        'Menakut-nakuti korban dengan ancaman pemblokiran akun, kerugian finansial, atau sanksi hukum untuk melumpuhkan nalar kritis.',
      explanationEn:
        'Threatens account suspension, financial loss, or legal consequences to overwhelm critical reasoning.',
      severity: 'CRITICAL',
    });
  }

  const tacticRewardRegex =
    /\b(?:selamat\b[^.!?\n]{0,40}\b(?:menang|terpilih)|hadiah\s+(?:rp|tunai|uang|apresiasi)|saldo\s+(?:tunai|rp|gratis|subsidi)|klaim\s+hadiah|tanpa\s+diundi|pemenang\s+(?:gebyar\s+)?undian|dana\s+subsidi|bansos|bonus\s+saldo|voucher\s+gratis|gebyar\s+undian|congratulations|you\s+won|cash\s+prize|claim\s+your\s+prize|no\s+draw\s+required|lottery\s+winner|free\s+bonus|giveaway|exclusive\s+reward)\b/i;
  const rewardMatch = normalized.match(tacticRewardRegex);
  if (rewardMatch) {
    tactics.push({
      type: 'REWARD_BAIT',
      titleId: 'Umpan Hadiah & Saldo Semu',
      titleEn: 'Reward Bait',
      matchedSnippet: rewardMatch[0],
      explanationId:
        'Memancing euforia lewat janji dana tunai atau subsidi tanpa undian agar korban mengabaikan tanda bahaya.',
      explanationEn:
        'Dangles cash prizes, giveaways, or unearned funds to induce excitement and lower vigilance.',
      severity: 'WARNING',
    });
  }

  const tacticSecrecyRegex =
    /\b(?:jangan\s+beritahu|jangan\s+sebarkan|kode\s+rahasia|hanya\s+untuk\s+anda|jangan\s+dibagikan|bersifat\s+rahasia|tutup\s+rapat|jangan\s+bicara\s+ke\s+orang\s+lain|jangan\s+bilang\s+siapa-?siapa|hanya\s+antara\s+kita|do\s+not\s+share|keep\s+(?:it\s+)?secret|do\s+not\s+disclose|strictly\s+confidential|for\s+your\s+eyes\s+only|private\s+code|do\s+not\s+tell\s+anyone|keep\s+this\s+between\s+us)\b/i;
  const secrecyMatch = normalized.match(tacticSecrecyRegex);
  if (secrecyMatch) {
    tactics.push({
      type: 'SECRECY',
      titleId: 'Isolasi & Kerahasiaan Paksa',
      titleEn: 'Secrecy & Isolation',
      matchedSnippet: secrecyMatch[0],
      explanationId:
        'Melarang korban berdiskusi dengan keluarga atau pihak lain agar penipuan tidak terbongkar lebih awal.',
      explanationEn:
        'Enforces secrecy or discourages consulting others so family and peers cannot intervene in time.',
      severity: 'CRITICAL',
    });
  }

  return tactics;
}

export function analyzeMessageLocally(
  rawText: string,
  language: 'id' | 'en' = 'id',
  options?: { mode?: AnalyzerInputMode }
): AnalysisReport {
  const trimmed = rawText.trim();
  const mapping = buildNormalizedMapping(trimmed);
  const detectedIndicators: ObservableIndicator[] = [];
  const spanCandidates: SpanCandidate[] = [];
  const allowBareUrl = options?.mode === 'url';

  const registerIndicator = (
    id: string,
    category: IndicatorCategory,
    severity: 'WARNING' | 'CRITICAL',
    ranges: Array<{ start: number; end: number; text: string }>
  ) => {
    if (ranges.length === 0) return;
    const copy = getIndicatorCopy(id, language);
    detectedIndicators.push({
      id,
      category,
      label: copy.label,
      detectedSnippet: ranges[0].text,
      severity,
      educationalAdvice: copy.advice,
    });
    for (const range of ranges) {
      spanCandidates.push({
        start: range.start,
        end: range.end,
        text: range.text,
        indicatorId: id,
        category,
        severity,
        label: copy.label,
        educationalAdvice: copy.advice,
      });
    }
  };

  // 1. Urgency & Time Coercion
  const urgencyRegex =
    /\b(?:segera|dalam\s+(?:waktu\s+)?(?:1x)?24\s+jam|1x24\s+jam|15\s+menit|hari\s+ini\s+juga|sebelum\s+diblokir|diblokir\s+permanen|dinonaktifkan|terkunci\s+permanen|batas\s+waktu|sebelum\s+terlambat|sekarang\s+juga|sebelum\s+kami\s+retur|sebelum\s+dibatalkan|mendesak\s+banget|urgent|immediately|within\s+24\s+hours|15\s+minutes|today\s+only|before\s+it\s+is\s+(?:returned|cancelled)|before\s+permanent\s+(?:lockout|restriction)|permanently\s+suspended|deactivated|expires\s+soon|act\s+now|right\s+now|hurry|asap)\b/gi;
  const urgencyRanges = collectRegexRanges(trimmed, mapping, urgencyRegex);
  registerIndicator('ind-urgency', 'URGENCY', 'WARNING', urgencyRanges);

  // 2. Credential / OTP / Identity Solicitation (word-boundary safe)
  const credentialRegex =
    /\b(?:kode\s+otp|o[\s._-]*t[\s._-]*p|otp|kode\s+pin|pin\s+(?:atm|rekening|kartu|bank|anda|transaksi|m-?banking|akun)|masukkan\s+pin|enter\s+(?:your\s+)?pin|p\.i\.n|kata\s+sandi|password|passcode|cvv|3\s+digit\s+kartu|nomor\s+kartu(?:\s+atm)?|foto\s+ktp|selfie\s+ktp|nik\s+ktp|nomor\s+rekening|verifikasi\s+data|kode\s+verifikasi|verification\s+code|one-time\s+password|id\s+card\s+photo|id\s+photo|bank\s+account\s+number|credit\s+card\s+number|seed\s+phrase|recovery\s+code)\b/gi;
  const credentialRanges = collectRegexRanges(trimmed, mapping, credentialRegex);
  registerIndicator('ind-credential', 'CREDENTIAL', 'CRITICAL', credentialRanges);

  // 3a. Malicious .APK attachments / bait phrases
  const apkRegex =
    /(?:[a-z0-9._-]+\.apk\b|\b(?:unduh\s+(?:dan\s+pasang\s+)?aplikasi|pasang\s+aplikasi|download\s+and\s+install|install\s+the\s+official\s+tracking\s+app|surat_tilang|foto_paket|dokumen_resi|surat_resi)\b)/gi;
  const apkRanges = collectRegexRanges(trimmed, mapping, apkRegex);
  registerIndicator('ind-malicious-apk', 'MALICIOUS_LINK', 'CRITICAL', apkRanges);

  // 3b. Extract & Deep-Inspect URLs safely (never visited or fetched)
  const urlRegex = /(?:https?|hxxps?):\/\/[^\s<>"')\]]+/gi;
  let allUrlRanges = collectRegexRanges(trimmed, mapping, urlRegex, true);
  if (allowBareUrl && allUrlRanges.length === 0) {
    allUrlRanges = extractCandidateUrls(trimmed, true).map((item) => ({
      start: item.start,
      end: item.end,
      text: trimmed.slice(item.start, item.end),
    }));
  }

  const urlInspections = allUrlRanges.map((urlRange) => {
    const cleanCandidate = urlRange.text.replace(/[\u200B-\u200D\uFEFF\u00AD\u2060]/g, '');
    return inspectUrlsInText(cleanCandidate, language, true)[0];
  }).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const suspiciousUrlRanges: Array<{ start: number; end: number; text: string }> = [];
  const shortenerUrlRanges: Array<{ start: number; end: number; text: string }> = [];
  const warningUrlRanges: Array<{ start: number; end: number; text: string }> = [];

  allUrlRanges.forEach((urlRange, idx) => {
    const inspection = urlInspections[idx];
    const normalizedCandidate = urlRange.text
      .replace(/[\u200B-\u200D\uFEFF\u00AD\u2060]/g, '')
      .replace(/^hxxps?/i, 'https');

    if (inspection?.riskLevel === 'HIGH') {
      suspiciousUrlRanges.push(urlRange);
    } else if (inspection?.flags.some((f) => f.type === 'URL_SHORTENER') || SHORTENER_PATTERN.test(normalizedCandidate)) {
      shortenerUrlRanges.push(urlRange);
    } else if (
      SUSPICIOUS_TLD_PATTERN.test(normalizedCandidate) ||
      BRAND_LOOKALIKE_PATTERN.test(normalizedCandidate) ||
      IP_HOST_PATTERN.test(normalizedCandidate) ||
      INSECURE_HTTP_ACTION_PATTERN.test(urlRange.text)
    ) {
      suspiciousUrlRanges.push(urlRange);
    } else if (inspection?.riskLevel === 'MEDIUM') {
      warningUrlRanges.push(urlRange);
    }
  });

  registerIndicator('ind-suspicious-domain', 'MALICIOUS_LINK', 'CRITICAL', suspiciousUrlRanges);
  registerIndicator('ind-shortened-url', 'MALICIOUS_LINK', 'WARNING', shortenerUrlRanges);
  registerIndicator('ind-url-warning', 'MALICIOUS_LINK', 'WARNING', warningUrlRanges);

  // 4. Financial Lure / Advance-Fee / Emergency Transfer Scam
  const lureRegex =
    /\b(?:selamat\b[^.!?\n]{0,40}\b(?:menang|terpilih)|hadiah\s+(?:rp|tunai|uang|apresiasi)|saldo\s+(?:tunai|rp|gratis|subsidi)|klaim\s+hadiah|tanpa\s+diundi|pemenang\s+(?:gebyar\s+)?undian|dana\s+subsidi|bansos|biaya\s+administrasi|pinjam\s+transfer|transfer\s+dulu|dana\s+talangan|congratulations|cash\s+prize|claim\s+your\s+prize|no\s+draw\s+required|admin\s+fee|spot\s+me\s+a\s+[^.!?\n]{0,20}transfer|free\s+bonus|giveaway)\b/gi;
  const lureRanges = collectRegexRanges(trimmed, mapping, lureRegex);
  registerIndicator('ind-lure', 'FINANCIAL_LURE', 'WARNING', lureRanges);

  // 5. Authority / Peer Impersonation
  const explicitImpersonationRegex =
    /\b(?:kami\s+dari\s+kurir|pihak\s+bank|pemberitahuan\s+resmi|admin\s+resmi|petugas\s+resmi|nomor\s+darurat|layanan\s+nasabah|customer\s+service|official\s+alert|new\s+emergency\s+number|support\s+team|security\s+department)\b/gi;
  const brandEntityRegex =
    /\b(?:j&t\s+express|jne|sicepat|pos\s+indonesia|kemenkeu|bpjs|dukcapil|surat\s+tilang|bank-alert|bca|bri|mandiri|bni)\b/gi;

  const explicitImpRanges = collectRegexRanges(trimmed, mapping, explicitImpersonationRegex);
  const brandImpRanges = collectRegexRanges(trimmed, mapping, brandEntityRegex);
  const hasOtherSignal = detectedIndicators.length > 0;

  if (explicitImpRanges.length > 0 || (brandImpRanges.length > 0 && hasOtherSignal)) {
    const combinedImpRanges = [...explicitImpRanges, ...brandImpRanges];
    registerIndicator('ind-impersonation', 'IMPERSONATION', 'WARNING', combinedImpRanges);
  }

  // 6. Secrecy & Isolation
  const secrecyRegex =
    /\b(?:jangan\s+beritahu|jangan\s+sebarkan|kode\s+rahasia|hanya\s+untuk\s+anda|jangan\s+dibagikan|bersifat\s+rahasia|tutup\s+rapat|jangan\s+bicara\s+ke\s+orang\s+lain|jangan\s+bilang\s+siapa-?siapa|hanya\s+antara\s+kita|do\s+not\s+share|keep\s+(?:it\s+)?secret|do\s+not\s+disclose|strictly\s+confidential|for\s+your\s+eyes\s+only|do\s+not\s+tell\s+anyone|keep\s+this\s+between\s+us)\b/gi;
  const secrecyRanges = collectRegexRanges(trimmed, mapping, secrecyRegex);
  registerIndicator('ind-secrecy', 'SECRECY', 'CRITICAL', secrecyRanges);

  // Psychological tactics (synchronized with raw text)
  const detectedTactics = detectSocialEngineeringTactics(trimmed);
  const triggerSpans = mergeOverlappingSpans(spanCandidates);

  // Qualitative Risk Classification (no fabricated numerical confidence scores)
  const criticalCount = detectedIndicators.filter((i) => i.severity === 'CRITICAL').length;
  const totalIndicators = detectedIndicators.length;
  const criticalTactics = detectedTactics.filter((t) => t.severity === 'CRITICAL').length;

  let riskLevel: RiskLevel = 'LOW';
  if (criticalCount >= 1 || totalIndicators >= 3 || (totalIndicators >= 1 && criticalTactics >= 2)) {
    riskLevel = 'HIGH';
  } else if (totalIndicators >= 1 || detectedTactics.length >= 1) {
    riskLevel = 'MEDIUM';
  }

  const isEn = language === 'en';
  let summaryHeading: string;
  let explanation: string;
  const safeNextSteps: string[] = [];

  if (riskLevel === 'HIGH') {
    summaryHeading = isEn
      ? 'High-Risk Manipulation Signals Detected'
      : 'Terdeteksi Sinyal Manipulasi Risiko Tinggi';
    explanation = isEn
      ? 'This message contains high-severity social engineering signals such as credential/OTP requests, suspicious links, malicious .APK payloads, or forced secrecy. Treat it as unsafe until verified independently.'
      : 'Pesan ini memuat sinyal manipulasi berisiko tinggi seperti permintaan OTP/KTP, tautan mencurigakan, ajakan memasang berkas .APK, atau isolasi rahasia. Anggap pesan tidak aman sampai terverifikasi lewat kanal resmi.';
    safeNextSteps.push(
      isEn
        ? 'DO NOT click any links or download/install attached files (.APK).'
        : 'JANGAN KLIK tautan atau mengunduh maupun memasang berkas lampiran (.APK).'
    );
    safeNextSteps.push(
      isEn
        ? 'NEVER share OTP codes, PINs, passwords, or ID card photos via chat.'
        : 'JANGAN PERNAH membagikan kode OTP, PIN, kata sandi, atau foto KTP melalui pesan singkat.'
    );
    safeNextSteps.push(
      isEn
        ? 'Block the sender and report the message inside your messaging app.'
        : 'Blokir nomor pengirim dan laporkan sebagai spam/penipuan di aplikasi perpesanan Anda.'
    );
    safeNextSteps.push(
      isEn
        ? 'If a bank or courier is claimed, verify manually via the official app or the hotline on your bank card.'
        : 'Jika mengatasnamakan bank atau ekspedisi, cek langsung lewat aplikasi resmi atau call center di balik kartu ATM Anda.'
    );
  } else if (riskLevel === 'MEDIUM') {
    summaryHeading = isEn
      ? 'Suspicious Patterns Requiring Caution (Medium Risk)'
      : 'Pola Mencurigakan Perlu Diwaspadai (Risiko Sedang)';
    explanation = isEn
      ? 'Some patterns commonly seen in social engineering—such as artificial time pressure, shortened links, or unverified claims—were identified. Pause and verify through a separate official channel.'
      : 'Ditemukan beberapa tanda yang sering muncul pada rekayasa sosial, seperti desakan waktu, pemendek tautan, atau klaim hadiah. Tahan respons Anda dan lakukan konfirmasi terpisah.';
    safeNextSteps.push(
      isEn
        ? 'Do not rush to comply with urgent deadlines stated in the message.'
        : 'Jangan terburu-buru mengikuti batas waktu mendadak yang tertera dalam pesan.'
    );
    safeNextSteps.push(
      isEn
        ? 'Type the official website address manually in your browser instead of tapping embedded links.'
        : 'Ketik alamat situs resmi secara manual di peramban alih-alih mengetuk tautan di dalam pesan.'
    );
    safeNextSteps.push(
      isEn
        ? 'Confirm directly with the person or organization using a previously trusted phone number.'
        : 'Konfirmasi langsung kepada pihak terkait lewat nomor kontak lama yang sudah Anda kenal.'
    );
  } else {
    summaryHeading = isEn
      ? 'No Common Threat Patterns Found (Estimated Low Risk)'
      : 'Tidak Terdeteksi Pola Ancaman Umum (Estimasi Risiko Rendah)';
    explanation = isEn
      ? 'Local heuristic checks did not find common red flags like urgency pressure, OTP/credential solicitation, .APK baits, or lookalike phishing URLs. Still remain cautious of unexpected context.'
      : 'Pemindaian heuristik lokal tidak menemukan indikator umum seperti desakan panik, permintaan OTP/sandi, berkas .APK, atau tautan domain mencurigakan. Namun tetap cermati identitas pengirimnya.';
    safeNextSteps.push(
      isEn
        ? 'Confirm the sender identity matches a familiar contact or official domain.'
        : 'Pastikan identitas pengirim sesuai dengan kontak atau domain resmi yang Anda kenal.'
    );
    safeNextSteps.push(
      isEn
        ? 'Remain cautious before sharing personal information or opening unexpected attachments.'
        : 'Tetap berhati-hati sebelum membagikan data pribadi atau membuka lampiran yang tidak Anda harapkan.'
    );
  }

  const detectionBoundaryNote = isEn
    ? 'Detection boundary: This result is an educational risk estimate based on deterministic text rules, not an absolute guarantee of safety or fraud.'
    : 'Batasan deteksi: Hasil analisis ini adalah estimasi edukatif berbasis aturan teks deterministik, bukan jaminan keamanan atau pembuktian mutlak.';

  const formattedTime = new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    riskLevel,
    summaryHeading,
    explanation,
    detectedIndicators,
    detectedTactics,
    triggerSpans,
    urlInspections,
    safeNextSteps,
    detectionBoundaryNote,
    analyzedAt: isEn ? formattedTime : `${formattedTime} WIB`,
    language,
    detectedUrlCount: Math.max(allUrlRanges.length, urlInspections.length),
    engineSource: 'LOCAL_HEURISTIC',
  };
}
