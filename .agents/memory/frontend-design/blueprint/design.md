# Design Specification — Blueprint.AI

**Project Slug:** `juntech-ai`
**Module Slug:** `blueprint`
**Sumber:** `BLUEPRINT_PLAN.md` bagian 9 dan 10, `DESIGN.md`, `src/index.css`, `tailwind.config.js`

Modul ini memakai design system JunTech.AI apa adanya. **Tidak ada token warna, font, atau CSS global baru.** Dokumen ini hanya menetapkan cara memakainya.

---

## 1. Token dan makna warna

| Peran | Kelas |
| :--- | :--- |
| Latar, permukaan, garis | `bg-canvas`, `bg-surface`, `bg-surface-muted`, `border-hairline` |
| Teks | `text-ink`, `text-ink-secondary`, `text-ink-muted` |
| Aksi utama | `Button` primary (`bg-cta`), satu per area |
| Terpilih | `bg-brand-soft text-accent`, selalu disertai `aria-pressed`, `aria-selected`, atau ikon centang |
| Terverifikasi Context7 | `Badge` varian `low` |
| Peringatan (token besar, key tidak ada) | `Badge` varian `medium`. Tidak pernah untuk dekorasi |
| Kategori skill | `Badge` netral dengan ikon Lucide dan label. Tanpa warna per kategori |

Radius: `rounded-card`, `rounded-control`, `rounded-badge`.
Font: Bricolage Grotesque untuk H1 dan H2, Hanken Grotesk untuk sisanya. `font-mono` hanya di blok teks mentah `.md` dan field API key. ID library memakai font sans.

### Kontras terukur

Dihitung dari nilai di `src/index.css`, dengan warna transparan digabungkan ke latarnya.

| Pasangan | Deep Slate | Swiss Light | Minimal |
| :--- | :--- | :--- | :--- |
| `risk-low-ink` di `risk-low-soft` (lencana terverifikasi) | 7,23 | 5,21 | 4,5 |
| `risk-medium-ink` di `risk-medium-soft` (peringatan) | 8,19 | 5,89 | 4,5 |
| `risk-high-ink` di `risk-high-soft` (error) | 5,30 | 7,30 | 4,5 |
| `accent` di `brand-soft` (terpilih) | 8,13 | 6,16 | 4,5 |
| `ink-secondary` di `surface-muted` (teks mentah) | 12,32 | 9,90 | 4,5 |
| `ink-muted` di `surface` (teks bantu) | 8,23 | 7,58 | 4,5 |
| `cta-ink` di `cta` | 5,34 | 6,93 | 4,5 |
| `control-line` di `surface` (garis input) | 3,99 | 3,12 | 3,0 |
| `control-line` di `surface-muted` (garis input) | 4,18 | **2,98** | 3,0 |

Aturan dari hasil terakhir: **input di modul ini selalu berlatar `bg-surface`**, bukan `bg-surface-muted`.

---

## 2. Tata letak

**Header.** Tab kelima berlabel "Blueprint" di kedua bahasa. Sudah diukur pada build asli: tidak ada overflow dari 360px sampai 1440px. Pada 390px semua label tetap utuh dengan jarak minimal 11px. Pada 360px label dua kata turun ke dua baris di dalam tinggi 44px yang sama.

**Start.** H1, satu kalimat penjelasan, lalu empat contoh sebagai daftar baris yang bisa dipilih dalam grid dua kolom (satu kolom di mobile). "Mulai kosong" adalah tombol outline di bawahnya. Tanpa foto dan tanpa badge di atas judul.

**Studio desktop (`lg` ke atas).** Grid 12 kolom, pembagian 5:7 seperti `AnalyzerScreen`.

```text
+----------------------------------------------------------------+
| H1 Blueprint                      [Terakhir] [Kunci API]       |
| Satu kalimat penjelasan                                        |
+-------------------------+--------------------------------------+
| 1 Ceritakan idemu       | [Blueprint | Prompt]   [ID | EN]     |
|   Nama, Ide             | [Rapi | Teks mentah]   ~3.200 token  |
|   [Isi otomatis AI]     |                                      |
|   Pengguna, Tujuan      |  Isi preview                         |
| 2 Isi proyek            |                                      |
| 3 Teknologi (opsional)  | [Unduh .md] [Salin]                  |
| 4 Cara AI bekerja       | Cara pakai: 3 baris                  |
+-------------------------+--------------------------------------+
```

Kolom preview sticky di desktop agar hasil tetap terlihat saat mengisi form.

**Studio mobile.** Segmented `Isi` / `Hasil` dengan `role="tablist"`. Isian tidak hilang saat berpindah.

Semua anak flex dan grid memakai `min-w-0`. Teks panjang tanpa spasi harus terpotong ke baris baru, bukan melebar. Blok teks mentah boleh menggulir di dalam kotaknya sendiri.

---

## 3. Komponen dan perilaku

- **Angka bagian 1 sampai 4** tampil karena urutannya penting bagi pemula.
- **Tombol** memakai `Button` ukuran `md` (44px). Ukuran `sm` (38px) tidak dipakai karena target sentuh minimal 44px.
- **Tooltip glosarium** (Context7, MCP, skill, agent, tech stack, PRD) dibuka dengan tap, klik, atau keyboard, bukan hanya hover. Esc menutup. Isi satu kalimat tanpa jargon.
- **Combobox stack** mengikuti pola ARIA combobox dengan listbox: panah untuk berpindah, Enter memilih, Esc menutup.
- **Dialog Kunci API** memakai `<dialog>` native dan kelas `settings-dialog` yang sudah ada, sama seperti `SettingsModal`.
- **Salin** mengganti ikon menjadi centang selama 1,5 detik dan mengumumkan hasil lewat `role="status"`.
- **Unduh** mengikuti pola `warningCardCanvas.ts`: `Blob`, `<a download>`, lalu `revokeObjectURL`.
- **Loading** memakai skeleton, bukan teks saja. **Error** selalu punya langkah berikutnya.

---

## 4. Gerak

- 120 sampai 200ms dengan `cubic-bezier(0.23,1,0.32,1)`. Properti disebut eksplisit, tanpa `transition: all`.
- `:active` scale `0.97` pada kontrol milik modul. Hover di dalam `(hover: hover) and (pointer: fine)`.
- `reducedMotion` dan `prefers-reduced-motion` sudah ditangani global di `index.css`. Modul tidak memakai animasi berbasis JavaScript.
- Tanpa scroll-reveal.

---

## 5. Teks

- Semua string lewat `TRANSLATIONS`, ID dan EN, kunci berawalan `bp`.
- Teks bantu bagian mengikuti bagian 9 plan. Contoh: "Tulis seperti bercerita. Tidak perlu istilah teknis."
- Pengungkapan di bawah tombol AI: "Ide kamu dikirim ke Google Gemini untuk diisikan otomatis. Tidak disimpan oleh Blueprint.AI."
- Nama file per agent (`CLAUDE.md`, `AGENTS.md`, dan lainnya) ditulis sebagai saran.
- Tanpa "Terjadi kesalahan". Sebut apa yang terjadi dan apa yang bisa dilakukan.

**Dilarang:** gradasi ungu atau cyan ke biru, glow neon, kotak placeholder abu-abu, `border-dashed` dekoratif, latar grid, kartu miring, panah di tombol tanpa navigasi, badge huruf besar di atas tiap judul.

---

## 6. Rencana verifikasi visual

Screenshot 1440px dan 390px di Deep Slate dan Swiss Light pada CHECKPOINT 2. Ditambah uji isi terburuk: nama proyek sangat panjang tanpa spasi, state kosong, teks non-Latin, dan emoji. Audit lima pilar (Token Fidelity, Layout Hierarchy, Anti-Cliché, A11y, Code Quality) sebelum selesai.

**Hasil 2026-12-25:** tanpa overflow horizontal di 390px dan 1440px pada kedua tema. Kontras semua teks yang dirender diukur di browser: terendah 5,30:1 di Deep Slate dan 5,21:1 di Swiss Light.
