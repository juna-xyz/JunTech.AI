# Architecture Decision Record (ADR): JunTech.AI platform overhaul

**Project Slug:** `juntech-ai`
**Topic Slug:** `platform-overhaul`
**Date:** 2026-12-29
**Status:** Fase A selesai dan disetujui dengan revisi beranda. User mengizinkan Fase B dan C diteruskan tanpa berhenti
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
