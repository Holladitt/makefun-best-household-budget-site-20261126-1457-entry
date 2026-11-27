// Render tiap halaman (hash route) ke #app. Semua kontrol berfungsi di memori halaman.
let currentMonth = "Nov";
let txSort = { key: "date", dir: 1 };
let txFilter = "Semua";
let txQuery = "";

function kpiCard(label, valueId, value, sub) {
  return `<div class="kpi"><span class="kpi-label">${label}</span>
    <strong class="kpi-value" id="${valueId}">${value}</strong>
    <span class="kpi-sub">${sub}</span></div>`;
}

function monthTotals() {
  if (currentMonth === "Okt") return { income: DATA.october.income, spent: DATA.october.spent, left: DATA.october.left, saving: 2400000 };
  return { income: DATA.income.total, spent: 8000000, left: 4500000, saving: 2500000 };
}

function renderDashboard() {
  const t = monthTotals();
  const isNov = currentMonth === "Nov";
  const recent = DATA.transactions.slice(0, 5).map((x) =>
    `<li><span>${x.date}</span><span>${x.desc} — ${x.cat}</span><b>${fmtRp(x.amount)}</b></li>`).join("");
  const simStrip = isNov
    ? `<section class="card sim-strip" aria-label="Simulator belanja harian">
        <div class="sim-head"><strong>Simulator: ubah anggaran, lihat sisa</strong>
        <span class="sim-tag">simulasi: belanja <b id="sim-value">Rp2.000.000</b>/bulan</span></div>
        <label class="sim-row">Belanja harian bulan ini
          <input type="range" id="sim-slider" aria-label="Belanja harian bulan ini">
          <span class="sim-out">Sisa <b id="sim-left">Rp4.850.000</b> · Tabungan <b id="sim-saving">Rp2.850.000</b></span>
        </label>
        <span class="sim-formula" id="sim-formula">Sisa = Rp12.500.000 − Rp7.650.000</span>
      </section>`
    : `<section class="card sim-strip"><strong>Simulator berlaku untuk November 2026.</strong>
        <span class="sim-formula">Rincian kategori Oktober tidak tersedia — menampilkan total bulan Oktober.</span></section>`;
  return `
  <div class="dash-head">
    <div><h1>Anggaran November 2026</h1>
    <p class="lede">${DATA.family} · ${DATA.members} · ${DATA.city} · s/d 26 Nov 2026</p></div>
    <div class="month-picker" role="group" aria-label="Pilih bulan">
      <button data-month="Nov" class="${isNov ? "active" : ""}">Nov 2026</button>
      <button data-month="Okt" class="${!isNov ? "active" : ""}">Okt 2026</button>
    </div>
  </div>
  <section class="kpi-row">
    ${kpiCard("Pemasukan", "kpi-income", fmtRp(t.income), "Gaji Rp9.500.000 + sampingan Rp2.000.000 + lain Rp1.000.000")}
    ${kpiCard("Pengeluaran", "kpi-spent", fmtRp(t.spent), isNov ? "s/d 26 Nov 2026 · anggaran Rp8.650.000" : "total bulan Oktober 2026")}
    ${kpiCard("Sisa", "kpi-left", fmtRp(t.left), "Pemasukan − pengeluaran")}
    ${kpiCard("Tabungan bulan ini", "kpi-saving", fmtRp(t.saving), isNov ? "20% dari pemasukan" : "Sisa − dana darurat − cadangan")}
  </section>
  ${simStrip}
  <div class="dash-grid">
    <section class="card bars-card">
      <h2>Anggaran vs aktual <span class="hint">klik bilah untuk detail kategori</span></h2>
      ${isNov ? DATA.categories.map(categoryBar).join("") : `<p class="note">Rincian per kategori tersedia untuk November 2026. Total pengeluaran Oktober: ${fmtRp(DATA.october.spent)}.</p>`}
      <div id="cat-detail"></div>
    </section>
    <div class="dash-right">
      <section class="card trend-card">
        <h2>Tren 6 bulan</h2>
        ${trendBarChart(560, 148)}
      </section>
      <section class="card recent-card">
        <h2>5 transaksi terakhir <a class="more" href="#/transaksi">Semua →</a></h2>
        <ul class="tx-mini">${recent}</ul>
      </section>
    </div>
  </div>`;
}

// Panel detail satu kategori: transaksi terkait + tips hemat spesifik.
function categoryDetail(name) {
  const cat = DATA.categories.find((c) => c.name === name);
  if (!cat) return "";
  const txs = DATA.transactions.filter((x) => x.cat === name);
  const rows = txs.length
    ? txs.map((x) => `<li><span>${x.date}</span><span>${x.desc}</span><b>${fmtRp(x.amount)}</b></li>`).join("")
    : `<li><span>—</span><span>Tidak ada transaksi tercatat 15–26 Nov</span><b>—</b></li>`;
  return `<div class="detail-panel">
    <h3>Detail: ${cat.name}</h3>
    <p>Anggaran ${fmtRp(cat.budget)} · Aktual ${fmtRp(cat.spent)} · Sisa ${fmtRp(cat.budget - cat.spent)} (${pct(cat.spent, cat.budget)}% terpakai)</p>
    <ul class="tx-mini">${rows}</ul>
    <p class="tip">💡 Tips hemat: ${cat.tip}</p>
  </div>`;
}

function bindDashboard() {
  document.querySelectorAll(".month-picker button").forEach((b) =>
    b.addEventListener("click", () => { currentMonth = b.dataset.month; ROUTER.render(); }));
  document.querySelectorAll(".bar-row").forEach((row) =>
    row.addEventListener("click", () => {
      const box = document.getElementById("cat-detail");
      if (box) box.innerHTML = categoryDetail(row.dataset.cat);
    }));
  if (currentMonth === "Nov") SIM.bind();
}

// ---- Halaman Transaksi ----
function filteredTx() {
  let list = DATA.transactions.slice();
  if (txFilter !== "Semua") list = list.filter((x) => x.cat === txFilter);
  if (txQuery) {
    const q = txQuery.toLowerCase();
    list = list.filter((x) => (x.desc + " " + x.cat + " " + x.date).toLowerCase().includes(q));
  }
  list.sort((a, b) => {
    const k = txSort.key;
    const va = k === "amount" ? a.amount : a[k];
    const vb = k === "amount" ? b.amount : b[k];
    return (va < vb ? -1 : va > vb ? 1 : 0) * txSort.dir;
  });
  return list;
}

function renderTransaksi() {
  const cats = ["Semua", ...new Set(DATA.transactions.map((x) => x.cat))];
  const total = DATA.transactions.reduce((a, x) => a + x.amount, 0);
  const rows = filteredTx().map((x) =>
    `<tr><td>${x.date}</td><td>${x.cat}</td><td>${x.desc}</td><td class="num">${fmtRp(x.amount)}</td></tr>`).join("");
  return `<h1>Transaksi 15–26 November 2026</h1>
  <p class="lede">Total ${DATA.transactions.length} transaksi · ${fmtRp(total)} tercatat di daftar ini. Klik header untuk mengurutkan.</p>
  <section class="card"><div class="tx-tools">
    <label>Cari <input type="search" id="tx-search" placeholder="mis. bensin" value="${txQuery}"></label>
    <label>Kategori <select id="tx-filter">${cats.map((c) => `<option ${c === txFilter ? "selected" : ""}>${c}</option>`).join("")}</select></label>
  </div>
  <table class="zebra"><thead><tr>
    <th data-sort="date">Tanggal ↕</th><th data-sort="cat">Kategori ↕</th>
    <th data-sort="desc">Keterangan ↕</th><th data-sort="amount">Jumlah ↕</th>
  </tr></thead><tbody>${rows}</tbody></table></section>
  <section class="card"><h2>Tambah transaksi</h2>
  <form id="tx-add" class="form-row">
    <label>Tanggal <input name="date" value="26 Nov" required></label>
    <label>Kategori <select name="cat">${DATA.categories.map((c) => `<option>${c.name}</option>`).join("")}</select></label>
    <label>Keterangan <input name="desc" placeholder="mis. Belanja sayur" required></label>
    <label>Jumlah (Rp) <input name="amount" type="number" min="1000" step="1000" placeholder="50000" required></label>
    <button type="submit">Tambah</button>
  </form><p class="note" id="tx-add-msg">Transaksi baru langsung masuk tabel dan total di atas.</p></section>`;
}

function bindTransaksi() {
  const search = document.getElementById("tx-search");
  if (search) search.addEventListener("input", () => { txQuery = search.value; ROUTER.render(false); restoreTxFocus(); });
  const filter = document.getElementById("tx-filter");
  if (filter) filter.addEventListener("change", () => { txFilter = filter.value; ROUTER.render(); });
  document.querySelectorAll("th[data-sort]").forEach((th) =>
    th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (txSort.key === k) txSort.dir *= -1; else txSort = { key: k, dir: 1 };
      ROUTER.render();
    }));
  const form = document.getElementById("tx-add");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    DATA.transactions.unshift({
      date: fd.get("date"), cat: fd.get("cat"), desc: fd.get("desc"),
      amount: Number(fd.get("amount"))
    });
    ROUTER.render();
    const msg = document.getElementById("tx-add-msg");
    if (msg) msg.textContent = "Transaksi ditambahkan — tabel dan total sudah diperbarui.";
  });
}

function restoreTxFocus() {
  const s = document.getElementById("tx-search");
  if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
}

// ---- Halaman Anggaran ----
function renderAnggaran() {
  const rows = DATA.categories.map((c, i) => {
    const left = c.budget - c.spent;
    return `<tr data-cat="${c.name}" tabindex="0">
      <td>${c.name}</td><td class="num">${fmtRp(c.budget)}</td><td class="num">${fmtRp(c.spent)}</td>
      <td class="num">${fmtRp(left)}</td>
      <td><span class="bar-track slim"><span class="bar-fill" style="width:${Math.min(100, pct(c.spent, c.budget))}%"></span></span> ${pct(c.spent, c.budget)}%</td>
      <td><input type="number" class="budget-edit" data-idx="${i}" value="${c.budget}" min="0" step="50000" aria-label="Ubah anggaran ${c.name}"></td>
    </tr>`;
  }).join("");
  const totalB = DATA.categories.reduce((a, c) => a + c.budget, 0);
  const totalS = DATA.categories.reduce((a, c) => a + c.spent, 0);
  return `<h1>Anggaran November 2026</h1>
  <p class="lede">Total anggaran ${fmtRp(totalB)} · aktual ${fmtRp(totalS)} · sisa anggaran ${fmtRp(totalB - totalS)}. Klik baris untuk detail kategori; ubah angka anggaran lalu tekan Enter.</p>
  <section class="card"><table class="zebra"><thead><tr>
    <th>Kategori</th><th>Anggaran</th><th>Aktual</th><th>Sisa</th><th>Terpakai</th><th>Ubah anggaran (Rp)</th>
  </tr></thead><tbody>${rows}</tbody></table></section>
  <div id="cat-detail"></div>`;
}

function bindAnggaran() {
  document.querySelectorAll("#app tbody tr[data-cat]").forEach((tr) =>
    tr.addEventListener("click", (e) => {
      if (e.target.classList.contains("budget-edit")) return;
      const box = document.getElementById("cat-detail");
      if (box) box.innerHTML = categoryDetail(tr.dataset.cat);
    }));
  document.querySelectorAll(".budget-edit").forEach((inp) =>
    inp.addEventListener("change", () => {
      const c = DATA.categories[Number(inp.dataset.idx)];
      c.budget = Math.max(0, Number(inp.value) || 0);
      ROUTER.render();
    }));
}

// ---- Halaman Tagihan (baru v2) ----
function billsPaidTotal() {
  return DATA.bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
}

function renderTagihan() {
  const rows = DATA.bills.map((b, i) => `<tr>
    <td>${b.name}</td><td class="num">${fmtRp(b.amount)}</td>
    <td>Tiap tanggal ${b.due}</td>
    <td>${b.paid ? (b.paidDate ? `Lunas ${b.paidDate}` : "Lunas") : "Belum lunas"}</td>
    <td><button class="bill-btn" data-idx="${i}">${b.paid ? "Batalkan lunas" : "Tandai lunas"}</button></td>
  </tr>`).join("");
  const total = DATA.bills.reduce((a, b) => a + b.amount, 0);
  return `<h1>Tagihan rutin bulanan</h1>
  <p class="lede">Tagihan yang datang tiap bulan untuk ${DATA.family}. Total tagihan rutin ${fmtRp(total)}/bulan.</p>
  <section class="card"><table class="zebra"><thead><tr>
    <th>Tagihan</th><th>Jumlah</th><th>Jatuh tempo</th><th>Status</th><th>Aksi</th>
  </tr></thead><tbody>${rows}</tbody></table>
  <p class="bill-total">Sudah dibayar bulan ini: <strong id="bills-paid">${fmtRp(billsPaidTotal())}</strong> dari ${fmtRp(total)}</p></section>
  <section class="card"><h2>Kenapa dicatat terpisah?</h2>
  <p>Tagihan rutin sudah termasuk di kategori anggaran (listrik, air + internet, pendidikan), tapi tanggal jatuh temponya berbeda-beda. Mencatatnya di satu tempat mencegah ada tagihan yang telat dibayar — semuanya jatuh tempo sebelum tanggal 25 tiap bulan.</p></section>`;
}

function bindTagihan() {
  document.querySelectorAll(".bill-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      const b = DATA.bills[Number(btn.dataset.idx)];
      b.paid = !b.paid;
      b.paidDate = "";
      ROUTER.render();
    }));
}

// ---- Halaman Tujuan ----
function renderTujuan() {
  const cards = DATA.goals.map((g, i) => {
    const p = pct(g.saved, g.target);
    const done = g.saved >= g.target;
    return `<div class="goal-card"><h3>${g.name}</h3>
      <p class="goal-nums">${fmtRp(g.saved)} dari ${fmtRp(g.target)} · ${p}%</p>
      <span class="bar-track"><span class="bar-fill" style="width:${p}%"></span></span>
      <p>Tercapai dalam: <strong id="goal-months-${i}">${done ? "tercapai" : "—"}</strong></p>
      ${done ? `<p class="goal-done">✓ Tercapai — DP motor sudah lunas.</p>` : ""}
    </div>`;
  }).join("");
  return `<h1>Tujuan tabungan</h1>
  <p class="lede">Tiga tujuan ${DATA.family} per November 2026. Tambahkan tabungan/bulan di bawah untuk melihat kapan tiap tujuan tercapai.</p>
  <section class="card sim-strip"><label class="sim-row">Tambahan tabungan/bulan (Rp)
    <input type="number" id="extra-saving" value="500000" min="0" step="100000">
    <span class="sim-out">Rumus: sisa bulan = (target − terkumpul) ÷ tambahan per bulan</span>
  </label></section>
  <section class="goal-grid">${cards}</section>
  <section class="card"><h2>Kalkulator 50/30/20 — pemasukan ${fmtRp(DATA.income.total)}</h2>
  <table class="zebra"><thead><tr><th>Pos</th><th>Target 50/30/20</th><th>Aktual keluarga ini</th><th>Catatan</th></tr></thead>
  <tbody>${CALC.renderSplit()}</tbody></table>
  <p class="note">Kebutuhan keluarga ini 50,8% — sedikit di atas patokan 50%. Keinginan hanya 10,4%, jauh di bawah 30%, sehingga tabungan bisa mencapai 20%.</p></section>`;
}

// ---- Halaman Laporan ----
function renderLaporan() {
  const t = DATA.trend;
  const fullMonth = { Jun: "Juni", Jul: "Juli", Agu: "Agustus", Sep: "September", Okt: "Oktober", Nov: "November" };
  const cheapest = t.reduce((a, b) => (b.spent < a.spent ? b : a));
  const priciest = t.reduce((a, b) => (b.spent > a.spent ? b : a));
  return `<h1>Laporan 6 bulan terakhir</h1>
  <p class="lede">Juni–November 2026 · pemasukan tetap ${fmtRp(DATA.income.total)}/bulan.</p>
  <section class="card"><h2>Pengeluaran per bulan</h2>${trendLineChart(1080, 260)}</section>
  <section class="card"><h2>Pengeluaran per kategori — November</h2>
  ${DATA.categories.map(categoryBar).join("")}<div id="cat-detail"></div></section>
  <section class="card insight"><h2>Bulan paling hemat &amp; paling boros</h2>
  <p><strong>Bulan paling hemat: ${fullMonth[cheapest.month]} — ${fmtJt(cheapest.spent)}</strong> (tabungan ${fmtJt(cheapest.saved)}). <strong>Bulan paling boros: ${fullMonth[priciest.month]} — ${fmtJt(priciest.spent)}</strong> (tabungan ${fmtJt(priciest.saved)}).</p>
  <p>Selisih hemat vs boros ${fmtRp(priciest.spent - cheapest.spent)} — lebih dari tiga kali belanja pasar 26 Nov (Rp185.000).</p></section>`;
}

// ---- Halaman Panduan ----
function renderPanduan() {
  return `<h1>Panduan mengatur uang rumah tangga</h1>
  <p class="lede">Metode 50/30/20 dengan angka nyata ${DATA.family}, November 2026.</p>
  <section class="card"><h2>Metode 50/30/20</h2>
  <p>Dari pemasukan ${fmtRp(DATA.income.total)}: <strong>50% kebutuhan</strong> (target ${fmtRp(6250000)}; aktual ${fmtRp(DATA.split.needs)}), <strong>30% keinginan</strong> (target ${fmtRp(3750000)}; aktual ${fmtRp(DATA.split.wants)}), <strong>20% tabungan</strong> (target ${fmtRp(2500000)}; aktual ${fmtRp(DATA.split.saving)}).</p>
  <p>Keluarga ini menekan keinginan ke 10,4% — selisihnya dialihkan ke tabungan dan dana darurat.</p></section>
  <section class="card"><h2>5 tips hemat konkret</h2><ol class="tips">
  <li><strong>Bandingkan harga pasar vs supermarket</strong> sebelum belanja mingguan — belanja pasar 26 Nov hanya Rp185.000.</li>
  <li><strong>Gabungkan perjalanan</strong> — bensin 25 Nov Rp150.000 + tol/parkir 18 Nov Rp75.000 membengkak bila urusan dikerjakan terpisah.</li>
  <li><strong>Masak bekal 2 kali seminggu</strong> — sekali warteg keluarga 23 Nov Rp95.000; bekal memangkas pos makan di luar.</li>
  <li><strong>Cek kebocoran keran</strong> bila tagihan air naik — air Rp150.000 + internet Rp500.000 sudah pas di anggaran Rp650.000.</li>
  <li><strong>Manfaatkan promo hari kerja</strong> untuk hiburan keluarga — bioskop 19 Nov Rp160.000 lebih murah di hari kerja.</li>
  </ol></section>
  <p class="note">Data contoh — ubah sesuai keluargamu. Angka di situs ini adalah contoh Keluarga Wijaya, November 2026.</p>`;
}
