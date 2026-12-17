export interface ThreatTacticGuide {
  id: string;
  sampleId: string;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  redFlagsId: string[];
  redFlagsEn: string[];
  defenseId: string;
  defenseEn: string;
}

export const THREAT_TACTIC_GUIDES: ThreatTacticGuide[] = [
  {
    id: 'tactic-urgency',
    sampleId: 'sample-bank',
    titleId: 'Urgensi Waktu Palsu',
    titleEn: 'Artificial Time Urgency',
    descriptionId:
      'Menciptakan batas waktu panik (15 menit, 1x24 jam) agar korban tergesa-gesa tanpa sempat memeriksa kebenaran pesan.',
    descriptionEn:
      'Creates panic countdowns (15 minutes, 24 hours) so victims rush into mistakes before verifying facts.',
    redFlagsId: ['Ancaman rekening diblokir hari ini', 'Batas waktu 15 menit atau 1x24 jam'],
    redFlagsEn: ['Threats of immediate account lockout', 'Tight 15-minute or 24-hour deadlines'],
    defenseId: 'Berhenti sejenak, abaikan desakan waktu, lalu cek status resmi langsung di aplikasi resmi.',
    defenseEn: 'Pause, ignore artificial deadlines, and check account status directly inside the official app.',
  },
  {
    id: 'tactic-credential',
    sampleId: 'sample-bank',
    titleId: 'Permintaan OTP & Kredensial',
    titleEn: 'OTP & Credential Solicitation',
    descriptionId:
      'Meminta kode OTP, PIN, kata sandi, atau foto KTP dengan alasan verifikasi keamanan maupun pembaruan akun.',
    descriptionEn:
      'Requests SMS OTPs, PINs, passwords, or ID photos under the guise of security verification or updates.',
    redFlagsId: ['Tautan login domain aneh (.xyz, .club)', 'Permintaan kode OTP atau foto KTP'],
    redFlagsEn: ['Strange login domains (.xyz, .club)', 'Demands for OTP codes or ID card photos'],
    defenseId: 'Kode OTP dan PIN adalah kunci pribadi yang tidak pernah diminta oleh pihak resmi melalui chat.',
    defenseEn: 'OTPs and PINs are private keys that legitimate institutions never request via chat or links.',
  },
  {
    id: 'tactic-apk',
    sampleId: 'sample-apk',
    titleId: 'Unduhan Berkas (.APK)',
    titleEn: 'Malicious (.APK) Payloads',
    descriptionId:
      'Menyamarkan aplikasi berbahaya pencuri SMS perbankan sebagai foto paket kurir, surat tilang, atau undangan.',
    descriptionEn:
      'Disguises SMS-stealing Android malware as parcel tracking photos, traffic tickets, or event invitations.',
    redFlagsId: ['Lampiran file berakhiran .apk di chat', 'Alasan kurir tidak bisa menemukan alamat'],
    redFlagsEn: ['Chat attachment ending in .apk', 'Courier claiming address could not be verified'],
    defenseId: 'Jangan pernah menginstal file .apk dari chat. Lacak resi hanya di situs atau aplikasi resmi ekspedisi.',
    defenseEn: 'Never install .apk files received in chat. Track parcels exclusively in official courier apps.',
  },
  {
    id: 'tactic-lure',
    sampleId: 'sample-hadiah',
    titleId: 'Iming-iming Hadiah & Bansos',
    titleEn: 'Fake Prizes & Subsidies',
    descriptionId:
      'Menjanjikan hadiah uang tunai atau dana subsidi tanpa diundi dengan syarat mengirim data diri atau biaya admin.',
    descriptionEn:
      'Promises unearned cash prizes or subsidies in exchange for identity details, upfront fees, or forwarding.',
    redFlagsId: ['Menang undian yang tidak pernah diikuti', 'Syarat bayar biaya admin atau sebarkan ke grup'],
    redFlagsEn: ['Winning contests you never entered', 'Demands for admin fees or group chain-forwarding'],
    defenseId: 'Tolak hadiah tanpa undian resmi dan cek info subsidi pemerintah hanya pada portal .go.id.',
    defenseEn: 'Reject unsolicited prize claims and verify official aid only on verified government portals.',
  },
];

export interface TeaserPreset {
  id: string;
  name: Record<'id' | 'en', string>;
  text: Record<'id' | 'en', string>;
}

export const TEASER_PRESETS: TeaserPreset[] = [
  {
    id: 'apk-courier',
    name: { id: 'Kurir paket', en: 'Parcel delivery' },
    text: {
      id: 'Halo Bapak/Ibu, kami dari kurir J&T Express mengabarkan paket Anda tertahan di gudang. Segera unduh dan pasang aplikasi Surat_Resi_Pengiriman.apk agar tidak kami retur hari ini juga.',
      en: 'Hello, we from J&T Express courier inform you that your package is held at our hub. Please download and install the official tracking app from Package_Photo_Receipt.apk immediately before it is returned today.',
    },
  },
  {
    id: 'bank-alert',
    name: { id: 'Peringatan bank', en: 'Bank alert' },
    text: {
      id: 'PERINGATAN: Rekening Anda terdeteksi transaksi mencurigakan dan akan dinonaktifkan dalam 15 menit. Segera masukkan kode OTP di hxxp://bca-klik-verifikasi.xyz.invalid/login sebelum diblokir permanen.',
      en: 'OFFICIAL ALERT: Suspicious activity was detected on your account and it will be deactivated within 15 minutes. Confirm your OTP immediately at hxxp://bca-klik-verifikasi.xyz.invalid/login before permanent lockout.',
    },
  },
  {
    id: 'prize-lure',
    name: { id: 'Hadiah undian', en: 'Prize giveaway' },
    text: {
      id: 'SELAMAT! Nomor Anda terpilih menang hadiah tunai Rp 25.000.000 tanpa diundi. Klaim hadiah segera dengan kirim foto KTP dan biaya administrasi. Jangan beritahu siapa-siapa!',
      en: 'CONGRATULATIONS! Your number won a $2,000 cash prize with no draw required. Claim your prize right now by sending your ID card photo and admin fee. Keep this strictly confidential!',
    },
  },
];

export const DASHBOARD_COPY = {
  id: {
    headingLead: 'Pesan ini',
    headingAccent: 'mencurigakan?',
    guidance: 'Tempel pesan untuk mengenali tanda penipuan sebelum membuka tautan, membalas, atau membagikan data.',
    inputLabel: 'Isi pesan',
    placeholder: 'Tempel teks dari WhatsApp, SMS, atau email…',
    tooLong: 'Pesan melebihi 2.000 karakter. Ringkas teks untuk melanjutkan.',
    privacy: 'Cek awal di perangkat Anda. Hapus OTP, PIN, dan data pribadi sebelum menempel.',
    openAnalyzer: 'Lihat hasil lengkap',
    examples: 'Coba contoh',
    photoAlt: 'Seorang pelajar membaca pesan di laptop di meja dekat jendela.',
    evidenceTitle: 'Tanda dalam pesan',
    evidenceHint: 'Pilih bagian yang disorot untuk memahami mengapa bagian itu perlu diperiksa.',
    nextStep: 'Langkah aman berikutnya',
    qrisTitle: 'Periksa QR sebelum membayar',
    qrisDescription: 'Gunakan kamera, foto, atau data QR untuk memeriksa nama merchant QRIS dan meninjau tautan di perangkat Anda.',
    frameworkTitle: 'Tiga langkah sebelum klik',
    tacticsTitle: 'Kenali pola penipuan',
    tacticsDescription: 'Buka taktik untuk melihat tanda bahaya, cara merespons, dan contoh pesan yang bisa diperiksa.',
    tacticSigns: 'Tanda bahaya',
    tacticResponse: 'Cara melindungi diri',
    quizTitle: 'Apa yang akan Anda lakukan?',
    quizDescription: 'Latih keputusan Anda lewat lima skenario, lalu pahami alasan di balik tiap jawaban.',
    trustTitle: 'Batasan pemeriksaan',
  },
  en: {
    headingLead: 'Is this message',
    headingAccent: 'suspicious?',
    guidance: 'Paste a message to spot signs of a scam before opening a link, replying, or sharing information.',
    inputLabel: 'Message text',
    placeholder: 'Paste text from WhatsApp, SMS, or email…',
    tooLong: 'The message exceeds 2,000 characters. Shorten it to continue.',
    privacy: 'Preview runs on your device. Remove OTPs, PINs, and personal details before pasting.',
    openAnalyzer: 'View full results',
    examples: 'Try an example',
    photoAlt: 'A student reading messages on a laptop at a desk by the window.',
    evidenceTitle: 'Signs in this message',
    evidenceHint: 'Choose a highlight to see why it is worth checking.',
    nextStep: 'Safe next step',
    qrisTitle: 'Check a QR code before paying',
    qrisDescription: 'Use your camera, a photo, or QR data to check the QRIS merchant name and review links on your device.',
    frameworkTitle: 'Three steps before you click',
    tacticsTitle: 'Recognize common scams',
    tacticsDescription: 'Open a tactic for warning signs, safe responses, and a message you can inspect.',
    tacticSigns: 'Warning signs',
    tacticResponse: 'How to protect yourself',
    quizTitle: 'What would you do?',
    quizDescription: 'Practice with five scenarios and find out why each answer matters.',
    trustTitle: 'Detection limits',
  },
};
