# JunTech.AI — Think Before You Click.

> **Kenali Ancamannya. Pahami Risikonya. Lindungi Dirimu.**

**JunTech.AI** adalah platform literasi keamanan siber dan analisis pesan mencurigakan berbantuan AI (*AI-assisted Cybersecurity Awareness and Suspicious Message Analysis Platform*) untuk pengguna umum, keluarga Indonesia, dan pelajar.

Aplikasi ini menggunakan alur **Analyze → Explain → Educate** dengan memadukan **Mesin Heuristik Deterministik Lokal** (transparan dan berbasis bukti teks/tautan) serta lapisan **Penjelasan Kontekstual Gemini AI** yang terisolasi di sisi server.

> [!IMPORTANT]
> **Positioning & Batasan Deteksi:** JunTech.AI adalah alat edukasi estimasi risiko, **bukan** antivirus, SIEM/EDR, atau sistem deteksi dengan jaminan keamanan mutlak. Hasil evaluasi selalu menyajikan indikator teramati dan estimasi risiko kualitatif (`LOW` / `MEDIUM` / `HIGH`), serta tidak pernah mengunjungi/me-fetch tautan yang ditempel pengguna.

---

## Riwayat Proyek & Rebranding

Proyek ini pada awalnya dibangun secara khusus untuk memenuhi tugas **OsJur (Ospek Jurusan)** dengan tujuan membantu mahasiswa dan pengguna umum memahami ancaman pesan mencurigakan secara praktis.

Seiring pengembangan lebih lanjut—meliputi penguatan mesin heuristik berbasis bukti, pemisahan integrasi Gemini AI di sisi server, serta perombakan desain profesional—proyek ini resmi di-rebranding menjadi **JunTech.AI**. Ke depannya, **JunTech.AI** dipersiapkan untuk terus dikembangkan secara berkelanjutan dan terintegrasi ke dalam ekosistem **JunSpace**.

---

## Fitur Utama

1. **Beranda Edukasi & Sandbox Pemindaian Cepat (`/`)**:
   - Pengenalan kerangka kerja **Analyze → Explain → Educate** 3 langkah.
   - **Quick Inspection Sandbox**: Uji preset skenario ancaman nyata maupun teks kustom secara instan dengan sorotan kata pemicu langsung di peramban.
   - **Pustaka Taktik Rekayasa Sosial**: Kartu interaktif untuk membedah pola manipulasi populer (*Urgensi Palsu*, *Permintaan OTP/Kredensial*, *Berkas .APK*, *Umpan Hadiah/Bansos*) yang terhubung langsung ke Analyzer.
2. **Penganalisis Pesan, Tautan & Screenshot (`/analyzer`)**:
   - **Tiga Mode Input (`Pesan / Chat`, `Cek Tautan / URL`, & `Screenshot`):** Mendukung pemeriksaan teks pesan, tautan/domain langsung, maupun unggah/tempel screenshot chat.
   - **Screenshot Chat Scan (`/api/scan-image`):** Gambar dikompresi di peramban (`<= 1.8MB`). Setelah pengguna memberi persetujuan untuk tiap gambar, server memvalidasi format PNG, JPEG, atau WebP dan mengirim gambar ke Gemini Vision untuk ekstraksi teks. Mesin heuristik di peramban memeriksa teks hasil ekstraksi.
   - **Trigger Word Highlighting:** Normalisasi teks dengan pemetaan indeks UTF-16 presisi tanpa menggeser posisi teks asli.
   - **URL Deep Inspector (100% Offline, Tanpa Visit):** Deteksi *typosquatting* domain bank/kurir/instansi resmi RI, *Punycode/homograph*, kamuflase `@` (*userinfo spoofing*), TLD rawan (`.xyz`, `.top`, `.site`), *shortener*, IP mentah, subdomain berlapis, HTTP tidak terenkripsi, dan lampiran `.apk`.
   - **Dual Share Tanpa Database:** Salin teks peringatan teranonimkan untuk grup WhatsApp maupun unduh **Kartu Peringatan PNG (`1080×1080`)** langsung dari Canvas browser.
   - **Riwayat Cek Lokal (`localStorage`):** Nonaktif secara bawaan. Pengguna dapat mengaktifkannya di Pengaturan untuk menyimpan hingga 10 pemeriksaan terakhir di perangkat. Menonaktifkan riwayat menghentikan penyimpanan pemeriksaan baru. Entri yang sudah ada masih bisa dihapus.
   - **Penjelasan Kontekstual Gemini AI:** Dengan persetujuan pengguna, aplikasi mengirim tingkat risiko, ID indikator yang sudah ditentukan, dan bahasa ke server. Server memvalidasi ID, meneruskan tingkat risiko dan label indikator baku berbahasa Inggris ke Gemini, lalu meminta jawaban dalam bahasa pilihan pengguna. Analisis heuristik dapat digunakan tanpa Gemini.
3. **Inspektor QRIS & Kode QR Aman (`/qris` — 100% Offline & Ephemeral)**:
   - **Tiga Mode Input Lokal:** Kamera belakang langsung (`facingMode: environment` dengan pemutusan track otomatis), unggah/seret/tempel foto (`Ctrl+V`), serta tempel payload mentah + 4 skenario demo fiktif.
   - **Hybrid Offline Decoder (`BarcodeDetector` + `jsqr` Lazy Chunk):** Berjalan sepenuhnya di perangkat pengguna tanpa mengirim frame kamera atau foto ke server.
   - **Bedah Anatomi EMVCo QRIS:** Verifikasi checksum **CRC-16/CCITT-FALSE**, ekstraksi Nama Merchant (Tag 59), Kota (Tag 60), Statis vs Dinamis, Nominal Terkunci (Tag 54), PJSP/Acquirer, Kategori MCC, Kriteria Usaha (`UMI`/`UKE`/`UME`/`UBE`/`URE`), serta **Cocokkan Nama Toko/Masjid** untuk mendeteksi modus *stiker QRIS timpa*.
   - **Anti-Quishing & Skema Berbahaya:** Otomatis memeriksa QR berisi tautan web lewat URL Deep Inspector tanpa membuka link, serta mendeteksi skema aksi perangkat (`WIFI:`, `intent://`, `SMSTO:`, `tel:`, `javascript:`, `data:`, `upi:`).
   - **Privasi Ketat & WA Alert Copy:** Hasil QRIS tidak disimpan ke `localStorage` dan menyediakan tombol salin peringatan WA yang mengecualikan NMID/PAN.
4. **Kuis Keputusan Siber Interaktif (`/quiz`)**:
   - **Bank 12 Skenario Indonesia & Inggris (5 Acak/Sesi):** Menarik 5 skenario acak per sesi dengan preferensi soal baru saat diulang, mencakup kurir `.APK`, undangan nikah `.APK`, stiker QRIS timpa, *task scam* like/subscribe, pinjol ilegal, pembajakan WA keluarga, investasi kilat, hingga *AI voice cloning*.
   - Umpan balik langsung, bedah mekanisme jebakan (*Trap Anatomy Breakdown*), dukungan pintasan keyboard (`1–3` & `Enter`), dan rekap skor terbaik di `localStorage`.
5. **Blueprint.AI (`/blueprint`)**:
   - Mengubah ide menjadi satu file rencana `.md` dan satu prompt siap tempel untuk Claude Code, Antigravity, Cursor, atau Codex. Tersedia dalam bahasa Indonesia dan Inggris, dan tetap berjalan tanpa key apa pun.
   - Pencarian teknologi memakai Context7 (`/api/context7-search`, `CONTEXT7_API_KEY` opsional), dan isian otomatis memakai Gemini (`/api/blueprint-expand`, `GEMINI_API_KEY`). Pengguna juga bisa memakai key sendiri, yang hanya disimpan di peramban dan dikirim lewat header.
6. **Dukungan PWA Offline & Dual-Theme (`Header Quick-Toggle` & `/settings`)**:
   - **PWA Installable (`manifest.webmanifest` + `sw.js` + Shortcut `/qris`):** Setelah pemasangan awal berhasil saat online, kerangka aplikasi, analisis heuristik, pengecekan tautan dan QRIS, serta kuis tersedia secara offline. Penjelasan Gemini dan ekstraksi teks dari screenshot memerlukan koneksi.
   - Pergantian Bahasa **Indonesia ↔ English** dan tema **Slate & Glacier** (`#101820` / `#1B2732` / `#79C7E3`) ↔ **Ink & Glacier** (`#F5F5F2` / `#FFFFFF` / `#17627C`).

---

## Arsitektur & Tech Stack

- **Frontend & PWA:** React 18, TypeScript (Strict), Vite, Tailwind CSS, Lucide React, Web App Manifest + Service Worker [`public/sw.js`](public/sw.js)
- **Heuristic Engine & URL Inspector:** [`src/services/analyzer/heuristicEngine.ts`](src/services/analyzer/heuristicEngine.ts), [`src/services/analyzer/urlInspector.ts`](src/services/analyzer/urlInspector.ts)
- **Offline QRIS & Anti-Quishing Engine:** [`src/services/qris/qrisParser.ts`](src/services/qris/qrisParser.ts), [`src/services/qris/qrAnalyzer.ts`](src/services/qris/qrAnalyzer.ts), [`src/services/qris/qrDecoder.ts`](src/services/qris/qrDecoder.ts), [`src/services/qris/qrisSamples.ts`](src/services/qris/qrisSamples.ts), [`src/services/qris/qrisShareFormatter.ts`](src/services/qris/qrisShareFormatter.ts), [`src/hooks/useQrisCamera.ts`](src/hooks/useQrisCamera.ts)
- **Client Vision Prep, Dual Share & Storage:** [`src/services/analyzer/imagePreprocessor.ts`](src/services/analyzer/imagePreprocessor.ts), [`src/services/analyzer/shareFormatter.ts`](src/services/analyzer/shareFormatter.ts), [`src/services/analyzer/warningCardCanvas.ts`](src/services/analyzer/warningCardCanvas.ts), [`src/services/analyzer/scanHistoryStorage.ts`](src/services/analyzer/scanHistoryStorage.ts)
- **Quiz Bank & Stats:** [`src/services/quiz/quizBankId.ts`](src/services/quiz/quizBankId.ts), [`src/services/quiz/quizBankEn.ts`](src/services/quiz/quizBankEn.ts), [`src/services/quiz/quizStatsStorage.ts`](src/services/quiz/quizStatsStorage.ts)
- **Server-Side Gemini Proxies & Rate Limiter:** [`server/geminiProxyHandler.ts`](server/geminiProxyHandler.ts), [`server/geminiVisionHandler.ts`](server/geminiVisionHandler.ts), [`server/rateLimiter.ts`](server/rateLimiter.ts), middleware lokal di [`vite.config.ts`](vite.config.ts), serta Vercel Serverless Functions [`api/analyze.ts`](api/analyze.ts) dan [`api/scan-image.ts`](api/scan-image.ts)
- **Routing SPA & Header PWA:** [`vercel.json`](vercel.json)

### Sistem Token Warna Dual-Theme

| Peran Token | Slate & Glacier (Dark Mode) | Ink & Glacier (Light Mode) | Penggunaan |
| :--- | :--- | :--- | :--- |
| Canvas Utama | `#101820` | `#F5F5F2` | Background utama halaman |
| Permukaan Kartu | `#1B2732` | `#FFFFFF` | Kartu, panel analisis, modal (dengan hairline `1px`) |
| Accent & CTA | `#79C7E3` | `#17627C` | Tombol utama, tab dan navigasi aktif, tautan, focus ring |
| Teks di atas CTA | `#101820` | `#FFFFFF` | Label tombol utama dan tab aktif |
| Risiko Tinggi (Brick) | `#E58074` | `#A93226` | Peringatan kritis |
| Risiko Sedang (Ochre) | `#E0AE52` | `#A66310` | Peringatan sedang |
| Risiko Rendah (Leaf) | `#78BD86` | `#2E6E40` | Status aman, checklist selesai, feedback aman |

---

## Menjalankan Proyek Secara Lokal

1. **Instalasi dependensi:**
   ```bash
   pnpm install
   ```
2. **Konfigurasi environment (opsional untuk Gemini AI & Vision):**
   ```bash
   cp .env.example .env
   ```
   Isi `GEMINI_API_KEY` di `.env` jika ingin mengaktifkan endpoint server `/api/analyze` dan `/api/scan-image`. Jangan pernah meletakkan kunci API di variabel `VITE_*` atau melakukan commit `.env` ke Git.
3. **Jalankan server pengembangan:**
   ```bash
   pnpm run dev
   ```
4. **Jalankan unit tests & build produksi:**
   ```bash
   pnpm test
   pnpm run build
   ```

## Alur Pengembangan dan Rilis

1. Mulai perubahan di branch `dev`. GPT-6.3 Astra membuat rencana, GPT-6.2 Sol mengerjakan perubahan, lalu Astra meninjau hasilnya.
2. Jalankan `pnpm test` dan `pnpm run build` di `dev`. Setelah tinjauan selesai dan keduanya lulus, gabungkan `dev` ke `main`.
3. GPT-6.3 Astra meninjau kembali hasil penggabungan dan menjalankan kedua pemeriksaan di `main` sebelum push. Setelah push, periksa status deployment produksi proyek yang sudah ada di Vercel.
