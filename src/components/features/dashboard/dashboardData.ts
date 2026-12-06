export interface ThreatTacticGuide {
  id: string;
  sampleId: string;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  badgeId: string;
  badgeEn: string;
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
    badgeId: 'Manipulasi Psikologis',
    badgeEn: 'Psychological Pressure',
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
    badgeId: 'Pencurian Akses',
    badgeEn: 'Access Theft',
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
    badgeId: 'Malware Android',
    badgeEn: 'Android Malware',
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
    badgeId: 'Umpan Finansial',
    badgeEn: 'Financial Lure',
    redFlagsId: ['Menang undian yang tidak pernah diikuti', 'Syarat bayar biaya admin atau sebarkan ke grup'],
    redFlagsEn: ['Winning contests you never entered', 'Demands for admin fees or group chain-forwarding'],
    defenseId: 'Tolak hadiah tanpa undian resmi dan cek info subsidi pemerintah hanya pada portal .go.id.',
    defenseEn: 'Reject unsolicited prize claims and verify official aid only on verified government portals.',
  },
];

export interface TeaserPreset {
  id: string;
  nameId: string;
  nameEn: string;
  senderId: string;
  senderEn: string;
  timestampId: string;
  timestampEn: string;
  textId: string;
  textEn: string;
}

export const TEASER_PRESETS: TeaserPreset[] = [
  {
    id: 'apk-courier',
    nameId: 'Kurir Paket (.APK)',
    nameEn: 'Package (.APK)',
    senderId: '+62 821-4921-XXXX (Tidak Dikenal)',
    senderEn: '+62 821-4921-XXXX (Unknown)',
    timestampId: '14:02 WIB',
    timestampEn: '2:02 PM',
    textId:
      'Halo Bapak/Ibu, kami dari kurir J&T Express mengabarkan paket Anda tertahan di gudang. Segera unduh dan pasang aplikasi Surat_Resi_Pengiriman.apk agar tidak kami retur hari ini juga.',
    textEn:
      'Hello, we from J&T Express courier inform you that your package is held at our hub. Please download and install the official tracking app from Package_Photo_Receipt.apk immediately before it is returned today.',
  },
  {
    id: 'bank-alert',
    nameId: 'Peringatan Bank (.XYZ)',
    nameEn: 'Bank Alert (.XYZ)',
    senderId: 'SMS: BANK-ALERT',
    senderEn: 'SMS: BANK-ALERT',
    timestampId: '09:15 WIB',
    timestampEn: '9:15 AM',
    textId:
      'PERINGATAN: Rekening Anda terdeteksi transaksi mencurigakan dan akan dinonaktifkan dalam 15 menit. Segera masukkan kode OTP di http://bca-klik-verifikasi.xyz/login sebelum diblokir permanen.',
    textEn:
      'OFFICIAL ALERT: Suspicious activity was detected on your account and it will be deactivated within 15 minutes. Confirm your OTP immediately at http://bca-klik-verifikasi.xyz/login before permanent lockout.',
  },
  {
    id: 'prize-lure',
    nameId: 'Undian Saldo Tunai',
    nameEn: 'Cash Prize Bait',
    senderId: '+62 858-1293-XXXX (Info Pemenang)',
    senderEn: '+62 858-1293-XXXX (Prize Desk)',
    timestampId: 'Kemarin, 19:40 WIB',
    timestampEn: 'Yesterday, 7:40 PM',
    textId:
      'SELAMAT! Nomor Anda terpilih menang hadiah tunai Rp 25.000.000 tanpa diundi. Klaim hadiah segera dengan kirim foto KTP dan biaya administrasi. Jangan beritahu siapa-siapa!',
    textEn:
      'CONGRATULATIONS! Your number won a $2,000 cash prize with no draw required. Claim your prize right now by sending your ID card photo and admin fee. Keep this strictly confidential!',
  },
];
