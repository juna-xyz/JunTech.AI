# JunTech.AI — Think Before You Click.

> **Kenali Ancamannya. Pahami Risikonya. Lindungi Dirimu.**

**JunTech.AI** adalah platform literasi keamanan siber dan analisis pesan mencurigakan berbantuan AI (*AI-assisted Cybersecurity Awareness and Suspicious Message Analysis Platform*) untuk pengguna umum, pelajar, dan pemula.

Aplikasi ini menggunakan alur **Analyze → Explain → Educate** dengan memadukan **Mesin Heuristik Deterministik Lokal** (transparan dan berbasis bukti teks) serta lapisan **Penjelasan Kontekstual Gemini AI** yang terisolasi di sisi server.

> [!IMPORTANT]
> **Positioning & Batasan Deteksi:** JunTech.AI adalah alat edukasi estimasi risiko, **bukan** antivirus, SIEM/EDR, atau sistem deteksi dengan jaminan keamanan mutlak. Hasil evaluasi selalu menyajikan indikator teramati dan estimasi risiko kualitatif (`LOW` / `MEDIUM` / `HIGH`).

---

## Riwayat Proyek & Rebranding

Proyek ini pada awalnya dibangun secara khusus untuk memenuhi tugas **OsJur (Ospek Jurusan)** dengan tujuan membantu mahasiswa dan pengguna umum memahami ancaman pesan mencurigakan secara praktis.

Seiring pengembangan lebih lanjut—meliputi penguatan mesin heuristik berbasis bukti, pemisahan integrasi Gemini AI di sisi server, serta perombakan desain menjadi *Modern Cybersecurity Command Center*—proyek ini resmi di-rebranding menjadi **JunTech.AI**. Ke depannya, **JunTech.AI** dipersiapkan untuk terus dikembangkan secara berkelanjutan dan terintegrasi ke dalam ekosistem **JunSpace**.

---

## Fitur Utama

1. **Beranda Edukasi & Sandbox Pemindaian Cepat (`/`)**:
   - Pengenalan kerangka kerja **Analyze → Explain → Educate** 3 langkah.
   - **Quick Inspection Sandbox**: Uji preset skenario ancaman nyata maupun teks kustom secara instan dengan sorotan kata pemicu langsung di peramban.
   - **Pustaka Taktik Rekayasa Sosial**: Kartu interaktif untuk membedah pola manipulasi populer (*Urgensi Palsu*, *Permintaan OTP/Kredensial*, *Berkas .APK*, *Umpan Hadiah/Bansos*) yang terhubung langsung ke Analyzer.
2. **Penganalisis Pesan Berbasis Bukti (`/analyzer`)**:
   - Normalisasi teks dengan pemetaan indeks presisi untuk **Trigger Word Highlighting** tanpa menggeser posisi teks asli.
   - Deteksi 6 pilar indikator (`URGENCY`, `CREDENTIAL`, `MALICIOUS_LINK`, `FINANCIAL_LURE`, `IMPERSONATION`, `SECRECY`) dan taktik psikologis.
   - **Keamanan Input**: Tautan URL tidak pernah dikunjungi/di-fetch otomatis, dan pesan pengguna diperlakukan ketat sebagai data mentah (*untrusted data*).
   - **Pemisahan Jelas Heuristik vs Gemini AI**: Penjelasan Gemini AI bersifat opsional dengan persetujuan eksplisit, hanya mengirim ringkasan indikator tersanitasi, serta memiliki **Local Deterministic Fallback** jika API key tidak tersedia atau limit tercapai.
3. **Kuis Keputusan Siber Interaktif (`/quiz`)**:
   - 5 skenario realistis lintas kanal (`WhatsApp`, `SMS`, `Email`, `Group Chat`, `Telegram`) dalam Bahasa Indonesia dan Inggris.
   - Umpan balik langsung, bedah mekanisme jebakan (*Trap Anatomy Breakdown*), dukungan pintasan keyboard (`1–3` & `Enter`), dan rekap skor ketahanan siber.
4. **Pengaturan Bilingual & Tema (`/settings` modal)**:
   - Pergantian Bahasa **Indonesia ↔ English** secara langsung pada seluruh antarmuka dan hasil analisis.
   - Mode **Command Dark** (default Dark Navy `#080F1F` + Electric Blue `#2563EB` + Cyan `#22D3EE` + White `#FFFFFF`) dan **Light Clarity**.
   - Kontrol **Reduced Motion** serta pembersihan cache sesi AI.

---

## Arsitektur & Tech Stack

- **Frontend:** React 18, TypeScript (Strict), Vite, Tailwind CSS, Lucide React
- **Heuristic Engine:** [`src/services/analyzer/heuristicEngine.ts`](src/services/analyzer/heuristicEngine.ts)
- **Server-Side Gemini Proxy:** [`server/geminiProxyHandler.ts`](server/geminiProxyHandler.ts), middleware lokal di [`vite.config.ts`](vite.config.ts), dan Vercel Serverless Function [`api/analyze.ts`](api/analyze.ts)
- **Routing SPA:** [`vercel.json`](vercel.json)

### Palet Desain Modern Cybersecurity Command Center

| Peran Token | Nilai Hex | Penggunaan |
| :--- | :--- | :--- |
| Canvas Utama | `#080F1F` | Background utama Dark Navy Command Center |
| Permukaan Kartu | `#0E1930` / `#132240` | Kartu elevasi, panel analisis, dan modal |
| Aksen Interaktif | `#2563EB` | Tombol CTA primer dan status navigasi aktif |
| Highlight Teknologi | `#22D3EE` | Fokus kontrol, badge teknologi, aksen indikator |
| Teks Utama | `#FFFFFF` | Judul, label penting, dan keterbacaan utama |
| Aksen Aman Terbatas | `#34D399` | Feedback aman, status risiko rendah, checklist selesai |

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
   Jika `.env` tidak diisi, aplikasi tetap berjalan penuh menggunakan **Mesin Heuristik Lokal** dan **Local Deterministic Fallback**.
3. **Jalankan server pengembangan:**
   ```bash
   pnpm run dev
   ```
4. **Build & typecheck produksi:**
   ```bash
   pnpm run build
   ```
