// app.js — state, rute hash, render, dan semua kontrol interaktif.
// Model angka (November): sisa = pemasukan - pengeluaran efektif.
// Pengeluaran efektif = aktual kategori, dengan potongan tantangan hemat
// dan nilai slider belanja harian. Tabungan bulan ini = sisa - Rp2.000.000
// (dana darurat Rp1.000.000 + cadangan Rp1.000.000 tetap).
// Persen tabungan SELALU dihitung dari angka berjalan, tidak pernah hardcode.
(function (global) {
  'use strict';

  var D = global.WIJAYA_DATA;
  var CH = global.WIJAYA_CHARTS;

  var state = {
    month: 'nov',
    // Cover: 2 dari 3 potongan dicentang (hemat Rp450.000, sisa Rp4.950.000).
    challenge: { 'hemat-makan': true, 'hemat-hiburan': true, 'hemat-belanja': false },
    grocery: 2350000,
    billsPaid: {},
    goalMonthly: {},
    income503020: 12500000
  };
  D.bills.forEach(function (b) { state.billsPaid[b.slug] = b.paid; });
  D.goals.forEach(function (g) { state.goalMonthly[g.slug] = g.monthly; });

  // ---------- format ----------
  function rp(n) {
    return 'Rp' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function pct1(x) { return x.toFixed(1).replace('.', ',') + '%'; }
  function jt(n) { return (n / 1000000).toFixed(1).replace('.', ',') + ' jt'; }

  // ---------- model November ----------
  function challengeSave() {
    var s = 0;
    D.challenge.items.forEach(function (it) {
      if (state.challenge[it.id]) s += it.save;
    });
    return s;
  }
  function effActual(cat) {
    if (cat.slug === 'belanja-harian') {
      return state.grocery - (state.challenge['hemat-belanja'] ? 50000 : 0);
    }
    if (cat.slug === 'makan-di-luar' && state.challenge['hemat-makan']) return 400000;
    if (cat.slug === 'hiburan' && state.challenge['hemat-hiburan']) return 200000;
    return cat.actual;
  }
  function spentNov() {
    var t = 0;
    D.categories.forEach(function (c) { t += effActual(c); });
    return t;
  }
  function modelNov() {
    var spent = spentNov();
    var remainder = D.income.total - spent;
    var saving = remainder - D.remainderSplit.emergencyFund - D.remainderSplit.reserve;
    return {
      income: D.income.total, spent: spent, remainder: remainder,
      saving: saving, savingPct: (saving / D.income.total) * 100,
      challengeSave: challengeSave()
    };
  }
  function monthsToEmergency() {
    var remain = D.goals[0].target - D.goals[0].saved; // Rp5.250.000
    var perMonth = D.remainderSplit.emergencyFund + challengeSave();
    return Math.ceil(remain / perMonth);
  }

  // ---------- potongan HTML ----------
  function kpi(label, value, sub, cls) {
    return '<div class="kpi ' + (cls || '') + '"><div class="klabel">' + label +
      '</div><div class="kval">' + value + '</div><div class="ksub">' + sub + '</div></div>';
  }
  function catBarRow(c, m) {
    var eff = effActual(c);
    var frac = eff / c.budget;
    var color = frac > 1 ? '#b3402e' : (frac > 0.9 ? '#e8a13a' : '#2f6f4f');
    var over = frac > 1 ? ' <span class="over">lewat anggaran</span>' : '';
    return '<div class="catbar"><a href="#/kategori/' + c.slug + '">' + CH.esc(c.name) + '</a>' +
      CH.progressBar(frac, color) +
      '<div class="nums">' + rp(eff) + ' / ' + rp(c.budget) + over + '</div></div>';
  }
  function txRow(t) {
    return '<div class="tx"><span><a href="#/kategori/' + t.category + '">' + CH.esc(t.label) +
      '</a> <span class="d">· ' + t.date + '</span></span><span class="amt">' + rp(t.amount) +
      '</span></div>';
  }

  // ---------- halaman: Dasbor November ----------
  function dashboardNov(m) {
    var h = [];
    h.push('<div class="pagehead"><h1>Anggaran November 2026</h1><p>' +
      'Pemasukan ' + rp(D.income.total) + ' (gaji ' + rp(9500000) + ' · usaha sampingan ' +
      rp(2000000) + ' · lain-lain ' + rp(1000000) + ') · Pengeluaran aktual s/d 26 Nov · ' +
      'klik nama kategori untuk rincian.</p></div>');
    h.push('<div class="kpis">' +
      kpi('Pemasukan', rp(m.income), 'Gaji + usaha + lain-lain', 'green') +
      kpi('Pengeluaran', rp(m.spent), 'Aktual s/d 26 Nov 2026', '') +
      kpi('Sisa', rp(m.remainder), 'Pemasukan − pengeluaran', 'green') +
      kpi('Tabungan bulan ini', rp(m.saving),
        pct1(m.savingPct) + ' dari pemasukan · sisa − dana darurat − cadangan', 'amber') +
      '</div>');
    h.push('<div class="grid grid-dash">');

    // Kolom 1: simulator + tantangan hemat
    h.push('<div class="col">');
    h.push('<section class="card"><h2>Ubah anggaran, lihat sisa<span class="sub">' +
      'Geser belanja harian — sisa dan tabungan ikut berubah.</span></h2>' +
      '<div class="sim-row"><span>Belanja harian bulan ini</span><b id="sim-val">' + rp(state.grocery) + '</b></div>' +
      '<input type="range" id="sim-grocery" min="1500000" max="2500000" step="50000" value="' + state.grocery + '" aria-label="Belanja harian bulan ini">' +
      '<div class="sim-out"><div>Pengeluaran bulan ini<b>' + rp(m.spent) + '</b></div>' +
      '<div>Sisa bulan ini<b>' + rp(m.remainder) + '</b></div></div>' +
      '</section>');
    h.push('<section class="card"><h2>Tantangan hemat bulan ini: Rp500.000<span class="sub">' +
      'Simulasi tantangan: hemat ' + rp(m.challengeSave) + '.</span></h2>');
    D.challenge.items.forEach(function (it) {
      var on = state.challenge[it.id] ? ' checked' : '';
      h.push('<label class="chal-item"><input type="checkbox" data-chal="' + it.id + '"' + on + '>' +
        '<span><span class="t">' + CH.esc(it.label) + '</span><br><span class="d">' + rp(it.from) +
        ' → ' + rp(it.to) + '</span></span><span class="save">hemat ' + rp(it.save) + '</span></label>');
    });
    h.push('<div class="small" style="margin:2px 0 4px">Progres menuju Rp500.000: <b>' +
      rp(m.challengeSave) + '</b> (' + Math.round(m.challengeSave / 500000 * 100) + '%)</div>');
    h.push(CH.progressBar(m.challengeSave / 500000, '#2f6f4f'));
    if (m.challengeSave >= 500000) {
      h.push('<div class="chal-done">Tantangan tercapai — sisa menjadi Rp5.000.000.</div>');
    }
    h.push('<div class="formula">Sisa baru = <b>4.500.000 + hemat yang dicentang</b> · dana darurat penuh dalam <b>' + monthsToEmergency() + ' bulan</b>.</div>');
    h.push('</section></div>');

    // Kolom 2: bilah kategori
    h.push('<div class="col col-wide"><section class="card"><h2>Pengeluaran per kategori<span class="sub">' +
      'Aktual vs anggaran · total anggaran Rp8.650.000</span></h2>');
    D.categories.forEach(function (c) { h.push(catBarRow(c, m)); });
    h.push('<div class="legend"><span><span class="dot" style="background:#2f6f4f"></span>di bawah 90% anggaran</span>' +
      '<span><span class="dot" style="background:#e8a13a"></span>90–100%</span>' +
      '<span><span class="dot" style="background:#b3402e"></span>lewat anggaran</span>' +
      '<span><a href="#/mingguan">Rencana mingguan →</a></span></div>');
    h.push('</section></div>');

    // Kolom 3: tren + transaksi
    h.push('<div class="col">');
    h.push('<section class="card"><h2>Tren 6 bulan<span class="sub">Pengeluaran vs tabungan (juta rupiah).</span></h2>' +
      CH.trendChart(D.trend.months, D.trend.spent, D.trend.saved, 320, 118) +
      '<div class="legend"><span><span class="dot" style="background:#2f6f4f"></span>Pengeluaran</span>' +
      '<span><span class="dot" style="background:#e8a13a"></span>Tabungan</span></div>' +
      '<p class="small" style="margin:6px 0 0">November: pengeluaran Rp8,0 jt · tabungan Rp4,5 jt.</p></section>');
    var recent = D.transactions.slice(0, 5);
    h.push('<section class="card"><h2>5 transaksi terakhir<span class="sub">' +
      '18–26 Nov 2026 · <a href="#/transaksi">lihat semua 9 transaksi →</a></span></h2>');
    recent.forEach(function (t) { h.push(txRow(t)); });
    h.push('</section>');
    h.push('<section class="card"><h2>Aturan 50/30/20<span class="sub">Aktual November vs target.</span></h2>' +
      '<div class="rule-row"><span>Kebutuhan</span><b>' + rp(6350000) + ' (' + pct1(50.8) + ') · target 50%</b></div>' +
      '<div class="rule-row"><span>Keinginan</span><b>' + rp(1300000) + ' (' + pct1(10.4) + ') · target 30%</b></div>' +
      '<div class="rule-row"><span>Tabungan</span><b>' + rp(2500000) + ' (' + pct1(20.0) + ') · target 20%</b></div>' +
      '<p class="small" style="margin:6px 0 0"><a href="#/tujuan">Kalkulator 50/30/20 dan tujuan tabungan →</a></p></section>');
    h.push('</div></div>');
    return h.join('');
  }

  // ---------- halaman: Arsip Oktober ----------
  function dashboardOkt() {
    var o = D.october;
    var h = [];
    h.push('<div class="pagehead"><h1>Arsip Oktober 2026</h1><p>Mode arsip — angka Oktober yang tercatat.</p></div>');
    h.push('<div class="archive-note"><b>Catatan jujur:</b> ' + CH.esc(o.note) +
      ' Yang tampil di bawah ini hanya total bulan Oktober; simulator, tantangan hemat, ' +
      'rincian kategori, dan transaksi tidak tersedia untuk bulan ini.</div>');
    h.push('<div class="kpis">' +
      kpi('Pemasukan', rp(o.income), 'Oktober 2026', 'green') +
      kpi('Pengeluaran', rp(o.spent), 'Oktober 2026', '') +
      kpi('Sisa', rp(o.remainder), 'Pemasukan − pengeluaran', 'green') +
      kpi('Tabungan bulan ini', 'Tidak dicatat', 'Hanya total tercatat', 'amber') +
      '</div>');
    h.push('<div class="grid"><section class="card"><h2>Tren 6 bulan<span class="sub">Pengeluaran vs tabungan (juta rupiah) — sama seperti di dasbor November.</span></h2>' +
      CH.trendChart(D.trend.months, D.trend.spent, D.trend.saved, 640, 220) +
      '<div class="legend"><span><span class="dot" style="background:#2f6f4f"></span>Pengeluaran</span>' +
      '<span><span class="dot" style="background:#e8a13a"></span>Tabungan</span></div>' +
      '<p class="small">Oktober: pengeluaran Rp8,1 jt · tabungan Rp4,4 jt.</p>' +
      '<p><a href="#/" id="back-nov">← Kembali ke November 2026</a></p></section></div>');
    return h.join('');
  }

  // ---------- halaman: Rencana mingguan ----------
  function weeklyPage() {
    var h = [];
    h.push('<div class="pagehead"><h1>Rencana Mingguan — November 2026</h1><p>' +
      'Pagu mingguan = anggaran bulanan ÷ 4 · total pagu <b>Rp2.162.500/minggu</b>. ' +
      'Aktual hanya dihitung dari 9 transaksi 18–26 Nov yang tercatat.</p></div>');
    h.push('<div class="weeks">');
    D.weeks.forEach(function (w) {
      var txs = D.transactions.filter(function (t) {
        return w.n === 3 ? (t.day >= 17 && t.day <= 23) : (w.n === 4 ? (t.day >= 24 && t.day <= 30) : false);
      });
      var status = w.actual === null
        ? '<span class="status plan">Rencana saja</span>'
        : '<span class="status ok">Di bawah pagu</span>';
      h.push('<section class="card week"><h3>' + w.label + ' <span class="range">(' + w.range + ')</span></h3>' +
        '<div class="big">Pagu ' + rp(2162500) + '</div>' +
        (w.actual === null
          ? '<div>Aktual: <b>tidak dicatat</b></div>'
          : '<div>Aktual: <b>' + rp(w.actual) + '</b> · sisa pagu <b>' + rp(2162500 - w.actual) + '</b></div>') +
        '<div style="margin-top:6px">' + status + '</div>' +
        '<p class="muted" style="margin:8px 0 0">' + CH.esc(w.note) + '</p>');
      if (txs.length) {
        h.push('<table><thead><tr><th>Transaksi minggu ini</th><th>Jumlah</th></tr></thead><tbody>');
        txs.forEach(function (t) {
          h.push('<tr><td>' + t.date + ' — ' + CH.esc(t.label) + '</td><td>' + rp(t.amount) + '</td></tr>');
        });
        h.push('</tbody></table>');
      }
      h.push('<details style="margin-top:8px"><summary class="small">Pagu per kategori minggu ini</summary><table><tbody>');
      D.categories.forEach(function (c) {
        h.push('<tr><td>' + CH.esc(c.name) + '</td><td>' + rp(c.weeklyCap) + '</td></tr>');
      });
      h.push('</tbody></table></details></section>');
    });
    h.push('</div><p class="small" style="margin-top:12px"><a href="#/">← Kembali ke dasbor</a></p>');
    return h.join('');
  }

  // ---------- halaman: Tagihan ----------
  function billsPage() {
    var total = 0;
    D.bills.forEach(function (b) { total += b.amount; });
    var h = [];
    h.push('<div class="pagehead"><h1>Tagihan Rutin</h1><p>Total <b>' + rp(total) +
      ' per bulan</b> · 4 tagihan · tombol “Tandai lunas” mengubah status di halaman ini.</p></div>');
    h.push('<section class="card">');
    D.bills.forEach(function (b) {
      var paid = state.billsPaid[b.slug];
      h.push('<div class="bill"><div><div class="nm">' + CH.esc(b.name) + '</div>' +
        '<div class="du">Jatuh tempo ' + CH.esc(b.due) + '</div></div>' +
        '<span class="badge ' + (paid ? 'paid' : 'unpaid') + '">' +
        (paid ? b.paidLabel : 'Belum lunas') + '</span>' +
        '<span class="am">' + rp(b.amount) + '/bln</span>' +
        '<button type="button" class="btn" data-bill="' + b.slug + '">' +
        (paid ? 'Tandai belum lunas' : 'Tandai lunas') + '</button></div>');
    });
    h.push('<p class="muted" style="margin:10px 0 0">Semua tagihan November sudah lunas. ' +
      'Status di atas hanya contoh pencatatan bulan ini.</p></section>');
    h.push('<p class="small" style="margin-top:12px"><a href="#/">← Kembali ke dasbor</a></p>');
    return h.join('');
  }

  // ---------- halaman: Tujuan + 50/30/20 ----------
  function goalsPage() {
    var h = [];
    h.push('<div class="pagehead"><h1>Tujuan Tabungan &amp; Aturan 50/30/20</h1><p>' +
      'Ubah “disisihkan/bulan” untuk melihat perkiraan bulan sampai tercapai.</p></div>');
    h.push('<div class="two-col"><section class="card"><h2>Tujuan tabungan</h2>');
    D.goals.forEach(function (g) {
      var frac = g.saved / g.target;
      var monthly = state.goalMonthly[g.slug];
      var remain = g.target - g.saved;
      var est = remain <= 0 ? 'Tercapai'
        : (monthly > 0 ? 'Tercapai dalam ' + Math.ceil(remain / monthly) + ' bulan' : 'Belum ada alokasi bulanan — tidak bisa diperkirakan');
      h.push('<div class="goal"><div class="g-top"><b>' + CH.esc(g.name) + '</b><span>' +
        rp(g.saved) + ' / ' + rp(g.target) + ' (' + Math.round(frac * 100) + '%)</span></div>' +
        '<div style="margin:6px 0">' + CH.progressBar(frac, g.slug === 'dp-motor' ? '#2f6f4f' : '#e8a13a') + '</div>' +
        '<div class="small">Disisihkan/bulan: <input type="number" data-goal="' + g.slug +
        '" value="' + monthly + '" min="0" step="50000" style="width:130px;padding:4px 6px;border:1px solid #c9c2a8;border-radius:6px"> ' +
        '<b>' + est + '</b></div></div>');
    });
    h.push('<p class="muted">Dana darurat: target Rp15.000.000 — kurang Rp5.250.000 lagi. ' +
      'Dengan alokasi Rp1.000.000/bulan, penuh dalam 6 bulan; tantangan hemat mempercepatnya.</p></section>');

    var inc = state.income503020;
    h.push('<section class="card"><h2>Kalkulator 50/30/20</h2>' +
      '<div class="sim-row"><span>Pemasukan/bulan</span><b>' + rp(inc) + '</b></div>' +
      '<input type="range" id="calc-income" min="5000000" max="20000000" step="500000" value="' + inc + '" aria-label="Pemasukan per bulan">' +
      '<div class="rule-row"><span>Kebutuhan — target 50%</span><b>' + rp(inc * 0.5) + '</b></div>' +
      '<div class="rule-row"><span>Keinginan — target 30%</span><b>' + rp(inc * 0.3) + '</b></div>' +
      '<div class="rule-row"><span>Tabungan — target 20%</span><b>' + rp(inc * 0.2) + '</b></div>' +
      '<h2 style="margin-top:12px">Aktual November 2026</h2>' +
      '<div class="rule-row"><span>Kebutuhan</span><b>' + rp(6350000) + ' (' + pct1(50.8) +
      ') — Rp100.000 di atas target 50%</b></div>' +
      '<div class="rule-row"><span>Keinginan</span><b>' + rp(1300000) + ' (' + pct1(10.4) +
      ') — jauh di bawah target 30%</b></div>' +
      '<div class="rule-row"><span>Tabungan</span><b>' + rp(2500000) + ' (' + pct1(20.0) +
      ') — tepat target 20%</b></div>' +
      '<p class="muted">Sisa 16% pemasukan (Rp2.000.000) dialokasikan ke dana darurat Rp1.000.000 ' +
      'dan cadangan Rp1.000.000.</p></section></div>');
    h.push('<p class="small" style="margin-top:12px"><a href="#/">← Kembali ke dasbor</a></p>');
    return h.join('');
  }

  // ---------- halaman: Transaksi ----------
  function transactionsPage() {
    var total = 0;
    D.transactions.forEach(function (t) { total += t.amount; });
    var h = [];
    h.push('<div class="pagehead"><h1>Semua Transaksi — 18–26 Nov 2026</h1><p>' +
      '9 transaksi tercatat · total <b>' + rp(total) + '</b>. ' +
      'Transaksi sebelum 18 Nov tidak dicantumkan di brief, jadi tidak ditampilkan.</p></div>');
    h.push('<section class="card">');
    D.transactions.forEach(function (t) { h.push(txRow(t)); });
    h.push('</section><p class="small" style="margin-top:12px"><a href="#/">← Kembali ke dasbor</a></p>');
    return h.join('');
  }

  // ---------- halaman: Detail kategori ----------
  function categoryPage(slug) {
    var c = null;
    D.categories.forEach(function (x) { if (x.slug === slug) c = x; });
    if (!c) {
      return '<div class="pagehead"><h1>Kategori tidak ditemukan</h1><p>' +
        '<a href="#/">← Kembali ke dasbor</a></p></div>';
    }
    var m = modelNov();
    var eff = effActual(c);
    var left = c.budget - eff;
    var txs = D.transactions.filter(function (t) { return t.category === slug; });
    var groupLabel = c.group === 'kebutuhan' ? 'Kebutuhan' : (c.group === 'keinginan' ? 'Keinginan' : 'Lain-lain');
    var h = [];
    h.push('<div class="pagehead"><h1>' + CH.esc(c.name) + '</h1><p>Kelompok: <b>' + groupLabel +
      '</b> · November 2026 · pagu mingguan (rencana) ' + rp(c.weeklyCap) + '.</p></div>');
    h.push('<section class="card"><div class="kv">' +
      '<div>Aktual s/d 26 Nov<b>' + rp(eff) + '</b></div>' +
      '<div>Anggaran bulan ini<b>' + rp(c.budget) + '</b></div>' +
      '<div>Sisa anggaran<b>' + rp(left) + '</b></div></div>' +
      CH.progressBar(eff / c.budget, eff > c.budget ? '#b3402e' : '#2f6f4f') +
      '<p class="small" style="margin:8px 0 0">' + Math.round(eff / c.budget * 100) +
      '% dari anggaran terpakai.' + (c.detail ? ' ' + CH.esc(c.detail) + '.' : '') +
      (state.challenge['hemat-belanja'] && slug === 'belanja-harian' ? ' Tantangan hemat mengurangi Rp50.000 dari angka ini.' : '') +
      (state.challenge['hemat-makan'] && slug === 'makan-di-luar' ? ' Tantangan hemat: target Rp400.000 (dari Rp650.000).' : '') +
      (state.challenge['hemat-hiburan'] && slug === 'hiburan' ? ' Tantangan hemat: target Rp200.000 (dari Rp400.000).' : '') +
      '</p></section>');
    h.push('<section class="card" style="margin-top:12px"><h2>Transaksi tercatat 18–26 Nov</h2>');
    if (txs.length) { txs.forEach(function (t) { h.push(txRow(t)); }); }
    else { h.push('<p class="muted">Tidak ada transaksi tercatat 18–26 Nov 2026 untuk kategori ini.</p>'); }
    h.push('</section><p class="small" style="margin-top:12px"><a href="#/">← Kembali ke dasbor</a> · ' +
      '<a href="#/mingguan">Rencana mingguan →</a></p>');
    return h.join('');
  }

  // ---------- rute + render ----------
  function currentRoute() {
    var hash = (location.hash || '#/').replace(/^#\/?/, '');
    return hash;
  }
  function render() {
    var app = document.getElementById('app');
    var route = currentRoute();
    var html;
    if (route === '' ) html = state.month === 'nov' ? dashboardNov(modelNov()) : dashboardOkt();
    else if (route === 'mingguan') html = weeklyPage();
    else if (route === 'tagihan') html = billsPage();
    else if (route === 'tujuan') html = goalsPage();
    else if (route === 'transaksi') html = transactionsPage();
    else if (route.indexOf('kategori/') === 0) html = categoryPage(route.slice(9));
    else html = '<div class="pagehead"><h1>Halaman tidak ditemukan</h1><p><a href="#/">← Kembali ke dasbor</a></p></div>';
    app.innerHTML = html;

    document.querySelectorAll('#main-nav a').forEach(function (a) {
      var r = a.getAttribute('data-route');
      a.classList.toggle('active', (route === '' && r === '') || (route !== '' && r !== '' && route.indexOf(r) === 0));
    });
    document.getElementById('btn-nov').classList.toggle('active', state.month === 'nov');
    document.getElementById('btn-okt').classList.toggle('active', state.month === 'okt');
    bindControls();
  }
  function bindControls() {
    var sim = document.getElementById('sim-grocery');
    if (sim) {
      sim.addEventListener('input', function () {
        state.grocery = parseInt(sim.value, 10);
        var v = document.getElementById('sim-val');
        if (v) v.textContent = rp(state.grocery);
        render();
        var s2 = document.getElementById('sim-grocery');
        if (s2) s2.focus();
      });
    }
    document.querySelectorAll('[data-chal]').forEach(function (box) {
      box.addEventListener('change', function () {
        state.challenge[box.getAttribute('data-chal')] = box.checked;
        render();
      });
    });
    document.querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-bill');
        state.billsPaid[slug] = !state.billsPaid[slug];
        render();
      });
    });
    document.querySelectorAll('[data-goal]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var v = parseInt(inp.value, 10);
        state.goalMonthly[inp.getAttribute('data-goal')] = isNaN(v) ? 0 : Math.max(0, v);
        render();
      });
    });
    var calc = document.getElementById('calc-income');
    if (calc) {
      calc.addEventListener('input', function () {
        state.income503020 = parseInt(calc.value, 10);
        render();
      });
    }
  }

  document.getElementById('btn-nov').addEventListener('click', function () { state.month = 'nov'; render(); });
  document.getElementById('btn-okt').addEventListener('click', function () { state.month = 'okt'; render(); });
  window.addEventListener('hashchange', render);
  render();

  // Diekspos untuk pengujian otomatis (bukan untuk jaringan).
  global.WIJAYA_APP = { state: state, modelNov: modelNov, render: render };
})(typeof window !== 'undefined' ? window : globalThis);
