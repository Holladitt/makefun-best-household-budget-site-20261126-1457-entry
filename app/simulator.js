// Simulator dasbor: "Ubah anggaran, lihat sisa".
// Sisa = pemasukan − pengeluaran; pengeluaran ikut berubah saat belanja harian digeser.
const SIM = {
  // Nilai awal slider: Rp2.000.000 (simulasi, berbeda dari aktual Rp2.350.000).
  value: 2000000,
  min: 1500000,
  max: 3000000,
  step: 50000,
  actualDaily: 2350000,
  fixedReserve: 2000000, // Dana darurat Rp1.000.000 + cadangan Rp1.000.000.

  spentTotal() {
    const base = DATA.categories.reduce((a, c) => a + c.spent, 0);
    return base - this.actualDaily + this.value;
  },
  left() {
    return DATA.income.total - this.spentTotal();
  },
  saving() {
    return Math.max(0, this.left() - this.fixedReserve);
  },

  // Pasang listener slider + render hasil simulasi di dasbor.
  bind() {
    const slider = document.getElementById("sim-slider");
    if (!slider) return;
    slider.min = this.min;
    slider.max = this.max;
    slider.step = this.step;
    slider.value = this.value;
    slider.addEventListener("input", () => {
      this.value = Number(slider.value);
      this.render();
    });
    this.render();
  },

  render() {
    const set = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    set("sim-value", fmtRp(this.value));
    set("sim-left", fmtRp(this.left()));
    set("sim-saving", fmtRp(this.saving()));
    set("kpi-left", fmtRp(this.left()));
    set("kpi-saving", fmtRp(this.saving()));
    set("sim-formula", `Sisa = ${fmtRp(DATA.income.total)} − ${fmtRp(this.spentTotal())}`);
    // Bilah kategori Belanja harian ikut berubah.
    const row = document.querySelector('[data-cat="Belanja harian"] .bar-fill');
    if (row) {
      const cat = DATA.categories.find((c) => c.name === "Belanja harian");
      row.style.width = Math.min(100, Math.round((this.value / cat.budget) * 100)) + "%";
    }
    const num = document.querySelector('[data-cat="Belanja harian"] .bar-num');
    if (num) num.textContent = `${fmtJt(this.value)} / ${fmtJt(DATA.categories.find((c) => c.name === "Belanja harian").budget)}`;
    const pctEl = document.querySelector('[data-cat="Belanja harian"] .bar-pct');
    if (pctEl) {
      const cat = DATA.categories.find((c) => c.name === "Belanja harian");
      pctEl.textContent = Math.min(100, Math.round((this.value / cat.budget) * 100)) + "%";
    }
  }
};
