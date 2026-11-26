// data.js — satu-satunya sumber angka situs ini.
// Semua angka adalah data contoh Keluarga Wijaya (fiktif) dan saling konsisten:
// pemasukan, anggaran dan aktual tiap kategori, tren 6 bulan, tujuan, transaksi.
// Tidak ada angka lain yang boleh tampil di situs selain yang ada di file ini.

export const FAMILY = {
  name: 'Keluarga Wijaya',
  members: '2 dewasa + 2 anak',
  city: 'Jakarta',
  note: 'Data contoh keluarga yang bisa diubah pengguna.',
};

export const MONTHS = {
  nov: { key: 'nov', label: 'November 2026', short: 'Nov' },
  okt: { key: 'okt', label: 'Oktober 2026', short: 'Okt' },
};

export const INCOME = [
  { id: 'gaji', label: 'Gaji', amount: 9500000 },
  { id: 'usaha', label: 'Usaha sampingan', amount: 2000000 },
  { id: 'lain', label: 'Lain-lain', amount: 1000000 },
];

export const INCOME_TOTAL = 12500000;

// Anggaran dan aktual per kategori. Jumlah anggaran Rp8.650.000.
// Aktual November total Rp8.000.000; aktual Oktober total Rp8.100.000.
export const CATEGORIES = [
  { id: 'belanja', label: 'Belanja harian', group: 'kebutuhan', budget: 2500000, actual: { nov: 2350000, okt: 2400000 } },
  { id: 'makan', label: 'Makan di luar', group: 'keinginan', budget: 700000, actual: { nov: 650000, okt: 700000 } },
  { id: 'transport', label: 'Transport', group: 'kebutuhan', budget: 1200000, actual: { nov: 1100000, okt: 1150000 } },
  { id: 'listrik', label: 'Listrik', group: 'kebutuhan', budget: 500000, actual: { nov: 450000, okt: 480000 } },
  { id: 'air-internet', label: 'Air + internet', group: 'kebutuhan', budget: 650000, actual: { nov: 650000, okt: 650000 }, detail: 'Air Rp150.000, internet Rp500.000' },
  { id: 'pendidikan', label: 'Pendidikan anak', group: 'kebutuhan', budget: 1500000, actual: { nov: 1500000, okt: 1500000 } },
  { id: 'kesehatan', label: 'Kesehatan', group: 'kebutuhan', budget: 400000, actual: { nov: 300000, okt: 350000 } },
  { id: 'hiburan', label: 'Hiburan', group: 'keinginan', budget: 500000, actual: { nov: 400000, okt: 450000 } },
  { id: 'pakaian', label: 'Pakaian', group: 'keinginan', budget: 300000, actual: { nov: 250000, okt: 300000 } },
  { id: 'lain', label: 'Lain-lain', group: 'lain', budget: 400000, actual: { nov: 350000, okt: 120000 } },
];

export const GROUP_LABELS = {
  kebutuhan: 'Kebutuhan',
  keinginan: 'Keinginan',
  lain: 'Lain-lain',
};

// Sisa November Rp4.500.000 dialokasikan seperti ini.
export const ALLOCATION = [
  { label: 'Tabungan', amount: 2500000, note: '20% dari pemasukan' },
  { label: 'Dana darurat', amount: 1000000, note: 'Tambahan bulan ini' },
  { label: 'Cadangan', amount: 1000000, note: 'Untuk keperluan tak terduga' },
];

// Total pengeluaran per bulan (rupiah). Pemasukan stabil Rp12.500.000/bulan.
export const TREND = [
  { month: 'Jun', expense: 7600000 },
  { month: 'Jul', expense: 7900000 },
  { month: 'Agu', expense: 8200000 },
  { month: 'Sep', expense: 7800000 },
  { month: 'Okt', expense: 8100000 },
  { month: 'Nov', expense: 8000000 },
];

export const GOALS = [
  { id: 'darurat', label: 'Dana darurat', target: 15000000, saved: 9750000, note: 'Target 6 bulan pengeluaran pokok.' },
  { id: 'liburan', label: 'Liburan keluarga', target: 6000000, saved: 4200000, note: 'Rencana liburan akhir tahun.' },
  { id: 'motor', label: 'DP motor', target: 5000000, saved: 5000000, note: 'Tercapai — siap dibayar.' },
];

// 12 transaksi terakhir, 15–26 November 2026. Bukan total bulan penuh.
export const TRANSACTIONS = [
  { date: '2026-11-26', cat: 'belanja', label: 'Belanja harian — pasar', amount: 185000 },
  { date: '2026-11-25', cat: 'transport', label: 'Transport — bensin', amount: 150000 },
  { date: '2026-11-24', cat: 'listrik', label: 'Listrik — token', amount: 200000 },
  { date: '2026-11-23', cat: 'makan', label: 'Makan di luar — warteg keluarga', amount: 95000 },
  { date: '2026-11-22', cat: 'pendidikan', label: 'Pendidikan — buku anak', amount: 120000 },
  { date: '2026-11-21', cat: 'belanja', label: 'Belanja harian — supermarket', amount: 320000 },
  { date: '2026-11-20', cat: 'kesehatan', label: 'Kesehatan — obat', amount: 85000 },
  { date: '2026-11-19', cat: 'hiburan', label: 'Hiburan — bioskop', amount: 160000 },
  { date: '2026-11-18', cat: 'transport', label: 'Transport — tol + parkir', amount: 75000 },
  { date: '2026-11-17', cat: 'belanja', label: 'Belanja harian — sayur', amount: 95000 },
  { date: '2026-11-16', cat: 'air-internet', label: 'Internet — langganan', amount: 500000 },
  { date: '2026-11-15', cat: 'lain', label: 'Lain-lain — servis kipas', amount: 120000 },
];

export const TIPS = [
  { title: 'Belanja pasar 2 kali seminggu', body: 'Belanja harian November Rp2.350.000, masih Rp150.000 di bawah anggaran Rp2.500.000. Beli sayur dan lauk di pasar pagi, bukan tiap hari di minimarket.' },
  { title: 'Bekal 4 hari kerja', body: 'Makan di luar November Rp650.000 dari anggaran Rp700.000. Masak bekal Senin–Kamis, makan di luar hanya Jumat dan akhir pekan.' },
  { title: 'Satu kali isi bensin per minggu', body: 'Transport November Rp1.100.000 dari anggaran Rp1.200.000. Gabungkan keperluan dalam satu perjalanan dan isi bensin Rp150.000 sekali jalan.' },
  { title: 'Token listrik Rp200.000 per isi', body: 'Listrik November Rp450.000 dari anggaran Rp500.000. Matikan AC siang hari dan cabut charger yang tidak dipakai.' },
  { title: 'Sisihkan dana darurat Rp1.000.000 tiap bulan', body: 'Dana darurat sudah Rp9.750.000 dari target Rp15.000.000 (65%). Sisa Rp5.250.000 lagi, selesai dalam 6 bulan bila konsisten.' },
];

export function fmt(n) {
  return 'Rp' + Number(n).toLocaleString('id-ID');
}

export function fmtJt(n) {
  return 'Rp' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + names[m - 1] + ' ' + y;
}

export function catLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

const SHORT_LABELS = {
  'belanja': 'Belanja',
  'makan': 'Makan',
  'transport': 'Transport',
  'listrik': 'Listrik',
  'air-internet': 'Air+net',
  'pendidikan': 'Pendidikan',
  'kesehatan': 'Kesehatan',
  'hiburan': 'Hiburan',
  'pakaian': 'Pakaian',
  'lain': 'Lain-lain',
};

export function catShort(id) {
  return SHORT_LABELS[id] || catLabel(id);
}
