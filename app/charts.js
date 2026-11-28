// charts.js — gambar SVG untuk tren 6 bulan dan bilah progres.
// Tidak ada angka di sini: semua nilai datang dari data.js.
(function (global) {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Grafik batang ganda: pengeluaran vs tabungan per bulan (juta rupiah).
  function trendChart(months, spent, saved, width, height) {
    var max = 9;
    var padL = 30, padB = 20, padT = 8;
    var iw = width - padL - 8;
    var ih = height - padT - padB;
    var bw = iw / months.length;
    var barW = Math.min(16, (bw - 14) / 2);
    var out = [];
    out.push('<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Grafik tren pengeluaran dan tabungan 6 bulan">');
    for (var g = 0; g <= 3; g++) {
      var v = g * 3;
      var y = padT + ih - (v / max) * ih;
      out.push('<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 4) + '" y2="' + y.toFixed(1) + '" stroke="#e3e8ef" stroke-width="1"/>');
      out.push('<text x="' + (padL - 5) + '" y="' + (y + 3).toFixed(1) + '" font-size="9" fill="#7a8699" text-anchor="end">' + v + '</text>');
    }
    for (var i = 0; i < months.length; i++) {
      var cx = padL + bw * i + bw / 2;
      var hs = (spent[i] / max) * ih;
      var hv = (saved[i] / max) * ih;
      var yS = padT + ih - hs;
      var yV = padT + ih - hv;
      out.push('<rect x="' + (cx - barW - 2).toFixed(1) + '" y="' + yS.toFixed(1) + '" width="' + barW + '" height="' + hs.toFixed(1) + '" rx="2" fill="#2f6f4f"/>');
      out.push('<rect x="' + (cx + 2).toFixed(1) + '" y="' + yV.toFixed(1) + '" width="' + barW + '" height="' + hv.toFixed(1) + '" rx="2" fill="#e8a13a"/>');
      out.push('<text x="' + cx.toFixed(1) + '" y="' + (height - 6) + '" font-size="9.5" fill="#5b6675" text-anchor="middle">' + esc(months[i]) + '</text>');
      out.push('<text x="' + cx.toFixed(1) + '" y="' + (yS - 3).toFixed(1) + '" font-size="9" fill="#2f6f4f" text-anchor="middle">' + spent[i].toFixed(1) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  // Satu bilah progres horizontal (0..1) dengan warna yang bisa dipilih.
  function progressBar(frac, color, trackColor) {
    var pct = Math.max(0, Math.min(1, frac)) * 100;
    return '<div class="pbar" style="background:' + (trackColor || '#e8edf2') + '">' +
      '<div class="pfill" style="width:' + pct.toFixed(1) + '%;background:' + color + '"></div></div>';
  }

  global.WIJAYA_CHARTS = { trendChart: trendChart, progressBar: progressBar, esc: esc };
})(typeof window !== 'undefined' ? window : globalThis);
