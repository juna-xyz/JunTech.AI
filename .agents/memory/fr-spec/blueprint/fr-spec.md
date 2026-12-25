# Functional Requirements Specification (FR-Spec) — Blueprint.AI

**Project Slug:** `juntech-ai`
**Module Slug:** `blueprint`
**Route:** `/blueprint`
**Sumber:** `BLUEPRINT_PLAN.md` bagian 3, 6, 9, dan 12. ADR: `.agents/memory/grill-me/blueprint.md`
**Total FR:** 14
**Total layar:** 3 (Start, Studio, Dialog Kunci API)

> Skill `fr-spec` meminta rasio FR dan layar 1:1 sebagai kontrak untuk Stitch. Stitch dilewati di modul ini, jadi pemetaan mengikuti plan: 14 FR ke 3 layar.

---

## 1. Matriks keterlacakan

| ID | Kebutuhan | Layar | Komponen utama |
| :--- | :--- | :--- | :--- |
| FR-01 | Tab Blueprint di Header membuka `/blueprint`, ikut bahasa dan tema yang ada | Semua | `Header`, `App`, `BlueprintScreen` |
| FR-02 | Tanpa draft: 4 kartu contoh dan "Mulai kosong". Contoh mengisi bagian 2 sampai 4 | Start | `BlueprintStart`, `presets.ts` |
| FR-03 | Bagian 1: nama (wajib), ide (wajib), pengguna, tujuan | Studio | `BlueprintEditor` |
| FR-04 | "Isi otomatis dengan AI". Nonaktif dengan penjelasan bila tidak ada key user maupun server | Studio | `BlueprintEditor`, `expandClient.ts` |
| FR-05 | Bagian 2: fitur wajib, belum sekarang, batasan, tampilan yang diinginkan | Studio | `BlueprintEditor` |
| FR-06 | Bagian 3: cari library lewat Context7, simpan ID terverifikasi dan versi, boleh manual tanpa ID | Studio | `StackPicker`, `context7Client.ts` |
| FR-07 | Bagian 4: agent target, skill per kategori, skill kustom, toggle Context7, toggle "Boleh tanya dulu" | Studio | `BlueprintEditor`, `skills.ts` |
| FR-08 | Preview langsung: tab Blueprint dan Prompt, tampilan Rapi dan Teks mentah, estimasi token | Studio | `BlueprintPreview`, `compiler.ts` |
| FR-09 | Salin dan Unduh `<slug>-blueprint.md`, umpan balik diumumkan ke screen reader | Studio | `BlueprintPreview` |
| FR-10 | Toggle bahasa output ID/EN, default mengikuti bahasa UI | Studio | `BlueprintPreview` |
| FR-11 | Autosave draft, 10 proyek terakhir, menu "Terakhir" | Studio | `useBlueprintDraft`, `storage.ts` |
| FR-12 | Key Gemini dan Context7 milik user, peringatan keamanan, hapus semua key | Dialog | `BlueprintKeysDialog` |
| FR-13 | Strip "Cara pakai" (3 baris) dan tooltip glosarium | Studio | `BlueprintPreview`, `BlueprintEditor` |
| FR-14 | Setiap kegagalan menjelaskan langkah berikutnya, aplikasi tetap bisa dipakai | Semua | Semua klien dan `storage.ts` |

---

## 2. Rincian per layar

### 2.1. Start

Tampil bila tidak ada draft tersimpan.

- Empat contoh dengan deskripsi satu baris: Aplikasi web, Halaman promosi, API / backend, Agent AI / alat CLI.
- "Mulai kosong" membuka Studio tanpa isi.
- Memilih contoh mengisi bagian 2 sampai 4 dan skill bawaannya. Nama dan ide tetap kosong karena hanya user yang tahu.
- Contoh API / backend tidak mengaktifkan skill desain apa pun.

### 2.2. Studio

Split 5:7 mulai breakpoint `lg`. Di bawahnya, segmented `Isi` / `Hasil`.

**Editor.** Empat bagian berurutan. Hanya nama proyek dan ide yang wajib. Input kosong atau parsial tetap menghasilkan Blueprint yang valid: bagian kosong dihilangkan dan isinya tidak pernah dikarang.

| State "Isi otomatis dengan AI" | Perilaku |
| :--- | :--- |
| Nonaktif | Penjelasan terlihat: tidak ada key, ide di bawah 10 karakter, atau sedang offline |
| Memuat | Tombol terkunci dan status diumumkan. Form tetap bisa dibaca |
| Berhasil | Hasil masuk ke form sebagai draft yang bisa diedit. Isian yang sudah ditulis user tidak ditimpa |
| Gagal | Pesan menyebut penyebab (dibatasi, timeout, respons tidak valid) dan langkah berikutnya, dengan tombol coba lagi |

| State pencarian Context7 | Perilaku |
| :--- | :--- |
| Memuat | Debounce 350ms. Respons usang diabaikan |
| Ada hasil | Combobox yang bisa dipakai penuh dengan keyboard. Memilih hasil menyimpan `libraryId` dan menampilkan lencana "Terverifikasi Context7" |
| Kosong | Tawarkan menambah nama secara manual |
| Gagal atau 429 | "Pencarian Context7 sedang dibatasi. Ketik nama teknologi manual atau isi key Context7 di Kunci API." Entri manual tetap valid |

**Preview.** Dirender dari `Block[]` yang sama dengan file unduhan. Estimasi token `ceil(karakter / 4)` dengan peringatan di atas 8.000.

**Batas data.** Riwayat 10, skill kustom 20, aturan per skill kustom 7, ide 3.000 karakter, item daftar 500 karakter.

### 2.3. Dialog Kunci API

- Dua field opsional: Gemini dan Context7. Disimpan hanya di browser ini (`juntech_blueprint_keys`).
- Peringatan terlihat: jangan simpan key di komputer bersama.
- "Hapus semua key" menghapus keduanya dan mengumumkan hasilnya.
- Fokus terjebak di dialog, Esc menutup, fokus kembali ke tombol pembuka.

---

## 3. Kontrak endpoint

| | `POST /api/context7-search` | `POST /api/blueprint-expand` |
| :--- | :--- | :--- |
| Body | `{ libraryName }`, 1 sampai 80 karakter | `{ idea, outputLang }`, ide 10 sampai 3.000 karakter |
| Header key | `x-context7-key`, lalu env `CONTEXT7_API_KEY`. Boleh kosong | `x-ai-key`, lalu env `GEMINI_API_KEY`. Wajib salah satu |
| Limit | 20 per menit per IP | 6 per menit per IP |
| Sukses | `{ available, results: [{ id, title }], usedKey }`, maks 8 | `{ available, result }`, hanya field draft yang dikenal |
| Tanpa key | Tetap jalan dengan kuota anonim | 503 `{ available: false, configured: false }` |
| Input buruk | 400 | 400 |
| Terlalu besar | 413 | 413 |
| Upstream 429 | 429 `{ available: false, rateLimited: true }` | 429 `{ available: false, rateLimited: true }` |
| Timeout 12 detik | 504 `{ available: false, error }` | 504 `{ available: false, error }` |

U4 (disetujui): `blueprint-expand` menerima `{ "check": true }` dan menjawab 200 `{ available, configured }` tanpa memanggil Gemini.

---

## 4. Kriteria penerimaan

- [x] Orang non-IT mencapai Blueprint dan prompt hanya dengan bahasa sehari-hari, stack dikosongkan. Alurnya diuji otomatis, belum diuji dengan pengguna nyata.
- [x] Berjalan penuh tanpa key. Tombol AI nonaktif dengan penjelasan, tidak disembunyikan.
- [x] Library ID terverifikasi muncul di file. Jalur gagal tetap bisa dipakai.
- [x] Tidak ada key di URL, respons, atau log. "Hapus semua key" menghapus semuanya.
- [x] `localStorage` rusak tidak membuat aplikasi crash.
- [x] Contoh API / backend menghasilkan Blueprint tanpa skill desain.
- [x] Tidak ada dependency baru dan CSP di `vercel.json` tidak berubah. Versi Vite dinaikkan ke 6.4.6 pada audit keamanan (lihat ADR bagian 7).
- [x] Analyzer, QRIS, dan Quiz tidak berubah perilakunya. Hanya file yang disetujui yang disentuh.
- [x] `pnpm build` dan `pnpm test` lulus. Tanpa overflow horizontal dan error konsol di 390px dan 1440px, kedua tema. Kontras warna terukur.
