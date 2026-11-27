// Kalkulator 50/30/20 + simulator tambahan tabungan/bulan (halaman Tujuan).
const CALC = {
  // Bagi pemasukan menurut 50/30/20 dan bandingkan dengan angka keluarga ini.
  split50_30_20(income) {
    return {
      needs: Math.round(income * 0.5),
      wants: Math.round(income * 0.3),
      saving: Math.round(income * 0.2)
    };
  },

  // Sisa bulan = ceil((target − terkumpul) / tambahan per bulan); 0 -> "—".
  monthsToGoal(goal, extraPerMonth) {
    if (extraPerMonth <= 0) return "—";
    const rest = goal.target - goal.saved;
    if (rest <= 0) return "tercapai";
    return Math.ceil(rest / extraPerMonth) + " bulan";
  },

  // Render kartu tujuan + pasang input tambahan tabungan.
  bindGoals() {
    const input = document.getElementById("extra-saving");
    const apply = () => {
      const extra = Number(input.value || 0);
      DATA.goals.forEach((g, i) => {
        const el = document.getElementById("goal-months-" + i);
        if (el) el.textContent = this.monthsToGoal(g, extra);
      });
    };
    if (input) {
      input.addEventListener("input", apply);
      apply();
    }
  },

  // Render ringkasan 50/30/20 di halaman Tujuan.
  renderSplit() {
    const target = this.split50_30_20(DATA.income.total);
    const rows = [
      { label: "Kebutuhan (50%)", target: target.needs, actual: DATA.split.needs, note: "50,8% dari pemasukan" },
      { label: "Keinginan (30%)", target: target.wants, actual: DATA.split.wants, note: "10,4% dari pemasukan" },
      { label: "Tabungan (20%)", target: target.saving, actual: DATA.split.saving, note: "20% dari pemasukan" },
      { label: "Lain-lain", target: 0, actual: DATA.split.other, note: "2,8% dari pemasukan" }
    ];
    return rows.map((r) => `<tr><td>${r.label}</td><td>${r.target ? fmtRp(r.target) : "—"}</td><td>${fmtRp(r.actual)}</td><td>${r.note}</td></tr>`).join("");
  }
};
