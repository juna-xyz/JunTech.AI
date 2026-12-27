# JunTech.AI

**Think Before You Click.** Kenali pesan, tautan, dan QR mencurigakan sebelum bertindak.

**Coba langsung: [juntech-ai.vercel.app](https://juntech-ai.vercel.app)** · Bahasa Indonesia dan Inggris · Versi 4.1

JunTech.AI adalah aplikasi web edukasi keamanan digital untuk pelajar, keluarga, dan pengguna internet umum di Indonesia. Pemeriksaan utamanya berjalan di perangkat pengguna, sedangkan AI hanya dipakai kalau diminta.

> [!IMPORTANT]
> Hasilnya adalah perkiraan risiko (rendah, sedang, atau tinggi), bukan jaminan aman. JunTech.AI bukan antivirus.

## Fitur

| Halaman | Kegunaan |
| :--- | :--- |
| **Beranda** `/` | Cek cepat sebuah pesan dan kenali empat pola penipuan yang umum. |
| **Analisis Pesan** `/analyzer` | Periksa teks, tautan, atau screenshot chat. Tanda bahaya disorot dan dijelaskan, lengkap dengan langkah aman. Hasilnya bisa dibagikan sebagai teks WhatsApp atau kartu PNG. |
| **Cek QRIS** `/qris` | Periksa QR lewat kamera, foto, atau teks. Nama merchant bisa dicocokkan dengan nama toko untuk mengenali stiker QRIS palsu. |
| **Kuis Keputusan** `/quiz` | Lima skenario acak dari 12 kasus, dengan penjelasan di setiap jawaban. |
| **Blueprint** `/blueprint` | Ubah ide menjadi rencana proyek `.md` dan prompt siap tempel untuk Claude Code, Antigravity, Cursor, atau Codex. |

Aplikasi bisa dipasang di HP atau laptop. Setelah kunjungan pertama, semua fitur tanpa AI tetap bisa dipakai saat offline, kecuali pencarian teknologi di Blueprint.

## Privasi

- Tautan yang ditempel **tidak pernah dibuka**.
- Teks pesan dan QR diperiksa **di perangkat pengguna**.
- Penjelasan AI hanya menerima tingkat risiko dan jenis tanda bahaya, bukan isi pesannya.
- Screenshot dikirim ke Google Gemini hanya setelah disetujui. Ide di Blueprint dikirim hanya saat tombol **Isi otomatis dengan AI** ditekan.
- Riwayat pemeriksaan nonaktif sejak awal. Jika diaktifkan, isinya tersimpan di perangkat saja.

## Menjalankan di Komputer

Butuh Node.js 22.18 atau lebih baru dan [pnpm](https://pnpm.io).

```bash
pnpm install
cp .env.example .env   # opsional, hanya untuk fitur AI
pnpm dev
```

Semua isi `.env` opsional. Kosongkan yang tidak dipakai, dan jangan pernah commit file ini.

| Variabel | Kegunaan |
| :--- | :--- |
| `GEMINI_API_KEY` | Penjelasan AI, baca screenshot, dan isi otomatis Blueprint |
| `GEMINI_MODEL` | Mengganti model Gemini bawaan |
| `CONTEXT7_API_KEY` | Menambah kuota pencarian teknologi di Blueprint |

## Untuk Pengembang

React 18, TypeScript, Vite, dan Tailwind CSS. Hosting di Vercel.

| Folder | Isi |
| :--- | :--- |
| `src/components/` | Tampilan, dikelompokkan per fitur |
| `src/services/` | Logika analisis, QRIS, kuis, dan Blueprint |
| `server/` dan `api/` | Penghubung ke Gemini dan Context7, tempat API key dibaca |
| `tests/` | Unit test |

Aturan warna, font, dan tampilan ada di [`DESIGN.md`](DESIGN.md).

**Alur kerja:** kerjakan di `dev`, pastikan `pnpm test` dan `pnpm build` lulus, lalu gabungkan ke `main`. Setiap push ke `main` otomatis tayang di Vercel.

## Log Perubahan

| Versi | Tanggal | Yang berubah |
| :--- | :--- | :--- |
| **4.1** | 27 Des 2026 | Tema baru **Ink & Glacier** (terang) dan **Slate & Glacier** (gelap), warna risiko yang lebih mudah dibedakan, dan ikon aplikasi baru. |
| **4.0** | 25 Des 2026 | Fitur **Blueprint**. API lebih aman dari penyalahgunaan situs lain, dan panggilan ke Gemini punya batas waktu. |
| **3.1** | 17 Des 2026 | Pemeriksaan lokal didahulukan sebelum AI. Riwayat nonaktif sejak awal. Aksesibilitas dan mode offline QRIS diperbaiki. |
| **3.0** | 17 Des 2026 | Fitur **Cek QRIS**: kamera, foto, atau teks, termasuk deteksi QR berisi tautan berbahaya. |
| **2.0** | 16 Des 2026 | Cek tautan, baca screenshot, bagikan peringatan, riwayat lokal, 12 skenario kuis, dan aplikasi yang bisa dipasang. |
| **1.2** | 7 Des 2026 | Berganti nama menjadi **JunTech.AI**. Mesin analisis dan tampilan dirombak, dan penjelasan Gemini aktif di Vercel. |
| **1.1** | 23 Okt 2026 | Dua bahasa, penjelasan Gemini, dan pembahasan jebakan di kuis. |
| **1.0** | 22 Okt 2026 | Versi pertama: Beranda, Analisis Pesan, dan Kuis. Dibuat untuk tugas OsJur (Ospek Jurusan). |

JunTech.AI kini menjadi bagian dari ekosistem **JunSpace**.
