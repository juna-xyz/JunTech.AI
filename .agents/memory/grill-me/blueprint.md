# Architecture Decision Record (ADR) — Blueprint.AI, modul JunTech.AI

**Project Slug:** `juntech-ai`
**Topic Slug:** `blueprint`
**Date:** 2026-12-25
**Status:** CHECKPOINT 1 disetujui user pada 2026-12-25, termasuk U1 sampai U4. Implementasi selesai
**Branch:** `feat/blueprint`, dibuat dari `origin/dev` (`cd14bcd`)
**Sumber:** `BLUEPRINT_PLAN.md` (sumber kebenaran tunggal). Dokumen itu menggantikan Fase 1 sampai 3 `AGENTS.md`, jadi tidak ada wawancara ulang.

---

## 1. Konteks

Blueprint.AI mengubah ide proyek menjadi satu file Blueprint `.md` dan satu prompt siap tempel untuk agent (Claude Code, Antigravity, Cursor, Codex). Penggunanya orang awam dan developer, dalam satu layar yang sama. Modul ini hidup di dalam JunTech.AI sebagai tab `/blueprint`, bukan produk terpisah.

Prinsip kerja: perubahan terkecil yang lengkap, pakai ulang yang sudah ada, nol dependency baru.

**Catatan basis branch.** `git merge-base --is-ancestor origin/main origin/dev` bernilai salah karena `main` memiliki satu merge commit (`c81ce4f`) yang tidak ada di `dev`. Isi file kedua branch identik (tree `c90e24c`). Pemilik repo menyetujui branch dari `origin/dev` pada 2026-12-25.

---

## 2. Keputusan

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Bentuk produk | Modul di JunTech.AI, tab `/blueprint`, di-lazy-load | Tidak dipublikasikan terpisah, sehingga masalah domain dan npm hilang |
| Arsitektur | Vercel Functions `api/*.ts` + `server/*Handler.ts` + middleware dev di `vite.config.ts` | Repo memakai React 18, Vite 5, Tailwind 3, TS 5. Tidak ada Next.js |
| Panggilan eksternal | Semua lewat `/api/*` | CSP `connect-src 'self'` memblokir panggilan langsung dari browser |
| Tampilan | Token, font, `Button`, `Badge`, dan `Card` yang sudah ada | Modul harus terasa satu produk |
| Validasi dan preview | Validator tulis tangan, renderer blok React sendiri | Repo tidak punya zod. Preview dirender dari blok data, tanpa HTML mentah |
| Penyedia AI | Gemini saja | Pola handler Gemini sudah ada. OpenAI menambah skema dan endpoint kedua |
| Key server | `GEMINI_API_KEY` dipakai seperti Analyzer, limit 6 per menit per IP. User boleh memakai key sendiri | Tanpa flag baru |
| Cache Context7 | Memori function 1 jam (maks 200 entri) + `sessionStorage` klien | `/api/*` memakai `Cache-Control: no-store` |
| Pipeline Stitch | Fase 4, 5, dan 7 dilewati. Dua checkpoint | Design system sudah ada, modul tanpa hero atau fotografi |
| `font-mono` | Hanya blok teks mentah `.md` dan field API key | Aturan `AGENTS.md` |

**Di luar lingkup rilis pertama:** akun, database, URL berbagi, ekspor ZIP, import/export JSON, OpenAI, kartu promosi di Dashboard, penyimpanan cuplikan docs, perubahan tagline atau positioning.

---

## 3. Aturan keamanan yang mengikat

1. Key hanya lewat header (`x-ai-key`, `x-context7-key`). Tidak pernah di URL, log, penyimpanan server, atau respons.
2. Pencarian Context7 selalu mengirim `query=getting started`. Ide user tidak pernah dikirim ke Context7.
3. Host upstream tetap. Tidak ada URL dari user. Body maksimal 16KB, timeout upstream 12 detik.
4. Ide user dibungkus sebagai data, bukan instruksi. Output model tidak dipercaya dan selalu melewati sanitizer.
5. Tanpa `dangerouslySetInnerHTML`. Semua isi dirender sebagai teks.

---

## 4. Hasil verifikasi bagian 13 (2026-12-25)

| Hal | Hasil | Bukti |
| :--- | :--- | :--- |
| Model `gemini-2.5-flash` | **Sudah deprecated.** Sejak 1 Desember 2026, permintaan otomatis dialihkan ke `gemini-3.5-flash-lite` dengan tarif model itu | ai.google.dev, halaman Deprecations |
| `responseSchema` | Referensi REST kini mendokumentasikan `responseJsonSchema`. `gemini-3.5-flash-lite` mendukung structured output | ai.google.dev, `generateContent` dan halaman model |
| `temperature` | Deprecated mulai Gemini 3.5 Flash-Lite. Tidak akan dikirim oleh endpoint baru | Panduan migrasi Gemini 3.6 / 3.5 Flash-Lite |
| Respons `libs/search` | `{ results[], searchFilterApplied }`. Tiap hasil memuat `id`, `title`, `versions`, dan metadata lain. Dua uji nyata masing-masing mengembalikan 5 hasil | Panggilan langsung, HTTP 200 |
| `query` wajib | Dalam praktik HTTP 200 tanpa `query`. Tetap selalu dikirim sesuai plan | Panggilan langsung |
| Kuota Context7 tanpa key | Header menunjukkan limit 1000, reset 2027-01-01 UTC | Header `ratelimit-*` |
| `public/sw.js` | `/api/*` dilewati, semua chunk build di-precache, navigasi jatuh ke `/index.html`. Tidak perlu diubah | Pembacaan kode. Uji offline nyata di verifikasi akhir |
| `Footer.tsx` | Tidak menampilkan daftar tab. Tidak perlu diubah | Pembacaan kode |
| CSP saat `pnpm preview` | `vite preview` **tidak** mengirim header CSP. Uji memakai proxy lokal di luar repo yang memasang header dari `vercel.json` | `curl -I` |
| Unduhan Blob di bawah CSP produksi | Berfungsi, isi file sama dengan teks mentah, nol pelanggaran CSP | Uji Chromium lewat proxy di atas |
| `/blueprint` offline | Terbuka, draft utuh, unduh dan stack manual berfungsi | Uji Chromium dengan service worker aktif |
| File instruksi agent | Claude Code `CLAUDE.md`. Codex `AGENTS.md`. Cursor `.cursor/rules/*.mdc`. Antigravity `AGENTS.md`, `GEMINI.md`, atau `.agents/rules/*.md`. `SPEC.md` dari plan tidak dimuat otomatis, jadi diganti `AGENTS.md` | Dokumentasi tiap agent |

Belum diverifikasi: jawaban Gemini yang sukses dengan key nyata, karena tidak ada key di lingkungan pengerjaan. Bentuk permintaan sudah lolos validasi field Google, dan jalur sukses diuji dengan upstream tiruan.

---

## 5. Perubahan terhadap plan (disetujui)

| # | Masalah | Keputusan |
| :--- | :--- | :--- |
| U1 | Bagian 6 meminta memakai ulang `readBodyTextWithLimit` dan helper parse JSON, tetapi keduanya tidak diekspor dan filenya tidak ada di bagian 4 | Tambah kata `export` pada `readBodyTextWithLimit` dan `PayloadTooLargeError` di `api/analyze.ts`. Tidak ada logika yang berubah. `stripMarkdownFences` ternyata tidak diperlukan, jadi `server/geminiProxyHandler.ts` tidak disentuh |
| U2 | `AGENTS.md` membatasi komponen 250 baris, sedangkan bagian 4 menaruh empat bagian editor dan form skill di satu file | Lima file tambahan di folder yang sama: `BlueprintFields`, `BlueprintAutoFill`, `BlueprintSkillPicker` (dari editor), `BlueprintBlocks` (dari preview), `BlueprintRecent` (dari screen). Semua komponen di bawah 250 baris |
| U3 | Model default di plan sudah deprecated | Endpoint baru memakai default `gemini-3.5-flash-lite`. `GEMINI_MODEL` tetap menang bila diisi. Analyzer tidak disentuh |
| U4 | FR-04 mewajibkan tombol AI nonaktif bila server tidak punya key, tetapi kontrak API tidak menyediakan cara mengetahuinya | `POST /api/blueprint-expand` dengan body `{ "check": true }` menjawab 200 `{ available, configured }` tanpa memanggil Gemini. Hasilnya di-cache per sesi |

---

## 6. Risiko yang diterima

- `GEMINI_API_KEY` dipakai bersama Analyzer. Rate limiter berada di memori per instance, jadi bukan perlindungan kuat terhadap penyalahgunaan terdistribusi. Menghapus key server mematikan fitur AI ini **dan** penjelasan AI di Analyzer.
- Tanpa `CONTEXT7_API_KEY`, semua pengunjung berbagi kuota anonim dari IP server. Entri manual tetap berfungsi saat kuota habis.
- Key user di `localStorage` dapat dibaca skrip mana pun di origin yang sama. Mitigasi: peringatan terlihat, tombol hapus semua, tanpa HTML mentah, CSP ketat.
- Tema bawaan tidak konsisten: kode dan `DESIGN.md` memakai Deep Slate, `AGENTS.md` mewajibkan Light. Tidak diubah di tugas ini.

---

## 7. Audit bug dan keamanan sebelum rilis (2026-12-25)

| Temuan | Perbaikan |
| :--- | :--- |
| Situs lain bisa menghabiskan kuota Gemini lewat browser pengunjungnya, karena keempat endpoint menerima `text/plain` tanpa preflight CORS | Semua endpoint hanya menerima `application/json` (415 untuk lainnya), dicek sebelum rate limiter. `server/requestGuard.ts` |
| Vite 5 punya celah critical pada dev server yang terbuka ke jaringan, dan config memakai `host: true` | Vite 6.4.6, `host: true` dihapus. Untuk uji di HP: `pnpm dev --host` |
| Halaman lazy yang gagal dimuat membuat seluruh aplikasi kosong | `ScreenErrorBoundary` dengan tombol muat ulang untuk QRIS dan Blueprint |
| Isi otomatis menimpa peran teknologi yang diketik user | `mergeSuggestion` membandingkan nama dan peran |
| Proyek tanpa nama hilang saat membuat proyek baru, dan teks yang dihapus tetap tersimpan di riwayat | Riwayat mengikuti perubahan isi, bukan hanya nama dan ide |
| Dua tab saling menimpa tulisan | Tab mengambil draft yang lebih baru lewat event `storage` |
| Gemini sesaat menjawab 503 saat ramai (1 dari 3 permintaan pada uji production) | Isi otomatis mengulang sampai 2 kali di dalam batas 12 detik |
| Analyzer dan scan screenshot memanggil Gemini tanpa batas waktu | Timeout 1 detik lebih cepat dari batas tunggu browser |
| Key Context7 milik server yang rusak mematikan pencarian untuk semua orang | Pencarian diulang tanpa key |
| Ide yang diawali `<!--` menyembunyikan bagian setelahnya, backslash merusak kolom tabel | Escape tambahan di compiler |

Risiko tersisa: endpoint tetap publik dan rate limiter per instance. Batas belanja harus dipasang di akun Google AI milik pemilik.
