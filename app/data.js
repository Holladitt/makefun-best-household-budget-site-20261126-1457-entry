// Data contoh Keluarga Wijaya — November 2026 (Jakarta).
// Semua angka dari brief v2; tidak ada angka lain yang ditampilkan di situs.
const DATA = {
  family: "Keluarga Wijaya",
  members: "2 dewasa + 2 anak",
  city: "Jakarta",
  month: "November 2026",
  income: {
    total: 12500000,
    items: [
      { label: "Gaji", amount: 9500000 },
      { label: "Usaha sampingan", amount: 2000000 },
      { label: "Lain-lain", amount: 1000000 }
    ]
  },
  october: { income: 12500000, spent: 8100000, left: 4400000 },
  categories: [
    { name: "Belanja harian", budget: 2500000, spent: 2350000, tip: "Belanja pasar 26 Nov Rp185.000 — bandingkan harga pasar vs supermarket sebelum belanja mingguan." },
    { name: "Makan di luar", budget: 700000, spent: 650000, tip: "Warteg keluarga 23 Nov Rp95.000 — masak bekal 2 kali seminggu bisa memangkas pos ini." },
    { name: "Transport", budget: 1200000, spent: 1100000, tip: "Bensin 25 Nov Rp150.000 + tol/parkir 18 Nov Rp75.000 — gabungkan urusan dalam satu perjalanan." },
    { name: "Listrik", budget: 500000, spent: 450000, tip: "Token 24 Nov Rp200.000 — matikan lampu siang hari dan cabut charger yang tidak dipakai." },
    { name: "Air + internet", budget: 650000, spent: 650000, tip: "Internet Rp500.000 + air Rp150.000 — cek kebocoran keran bila tagihan air naik mendadak." },
    { name: "Pendidikan anak", budget: 1500000, spent: 1500000, tip: "Buku anak 22 Nov Rp120.000 — beli buku bekas layak pakai untuk bacaan non-pelajaran." },
    { name: "Kesehatan", budget: 400000, spent: 300000, tip: "Obat 20 Nov Rp85.000 — siapkan kotak P3K rumah agar tidak beli eceran tiap sakit ringan." },
    { name: "Hiburan", budget: 500000, spent: 400000, tip: "Bioskop 19 Nov Rp160.000 — manfaatkan promo hari kerja untuk nonton keluarga." },
    { name: "Pakaian", budget: 300000, spent: 250000, tip: "Beli di luar musim diskon — daftar kebutuhan dulu, jangan beli karena promo." },
    { name: "Lain-lain", budget: 400000, spent: 350000, tip: "Servis kipas 15 Nov Rp120.000 — rawat peralatan berkala agar tidak rusak mendadak." }
  ],
  transactions: [
    { date: "26 Nov", cat: "Belanja harian", desc: "Belanja pasar", amount: 185000 },
    { date: "25 Nov", cat: "Transport", desc: "Bensin", amount: 150000 },
    { date: "24 Nov", cat: "Listrik", desc: "Token listrik", amount: 200000 },
    { date: "23 Nov", cat: "Makan di luar", desc: "Warteg keluarga", amount: 95000 },
    { date: "22 Nov", cat: "Pendidikan anak", desc: "Buku anak", amount: 120000 },
    { date: "21 Nov", cat: "Belanja harian", desc: "Supermarket", amount: 320000 },
    { date: "20 Nov", cat: "Kesehatan", desc: "Obat", amount: 85000 },
    { date: "19 Nov", cat: "Hiburan", desc: "Bioskop", amount: 160000 },
    { date: "18 Nov", cat: "Transport", desc: "Tol + parkir", amount: 75000 },
    { date: "17 Nov", cat: "Belanja harian", desc: "Sayur", amount: 95000 },
    { date: "16 Nov", cat: "Air + internet", desc: "Langganan internet", amount: 500000 },
    { date: "15 Nov", cat: "Lain-lain", desc: "Servis kipas", amount: 120000 }
  ],
  bills: [
    { name: "Internet", amount: 500000, due: 16, paid: true, paidDate: "16 Nov" },
    { name: "Listrik (token)", amount: 450000, due: 24, paid: true, paidDate: "24 Nov" },
    { name: "Air", amount: 150000, due: 10, paid: true, paidDate: "" },
    { name: "Pendidikan anak", amount: 1500000, due: 5, paid: true, paidDate: "5 Nov" }
  ],
  goals: [
    { name: "Dana darurat", target: 15000000, saved: 9750000 },
    { name: "Liburan keluarga", target: 6000000, saved: 4200000 },
    { name: "DP motor", target: 5000000, saved: 5000000 }
  ],
  trend: [
    { month: "Jun", spent: 7600000, saved: 4900000 },
    { month: "Jul", spent: 7900000, saved: 4600000 },
    { month: "Agu", spent: 8200000, saved: 4300000 },
    { month: "Sep", spent: 7800000, saved: 4700000 },
    { month: "Okt", spent: 8100000, saved: 4400000 },
    { month: "Nov", spent: 8000000, saved: 4500000 }
  ],
  split: {
    needs: 6350000, wants: 1300000, saving: 2500000, other: 350000
  }
};

// Format rupiah singkat: 12500000 -> "Rp12.500.000"; 7600000 -> "Rp7,6 jt".
function fmtRp(n) {
  return "Rp" + n.toLocaleString("id-ID");
}
function fmtJt(n) {
  return "Rp" + (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt";
}
function pct(part, whole) {
  return Math.round((part / whole) * 100);
}
