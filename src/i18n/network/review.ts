import type { RuleId, Severity } from '../../services/network/configHeuristic';
import type { GeminiFailure } from '../../services/geminiClient';

type RuleCopy = Record<RuleId, { title: string; reason: string; fix: string }>;

const rulesId: RuleCopy = {
  'plain-secret': {
    title: 'Password tertulis apa adanya',
    reason: 'Siapa pun yang melihat file ini bisa langsung membaca password-nya.',
    fix: 'Ganti password itu kalau file ini pernah dibagikan. Di Cisco, pakai secret agar yang tersimpan hanya hash.',
  },
  'weak-hash': {
    title: 'Password tipe 7 mudah dibuka',
    reason: 'Tipe 7 hanya mengacak tulisan. Banyak alat gratis bisa mengembalikannya dalam hitungan detik.',
    fix: 'Pakai akun dengan secret, lalu ganti password lamanya.',
  },
  'snmp-default': {
    title: 'SNMP memakai nama bawaan',
    reason: 'Nama public dan private adalah tebakan pertama penyerang untuk membaca isi perangkat.',
    fix: 'Matikan SNMP kalau tidak dipakai. Kalau perlu, ganti namanya dan batasi alamat yang boleh bertanya.',
  },
  telnet: {
    title: 'Telnet masih menyala',
    reason: 'Telnet mengirim username dan password tanpa enkripsi. Orang di jaringan yang sama bisa membacanya.',
    fix: 'Pakai SSH dan matikan Telnet.',
  },
  'http-admin': {
    title: 'Halaman admin tanpa HTTPS',
    reason: 'Login lewat HTTP biasa bisa dibaca orang lain di jaringan yang sama.',
    fix: 'Matikan HTTP, atau pakai HTTPS.',
  },
  'dns-open': {
    title: 'DNS router mungkin terbuka ke internet',
    reason: 'Router menjawab permintaan DNS, dan tidak terlihat aturan yang menutup sisi internet. Router terbuka sering dipakai untuk menyerang pihak lain.',
    fix: 'Tutup port 53 dari arah internet. Abaikan kalau aturan penutupnya ada di bagian lain konfigurasi.',
  },
  'management-open': {
    title: 'Akses admin terbuka untuk semua alamat',
    reason: 'Aturan ini menerima koneksi ke port admin tanpa membatasi asalnya, jadi orang dari internet mungkin bisa mencoba login.',
    fix: 'Batasi ke jaringan sendiri, atau masuk lewat VPN.',
  },
  'default-accept': {
    title: 'Firewall menerima semua koneksi masuk',
    reason: 'Tanpa aturan penutup, setiap layanan yang menyala bisa dijangkau dari luar.',
    fix: 'Izinkan yang perlu dulu, baru ubah bawaannya menjadi DROP. Urutan ini penting agar kamu tidak terkunci dari luar.',
  },
  'permit-any': {
    title: 'Aturan mengizinkan semuanya',
    reason: 'Aturan ini cocok dengan lalu lintas apa pun, jadi aturan setelahnya tidak pernah dipakai.',
    fix: 'Pastikan memang disengaja. Kalau tidak, tulis asal, tujuan, dan port yang benar-benar perlu.',
  },
  overlap: {
    title: 'Dua interface memakai jaringan yang bertabrakan',
    reason: 'Router bingung harus mengirim lewat mana, jadi sebagian perangkat tidak bisa dihubungi.',
    fix: 'Beri tiap interface jaringan sendiri. Tab Kalkulator bisa membantu membaginya.',
  },
  'nat-missing': {
    title: 'NAT tidak terlihat',
    reason: 'Ada alamat privat dan jalur ke internet, tetapi tidak ada NAT. Perangkat di dalam tidak akan bisa membuka internet.',
    fix: 'Tambahkan NAT di sisi internet. Abaikan kalau NAT dikerjakan router lain.',
  },
  'ssh-weak': {
    title: 'Pengaturan SSH terlalu longgar',
    reason: 'SSH versi 1, login root, dan login dengan password membuat akses lebih mudah ditebak atau dibobol.',
    fix: 'Pakai SSH versi 2, akun biasa, dan kunci SSH. Uji kuncinya dulu sebelum mematikan password.',
  },
  'interface-down': {
    title: 'Interface beralamat tetapi mati',
    reason: 'Interface ini punya alamat IP, tetapi masih shutdown, jadi tidak ada data yang lewat.',
    fix: 'Nyalakan kalau memang dipakai.',
  },
};

const rulesEn: RuleCopy = {
  'plain-secret': {
    title: 'A password is written in plain text',
    reason: 'Anyone who sees this file can read the password.',
    fix: 'Change that password if this file was ever shared. On Cisco, use secret so only a hash is stored.',
  },
  'weak-hash': {
    title: 'Type 7 passwords are easy to undo',
    reason: 'Type 7 only scrambles the text. Many free tools reverse it in seconds.',
    fix: 'Use accounts with a secret, then change the old password.',
  },
  'snmp-default': {
    title: 'SNMP uses a factory name',
    reason: 'public and private are the first names an attacker tries in order to read a device.',
    fix: 'Turn SNMP off if nobody uses it. Otherwise change the name and limit who may ask.',
  },
  telnet: {
    title: 'Telnet is still on',
    reason: 'Telnet sends the username and password without encryption. Someone on the same network can read them.',
    fix: 'Use SSH and turn Telnet off.',
  },
  'http-admin': {
    title: 'The admin page has no HTTPS',
    reason: 'A login over plain HTTP can be read by others on the same network.',
    fix: 'Turn HTTP off, or use HTTPS.',
  },
  'dns-open': {
    title: 'Router DNS may be open to the internet',
    reason: 'The router answers DNS requests, and no rule closing the internet side is visible. Open routers are often used to attack others.',
    fix: 'Close port 53 from the internet side. Ignore this if the closing rule is in another part of the configuration.',
  },
  'management-open': {
    title: 'Admin access is open to every address',
    reason: 'This rule accepts connections to an admin port without limiting where they come from, so people on the internet may be able to try to log in.',
    fix: 'Limit it to your own network, or connect through a VPN.',
  },
  'default-accept': {
    title: 'The firewall accepts every incoming connection',
    reason: 'Without a closing rule, every running service can be reached from outside.',
    fix: 'Allow what you need first, then change the default to DROP. The order matters, or you may lock yourself out.',
  },
  'permit-any': {
    title: 'A rule allows everything',
    reason: 'This rule matches any traffic, so the rules after it are never used.',
    fix: 'Make sure it is intentional. If not, write down the source, destination, and port you really need.',
  },
  overlap: {
    title: 'Two interfaces use clashing networks',
    reason: 'The router cannot tell which way to send traffic, so some devices become unreachable.',
    fix: 'Give each interface its own network. The Calculator tab can help you split one.',
  },
  'nat-missing': {
    title: 'No NAT is visible',
    reason: 'There are private addresses and a way to the internet, but no NAT. Devices inside will not reach the internet.',
    fix: 'Add NAT on the internet side. Ignore this if another router does it.',
  },
  'ssh-weak': {
    title: 'The SSH settings are too loose',
    reason: 'SSH version 1, root login, and password login make access easier to guess or break.',
    fix: 'Use SSH version 2, a normal account, and SSH keys. Test the key before turning passwords off.',
  },
  'interface-down': {
    title: 'An interface has an address but is off',
    reason: 'This interface has an IP address but is still shut down, so no data passes.',
    fix: 'Turn it on if you use it.',
  },
};

const id = {
  inputLabel: 'Konfigurasi',
  placeholder: 'Tempel hasil export, show running-config, atau aturan firewall di sini',
  warning: 'Hapus password, secret, dan IP publik sensitif sebelum mengirim ke Gemini.',
  localNote: 'Pemeriksaan ini berjalan di browsermu. Tidak ada teks yang dikirim sebelum kamu menekan tombol Gemini.',
  examples: 'Coba contoh',
  clear: 'Kosongkan',
  tooLong: 'Teks dipotong di {max} karakter.',
  resultsTitle: 'Hasil pemeriksaan',
  vendor: 'Terbaca sebagai {name}, {count} perintah.',
  vendorUnknown: 'Formatnya belum dikenali. Tempel bagian yang lebih lengkap supaya hasilnya tepat.',
  countFound: '{count} hal perlu dicek',
  noneFound: 'Tidak ada tanda masalah',
  noneFoundBody: 'Tidak ada yang cocok dengan {count} pola yang dicek. Ini bukan jaminan konfigurasinya aman.',
  emptyTitle: 'Hasilnya akan muncul di sini',
  emptyBody: 'Yang dicek antara lain password terbuka, Telnet, SNMP bawaan, akses admin terbuka, NAT, dan jaringan yang bertabrakan.',
  line: 'Baris {line}',
  fixLabel: 'Perbaikan',
  aiTitle: 'Penjelasan dari Gemini',
  aiBody: 'Gemini bisa menemukan hal di luar pola di atas, tetapi juga bisa keliru. Periksa dulu sebelum menjalankan perintahnya.',
  aiPreview: 'Lihat teks yang akan dikirim',
  aiHidden: '{secrets} rahasia dan {addresses} IP publik disamarkan otomatis. Penyamaran bisa melewatkan sesuatu, jadi baca lagi sebelum mengirim.',
  aiSend: 'Kirim ke Gemini',
  aiLoading: 'Gemini sedang membaca',
  aiRetry: 'Coba lagi',
  aiKeys: 'Kunci API',
  aiChecking: 'Memeriksa apakah Gemini tersedia',
  aiTooLong: 'Teks jadi terlalu panjang setelah alamat publik diganti label. Kirim konfigurasinya per bagian.',
  aiTooShort: 'Tempel konfigurasi yang lebih lengkap untuk memakai Gemini.',
  aiStale: 'Teksnya sudah berubah sejak penjelasan ini dibuat.',
  aiNoFindings: 'Gemini tidak menemukan masalah di teks ini.',
};

const en: Record<keyof typeof id, string> = {
  inputLabel: 'Configuration',
  placeholder: 'Paste an export, show running-config output, or firewall rules here',
  warning: 'Remove passwords, secrets, and sensitive public IPs before sending to Gemini.',
  localNote: 'This check runs in your browser. No text is sent until you press the Gemini button.',
  examples: 'Try an example',
  clear: 'Clear',
  tooLong: 'The text was cut at {max} characters.',
  resultsTitle: 'Check results',
  vendor: 'Read as {name}, {count} commands.',
  vendorUnknown: 'This format is not recognised. Paste a more complete part for accurate results.',
  countFound: '{count} things to check',
  noneFound: 'No warning signs',
  noneFoundBody: 'Nothing matches the {count} patterns that were checked. That does not guarantee the configuration is safe.',
  emptyTitle: 'Results will appear here',
  emptyBody: 'The checks cover exposed passwords, Telnet, factory SNMP names, open admin access, NAT, clashing networks, and more.',
  line: 'Line {line}',
  fixLabel: 'Fix',
  aiTitle: 'Explanation from Gemini',
  aiBody: 'Gemini can find things beyond the patterns above, but it can also be wrong. Check a command before you run it.',
  aiPreview: 'See the text that will be sent',
  aiHidden: '{secrets} secrets and {addresses} public IPs were hidden automatically. Something may slip through, so read it again before sending.',
  aiSend: 'Send to Gemini',
  aiLoading: 'Gemini is reading',
  aiRetry: 'Try again',
  aiKeys: 'API keys',
  aiChecking: 'Checking whether Gemini is available',
  aiTooLong: 'The text became too long after public addresses were replaced with labels. Send the configuration in parts.',
  aiTooShort: 'Paste a more complete configuration to use Gemini.',
  aiStale: 'The text has changed since this explanation was written.',
  aiNoFindings: 'Gemini found no problems in this text.',
};

export const REVIEW_COPY: Record<'id' | 'en', Record<keyof typeof id, string>> = { id, en };
export const RULE_COPY: Record<'id' | 'en', RuleCopy> = { id: rulesId, en: rulesEn };

export const SEVERITY_COPY: Record<'id' | 'en', Record<Severity, string>> = {
  id: { high: 'Penting', medium: 'Perlu dicek', low: 'Ringan' },
  en: { high: 'Important', medium: 'Worth checking', low: 'Minor' },
};

export const FAILURE_COPY: Record<'id' | 'en', Record<GeminiFailure, string>> = {
  id: {
    limited: 'Batas permintaan ke Gemini tercapai. Tunggu sekitar satu menit, lalu coba lagi.',
    keyRejected: 'Key Gemini ditolak. Periksa key di Kunci API.',
    notConfigured: 'Server ini belum punya key Gemini. Isi key milikmu di Kunci API. Pemeriksaan di atas tetap jalan tanpa key.',
    busy: 'Gemini sedang sibuk. Coba lagi sebentar lagi.',
    timeout: 'Gemini terlalu lama menjawab. Coba lagi, atau kirim bagian yang lebih pendek.',
    offline: 'Server tidak bisa dihubungi. Cek koneksi internetmu. Pemeriksaan di atas tetap jalan tanpa internet.',
    failed: 'Jawaban Gemini tidak bisa dipakai. Coba lagi.',
  },
  en: {
    limited: 'The Gemini request limit was reached. Wait about a minute, then try again.',
    keyRejected: 'The Gemini key was rejected. Check it under API keys.',
    notConfigured: 'This server has no Gemini key. Add your own under API keys. The checks above work without one.',
    busy: 'Gemini is busy. Try again shortly.',
    timeout: 'Gemini took too long to answer. Try again, or send a shorter part.',
    offline: 'The server cannot be reached. Check your connection. The checks above work offline.',
    failed: 'The Gemini answer could not be used. Try again.',
  },
};
