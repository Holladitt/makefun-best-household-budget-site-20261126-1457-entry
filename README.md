# Anggaran Keluarga Wijaya

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Holladitt/makefun-best-household-budget-site-20261126-1457-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Holladitt/makefun-best-household-budget-site-20261126-1457-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga keluarga contoh: **pemasukan Rp12.500.000 · pengeluaran Rp8.000.000 · sisa Rp4.500.000 — November 2026**. Entry untuk bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) ($50, top 10 berbagi $5).

## Yang bisa dilakukan situs ini

- **Dasbor** — 4 kartu ringkas (pemasukan, pengeluaran, sisa, tabungan bulan ini), bilah anggaran-vs-aktual per kategori, grafik batang tren 6 bulan, 5 transaksi terakhir, dan pemilih bulan Nov/Okt yang mengganti angka dasbor.
- **Transaksi** — tabel 12 transaksi terakhir yang bisa diurutkan (tanggal/jumlah), filter kategori + pencarian langsung, dan form tambah transaksi yang benar-benar bekerja (memperbarui total pengeluaran dan sisa di dasbor).
- **Anggaran** — tabel 10 kategori (anggaran, aktual, sisa, bilah progres) dengan tombol ubah anggaran per kategori.
- **Tujuan Tabungan** — dana darurat 65%, liburan keluarga 70%, DP motor 100% tercapai, plus kalkulator 50/30/20 dari pemasukan bulanan.
- **Laporan** — grafik garis tren 6 bulan, grafik batang per kategori, bulan paling hemat (Juni, Rp7,6 jt) dan paling boros (Agustus, Rp8,2 jt).
- **Panduan** — metode 50/30/20 dengan angka keluarga ini dan 5 tips hemat yang konkret.

Semua angka adalah data contoh Keluarga Wijaya (fiktif, 2 dewasa + 2 anak, Jakarta) dan saling konsisten — pemasukan, anggaran, aktual, tren, dan tujuan dijumlahkan dari satu sumber data (`app/data.js`). Tidak ada data pribadi sungguhan. Screenshot di `screenshots/` adalah render asli situs ini di headless Chromium, tanpa edit.

## Teknologi

Tanpa framework, tanpa network, tanpa font/CDN eksternal. Grafik digambar sebagai SVG inline oleh JavaScript. State (transaksi tambahan, anggaran yang diubah) disimpan di memori halaman saja.

- `app/index.html` — kerangka halaman + header hero
- `app/style.css` — palet "buku kas keluarga" (hijau daun tua + krem hangat + aksen bata)
- `app/data.js` — semua angka contoh keluarga
- `app/charts.js` — grafik batang, grafik garis, bilah progres (SVG)
- `app/views.js` — render tiap halaman hash-route
- `app/router.js` — navigasi hash + semua kontrol (sort, filter, cari, tambah, ubah)
- `app/calculator.js` — kalkulator 50/30/20
- `main.ts` — membangun `dossier.json` dari `app/` + `screenshots/`
- `serve.ts` — server statis lokal di port 8080 (cek saja)

## Cek lokal

```sh
node serve.ts
# buka http://localhost:8080/ lalu #/transaksi, #/anggaran, #/tujuan, #/laporan, #/panduan
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Lisensi

MIT — lihat [LICENSE](LICENSE).
