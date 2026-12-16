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
2. **Penganalisis Pesan & URL Deep Inspector (`/analyzer`)**:
   - **Dua Mode Input (`Pesan / Chat` & `Cek Tautan / URL`):** Mendukung pemeriksaan pesan panjang maupun tautan/domain langsung.
   - **Trigger Word Highlighting:** Normalisasi teks dengan pemetaan indeks UTF-16 presisi tanpa menggeser posisi teks asli.
   - **URL Deep Inspector (100% Offline, Tanpa Visit):** Deteksi *typosquatting* domain bank/kurir/instansi resmi RI, *Punycode/homograph*, TLD rawan (`.xyz`, `.top`, `.site`), *shortener*, IP mentah, subdomain berlapis, HTTP tidak terenkripsi, dan lampiran `.apk`.
   - **Dual Share Tanpa Database:** Salin teks peringatan teranonimkan untuk grup WhatsApp maupun unduh **Kartu Peringatan PNG (`1080×1080`)** langsung dari Canvas browser.
   - **Riwayat Cek Lokal (`localStorage`):** Menyimpan maks 10 cek terakhir secara lokal dengan hapus 1-klik dan toggle opt-out di Pengaturan.
   - **Pemisahan Jelas Heuristik vs Gemini AI:** Penjelasan Gemini AI bersifat opsional dengan persetujuan eksplisit, hanya mengirim ringkasan indikator tersanitasi, dilindungi rate limiter per-IP di server, serta memiliki **Local Deterministic Fallback**.
3. **Kuis Keputusan Siber Interaktif (`/quiz`)**:
   - Skenario realistis lintas kanal (`WhatsApp`, `SMS`, `Email`, `Group Chat`, `Telegram`) dalam Bahasa Indonesia dan Inggris.
   - Umpan balik langsung, bedah mekanisme jebakan (*Trap Anatomy Breakdown*), dukungan pintasan keyboard (`1–3` & `Enter`), dan rekap skor ketahanan siber.
4. **Sistem Dual-Theme & Bilingual (`Header Quick-Toggle` & `/settings`)**:
   - Pergantian Bahasa **Indonesia ↔ English** secara langsung pada seluruh antarmuka dan hasil analisis.
   - Mode **Deep Slate** (`#0B0F17` / `#131A26` / Sapphire `#3B82F6` / Ice Periwinkle `#93C5FD`) dan **Swiss Light** (`#F7F8FA` / `#FFFFFF` / Klein Blue `#1D4ED8`).
   - Kontrol **Reduced Motion**, toggle **Riwayat Cek Lokal**, serta pembersihan cache sesi AI.

---

## Arsitektur & Tech Stack

- **Frontend:** React 18, TypeScript (Strict), Vite, Tailwind CSS, Lucide React
- **Heuristic Engine & URL Inspector:** [`src/services/analyzer/heuristicEngine.ts`](src/services/analyzer/heuristicEngine.ts), [`src/services/analyzer/urlInspector.ts`](src/services/analyzer/urlInspector.ts)
- **Client Share & History:** [`src/services/analyzer/shareFormatter.ts`](src/services/analyzer/shareFormatter.ts), [`src/services/analyzer/warningCardCanvas.ts`](src/services/analyzer/warningCardCanvas.ts), [`src/services/analyzer/scanHistoryStorage.ts`](src/services/analyzer/scanHistoryStorage.ts)
- **Server-Side Gemini Proxy & Rate Limiter:** [`server/geminiProxyHandler.ts`](server/geminiProxyHandler.ts), [`server/rateLimiter.ts`](server/rateLimiter.ts), middleware lokal di [`vite.config.ts`](vite.config.ts), dan Vercel Serverless Function [`api/analyze.ts`](api/analyze.ts)
- **Routing SPA:** [`vercel.json`](vercel.json)

### Sistem Token Warna Dual-Theme

| Peran Token | Deep Slate (Dark Mode) | Swiss Light (Light Mode) | Penggunaan |
| :--- | :--- | :--- | :--- |
| Canvas Utama | `#0B0F17` | `#F7F8FA` | Background utama halaman |
| Permukaan Kartu | `#131A26` | `#FFFFFF` | Kartu, panel analisis, modal (dengan hairline `1px`) |
| Primary Brand | `#3B82F6` | `#1D4ED8` | Tombol CTA utama, tab aktif, ikon merek |
| Secondary Accent | `#93C5FD` | `#1D4ED8` | Highlight informasi & penekanan heading |
| High-Risk / Trigger | `#FB7185` | `#BE123C` / `#D97706` | Peringatan kritis & kata pemicu teks |
| Safe / Education Accent | `#34D399` | `#059669` | Status aman, checklist selesai, feedback aman |

---

## Menjalankan Proyek Secara Lokal

1. **Instalasi dependensi:**
   ```bash
   pnpm install
   ```
2. **Konfigurasi environment (opsional untuk Gemini AI):**
   ```bash
   cp .env.example .env
   ```
   Isi `GEMINI_API_KEY` di `.env` jika ingin mengaktifkan endpoint server `/api/analyze`. Jangan pernah meletakkan kunci API di variabel `VITE_*` atau melakukan commit `.env` ke Git.
3. **Jalankan server pengembangan:**
   ```bash
   pnpm run dev
   ```
4. **Jalankan unit tests & build produksi:**
   ```bash
   pnpm test
   pnpm run build
   ```
