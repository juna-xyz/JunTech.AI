<p align="center">
  <img src="public/assets/images/juntech-globe.svg" width="96" alt="Logo JunTech.AI, globe yang separuhnya jaringan">
</p>

<h1 align="center">JunTech.AI</h1>

<p align="center">
  Belajar teknologi, pakai AI, tetap aman.<br>
  <strong><a href="https://juntech-ai.vercel.app">Buka juntech-ai.vercel.app</a></strong>
</p>

<p align="center">Gratis · Tanpa akun · Bahasa Indonesia dan Inggris · Versi 5.4</p>

![Beranda JunTech.AI dengan pita berita teknologi dan panel yang bisa langsung dicoba](docs/screenshots/home.png)

JunTech.AI adalah tempat belajar teknologi yang bisa langsung dicoba di browser. Isinya tiga bagian: menyusun rencana aplikasi, mengenali penipuan digital, dan berlatih jaringan komputer. Kamu tidak perlu latar belakang IT untuk memulainya.

## Tiga Bagian

### Blueprint: dari ide jadi rencana

![Workspace Blueprint, ide di kiri dan ringkasan rencana di kanan](docs/screenshots/blueprint.png)

Tulis idemu seperti bercerita ke teman, lalu jawab tiga pertanyaan singkat. Hasilnya satu file rencana `.md` dan satu prompt yang siap ditempel ke Claude Code, Antigravity, Cursor, atau Codex.

- Katalog starter, gaya tampilan, teknologi, dan 19 skill yang tinggal dipasang, mulai dari menulis tes sampai keamanan dan rilis.
- Aturan tiap skill langsung masuk ke file rencana. Versi lengkapnya bisa kamu pasang sendiri dengan perintah yang disertakan.
- Semua bagian bisa diisi manual tanpa API key. AI hanya membantu kalau kamu memintanya.
- Dokumentasi teknologi dicari lewat Context7, supaya agent AI tidak menebak dari ingatan lama.

### CySec: cek dulu sebelum klik

![Halaman CySec untuk memeriksa pesan mencurigakan](docs/screenshots/cysec.png)

Tempel pesan, tautan, atau foto QR yang mencurigakan. Tanda bahayanya disorot dan dijelaskan dengan bahasa sehari-hari, lengkap dengan langkah amannya.

- Analisis pesan dan screenshot chat, dengan hasil yang bisa dibagikan ke keluarga.
- Cek QRIS untuk mengenali stiker QR palsu.
- Kuis singkat berisi 12 kasus.

> [!IMPORTANT]
> Hasilnya adalah perkiraan risiko, bukan jaminan aman. JunTech.AI bukan antivirus.

### Network: belajar jaringan sambil praktik

![Lab CLI Network dengan peta jaringan dan terminal simulasi](docs/screenshots/network.png)

- **Belajar:** enam materi singkat, dari alamat IP sampai mencari sumber gangguan.
- **Lab CLI:** enam jaringan rusak untuk diperbaiki dengan perintah MikroTik dan Cisco. Jawabannya dinilai otomatis.
- **Kalkulator:** hitung subnet (CIDR) dan bagi satu jaringan untuk beberapa ruangan (VLSM).
- **Review Config:** temukan masalah umum di konfigurasi MikroTik, Cisco, dan firewall Linux.

Lab ini simulasi edukasi di browser, bukan router sungguhan. Yang dikenali hanya perintah yang dibutuhkan setiap lab.

## Privasi

- Tautan yang kamu tempel **tidak pernah dibuka**.
- Pesan, QR, dan konfigurasi diperiksa **di perangkatmu**. Tidak ada yang dikirim sebelum kamu menekan tombol AI.
- Penjelasan AI untuk pesan hanya menerima tingkat risiko dan jenis tanda bahaya, bukan isi pesannya.
- Sebelum konfigurasi dikirim ke Gemini, password dan IP publik disamarkan otomatis, dan kamu bisa membaca teks akhirnya dulu. Penyamaran tidak selalu sempurna, jadi tetap hapus yang rahasia.
- API key milikmu dipakai untuk permintaan itu saja. Server tidak menyimpan atau mencatatnya.

Aplikasi ini bisa dipasang di HP atau laptop. Setelah kunjungan pertama, semua fitur tanpa AI tetap jalan saat offline, kecuali berita dan pencarian teknologi.

## Menjalankan di Komputer

Butuh [Node.js](https://nodejs.org) 22.18 atau lebih baru dan [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:5173`.

Fitur AI bersifat opsional. Untuk mengaktifkannya, salin `.env.example` menjadi `.env`, isi yang diperlukan, dan jangan pernah commit file itu.

| Variabel | Kegunaan |
| :--- | :--- |
| `GEMINI_API_KEY` | Penjelasan AI, baca screenshot, isi otomatis Blueprint, dan Review Config |
| `GEMINI_MODEL` | Mengganti model Gemini bawaan |
| `CONTEXT7_API_KEY` | Menambah kuota pencarian teknologi di Blueprint |

## Untuk Pengembang

React 18, TypeScript, Vite, dan Tailwind CSS, tanpa database. Hosting di Vercel.

| Folder | Isi |
| :--- | :--- |
| `src/components/features/` | Tampilan, satu folder per bagian |
| `src/services/` | Logika tanpa tampilan: analisis pesan, penyusun Blueprint, simulator CLI, kalkulator subnet |
| `server/` dan `api/` | Penghubung ke Gemini, Context7, dan berita. Hanya di sini API key dibaca |
| `tests/` | Unit test, dijalankan dengan `pnpm test` |

Menambah endpoint berarti mengubah tiga tempat: `server/`, `api/`, dan daftar rute di `vite.config.ts`. Aturan warna, font, dan tampilan ada di [`DESIGN.md`](DESIGN.md).

**Alur kerja:** kerjakan di `dev`, pastikan `pnpm test` dan `pnpm build` lulus, lalu gabungkan ke `main`. Setiap push ke `main` otomatis tayang di Vercel.

## Log Perubahan

| Versi | Tanggal | Yang berubah |
| :--- | :--- | :--- |
| **5.4** | 31 Des 2026 | Ticker berita punya tombol jeda, dan di HP cukup di-tap untuk berhenti atau lanjut. Ticker tidak lagi macet setelah disentuh atau setelah kembali dari tautan berita. Halaman tidak melompat saat dimuat, serta tombol dan teks kecil dibuat lebih besar. |
| **5.3.2** | 30 Des 2026 | Garis gelombang kembali di kanan atas, dan globe bumi tetap di kiri bawah. |
| **5.3.1** | 30 Des 2026 | Garis latar belakang sekarang berbentuk globe bumi, dan berputar ke sisi lain setiap kali pindah bagian. |
| **5.3** | 30 Des 2026 | Logo baru berbentuk globe jaringan. Latar belakang bernuansa terminal di setiap bagian, dan beranda punya tiga tombol langsung ke Blueprint, CySec, dan Network. Ticker berita lebih nyaman dibaca di HP. |
| **5.2** | 30 Des 2026 | Katalog **Blueprint** bertambah 10 skill (dari Superpowers, Agent Skills, autoresearch, dan Claude Cookbooks) serta paket Claude API dan CrewAI. File rencana memuat perintah pasang skill opsional. Teknologi tidak bisa tercatat dobel, dan tiga starter kini membawa aturan keamanan. |
| **5.1** | 29 Des 2026 | Latar belakang berukir dan tombol pengaturan baru. Audit menyeluruh: deteksi penipuan dan tautan palsu lebih teliti, cek QRIS mengenali biaya tambahan, sensor rahasia konfigurasi lebih lengkap, lab CLI menerima lebih banyak cara benar, dan jatah Gemini punya batas harian. |
| **5.0** | 29 Des 2026 | Beranda baru untuk tiga bagian: **Blueprint**, **CySec**, dan **Network**. Blueprint punya katalog dan ringkasan rencana. Network hadir dengan materi, enam lab CLI, kalkulator subnet, dan pemeriksa konfigurasi. Alamat lama tetap bisa dibuka. |
| **4.1** | 27 Des 2026 | Tema baru **Ink & Glacier** (terang) dan **Slate & Glacier** (gelap), warna risiko yang lebih mudah dibedakan, dan ikon aplikasi baru. |
| **4.0** | 25 Des 2026 | Fitur **Blueprint**. API lebih aman dari penyalahgunaan situs lain, dan panggilan ke Gemini punya batas waktu. |
| **3.1** | 17 Des 2026 | Pemeriksaan lokal didahulukan sebelum AI. Riwayat nonaktif sejak awal. Aksesibilitas dan mode offline QRIS diperbaiki. |
| **3.0** | 17 Des 2026 | Fitur **Cek QRIS**: kamera, foto, atau teks, termasuk deteksi QR berisi tautan berbahaya. |
| **2.0** | 16 Des 2026 | Cek tautan, baca screenshot, bagikan peringatan, riwayat lokal, 12 skenario kuis, dan aplikasi yang bisa dipasang. |
| **1.2** | 7 Des 2026 | Berganti nama menjadi **JunTech.AI**. Mesin analisis dan tampilan dirombak, dan penjelasan Gemini aktif di Vercel. |
| **1.1** | 23 Okt 2026 | Dua bahasa, penjelasan Gemini, dan pembahasan jebakan di kuis. |
| **1.0** | 22 Okt 2026 | Versi pertama: Beranda, Analisis Pesan, dan Kuis. Dibuat untuk tugas OsJur (Ospek Jurusan). |

## Lisensi

Dilisensikan di bawah [Apache License 2.0](LICENSE). Copyright 2026 Achmad Arjuna Nur Syahid (Juna). Kamu bebas memakai, mengubah, dan membagikannya, selama menyertakan lisensi dan [`NOTICE`](NOTICE).

JunTech.AI adalah bagian dari ekosistem **JunSpace**.
