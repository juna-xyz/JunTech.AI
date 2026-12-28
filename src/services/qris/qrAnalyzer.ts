import type {
  DangerousSchemeInfo,
  QrInspectionReport,
  QrisFlag,
  RiskLevel,
} from '../../types/index.ts';
import { analyzeMessageLocally } from '../analyzer/heuristicEngine.ts';
import { inspectSingleUrl, isStandaloneWebUrl } from '../analyzer/urlInspector.ts';
import { isQrisCandidate, parseQrisPayload } from './qrisParser.ts';

interface SchemeRule {
  pattern: RegExp;
  scheme: string;
  severity: 'WARNING' | 'CRITICAL';
  categoryId: string;
  categoryEn: string;
  riskLabelId: string;
  riskLabelEn: string;
  explanationId: string;
  explanationEn: string;
}

const DANGEROUS_SCHEME_RULES: SchemeRule[] = [
  {
    pattern: /^(?:javascript|vbscript|blob):/i,
    scheme: 'javascript:',
    severity: 'CRITICAL',
    categoryId: 'Skrip Berbahaya (JavaScript URI)',
    categoryEn: 'Executable Script (JavaScript URI)',
    riskLabelId: 'Upaya Eksekusi Skrip',
    riskLabelEn: 'Script Execution Attempt',
    explanationId:
      'QR ini memuat kode skrip (javascript:), bukan QRIS pembayaran. Jangan pernah menyalin atau menjalankan isi QR ini di peramban.',
    explanationEn:
      'This QR embeds executable script code (javascript:), not a payment QRIS. Never paste or run it in a browser.',
  },
  {
    pattern: /^data:[\w.+/-]*[;,]/i,
    scheme: 'data:',
    severity: 'CRITICAL',
    categoryId: 'Muatan Data Tertanam (Data URI)',
    categoryEn: 'Embedded Payload (Data URI)',
    riskLabelId: 'Muatan HTML/Skrip Tersembunyi',
    riskLabelEn: 'Hidden HTML/Script Payload',
    explanationId:
      'QR memakai skema data: yang sering digunakan untuk menyelipkan halaman login palsu tanpa alamat domain jelas.',
    explanationEn:
      'Uses a data: URI scheme often abused to render spoofed login pages without a visible domain.',
  },
  {
    // No space after the colon, so a note such as "File: laporan.pdf" stays plain text.
    pattern: /^(?:intent|android-app|market|itms|itms-appss?|itms-services|ms-appinstaller|file|content):(?=\S)/i,
    scheme: 'intent://',
    severity: 'CRITICAL',
    categoryId: 'Pemicu Aplikasi / Deep Link (Intent)',
    categoryEn: 'App Deep Link / Intent Trigger',
    riskLabelId: 'Membuka Aplikasi / Unduhan Otomatis',
    riskLabelEn: 'Forced App Launch / Download',
    explanationId:
      'QR ini dirancang memicu aplikasi tertentu atau mengarahkan instalasi aplikasi secara langsung di ponsel. QRIS resmi tidak pernah memakai skema intent://.',
    explanationEn:
      'Designed to launch a specific app or trigger an install directly on your phone. Legitimate QRIS never uses intent:// links.',
  },
  {
    pattern: /^wifi:/i,
    scheme: 'WIFI:',
    severity: 'WARNING',
    categoryId: 'Konfigurasi Koneksi Wi-Fi Otomatis',
    categoryEn: 'Auto-Connect Wi-Fi Configuration',
    riskLabelId: 'Risiko Jaringan Wi-Fi Palsu (Evil Twin)',
    riskLabelEn: 'Rogue Wi-Fi Network Risk (Evil Twin)',
    explanationId:
      'Memindai QR Wi-Fi dari sumber tak dikenal dapat menyambungkan ponsel ke hotspot palsu yang menyadap lalu lintas atau memunculkan halaman login jebakan.',
    explanationEn:
      'Scanning an untrusted Wi-Fi QR can connect your phone to a rogue hotspot capable of traffic interception or fake captive portals.',
  },
  {
    pattern: /^(?:smsto|sms|mmsto|mms):/i,
    scheme: 'SMSTO:',
    severity: 'WARNING',
    categoryId: 'Pemicu Pengiriman SMS Otomatis',
    categoryEn: 'Pre-filled SMS Trigger',
    riskLabelId: 'Pengiriman SMS ke Nomor Tak Dikenal',
    riskLabelEn: 'Unsolicited SMS Dispatch',
    explanationId:
      'QR ini mencoba menyiapkan SMS otomatis ke nomor tertentu. Modus ini bisa dipakai untuk mengirim kode aktivasi atau layanan berbayar tanpa sadar.',
    explanationEn:
      'Attempts to compose an SMS to a preset number, which can be abused to trigger premium services or unauthorized activations.',
  },
  {
    pattern: /^(?:tel|telprompt|facetime|facetime-audio):/i,
    scheme: 'tel:',
    severity: 'WARNING',
    categoryId: 'Pemicu Panggilan Telepon',
    categoryEn: 'Direct Phone Call Trigger',
    riskLabelId: 'Panggilan ke Nomor Tidak Terverifikasi',
    riskLabelEn: 'Call to Unverified Number',
    explanationId:
      'QR ini memicu panggilan telepon langsung. Penipu sering menempel QR panggilan call center palsu di ATM atau tempat umum.',
    explanationEn:
      'Triggers a direct phone call. Scammers often place fake support-hotline QR stickers near ATMs and public kiosks.',
  },
  {
    pattern: /^(?:upi|bitcoin|ethereum):/i,
    scheme: 'payment-uri:',
    severity: 'WARNING',
    categoryId: 'Tautan Transfer Non-QRIS',
    categoryEn: 'Non-QRIS Payment URI',
    riskLabelId: 'Permintaan Pembayaran Kripto / Non-QRIS',
    riskLabelEn: 'Crypto / Non-QRIS Payment Request',
    explanationId:
      'QR ini bukan standar QRIS Bank Indonesia (EMVCo), melainkan permintaan transfer langsung ke dompet kripto atau sistem luar negeri.',
    explanationEn:
      'Not an Indonesian EMVCo QRIS code—this triggers a direct cryptocurrency or foreign payment transfer request.',
  },
  {
    pattern: /^(?!https?:|hxxps?:)[a-z][a-z0-9+.-]*:\/\//i,
    scheme: 'app://',
    severity: 'WARNING',
    categoryId: 'Pembuka Aplikasi Lain',
    categoryEn: 'Opens Another App',
    riskLabelId: 'Perintah untuk Aplikasi di Ponsel',
    riskLabelEn: 'Command for an App on Your Phone',
    explanationId:
      'QR ini membuka aplikasi lain di ponsel, bukan pembayaran QRIS. Isinya bisa langsung menulis pesan, menautkan perangkat, atau menambah akun.',
    explanationEn:
      'This QR opens another app on your phone, not a QRIS payment. It can write a message, link a device, or add an account right away.',
  },
];

function sanitizePreview(raw: string, maxLen = 220): string {
  const cleaned = raw.replace(/[\x00-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen)}…`;
}

function getBoundaryNote(language: 'id' | 'en'): string {
  return language === 'en'
    ? 'Offline indicator-based inspection only. JunTech.AI decodes structure and observable warning cues locally—it cannot verify merchant registration with Bank Indonesia or guarantee 100% safety.'
    : 'Inspeksi offline berbasis indikator struktur saja. JunTech.AI membaca data QR secara lokal—bukan sistem verifikasi rekening Bank Indonesia dan tidak menjamin keamanan mutlak.';
}

export function analyzeQrPayload(rawPayload: string, language: 'id' | 'en' = 'id'): QrInspectionReport {
  const isEn = language === 'en';
  const trimmed = rawPayload.trim();
  const analyzedAt = new Date().toISOString();

  // 1. EMVCo QRIS inspection
  if (isQrisCandidate(trimmed)) {
    const parsed = parseQrisPayload(trimmed);
    if (parsed) {
      const flags: QrisFlag[] = [];

      if (!parsed.crcValid) {
        flags.push({
          id: 'qris-invalid-crc',
          severity: 'CRITICAL',
          label: isEn ? 'Invalid CRC-16 Integrity Checksum' : 'Checksum CRC-16 Tidak Valid (Rusak / Dimodifikasi)',
          detail: isEn
            ? 'The QRIS must end with a CRC-16 tag whose value matches the computed checksum.'
            : 'Data QRIS harus berakhir dengan tag CRC-16 yang nilainya cocok dengan hasil perhitungan checksum.',
        });
      }

      if (parsed.parseWarnings.length > 0) {
        flags.push({
          id: 'qris-invalid-structure',
          severity: 'CRITICAL',
          label: isEn ? 'Incomplete or Malformed QRIS Data' : 'Data QRIS Tidak Lengkap atau Rusak',
          detail: isEn
            ? 'Required payment fields are missing or invalid, or the payload contains malformed, duplicate, or trailing data.'
            : 'Kolom pembayaran wajib tidak lengkap atau tidak valid, atau muatan QRIS memuat data rusak, duplikat, atau tambahan di akhir.',
        });
      }

      if (!parsed.merchantName) {
        flags.push({
          id: 'qris-missing-merchant',
          severity: 'CRITICAL',
          label: isEn ? 'Missing Merchant Name (Tag 59)' : 'Nama Merchant Kosong (Tag 59)',
          detail: isEn
            ? 'Valid QRIS stickers must declare a merchant name. Do not transfer funds to an unnamed QRIS.'
            : 'QRIS standar wajib mencantumkan nama merchant. Jangan lakukan pembayaran jika nama penerima kosong.',
        });
      }

      if (parsed.countryCode && parsed.countryCode !== 'ID') {
        flags.push({
          id: 'qris-non-id-country',
          severity: 'WARNING',
          label: isEn ? 'Non-Indonesian Country Code' : 'Kode Negara Bukan Indonesia',
          detail: isEn
            ? 'Expected "ID" for domestic Indonesian QRIS. Confirm if you intentionally scanned a cross-border QR.'
            : 'QRIS domestik semestinya berkode negara "ID". Pastikan Anda memang berniat bertransaksi lintas negara.',
        });
      }

      if (parsed.currencyCode && parsed.currencyCode !== '360') {
        flags.push({
          id: 'qris-non-idr-currency',
          severity: 'WARNING',
          label: isEn ? 'Non-IDR Currency' : 'Mata Uang Bukan Rupiah',
          detail: isEn
            ? 'Standard Indonesian QRIS uses ISO 4217 currency code 360 (IDR).'
            : 'QRIS Indonesia menggunakan kode mata uang 360 (IDR). Periksa kembali sebelum membayar.',
        });
      }

      if (parsed.extraFee) {
        flags.push({
          id: 'qris-extra-fee',
          severity: 'WARNING',
          label: isEn ? `Adds a Fee of ${parsed.extraFee}` : `Menambah Biaya ${parsed.extraFee}`,
          detail: isEn
            ? 'This QRIS adds a fee on top of the price. Ask the cashier what it is for before you pay.'
            : 'QRIS ini menambahkan biaya di luar harga belanja. Tanyakan ke kasir untuk apa biaya itu sebelum membayar.',
        });
      }

      if (parsed.initiationMethod === 'DYNAMIC' && parsed.transactionAmount === undefined) {
        flags.push({
          id: 'qris-dynamic-no-amount',
          severity: 'WARNING',
          label: isEn ? 'Single-Use QRIS Without an Amount' : 'QRIS Sekali Pakai Tanpa Nominal',
          detail: isEn
            ? 'A QRIS made for one transaction normally carries the total. Ask the cashier for the amount and check it in your app.'
            : 'QRIS yang dibuat per transaksi biasanya sudah memuat total. Tanyakan nominalnya ke kasir dan cek di aplikasi Anda.',
        });
      }

      // A QRIS that leaves out tag 01 works like a printed sticker too.
      if (parsed.initiationMethod !== 'DYNAMIC' && parsed.transactionAmount !== undefined) {
        flags.push({
          id: 'qris-static-fixed-amount',
          severity: 'WARNING',
          label: isEn
            ? 'Static QRIS Contains a Pre-Filled Amount'
            : 'QRIS Statis Memuat Nominal Terkunci',
          detail: isEn
            ? 'Printed static QRIS stickers usually let buyers type the amount manually. A pre-filled amount on a static sticker can be abused to overcharge unsuspecting victims.'
            : 'Stiker QRIS statis umumnya meminta pembeli mengetik nominal sendiri. Nominal yang sudah terkunci pada stiker statis perlu dicurigai dan dikonfirmasi ke kasir.',
        });
      }

      if (parsed.acquirers.length === 0 && !parsed.nmid) {
        flags.push({
          id: 'qris-missing-acquirer',
          severity: 'WARNING',
          label: isEn ? 'No Acquirer / PJSP Identity Found' : 'Identitas PJSP / Penyelenggara Tidak Terbaca',
          detail: isEn
            ? 'Standard QRIS payloads include acquirer tags (26–45) or National Merchant ID (Tag 51).'
            : 'QRIS standar memuat data penyelenggara (Tag 26–45) atau NMID (Tag 51).',
        });
      }

      if (parsed.initiationMethod === 'STATIC') {
        flags.push({
          id: 'qris-static-sticker-note',
          severity: 'INFO',
          label: isEn ? 'Static QRIS (Printed Sticker Format)' : 'QRIS Statis (Format Stiker Cetak)',
          detail: isEn
            ? 'Static stickers are the primary target of physical overlay scams ("stiker timpa"). Always match Merchant Name & City with the store/mosque sign.'
            : 'Stiker cetak rentan ditimpa stiker palsu (modus stiker timpa). Selalu cocokkan Nama Merchant & Kota dengan papan nama toko/masjid.',
        });
      } else if (parsed.initiationMethod === 'DYNAMIC') {
        flags.push({
          id: 'qris-dynamic-pos-note',
          severity: 'INFO',
          label: isEn ? 'Dynamic QRIS (Single-Transaction / POS)' : 'QRIS Dinamis (Layar Kasir / Sekali Pakai)',
          detail: isEn
            ? 'Generated per transaction, typically carrying a specific invoice amount. Still verify merchant name and total before confirming.'
            : 'Dibuat khusus per transaksi dan biasanya memuat nominal tagihan. Tetap cocokkan nama toko dan total bayar.',
        });
      }

      const hasCrit = flags.some((f) => f.severity === 'CRITICAL');
      const hasWarn = flags.some((f) => f.severity === 'WARNING');
      const riskLevel: RiskLevel = hasCrit ? 'HIGH' : hasWarn ? 'MEDIUM' : 'LOW';

      return {
        payloadType: 'QRIS_EMVCO',
        rawLength: trimmed.length,
        safePreview: sanitizePreview(trimmed, 120),
        riskLevel,
        summaryHeading: hasCrit
          ? isEn
            ? 'Anomalous QRIS Structure — Do Not Pay Yet'
            : 'Struktur QRIS Bermasalah — Jangan Lakukan Pembayaran'
          : hasWarn
            ? isEn
              ? 'Valid QRIS Format with Unusual Signals — Verify Carefully'
              : 'Format QRIS Valid dengan Sinyal Tak Lazim — Cek Sebelum Bayar'
            : isEn
              ? 'Valid EMVCo QRIS Structure — Match Merchant Name Before Paying'
              : 'Struktur QRIS EMVCo Valid — Cocokkan Nama Merchant Sebelum Bayar',
        explanation: hasCrit
          ? isEn
            ? 'Critical structural anomalies (such as invalid CRC checksum or missing merchant name) were detected in this QRIS payload.'
            : 'Ditemukan kejanggalan kritis pada struktur QRIS (seperti checksum CRC tidak valid atau nama merchant kosong).'
          : hasWarn
            ? isEn
              ? 'The QRIS checksum is intact, but unusual parameters (such as a locked amount on a static sticker or non-domestic currency) require direct confirmation with the cashier.'
              : 'Checksum QRIS valid, namun ada parameter tak lazim (seperti nominal terkunci di stiker statis atau mata uang non-IDR) yang wajib dikonfirmasi ke kasir.'
            : isEn
              ? 'The payment details passed the basic format check. Confirm the recipient name with the cashier before paying.'
              : 'Format data pembayaran lolos pemeriksaan dasar. Tanyakan nama penerima kepada kasir dan cocokkan sebelum membayar.',
        flags,
        qris: parsed,
        safeNextSteps: isEn
          ? [
              'Compare the decoded Merchant Name & City directly against the store sign, cashier, or mosque committee.',
              'Inspect the physical sticker edges—check if a thinner sticker was pasted over an original QRIS board.',
              'Double-check the transaction amount inside your banking/e-wallet app before entering your PIN.',
            ]
          : [
              'Cocokkan Nama Merchant & Kota di atas dengan papan nama toko, kasir, atau pengurus masjid.',
              'Periksa fisik stiker QRIS—waspadai stiker baru yang ditempel menimpa papan QRIS asli.',
              'Pastikan kembali nama penerima dan nominal di aplikasi m-banking/e-wallet sebelum memasukkan PIN.',
            ],
        detectionBoundaryNote: getBoundaryNote(language),
        analyzedAt,
        language,
      };
    }
  }

  // 2. Dangerous non-HTTP URI schemes. Phones skip hidden characters and line breaks inside a scheme.
  const visible = trimmed.replace(/[\t\r\n\p{Cf}]/gu, '');
  for (const rule of DANGEROUS_SCHEME_RULES) {
    if (rule.pattern.test(visible)) {
      const dangerousScheme: DangerousSchemeInfo = {
        scheme: rule.scheme,
        category: isEn ? rule.categoryEn : rule.categoryId,
        riskLabel: isEn ? rule.riskLabelEn : rule.riskLabelId,
        explanation: isEn ? rule.explanationEn : rule.explanationId,
        safePreview: sanitizePreview(trimmed, 180),
      };

      return {
        payloadType: 'DANGEROUS_SCHEME',
        rawLength: trimmed.length,
        safePreview: dangerousScheme.safePreview,
        riskLevel: rule.severity === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
        summaryHeading: isEn
          ? `Non-QRIS Action Trigger Detected (${rule.scheme})`
          : `QR Pemicu Aksi Perangkat Terdeteksi (${rule.scheme})`,
        explanation: dangerousScheme.explanation,
        flags: [
          {
            id: `scheme-${rule.scheme.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            severity: rule.severity,
            label: dangerousScheme.riskLabel,
            detail: dangerousScheme.explanation,
          },
        ],
        dangerousScheme,
        safeNextSteps: isEn
          ? [
              'Do NOT scan this QR using your default phone camera or payment app if you expected a QRIS sticker.',
              'Never auto-join unknown public Wi-Fi networks or send pre-filled SMS commands from random stickers.',
              'Report suspicious stickers attached to ATMs, cashiers, or public tables to staff.',
            ]
          : [
              'JANGAN memindai QR ini lewat kamera bawaan jika Anda mengira ini adalah QRIS pembayaran.',
              'Hindari menyambung otomatis ke Wi-Fi asing atau mengirim SMS/panggilan otomatis dari stiker QR tak dikenal.',
              'Laporkan stiker mencurigakan di area kasir, meja kafe, atau ATM kepada petugas setempat.',
            ],
        detectionBoundaryNote: getBoundaryNote(language),
        analyzedAt,
        language,
      };
    }
  }

  // 3. URL / Quishing link inspection
  if (isStandaloneWebUrl(trimmed)) {
    const urlInspection = inspectSingleUrl(trimmed, language);
    const flags: QrisFlag[] = [
      {
        id: 'qr-url-not-qris',
        severity: urlInspection.riskLevel === 'LOW' ? 'INFO' : 'WARNING',
        label: isEn ? 'This QR Contains a Web Link (Not a QRIS Payment Code)' : 'QR Ini Berisi Tautan Web (Bukan QRIS Pembayaran)',
        detail: isEn
          ? 'Genuine QRIS codes always start with EMVCo data ("000201..."), never an http(s) website link. If found on a payment stand, treat it as a quishing trap.'
          : 'QRIS resmi selalu berformat EMVCo ("000201..."), bukan tautan situs web. Jika ditempel di kasir atau kotak amal, waspadai modus quishing.',
      },
      ...urlInspection.flags.map((f) => ({
        id: `url-${f.type.toLowerCase()}`,
        severity: f.severity,
        label: f.label,
        detail: f.detail,
      })),
    ];

    const riskLevel: RiskLevel = urlInspection.riskLevel;

    return {
      payloadType: 'URL_LINK',
      rawLength: trimmed.length,
      safePreview: urlInspection.displayUrl,
      riskLevel,
      summaryHeading:
        riskLevel === 'HIGH'
          ? isEn
            ? 'High-Risk Quishing Link Detected — Do Not Open'
            : 'Tautan Quishing Risiko Tinggi Terdeteksi — Jangan Dibuka'
          : riskLevel === 'MEDIUM'
            ? isEn
              ? 'Web Link QR with Caution Signals — Inspect Before Visiting'
              : 'QR Tautan Web dengan Tanda Waspada — Periksa Dulu'
            : isEn
              ? 'Web Link QR (Not QRIS) — No Common Phishing Signals Found'
              : 'QR Tautan Web (Bukan QRIS) — Tidak Ada Tanda Phishing Umum',
      explanation:
        riskLevel === 'HIGH'
          ? isEn
            ? 'This QR redirects to a suspicious URL exhibiting phishing indicators (such as brand impersonation, risky TLD, @ spoofing, or .APK download). It was inspected offline and never opened.'
            : 'QR ini mengarah ke tautan mencurigakan dengan indikator phishing (seperti domain tiruan, ekstensi rawan, kamuflase @, atau unduhan .APK). Tautan diperiksa offline tanpa dibuka.'
          : riskLevel === 'MEDIUM'
            ? isEn
              ? 'This QR opens a web link with caution cues (such as a link shortener or unencrypted HTTP). Verify the physical source before visiting.'
              : 'QR ini membuka tautan web dengan tanda waspada (seperti pemendek tautan atau HTTP tanpa enkripsi). Pastikan sumber fisiknya tepercaya.'
            : isEn
              ? 'This QR points to a regular web link rather than a QRIS payment code. No common typosquatting or malicious TLD cues were found, though context still matters.'
              : 'QR ini mengarah ke situs web biasa (bukan QRIS pembayaran). Tidak ditemukan pola domain tiruan umum, namun tetap pastikan konteks asalnya.',
      flags,
      urlInspection,
      safeNextSteps:
        riskLevel === 'LOW'
          ? isEn
            ? [
                'Confirm this QR comes from a trusted poster, menu, or official notice before opening the domain.',
                'If this QR was placed on a payment counter claiming to be QRIS, do NOT open it—ask the cashier.',
                'Never enter banking credentials, passwords, or OTP codes on pages opened from public QR codes.',
              ]
            : [
                'Pastikan QR berasal dari brosur, menu, atau pengumuman resmi sebelum membuka situsnya.',
                'Jika QR ini mengaku sebagai QRIS pembayaran di kasir, JANGAN dibuka—tanyakan ke kasir.',
                'Jangan pernah memasukkan kata sandi, PIN, atau OTP pada halaman yang dibuka dari QR publik.',
              ]
          : isEn
            ? [
                'Do NOT open this link or download any file (.APK/.EXE) offered by the page.',
                'If you found this QR on a payment stand, parking ticket, or package, alert staff or warn others.',
                'Open official banking or service apps manually instead of scanning unsolicited QR links.',
              ]
            : [
                'JANGAN membuka tautan ini atau mengunduh berkas (.APK/.EXE) apa pun dari halaman tersebut.',
                'Jika QR ditemukan di kasir, brosur hadiah, atau paket, beri tahu petugas atau ingatkan kerabat.',
                'Buka aplikasi resmi bank/layanan secara manual, bukan lewat QR yang tidak jelas asalnya.',
              ],
      detectionBoundaryNote: getBoundaryNote(language),
      analyzedAt,
      language,
    };
  }

  // 4. Plain text fallback (also check heuristic scam cues inside QR text)
  const textReport = analyzeMessageLocally(trimmed, language);
  const flags: QrisFlag[] = textReport.detectedIndicators.map((ind) => ({
    id: `text-${ind.id}`,
    severity: ind.severity,
    label: ind.label,
    detail: ind.educationalAdvice,
  }));

  if (flags.length === 0) {
    flags.push({
      id: 'qr-plain-text-info',
      severity: 'INFO',
      label: isEn ? 'Plain Text QR Payload' : 'QR Berisi Teks Biasa (Bukan QRIS)',
      detail: isEn
        ? 'Contains read-only text without EMVCo payment fields or executable URI schemes.'
        : 'Berisi teks biasa tanpa struktur pembayaran QRIS maupun skema tautan berbahaya.',
    });
  }

  return {
    payloadType: 'PLAIN_TEXT',
    rawLength: trimmed.length,
    safePreview: sanitizePreview(trimmed, 260),
    riskLevel: textReport.riskLevel,
    summaryHeading:
      textReport.riskLevel === 'LOW'
        ? isEn
          ? 'Plain Text QR Code (Non-QRIS)'
          : 'QR Teks Biasa (Bukan QRIS Pembayaran)'
        : isEn
          ? 'Plain Text QR Contains Suspicious Scam Cues'
          : 'Teks di Dalam QR Mengandung Indikator Mencurigakan',
    explanation:
      textReport.riskLevel === 'LOW'
        ? isEn
          ? 'This QR holds plain text rather than a QRIS payment structure or web URL. Review the read-only text safely below.'
          : 'QR ini memuat teks biasa, bukan kode QRIS pembayaran maupun tautan web. Anda dapat membaca isinya secara aman di bawah.'
        : isEn
          ? 'Although this QR is plain text, its wording triggers social engineering warning cues (such as urgency, prizes, or credential demands).'
          : 'Meskipun berbentuk teks biasa, isi pesan di dalam QR memicu tanda bahaya rekayasa sosial (seperti urgensi, hadiah, atau permintaan data rahasia).',
    flags,
    plainTextIndicatorCount: textReport.detectedIndicators.length,
    safeNextSteps: isEn
      ? [
          'Verify why this QR code contains plain text if you expected a QRIS payment stand.',
          'Do not follow instructions inside unknown QR text asking for OTPs, transfers, or external contact.',
        ]
      : [
          'Pastikan sumber QR jika Anda mengharapkan QRIS pembayaran, karena teks biasa tidak memproses QRIS.',
          'Jangan mengikuti instruksi di dalam teks QR yang meminta OTP, transfer, atau menghubungi nomor asing.',
        ],
    detectionBoundaryNote: getBoundaryNote(language),
    analyzedAt,
    language,
  };
}
