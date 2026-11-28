// data.js — semua angka situs Anggaran Keluarga Wijaya.
// Satu-satunya sumber angka: brief v3. Tidak ada angka yang dikarang.
// Keluarga contoh: Wijaya, 2 dewasa + 2 anak, Jakarta, November 2026.
(function (global) {
  'use strict';

  var MONTHS_TREND = ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];

  var DATA = {
    family: {
      name: 'Keluarga Wijaya',
      members: '2 dewasa + 2 anak',
      city: 'Jakarta',
      monthLabel: 'November 2026',
      note: 'Keluarga contoh — angka dari pencatatan bulan November 2026.'
    },

    // Pemasukan November 2026: total Rp12.500.000
    income: {
      total: 12500000,
      parts: [
        { label: 'Gaji', amount: 9500000 },
        { label: 'Usaha sampingan', amount: 2000000 },
        { label: 'Lain-lain', amount: 1000000 }
      ]
    },

    // Pengeluaran aktual s/d 26 Nov 2026: total Rp8.000.000.
    // Anggaran total Rp8.650.000. Sisa Rp4.500.000.
    // Kelompok 50/30/20: kebutuhan = belanja, transport, listrik, air+internet,
    // pendidikan, kesehatan (Rp6.350.000); keinginan = makan di luar, hiburan,
    // pakaian (Rp1.300.000); lain-lain Rp350.000.
    categories: [
      { slug: 'belanja-harian', name: 'Belanja harian', actual: 2350000, budget: 2500000, group: 'kebutuhan', weeklyCap: 625000 },
      { slug: 'makan-di-luar', name: 'Makan di luar', actual: 650000, budget: 700000, group: 'keinginan', weeklyCap: 175000 },
      { slug: 'transport', name: 'Transport', actual: 1100000, budget: 1200000, group: 'kebutuhan', weeklyCap: 300000 },
      { slug: 'listrik', name: 'Listrik', actual: 450000, budget: 500000, group: 'kebutuhan', weeklyCap: 125000 },
      { slug: 'air-internet', name: 'Air + internet', actual: 650000, budget: 650000, group: 'kebutuhan', weeklyCap: 162500, detail: 'Air Rp150.000, internet Rp500.000' },
      { slug: 'pendidikan', name: 'Pendidikan anak', actual: 1500000, budget: 1500000, group: 'kebutuhan', weeklyCap: 375000 },
      { slug: 'kesehatan', name: 'Kesehatan', actual: 300000, budget: 400000, group: 'kebutuhan', weeklyCap: 100000 },
      { slug: 'hiburan', name: 'Hiburan', actual: 400000, budget: 500000, group: 'keinginan', weeklyCap: 125000 },
      { slug: 'pakaian', name: 'Pakaian', actual: 250000, budget: 300000, group: 'keinginan', weeklyCap: 75000 },
      { slug: 'lain-lain', name: 'Lain-lain', actual: 350000, budget: 400000, group: 'lain', weeklyCap: 100000 }
    ],

    // Pembagian sisa Rp4.500.000 (dana darurat + cadangan tetap Rp1.000.000
    // masing-masing; tabungan = sisa - 2.000.000, dihitung dinamis).
    remainderSplit: { emergencyFund: 1000000, reserve: 1000000 },

    // Arsip Oktober 2026 — hanya total yang tercatat, tanpa rincian kategori.
    october: {
      label: 'Oktober 2026',
      income: 12500000,
      spent: 8100000,
      remainder: 4400000,
      note: 'Rincian kategori Oktober tidak tersedia — hanya total tercatat.'
    },

    // Tren 6 bulan (juta rupiah).
    trend: {
      months: MONTHS_TREND,
      spent: [7.6, 7.9, 8.2, 7.8, 8.1, 8.0],
      saved: [4.9, 4.6, 4.3, 4.7, 4.4, 4.5]
    },

    // Aturan 50/30/20 terhadap pemasukan Rp12.500.000.
    rule503020: {
      needs: { label: 'Kebutuhan', amount: 6350000, pct: 50.8, targetPct: 50 },
      wants: { label: 'Keinginan', amount: 1300000, pct: 10.4, targetPct: 30 },
      saving: { label: 'Tabungan', amount: 2500000, pct: 20.0, targetPct: 20 },
      other: { label: 'Lain-lain', amount: 350000, pct: 2.8, targetPct: 0 }
    },

    // Tujuan tabungan.
    goals: [
      { slug: 'dana-darurat', name: 'Dana darurat', target: 15000000, saved: 9750000, monthly: 1000000 },
      { slug: 'liburan-keluarga', name: 'Liburan keluarga', target: 6000000, saved: 4200000, monthly: 500000 },
      { slug: 'dp-motor', name: 'DP motor', target: 5000000, saved: 5000000, monthly: 0 }
    ],

    // Tagihan rutin: total Rp2.600.000/bulan.
    bills: [
      { slug: 'internet', name: 'Internet', amount: 500000, due: 'tiap tanggal 16', paidLabel: 'Lunas 16 Nov 2026', paid: true },
      { slug: 'listrik-token', name: 'Listrik (token)', amount: 450000, due: 'tiap tanggal 24', paidLabel: 'Lunas 24 Nov 2026', paid: true },
      { slug: 'air', name: 'Air', amount: 150000, due: 'tiap tanggal 10', paidLabel: 'Lunas 10 Nov 2026', paid: true },
      { slug: 'pendidikan-anak', name: 'Pendidikan anak', amount: 1500000, due: 'tiap tanggal 5', paidLabel: 'Lunas 5 Nov 2026', paid: true }
    ],

    // 9 transaksi 18–26 Nov 2026. HANYA ini yang dipakai untuk hitungan.
    transactions: [
      { date: '26 Nov 2026', day: 26, category: 'belanja-harian', label: 'Belanja harian — pasar', amount: 185000 },
      { date: '25 Nov 2026', day: 25, category: 'transport', label: 'Transport — bensin', amount: 150000 },
      { date: '24 Nov 2026', day: 24, category: 'listrik', label: 'Listrik — token', amount: 200000 },
      { date: '23 Nov 2026', day: 23, category: 'makan-di-luar', label: 'Makan di luar — warteg keluarga', amount: 95000 },
      { date: '22 Nov 2026', day: 22, category: 'pendidikan', label: 'Pendidikan — buku anak', amount: 120000 },
      { date: '21 Nov 2026', day: 21, category: 'belanja-harian', label: 'Belanja harian — supermarket', amount: 320000 },
      { date: '20 Nov 2026', day: 20, category: 'kesehatan', label: 'Kesehatan — obat', amount: 85000 },
      { date: '19 Nov 2026', day: 19, category: 'hiburan', label: 'Hiburan — bioskop', amount: 160000 },
      { date: '18 Nov 2026', day: 18, category: 'transport', label: 'Transport — tol/parkir', amount: 75000 }
    ],

    // Tantangan hemat Rp500.000: potongan per kategori (dari aktual ke target).
    challenge: {
      target: 500000,
      items: [
        { id: 'hemat-makan', category: 'makan-di-luar', label: 'Makan di luar', from: 650000, to: 400000, save: 250000 },
        { id: 'hemat-hiburan', category: 'hiburan', label: 'Hiburan', from: 400000, to: 200000, save: 200000 },
        { id: 'hemat-belanja', category: 'belanja-harian', label: 'Belanja harian', from: 2350000, to: 2300000, save: 50000 }
      ]
    },

    // Rencana mingguan: pagu = anggaran bulanan / 4. Total pagu Rp2.162.500.
    weeks: [
      { n: 1, label: 'Minggu 1', range: '3–9 Nov', actual: null, note: 'Transaksi awal bulan tidak dicantumkan di brief — hanya rencana.' },
      { n: 2, label: 'Minggu 2', range: '10–16 Nov', actual: null, note: 'Transaksi awal bulan tidak dicantumkan di brief — hanya rencana.' },
      { n: 3, label: 'Minggu 3', range: '17–23 Nov', actual: 855000, note: 'Aktual dari 6 transaksi 18–23 Nov yang tercatat.' },
      { n: 4, label: 'Minggu 4', range: '24–30 Nov', actual: 535000, note: 'Aktual 24–26 Nov yang tercatat — proyeksi s.d. 30 Nov.' }
    ]
  };

  global.WIJAYA_DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
