// charts.js — menggambar grafik sebagai SVG inline, tanpa library.
// Semua fungsi murni: menerima angka, mengembalikan string SVG.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Grafik batang tegak dengan label nilai di atas tiap batang.
export function barChart(items, opts) {
  const o = Object.assign({ width: 640, height: 260, color: '#2f5233', accent: '#c65d21', unit: '' }, opts || {});
  const max = Math.max.apply(null, items.map((i) => i.value));
  const padL = 8;
  const padB = 34;
  const padT = 30;
  const plotH = o.height - padT - padB;
  const plotW = o.width - padL * 2;
  const slot = plotW / items.length;
  const barW = Math.min(56, slot * 0.6);
  let out = '<svg viewBox="0 0 ' + o.width + ' ' + o.height + '" role="img" aria-label="Grafik batang" class="chart">';
  items.forEach((it, i) => {
    const h = max > 0 ? (it.value / max) * plotH : 0;
    const x = padL + i * slot + (slot - barW) / 2;
    const y = padT + (plotH - h);
    const fill = it.highlight ? o.accent : o.color;
    out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW + '" height="' + h.toFixed(1) + '" rx="4" fill="' + fill + '"/>';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" text-anchor="middle" class="chart-val">' + esc(it.labelValue) + '</text>';
    out += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (o.height - 12) + '" text-anchor="middle" class="chart-lab">' + esc(it.label) + '</text>';
  });
  out += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (o.width - padL) + '" y2="' + (padT + plotH) + '" class="chart-axis"/>';
  out += '</svg>';
  return out;
}

// Grafik garis dengan titik dan label nilai.
export function lineChart(items, opts) {
  const o = Object.assign({ width: 640, height: 260, color: '#2f5233', accent: '#c65d21' }, opts || {});
  const vals = items.map((i) => i.value);
  const min = Math.min.apply(null, vals);
  const max = Math.max.apply(null, vals);
  const padL = 16;
  const padR = 16;
  const padT = 32;
  const padB = 34;
  const plotW = o.width - padL - padR;
  const plotH = o.height - padT - padB;
  const span = max - min || 1;
  const px = (i) => padL + (i / (items.length - 1)) * plotW;
  const py = (v) => padT + (1 - (v - min) / span) * plotH;
  let pts = '';
  items.forEach((it, i) => {
    pts += px(i).toFixed(1) + ',' + py(it.value).toFixed(1) + ' ';
  });
  let out = '<svg viewBox="0 0 ' + o.width + ' ' + o.height + '" role="img" aria-label="Grafik garis" class="chart">';
  out += '<polyline points="' + pts.trim() + '" fill="none" stroke="' + o.color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  items.forEach((it, i) => {
    const isMin = it.value === min;
    const isMax = it.value === max;
    const fill = isMax ? o.accent : isMin ? o.color : '#fff';
    out += '<circle cx="' + px(i).toFixed(1) + '" cy="' + py(it.value).toFixed(1) + '" r="5" fill="' + fill + '" stroke="' + o.color + '" stroke-width="2"/>';
    out += '<text x="' + px(i).toFixed(1) + '" y="' + (py(it.value) - 12).toFixed(1) + '" text-anchor="middle" class="chart-val">' + esc(it.labelValue) + '</text>';
    out += '<text x="' + px(i).toFixed(1) + '" y="' + (o.height - 12) + '" text-anchor="middle" class="chart-lab">' + esc(it.label) + '</text>';
  });
  out += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (o.width - padL) + '" y2="' + (padT + plotH) + '" class="chart-axis"/>';
  out += '</svg>';
  return out;
}

// Bilah progres horizontal dengan persen.
export function progressBar(pct, opts) {
  const o = Object.assign({ over: false }, opts || {});
  const clamped = Math.max(0, Math.min(100, pct));
  const cls = o.over ? 'bar-fill over' : 'bar-fill';
  return '<div class="bar" role="progressbar" aria-valuenow="' + Math.round(clamped) + '" aria-valuemin="0" aria-valuemax="100">'
    + '<div class="' + cls + '" style="width:' + clamped.toFixed(1) + '%"></div></div>';
}
