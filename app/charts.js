// Grafik SVG inline — digambar dari DATA, tanpa pustaka eksternal.
const CHART = {
  green: "#2f5d3a",
  light: "#7ba05b",
  brick: "#c0562f",
  cream: "#f6efe3",
  ink: "#2b2620"
};

// Batang tren 6 bulan: pengeluaran (hijau) + tabungan (bata) berdampingan.
function trendBarChart(width, height) {
  const t = DATA.trend;
  const max = 9000000;
  const padL = 8, padB = 22, padT = 18;
  const innerW = width - padL * 2;
  const innerH = height - padT - padB;
  const slot = innerW / t.length;
  const barW = Math.min(22, slot / 3);
  let s = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik batang tren 6 bulan">`;
  t.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const hSpent = (d.spent / max) * innerH;
    const hSaved = (d.saved / max) * innerH;
    const yBase = padT + innerH;
    s += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${(yBase - hSpent).toFixed(1)}" width="${barW}" height="${hSpent.toFixed(1)}" fill="${CHART.green}" rx="2"/>`;
    s += `<rect x="${(cx + 2).toFixed(1)}" y="${(yBase - hSaved).toFixed(1)}" width="${barW}" height="${hSaved.toFixed(1)}" fill="${CHART.brick}" rx="2"/>`;
    s += `<text x="${cx.toFixed(1)}" y="${(yBase + 15).toFixed(1)}" font-size="11" text-anchor="middle" fill="${CHART.ink}">${d.month}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${(yBase - hSpent - 4).toFixed(1)}" font-size="10" text-anchor="middle" fill="${CHART.green}">${fmtJt(d.spent)}</text>`;
  });
  s += `<text x="${padL}" y="12" font-size="11" fill="${CHART.ink}">■ Pengeluaran   ■ Tabungan (juta rupiah)</text>`;
  s += "</svg>";
  return s;
}

// Garis tren pengeluaran 6 bulan (halaman Laporan).
function trendLineChart(width, height) {
  const t = DATA.trend;
  const max = 9000000, min = 7000000;
  const padL = 46, padR = 12, padT = 16, padB = 24;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const x = (i) => padL + (innerW * i) / (t.length - 1);
  const y = (v) => padT + innerH - ((v - min) / (max - min)) * innerH;
  let pts = t.map((d, i) => `${x(i).toFixed(1)},${y(d.spent).toFixed(1)}`).join(" ");
  let s = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik garis pengeluaran 6 bulan">`;
  [7000000, 8000000, 9000000].forEach((v) => {
    s += `<line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${width - padR}" y2="${y(v).toFixed(1)}" stroke="#e0d6c2" stroke-width="1"/>`;
    s += `<text x="${padL - 6}" y="${(y(v) + 4).toFixed(1)}" font-size="10" text-anchor="end" fill="#6b6257">${fmtJt(v)}</text>`;
  });
  s += `<polyline points="${pts}" fill="none" stroke="${CHART.green}" stroke-width="2.5"/>`;
  t.forEach((d, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(d.spent).toFixed(1)}" r="4" fill="${CHART.brick}"/>`;
    s += `<text x="${x(i).toFixed(1)}" y="${(y(d.spent) - 9).toFixed(1)}" font-size="10" text-anchor="middle" fill="${CHART.ink}">${fmtJt(d.spent)}</text>`;
    s += `<text x="${x(i).toFixed(1)}" y="${height - 6}" font-size="11" text-anchor="middle" fill="${CHART.ink}">${d.month}</text>`;
  });
  s += "</svg>";
  return s;
}

// Bilah anggaran vs aktual satu kategori (lebar penuh baris).
function categoryBar(cat) {
  const p = Math.min(100, Math.round((cat.spent / cat.budget) * 100));
  const over = cat.spent > cat.budget;
  return `<div class="bar-row" data-cat="${cat.name}" tabindex="0" role="button" aria-label="Detail kategori ${cat.name}">
    <span class="bar-name">${cat.name}</span>
    <span class="bar-track"><span class="bar-fill${over ? " over" : ""}" style="width:${p}%"></span></span>
    <span class="bar-num">${fmtJt(cat.spent)} / ${fmtJt(cat.budget)}</span>
    <span class="bar-pct">${p}%</span>
  </div>`;
}
