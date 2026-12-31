# Architecture Decision Record (ADR): JunTech.AI platform overhaul

**Project Slug:** `juntech-ai`
**Topic Slug:** `platform-overhaul`
**Date:** 2026-12-29
**Status:** Fase A, B, dan C selesai dibangun. User mengizinkan B dan C diteruskan tanpa berhenti di checkpoint
**Branch:** `dev`
**Sumber:** `JUNTECH_OVERHAUL_PLAN.md` (sumber kebenaran tunggal)

## Alur kerja

Plan itu berisi spesifikasi, peta layar, dan arah desain yang ditulis user, jadi menggantikan Fase 1 sampai 3 `AGENTS.md`. Gerbang berhentinya adalah Checkpoint A, B, dan C di plan. Pipeline Stitch dan Imagen (Fase 4, 5, dan 7) dilewati seperti pada modul Blueprint: design system sudah ada dan plan mengunci palet, font, serta komponen.

## Keputusan Fase A

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| State navigasi | Satu nilai `AppPath`, dipetakan lewat `src/services/routes.ts` | Alamat, tab, dan sub-tab tidak bisa saling berbeda |
| Alamat lama | `/analyzer`, `/qris`, `/quiz`, dan versi `#/` membuka CySec, lalu alamatnya diganti ke `/cysec/...` | Pintasan PWA dan tautan lama tetap jalan |
| Status `/api/tech-feed` saat upstream gagal | HTTP 200 dengan `available: false` | Status 5xx selalu muncul sebagai error di konsol browser |
| Upstream berita | Dua host tetap, `redirect: 'error'`, hanya tautan `https://`, judul dibersihkan dari karakter kontrol dan bidi | Data dari luar tidak dipercaya |
| Hover | `hoverOnlyWhenSupported` di Tailwind | Semua `hover:` otomatis dibatasi ke `(hover: hover) and (pointer: fine)` |
| Service worker | Aset precache dicocokkan lewat pathname | URL ikon kini memakai `?v=2`, dan pencocokan dengan query selalu meleset saat offline |
| `/network` di Fase A | Halaman pemberitahuan singkat | Isi sebenarnya dibangun di Fase C, sebelum `main` disentuh |

## Revisi beranda dari user (Checkpoint A)

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Posisi ticker | Selalu di antara hero dan panel sub-web, di semua lebar layar | Permintaan user |
| Kartu sub-web | Diganti tiga panel yang bisa dimainkan: ide jadi file `.md`, cari tanda bahaya, dan kirim ping | Tiga kartu seragam terasa monoton |
| Isi lembar Blueprint | Keluaran `compile()` yang asli, bukan contoh tempelan | Yang terlihat sama dengan yang didapat |
| Panel Network | Selalu memakai token tema gelap lewat kelas `.dark` | Memberi kontras tanpa token warna baru |
| Header | `bg-surface` penuh | `bg-surface/95` tidak menghasilkan CSS karena warnanya CSS variable, jadi header tembus pandang |

## Keputusan Fase B

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Item katalog | Memakai `BlueprintState` yang sudah ada: gaya masuk ke `lookAndFeel`, paket teknologi ke `stack`, skill ke `enabledSkillIds` | Tidak perlu migrasi draft lama, dan compiler tidak berubah |
| Rencana penuh | Pemasangan ditolak utuh dengan pesan, bukan dipotong | Potongan diam-diam membuat rencana salah |
| Melepas paket | Teknologi yang masih dipakai paket lain tetap tinggal, misalnya React | Melepas satu paket tidak merusak paket lain |
| ID Context7 | Satu peta di `libraryIds.ts`, dicari di Context7 pada 29 Des 2026, juga dipakai starter | Agent langsung tahu dokumentasi yang benar |
| Setelah dibuka ulang | Draft yang masih terbuka langsung masuk workspace. Tombol Katalog kembali tanpa menghapus draft | Pekerjaan terakhir paling sering dicari |

## Keputusan Fase C

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Alamat | `/network` untuk Belajar, lalu `/network/lab`, `/network/calc`, `/network/review` | Tiap tab bisa dibagikan, dan tombol Kembali berfungsi |
| Tab Network | Semua tab tetap terpasang dan hanya disembunyikan | Isi terminal dan teks yang ditempel tidak hilang saat pindah tab |
| Penilai lab | Memeriksa keadaan akhir perangkat, bukan teks perintah | Semua cara yang benar diterima |
| Review lokal | Langsung berjalan saat teks berubah, tanpa tombol | Tidak ada yang dikirim, jadi tidak perlu persetujuan |
| Penyamaran | Setelah kata seperti `password` atau `key`, semua kata disembunyikan kecuali kata perintah yang dikenal. Catatan dan IP publik juga disamarkan, dan teks akhirnya bisa dibaca sebelum dikirim | Daftar pola per perintah terbukti bocor di 24 bentuk. Tetap bisa meleset, jadi peringatannya dipertahankan |
| Gemini | `server/geminiJson.ts` dipakai bersama oleh Blueprint dan Review Config | Batas waktu, retry, dan kerahasiaan key cukup diatur di satu tempat |
| Tes | `tests/register.mjs` mengarahkan impor `.js` ke `.ts` | Impor `.js` dibutuhkan Vercel, sedangkan `package.json` tidak boleh berubah |
| Tangkapan layar README | `docs/screenshots/`, di luar `public/` | Tidak ikut ke bundle dan cache offline |

## Revisi 5.1 dan audit menyeluruh

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Tombol jeda ticker | Dihapus, lalu dikembalikan di 5.4. Ticker tetap berhenti saat disentuh, disorot, atau difokus, dan diam total saat Kurangi Gerakan aktif | Permintaan user, dan WCAG 2.2.2 tetap terpenuhi |
| Tombol pengaturan | Tiga fader yang menampilkan bahasa, tema, dan gerakan yang sedang aktif | Ikonnya menyampaikan keadaan, bukan hiasan |
| Latar belakang | Garis guilloche di satu canvas, tiap area punya ukirannya sendiri | Terkait langsung dengan tema keaslian, tanpa gradasi atau blur |
| Batas Gemini | Selain per menit, ada batas harian 200 per IP dan 1500 untuk semua, per rute dan per instance | Batas per menit saja masih mengizinkan sekitar 43.000 panggilan sehari dari satu IP |
| Cek ketersediaan key | Tidak dihitung sebagai permintaan AI | Enam orang di satu Wi-Fi bisa menghabiskan jatah tanpa memakai AI |
| API lokal | `vite.config.ts` menjalankan fungsi `api/*.ts` yang sama dengan produksi dan menolak host asing | Tiga salinan logika mudah berbeda, dan DNS rebinding bisa memakai key di `.env` |
| Service worker | Hanya berkas dengan hash di namanya yang cache-first | Berkas bernama tetap jadi basi setelah rilis |
| Rewrite Vercel | `assets/` dan `fonts/` tidak lagi dialihkan ke `index.html` | Berkas yang hilang kini 404, jadi tidak tersimpan sebagai HTML di cache |
| Deteksi pesan | Aturan berdasarkan pola umum (minta rahasia, minta uang, ancaman akun, umpan berkas), diuji dengan pesan yang tidak dipakai saat menulis aturan | Aturan yang meniru soal kuis meleset pada pesan baru |
| Cocok merek di tautan | Nama merek pendek atau umum butuh kata pendukung | `living-room.com` dan `cargopayments.com` bukan situs palsu |
| QRIS | Biaya tambahan (tag 55 sampai 57) ditandai, nama merchant dicocokkan per kata utuh | Biaya bisa ditambahkan diam-diam, dan cocok sebagian bisa menipu |
| Kuis | Urutan pilihan diacak per sesi | Jawaban benar tidak bisa ditebak dari posisinya |
| Sensor konfigurasi | Rahasia dicari dari kata kunci, tempatnya, dan bentuknya. Kalau ragu, disembunyikan | Teks ini bisa dikirim ke Gemini. Pengguna tetap melihat hasil akhirnya dulu |
| Vendor lain | Huawei dan H3C disebut "belum dikenali" | Menilainya dengan aturan Cisco memberi hasil yang salah |
| Lab CLI | Dinilai dari keadaan perangkat, bukan dari teks perintah. Perintah asli yang belum ada di simulasi disebut apa adanya | Banyak cara benar untuk satu soal, dan simulasi tidak boleh terlihat seperti menyalahkan |
| Key API di beberapa tab | Dibaca ulang saat tab lain mengubahnya, dan pesan gagal terikat ke key yang dipakai | Key yang sudah dihapus tidak boleh terus dipakai |
| Markdown Blueprint | Teks pengguna tidak bisa membuka judul, garis, tabel, atau blok kode baru | Struktur berkas dibaca agent AI, jadi tidak boleh berubah karena isi teks |


## Revisi 5.2: skill dari repo pilihan (2026-12-30)

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Sumber skill | 4 dari `obra/superpowers`, 4 dari `addyosmani/agent-skills`, 1 panduan dari `karpathy/autoresearch`, 1 dari `anthropics/claude-cookbooks` | Dipilih yang mengubah cara agent bekerja. Yang isinya sudah dicakup Blueprint atau skill lama dilewati |
| Isi aturan | Ditulis ulang dengan kalimat sendiri, 5 sampai 7 aturan per skill | File tetap ringkas, dan `autoresearch` tidak punya lisensi |
| `isGuide` | Dua panduan tidak punya perintah pasang | Repo sumbernya bukan skill yang bisa dipasang |
| CrewAI | Hanya paket teknologi, bukan skill. File rencana menyebut `OTEL_SDK_DISABLED=true` setiap kali CrewAI ada di stack, dari mana pun asalnya | Berguna untuk produk Python multi-agent saja, dan telemetrinya aktif sejak awal |
| Perintah pasang | Satu perintah per repo, ditulis untuk dijalankan pengguna, bukan agent | CLI `skills` memasang tanpa bertanya bila dijalankan agent. Tiap perintah diuji di folder terpisah dengan versi 1.13.1 |
| Starter | Aplikasi web, API, dan dashboard toko membawa Security Hardening. API juga membawa Test-Driven Development dan API Design | Ketiganya menerima data pengguna, tetapi sebelumnya tidak punya aturan keamanan |
| Teknologi dobel | `addToStack` membandingkan ID Context7, atau nama bila salah satunya tanpa ID | Teknologi yang sama bisa masuk dua kali lewat pencarian |

Draft starter dari versi 5.1 yang belum diubah tetap dianggap contoh lewat `formerSkillIds`. Tanpa itu, draft tersebut masuk ke "Terakhir" dan bisa menggeser proyek tertua yang asli.

## Revisi 5.3: logo, latar belakang, dan hero (2026-12-30)

Permintaan user sudah merinci desain dan alur rilisnya, jadi checkpoint desain dan Stitch tidak diulang.

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Logo | Separuh globe, separuh jaringan dengan tiga simpul. Berkas berganti nama menjadi `juntech-globe.svg` | Dari 16 opsi yang dirender, ini yang paling cepat terbaca sebagai globe di 16px sampai 512px |
| Bentuk ganda | `BrandMark.tsx` menyalin bentuk SVG, dijaga `tests/brand.test.ts` | Logo header harus mengikuti `text-ink`, dan itu tidak bisa lewat `<img>` |
| Latar terminal | Teks CSS statis di dua pojok yang tidak diisi ukiran, bukan canvas kedua | Tidak ada kerja saat diam, tajam di semua layar, dan tidak menambah memori canvas |
| Kontras latar | Pojok atas 0,3 karena tidak pernah dilewati teks. Pojok bawah 0,16 di bawah 1440px | Diukur per piksel di bawah setiap teks. Nilai 0,2 sudah turun ke 4,35:1 saat bertemu garis ukiran |
| Hero saat diam | Simpul mesh tampil tanpa garis, di grid 40px yang sama | Perangkat sentuh tidak punya mesh, dan mesh kosong saat kursor pergi |
| Eyebrow monospace | Satu pengecualian dari aturan `font-mono`, atas permintaan user | Pembaca layar menerima kalimat biasa, bukan perintahnya |
| Garis latar (5.3.1) | Wireframe globe menggantikan guilloche. Tiap area memutar globe yang sama ke sisi lain | Permintaan user, dan senada dengan logo globe |
| Garis latar (5.3.2) | Guilloche kembali di kanan atas, globe tetap di kiri bawah. Perhitungan globe pindah ke `globe.ts` | Permintaan user. Satu berkas akan melewati batas 250 baris |
| Persilangan garis (5.3.1) | Setiap lapisan menghapus garis di bawahnya sebelum digambar | Opasitas yang menumpuk menurunkan kontras teks di tema gelap sampai 3,06:1 |
| Resize canvas | Menunggu 150 ms, dan ukuran awal tidak digambar dua kali | Menggeser jendela dulu menggambar ulang di setiap frame |

## Revisi 5.4: ticker dan audit lintas perangkat (2026-12-31)

Hasil audit lengkap ada di `.agents/memory/stitch-review/juntech-ai/review-multi-device-2026-12-31.md`.

| Topik | Keputusan | Alasan |
| :--- | :--- | :--- |
| Tombol jeda ticker | Kembali, di ujung kanan pita dan pertama di urutan Tab | Permintaan user. Tanpa tombol, ticker bergantung pada fokus, dan fokus menempel setelah tap |
| Alasan ticker diam | Empat alasan terpisah di `ticker.ts`: `paused`, `hovered`, `focused`, `offscreen`. Melanjutkan menghapus semua yang sementara | Satu tap selalu cukup untuk menjalankannya lagi |
| Hover | Hanya mouse, di perangkat `(hover: hover) and (pointer: fine)` | Layar sentuh menyimpan hover setelah tap. WebKit bahkan melaporkan mouse setelah tap dan gulir |
| Nama tombol | `aria-label` tetap, status lewat `aria-pressed`, dan kata "Dijeda" di bawah pita | Label yang ikut berubah bertentangan dengan status "ditekan" |
| Fokus keyboard | Loop digeser lewat `currentTime`, bukan `animation: none` | Tautan yang difokus terlihat utuh, dan loop lanjut dari tempat yang sama |
| Berita baru | Menunggu selama ticker ditahan, lalu masuk sebagai elemen baru lewat `key` | Judul yang sedang dibaca tidak berganti. Menggeser elemen lama dihitung sebagai lompatan halaman (CLS 0,26 di layar lebar) |
| Font judul | Cadangannya font sistem, bukan Hanken Grotesk | Hanken sering tiba lebih dulu, jadi judul berubah bentuk dua kali |
| Preload font | Dicoba, lalu dibatalkan | Tampilan pertama mundur 370 ms di koneksi 1,6 Mbps |
| Skeleton halaman | Setinggi layar | Footer melompat saat halaman selesai dimuat (CLS 0,30) |
| Header di HP mendatar | Tidak menempel bila layar lebih sempit dari 768px dan lebih pendek dari 480px | Dua baris header menutup 31% layar |
