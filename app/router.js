// router.js — navigasi hash + semua kontrol interaktif situs.
// State disimpan di memori halaman saja (tanpa localStorage/cookie):
// bulan aktif, transaksi tambahan, anggaran yang diubah, filter dan urutan tabel.

import { CATEGORIES } from './data.js';
import { renderBudget, renderDashboard, renderGoals, renderGuide, renderNotFound, renderReport, renderTransactions } from './views.js';

export const state = {
  month: 'nov',
  added: [],
  sort: { key: 'date', dir: -1 },
  filterCat: 'semua',
  query: '',
  calcIncome: 12500000,
};

const ROUTES = {
  '': renderDashboard,
  'transaksi': renderTransactions,
  'anggaran': renderBudget,
  'tujuan': renderGoals,
  'laporan': renderReport,
  'panduan': renderGuide,
};

function routeKey() {
  const h = window.location.hash || '#/';
  return h.replace(/^#\/?/, '').split('/')[0].split('?')[0];
}

export function render() {
  const key = routeKey();
  const view = ROUTES[key] || renderNotFound;
  const app = document.getElementById('app');
  app.innerHTML = view(state);
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '').split('/')[0];
    a.classList.toggle('active', target === key || (target === '' && key === ''));
  });
  const titles = { '': 'Dasbor', 'transaksi': 'Transaksi', 'anggaran': 'Anggaran', 'tujuan': 'Tujuan Tabungan', 'laporan': 'Laporan', 'panduan': 'Panduan' };
  document.title = 'Anggaran Keluarga Wijaya — ' + (titles[key] || 'Dasbor');
}

function onClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'month') {
    state.month = el.getAttribute('data-month');
    render();
  } else if (action === 'sort') {
    const key = el.getAttribute('data-key');
    if (state.sort.key === key) state.sort.dir *= -1;
    else state.sort = { key, dir: key === 'date' ? -1 : 1 };
    render();
  } else if (action === 'edit-budget') {
    const cat = CATEGORIES.find((c) => c.id === el.getAttribute('data-cat'));
    if (!cat) return;
    const raw = window.prompt('Anggaran baru untuk ' + cat.label + ' (Rp, saat ini ' + cat.budget.toLocaleString('id-ID') + '):', String(cat.budget));
    if (raw === null) return;
    const n = Math.floor(Number(String(raw).replace(/[^0-9]/g, '')) || 0);
    if (n > 0 && n <= 100000000) {
      cat.budget = n;
      render();
    }
  }
}

function onInput(e) {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'search') {
    state.query = el.value;
    const pos = el.selectionStart;
    render();
    const next = document.querySelector('[data-action="search"]');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  } else if (action === 'calc') {
    const n = Math.floor(Number(el.value) || 0);
    state.calcIncome = n;
    render();
    const next = document.querySelector('[data-action="calc"]');
    if (next) next.focus();
  }
}

function onChange(e) {
  const el = e.target.closest('[data-action="filter-cat"]');
  if (!el) return;
  state.filterCat = el.value;
  render();
}

function onSubmit(e) {
  const form = e.target.closest('form[data-action="add-tx"]');
  if (!form) return;
  e.preventDefault();
  const fd = new FormData(form);
  const amount = Math.floor(Number(fd.get('amount')) || 0);
  if (amount <= 0) return;
  state.added.push({
    date: String(fd.get('date') || '2026-11-26'),
    cat: String(fd.get('cat') || 'lain'),
    label: String(fd.get('label') || '').trim() || 'Transaksi baru',
    amount,
  });
  state.added.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  window.location.hash = '#/transaksi';
  render();
}

export function init() {
  window.addEventListener('hashchange', render);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
  render();
}
