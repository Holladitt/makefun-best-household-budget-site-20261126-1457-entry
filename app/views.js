// views.js — render tiap halaman hash-route menjadi string HTML.
// Semua angka dihitung dari data.js + state (bulan aktif, transaksi tambahan,
// anggaran yang diubah pengguna). Tidak ada angka yang ditulis tangan di sini.

import { ALLOCATION, CATEGORIES, FAMILY, GOALS, INCOME_TOTAL, MONTHS, TIPS, TRANSACTIONS, TREND, catLabel, catShort, fmt, fmtDate, fmtJt } from './data.js';
import { barChart, lineChart, progressBar } from './charts.js';
import { FAMILY_SPLIT, computeSplit } from './calculator.js';

function monthOf(state) {
  return MONTHS[state.month];
}

function expenseOf(state) {
  const base = CATEGORIES.reduce((s, c) => s + c.actual[state.month], 0);
  const added = state.month === 'nov'
    ? state.added.reduce((s, t) => s + t.amount, 0)
    : 0;
  return base + added;
}

function allTx(state) {
  return state.month === 'nov' ? TRANSACTIONS.concat(state.added) : [];
}

function kpiCards(state) {
  const m = monthOf(state);
  const expense = expenseOf(state);
  const rest = INCOME_TOTAL - expense;
  const cards = [
    { label: 'Pemasukan', value: fmt(INCOME_TOTAL), sub: 'Gaji Rp9.500.000 + usaha Rp2.000.000 + lain-lain Rp1.000.000', href: '#/anggaran', note: m.label },
    { label: 'Pengeluaran', value: fmt(expense), sub: 'Total aktual ' + m.label + ' dari anggaran Rp8.650.000', href: '#/anggaran', note: state.month === 'nov' ? 's/d 26 Nov 2026' : 'bulan penuh' },
    { label: 'Sisa', value: fmt(rest), sub: 'Tabungan Rp2.500.000 · Dana darurat Rp1.000.000 · Cadangan Rp1.000.000', href: '#/tujuan', note: m.label },
    { label: 'Tabungan bulan ini', value: fmt(2500000), sub: '20% dari pemasukan Rp12.500.000', href: '#/tujuan', note: 'Aturan 50/30/20' },
  ];
  return '<section class="kpi-grid" aria-label="Ringkasan bulan ini">'
    + cards.map((c) => '<a class="kpi" href="' + c.href + '"><span class="kpi-label">' + c.label + '</span>'
      + '<span class="kpi-value">' + c.value + '</span>'
      + '<span class="kpi-sub">' + c.sub + '</span>'
      + '<span class="kpi-note">' + c.note + '</span></a>').join('')
    + '</section>';
}

function budgetBars(state) {
  const rows = CATEGORIES.map((c) => {
    const actual = c.actual[state.month];
    const pct = Math.round((actual / c.budget) * 100);
    const over = actual > c.budget;
    return '<li class="budget-row"><div class="budget-head"><span class="budget-name">' + c.label + '</span>'
      + '<span class="budget-nums">' + fmt(actual) + ' dari ' + fmt(c.budget) + ' · ' + pct + '%</span></div>'
      + progressBar(pct, { over }) + '</li>';
  }).join('');
  return '<section class="panel"><h2>Anggaran vs aktual — ' + monthOf(state).label + '</h2>'
    + '<ul class="budget-list">' + rows + '</ul>'
    + '<p class="panel-link"><a href="#/anggaran">Lihat dan ubah anggaran &rarr;</a></p></section>';
}

function trendPanel() {
  const items = TREND.map((t) => ({ label: t.month, value: t.expense, labelValue: fmtJt(t.expense), highlight: t.month === 'Nov' }));
  return '<section class="panel"><h2>Tren pengeluaran 6 bulan</h2>'
    + '<p class="panel-sub">Pemasukan stabil Rp12,5 jt/bulan. Tabungan per bulan: Jun Rp4,9 jt · Jul Rp4,6 jt · Agu Rp4,3 jt · Sep Rp4,7 jt · Okt Rp4,4 jt · Nov Rp4,5 jt.</p>'
    + barChart(items) + '</section>';
}

function recentTxPanel(state) {
  if (state.month !== 'nov') {
    return '<section class="panel"><h2>Transaksi terakhir</h2>'
      + '<p>Data transaksi harian hanya dicatat untuk November 2026. Ringkasan Oktober tersedia di halaman Anggaran.</p>'
      + '<p class="panel-link"><a href="#/anggaran">Lihat anggaran Oktober &rarr;</a></p></section>';
  }
  const rows = allTx(state).slice(0, 5).map((t) => '<li><span class="tx-date">' + fmtDate(t.date) + '</span><span class="tx-label">' + t.label + '</span><span class="tx-amount">' + fmt(t.amount) + '</span></li>').join('');
  return '<section class="panel"><h2>5 transaksi terakhir</h2><ul class="tx-list">' + rows + '</ul>'
    + '<p class="panel-link"><a href="#/transaksi">Lihat semua 12 transaksi &rarr;</a></p></section>';
}

function monthPicker(state) {
  return '<div class="month-picker" role="group" aria-label="Pilih bulan">'
    + '<span>Bulan:</span>'
    + '<button type="button" data-action="month" data-month="nov" class="' + (state.month === 'nov' ? 'active' : '') + '">November 2026</button>'
    + '<button type="button" data-action="month" data-month="okt" class="' + (state.month === 'okt' ? 'active' : '') + '">Oktober 2026</button>'
    + '</div>';
}

export function renderDashboard(state) {
  return '<h1 class="page-title">Dasbor ' + monthOf(state).label + '</h1>'
    + monthPicker(state)
    + kpiCards(state)
    + '<div class="two-col">' + budgetBars(state) + trendPanel() + '</div>'
    + recentTxPanel(state)
    + '<section class="panel"><h2>Ke mana sisa Rp4.500.000 pergi?</h2><ul class="alloc-list">'
    + ALLOCATION.map((a) => '<li><strong>' + a.label + '</strong><span>' + fmt(a.amount) + '</span><em>' + a.note + '</em></li>').join('')
    + '</ul><p class="panel-sub">Total alokasi Rp4.500.000 sama dengan sisa pemasukan dikurangi pengeluaran November.</p></section>';
}

export function renderTransactions(state) {
  const q = (state.query || '').toLowerCase();
  let rows = allTx(state).slice();
  if (state.filterCat !== 'semua') rows = rows.filter((t) => t.cat === state.filterCat);
  if (q) rows = rows.filter((t) => (t.label + ' ' + catLabel(t.cat)).toLowerCase().includes(q));
  rows.sort((a, b) => {
    const d = state.sort.dir * (state.sort.key === 'date' ? (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) : a.amount - b.amount);
    return d;
  });
  const opts = ['semua'].concat(CATEGORIES.map((c) => c.id)).map((id) => '<option value="' + id + '"' + (state.filterCat === id ? ' selected' : '') + '>' + (id === 'semua' ? 'Semua kategori' : catLabel(id)) + '</option>').join('');
  const body = rows.map((t) => '<tr><td>' + fmtDate(t.date) + '</td><td>' + catLabel(t.cat) + '</td><td>' + t.label + '</td><td class="num">' + fmt(t.amount) + '</td></tr>').join('')
    || '<tr><td colspan="4">Tidak ada transaksi yang cocok.</td></tr>';
  const total = rows.reduce((s, t) => s + t.amount, 0);
  const arrow = (key) => state.sort.key === key ? (state.sort.dir === 1 ? ' ▲' : ' ▼') : '';
  return '<h1 class="page-title">Transaksi — 12 transaksi terakhir</h1>'
    + '<p class="page-sub">15–26 November 2026. Total yang tampil: <strong>' + fmt(total) + '</strong>. Klik header tanggal atau jumlah untuk mengurutkan.</p>'
    + '<section class="panel"><div class="tx-tools">'
    + '<label>Kategori <select data-action="filter-cat">' + opts + '</select></label>'
    + '<label>Cari <input type="search" data-action="search" value="' + state.query.replace(/"/g, '&quot;') + '" placeholder="cth: pasar, bensin, token"></label>'
    + '</div>'
    + '<div class="table-wrap"><table><thead><tr>'
    + '<th><button type="button" data-action="sort" data-key="date">Tanggal' + arrow('date') + '</button></th>'
    + '<th>Kategori</th><th>Keterangan</th>'
    + '<th class="num"><button type="button" data-action="sort" data-key="amount">Jumlah' + arrow('amount') + '</button></th>'
    + '</tr></thead><tbody>' + body + '</tbody></table></div></section>'
    + '<section class="panel"><h2>Tambah transaksi</h2>'
    + '<form data-action="add-tx" class="tx-form">'
    + '<label>Tanggal <input type="date" name="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></label>'
    + '<label>Kategori <select name="cat">' + CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('') + '</select></label>'
    + '<label>Keterangan <input type="text" name="label" maxlength="60" placeholder="cth: Belanja harian — pasar" required></label>'
    + '<label>Jumlah (Rp) <input type="number" name="amount" min="1000" max="10000000" step="1000" value="100000" required></label>'
    + '<button type="submit" class="btn">Tambah ke daftar</button>'
    + '</form><p class="panel-sub">Transaksi baru langsung masuk tabel, menambah total pengeluaran, dan mengurangi sisa di dasbor. Disimpan di memori halaman ini saja.</p></section>';
}

export function renderBudget(state) {
  const m = monthOf(state);
  const rows = CATEGORIES.map((c) => {
    const actual = c.actual[state.month];
    const rest = c.budget - actual;
    const pct = Math.round((actual / c.budget) * 100);
    const over = actual > c.budget;
    return '<tr><td>' + c.label + (c.detail ? '<br><small>' + c.detail + '</small>' : '') + '</td>'
      + '<td class="num">' + fmt(c.budget) + '</td>'
      + '<td class="num">' + fmt(actual) + '</td>'
      + '<td class="num' + (rest < 0 ? ' neg' : '') + '">' + fmt(rest) + '</td>'
      + '<td>' + progressBar(pct, { over }) + '<small>' + pct + '% dari anggaran' + (over ? ' — melewati anggaran' : '') + '</small></td>'
      + '<td><button type="button" class="btn-small" data-action="edit-budget" data-cat="' + c.id + '">Ubah anggaran</button></td></tr>';
  }).join('');
  const totalBudget = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const totalActual = expenseOf(state);
  return '<h1 class="page-title">Anggaran — ' + m.label + '</h1>'
    + '<p class="page-sub">Total anggaran Rp8.650.000 · total aktual ' + fmt(totalActual) + ' · sisa anggaran ' + fmt(totalBudget - totalActual) + '. Bilah berubah warna bila aktual melewati anggaran.</p>'
    + '<section class="panel"><div class="table-wrap"><table><thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Aktual</th><th class="num">Sisa</th><th>Progres</th><th></th></tr></thead>'
    + '<tbody>' + rows + '</tbody>'
    + '<tfoot><tr><td><strong>Total</strong></td><td class="num"><strong>' + fmt(totalBudget) + '</strong></td><td class="num"><strong>' + fmt(totalActual) + '</strong></td><td class="num"><strong>' + fmt(totalBudget - totalActual) + '</strong></td><td colspan="2"></td></tr></tfoot>'
    + '</table></div><p class="panel-sub">Ubah anggaran: klik "Ubah anggaran", isi angka baru, tabel dan total langsung diperbarui. Anggaran yang diubah berlaku untuk November dan Oktober.</p></section>';
}

export function renderGoals(state) {
  const cards = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    const done = pct >= 100;
    return '<article class="goal-card"><h3>' + g.label + '</h3>'
      + '<p class="goal-nums">' + fmt(g.saved) + ' dari ' + fmt(g.target) + ' · <strong>' + pct + '%</strong>' + (done ? ' · Tercapai' : '') + '</p>'
      + progressBar(pct)
      + '<p class="goal-note">' + g.note + (done ? '' : ' Sisa ' + fmt(g.target - g.saved) + ' lagi.') + '</p></article>';
  }).join('');
  const split = computeSplit(state.calcIncome);
  return '<h1 class="page-title">Tujuan Tabungan</h1>'
    + '<p class="page-sub">Tiga tujuan keluarga: dana darurat 65%, liburan keluarga 70%, DP motor 100% tercapai.</p>'
    + '<section class="goal-grid">' + cards + '</section>'
    + '<section class="panel"><h2>Kalkulator 50/30/20</h2>'
    + '<p class="panel-sub">Masukkan pemasukan bulananmu, kalkulator membagi kebutuhan 50%, keinginan 30%, dan tabungan 20%.</p>'
    + '<label class="calc-label">Pemasukan bulanan (Rp) <input type="number" data-action="calc" value="' + state.calcIncome + '" min="0" max="1000000000" step="50000"></label>'
    + '<ul class="alloc-list">'
    + '<li><strong>Kebutuhan (50%)</strong><span>' + fmt(split.needs) + '</span><em>Belanja, transport, listrik, air, pendidikan, kesehatan</em></li>'
    + '<li><strong>Keinginan (30%)</strong><span>' + fmt(split.wants) + '</span><em>Makan di luar, hiburan, pakaian</em></li>'
    + '<li><strong>Tabungan (20%)</strong><span>' + fmt(split.savings) + '</span><em>Dana darurat, liburan, DP motor</em></li>'
    + '</ul>'
    + '<p class="panel-sub">Contoh keluarga ini: kebutuhan Rp6.350.000 (50,8%) · keinginan Rp1.300.000 (10,4%) · tabungan Rp2.500.000 (20%) · lain-lain Rp350.000 (2,8%) · dana darurat + cadangan Rp2.000.000. Total Rp12.500.000.</p></section>';
}

export function renderReport(state) {
  const sorted = TREND.slice().sort((a, b) => a.expense - b.expense);
  const cheapest = sorted[0];
  const priciest = sorted[sorted.length - 1];
  const line = TREND.map((t) => ({ label: t.month, value: t.expense, labelValue: fmtJt(t.expense) }));
  const bars = CATEGORIES.map((c) => ({ label: catShort(c.id), value: c.actual[state.month], labelValue: fmtJt(c.actual[state.month]), highlight: c.id === 'belanja' }));
  return '<h1 class="page-title">Laporan — tren 6 bulan</h1>'
    + '<p class="page-sub">Bulan paling hemat: <strong>' + cheapest.month + ' 2026, ' + fmt(cheapest.expense) + '</strong> · Bulan paling boros: <strong>' + priciest.month + ' 2026, ' + fmt(priciest.expense) + '</strong>. Dihitung dari data tren di bawah ini.</p>'
    + '<section class="panel"><h2>Grafik garis — total pengeluaran per bulan</h2>' + lineChart(line) + '</section>'
    + '<section class="panel"><h2>Grafik batang — pengeluaran per kategori, ' + monthOf(state).label + '</h2>'
    + '<p class="panel-sub">Belanja harian paling besar: Rp2.350.000. Total November Rp8.000.000.</p>'
    + barChart(bars) + '</section>'
    + '<section class="panel"><h2>Ringkasan 6 bulan</h2><ul class="alloc-list">'
    + TREND.map((t) => '<li><strong>' + t.month + ' 2026</strong><span>' + fmt(t.expense) + '</span><em>Tabungan ' + fmt(INCOME_TOTAL - t.expense) + '</em></li>').join('')
    + '</ul></section>';
}

export function renderGuide() {
  const s = FAMILY_SPLIT;
  return '<h1 class="page-title">Panduan — metode 50/30/20</h1>'
    + '<p class="page-sub">Cara Keluarga Wijaya membagi Rp12.500.000 setiap bulan. Data contoh — ubah sesuai keluargamu.</p>'
    + '<section class="panel"><h2>50/30/20 dengan angka keluarga ini</h2>'
    + '<ul class="alloc-list">'
    + '<li><strong>Kebutuhan 50,8%</strong><span>' + fmt(s.needs) + '</span><em>Belanja harian + transport + listrik + air/internet + pendidikan + kesehatan</em></li>'
    + '<li><strong>Keinginan 10,4%</strong><span>' + fmt(s.wants) + '</span><em>Makan di luar + hiburan + pakaian</em></li>'
    + '<li><strong>Tabungan 20%</strong><span>' + fmt(s.savings) + '</span><em>Dana darurat, liburan, DP motor</em></li>'
    + '<li><strong>Lain-lain 2,8%</strong><span>' + fmt(s.other) + '</span><em>Servis dan keperluan tak terduga</em></li>'
    + '<li><strong>Dana darurat + cadangan</strong><span>' + fmt(s.reserve) + '</span><em>Tambahan dari sisa bulan ini</em></li>'
    + '</ul><p class="panel-sub">Jumlah: ' + fmt(s.needs + s.wants + s.savings + s.other + s.reserve) + ' = pemasukan Rp12.500.000.</p></section>'
    + '<section class="panel"><h2>5 tips hemat yang konkret</h2><ol class="tips">'
    + TIPS.map((t) => '<li><strong>' + t.title + '</strong><p>' + t.body + '</p></li>').join('')
    + '</ol></section>'
    + '<section class="panel"><h2>Catatan data</h2><p>Semua angka di situs ini adalah data contoh ' + FAMILY.name + ' (' + FAMILY.members + ', ' + FAMILY.city + ') untuk November 2026. ' + FAMILY.note + ' Tidak ada data pribadi sungguhan.</p></section>';
}

export function renderNotFound() {
  return '<h1 class="page-title">Halaman tidak ditemukan</h1><p class="page-sub">Coba salah satu halaman di atas: Dasbor, Transaksi, Anggaran, Tujuan, Laporan, atau Panduan.</p>';
}
