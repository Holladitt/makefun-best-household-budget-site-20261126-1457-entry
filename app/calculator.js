// calculator.js — pembagian 50/30/20 dari pemasukan bulanan.
// Murni hitung-hitungan, tanpa akses DOM: mudah diuji dan dipakai ulang.

export function computeSplit(income) {
  const n = Math.max(0, Math.floor(Number(income) || 0));
  return {
    income: n,
    needs: Math.round(n * 0.5),
    wants: Math.round(n * 0.3),
    savings: Math.round(n * 0.2),
  };
}

// Pembagian keluarga contoh dari angka sebenarnya (bukan 50/30/20 kaku):
// kebutuhan Rp6.350.000, keinginan Rp1.300.000, tabungan Rp2.500.000,
// lain-lain Rp350.000, dana darurat + cadangan Rp2.000.000.
export const FAMILY_SPLIT = {
  needs: 6350000,
  needsPct: 50.8,
  wants: 1300000,
  wantsPct: 10.4,
  savings: 2500000,
  savingsPct: 20,
  other: 350000,
  otherPct: 2.8,
  reserve: 2000000,
};
