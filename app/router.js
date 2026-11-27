// Router hash sederhana: #/ #/transaksi #/anggaran #/tagihan #/tujuan #/laporan #/panduan.
const ROUTES = {
  "/": { render: renderDashboard, bind: bindDashboard, title: "Dasbor" },
  "/transaksi": { render: renderTransaksi, bind: bindTransaksi, title: "Transaksi" },
  "/anggaran": { render: renderAnggaran, bind: bindAnggaran, title: "Anggaran" },
  "/tagihan": { render: renderTagihan, bind: bindTagihan, title: "Tagihan" },
  "/tujuan": { render: renderTujuan, bind: () => CALC.bindGoals(), title: "Tujuan" },
  "/laporan": { render: renderLaporan, bind: bindLaporan, title: "Laporan" },
  "/panduan": { render: renderPanduan, bind: () => {}, title: "Panduan" }
};

function bindLaporan() {
  document.querySelectorAll(".bar-row").forEach((row) =>
    row.addEventListener("click", () => {
      const box = document.getElementById("cat-detail");
      if (box) box.innerHTML = categoryDetail(row.dataset.cat);
    }));
}

const ROUTER = {
  current: "/",
  render(scrollTop = true) {
    const hash = location.hash.replace(/^#/, "") || "/";
    const route = ROUTES[hash] || ROUTES["/"];
    this.current = hash in ROUTES ? hash : "/";
    const app = document.getElementById("app");
    app.innerHTML = route.render();
    document.querySelectorAll("nav a").forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === "#" + this.current));
    document.title = `Anggaran Keluarga Wijaya — ${route.title}`;
    route.bind();
    if (scrollTop) window.scrollTo(0, 0);
  },

  // Tutup menu mobile setelah pindah halaman.
  closeMenu() {
    const nav = document.getElementById("main-nav");
    if (nav) nav.classList.remove("open");
  }
};

window.addEventListener("hashchange", () => { ROUTER.render(); ROUTER.closeMenu(); });
document.addEventListener("DOMContentLoaded", () => ROUTER.render());
