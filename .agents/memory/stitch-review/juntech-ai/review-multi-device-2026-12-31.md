# Audit Lintas Perangkat JunTech.AI (2026-12-31)

Dasar audit: versi 5.3.2 (`14fb445`). Perbaikannya rilis sebagai versi 5.4.

**Cara memeriksa**
- 21 kondisi halaman (termasuk dialog, hasil analisis, kuis yang sudah dijawab, dan lab) di enam ukuran layar dan dua tema: 252 kondisi di Chromium. WebKit memeriksa 168 kondisi di empat ukuran HP dan tablet, Firefox 84 kondisi di dua ukuran.
- Skenario ticker dijalankan dengan sentuhan, mouse, dan keyboard di ketiga mesin itu.
- Waktu muat diukur di koneksi 1,6 Mbps dengan CPU empat kali lebih lambat.
- Panduan yang dipakai: Impeccable (audit, adapt, optimize, harden, polish), lima pilar `stitch-review`, `ui-ux-pro-max`, `react-best-practices`, dan WCAG 2.2 AA lewat axe.

## Temuan dan Perbaikan

| Tingkat | Temuan | Sebelum | Sesudah |
| :--- | :--- | :--- | :--- |
| P1 | Ticker macet setelah tap, atau setelah kembali dari tautan berita | Tap kedua tidak berpengaruh | Setiap tap berhenti atau lanjut |
| P1 | Ticker tidak punya kontrol jeda (WCAG 2.2.2) | Tidak ada | Tombol 57×61px dengan status "Dijeda" |
| P1 | Footer melompat saat halaman selain beranda dimuat | CLS 0,27 sampai 0,30 | Paling tinggi 0,07 |
| P1 | Isi ticker bergeser saat berita masuk. Skornya meledak bila font tiba di frame yang sama | CLS sampai 0,26 (1920px) | Paling tinggi 0,03 |
| P2 | Ticker tetap bekerja saat tidak terlihat | CPU 4,8% | 0% |
| P2 | Tombol terlalu kecil di Analyzer, QRIS, dan Blueprint | 28 sampai 42px | Minimal 44px |
| P2 | Teks terlalu kecil, termasuk label meteran risiko | 7 sampai 11px | Minimal 12px |
| P2 | Header menutup HP kecil yang dipegang mendatar | 31% layar | Ikut tergulir |
| P2 | Kolom konfigurasi Network memicu zoom di iOS | 13px di layar sentuh | 16px |
| P3 | Fokus keyboard mengembalikan ticker ke awal | Loop dimulai ulang | Lanjut dari tautan yang difokus |
| P3 | Sorotan Analyzer berhenti di tengah kata | "1x24 ja" | "1x24 jam" |
| P3 | Dua area dengan nama yang sama di hasil analisis | 2 | 1 |

## Yang Sudah Baik

- Tidak ada geser horizontal, error console, atau pelanggaran CSP.
- Kontras teks terendah 4,61:1 (gelap) dan 4,91:1 (terang), diukur per piksel di atas garis latar.
- Interaksi paling lambat 152 ms. Bundle utama 106 KB gzip, dan setiap bagian dimuat terpisah.
- Canvas latar dan mesh berhenti menggambar saat diam atau saat tab tersembunyi.
- Tidak ada `any` atau `@ts-ignore`, dan `pnpm audit` tidak menemukan celah.

## Batasan

- Belum dicoba di HP fisik dan dengan pembaca layar sungguhan. Safari diwakili WebKit 27.2 di Linux.
- Kata yang disorot di dalam kalimat pesan tetap setinggi baris teksnya (pengecualian inline di WCAG 2.5.8).
- Pergeseran kecil masih ada saat font judul tiba, paling tinggi 0,07 di Blueprint. Batas baiknya 0,1.
- Alamat di bawah peta jaringan tetap 11px di HP, karena di layar 320px ukuran 12px membuatnya saling menimpa.
