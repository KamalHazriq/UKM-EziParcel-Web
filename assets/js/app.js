/* Titik mula versi baharu: pengesahan, rangka halaman dan navigasi ikut #hash. */
import { t } from "./bahasa.js";
import { auth, collection, db, getDocs, onAuthStateChanged, query, signOut, where } from "./firebase.js";
import { h, huraiRalat, ikon, kosong, lencana } from "./ui.js";
import { keJam } from "./waktu.js";
import { bukaSekarang, data, langgan, mula, padananTepat, tamat, tapis } from "./gudang.js";
import { bolehImbas, imbas } from "./label.js";
import logMasuk from "./halaman/logmasuk.js";
import utama from "./halaman/utama.js";
import bungkusan from "./halaman/bungkusan.js";
import butiran from "./halaman/butiran.js";
import borang from "./halaman/borang.js";
import janjiTemu from "./halaman/janjitemu.js";
import operasi from "./halaman/operasi.js";
import pengumuman from "./halaman/pengumuman.js";
import tetapan from "./halaman/tetapan.js";

const LALUAN = {
  utama: [utama, "utama"],
  bungkusan: [(k) => (k.id ? butiran(k) : bungkusan(k)), "bungkusan"],
  "tambah-bungkusan": [borang, "bungkusan"],
  "kemas-kini": [borang, "bungkusan"],
  "janji-temu": [janjiTemu, "janji-temu"],
  operasi: [operasi, "operasi"],
  pengumuman: [pengumuman, "pengumuman"],
  tetapan: [tetapan, "tetapan"],
};
const MENU = [
  ["utama", "Laman utama", "utama"], ["bungkusan", "Bungkusan", "kotak"], ["janji-temu", "Janji temu", "janji"],
  ["operasi", "Waktu operasi", "jam"], ["pengumuman", "Pengumuman", "siar"],
];
const akar = document.querySelector("#app");

/* ---------- Carian ---------- */
const kotakCarian = () => {
  const input = h("input", {
    id: "carian", type: "search", autocomplete: "off", spellcheck: "false", placeholder: t("Cari ID, nombor pengesanan atau nama"),
    role: "combobox", "aria-label": t("Cari bungkusan"), "aria-expanded": "false", "aria-controls": "cadangan", "aria-autocomplete": "list",
  });
  const senarai = h("ul.cadangan", { id: "cadangan", role: "listbox", hidden: true });
  let aktif = -1;
  let padan = [];
  const tutup = () => { senarai.hidden = true; aktif = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
  const buka = (b) => { tutup(); input.value = ""; input.blur(); location.hash = `#bungkusan/${b.id}`; };
  const cari = (kata) => {
    if (!kata.trim()) return;
    const tepat = padananTepat(kata);
    if (tepat) { buka(tepat); return; }
    tutup();
    input.value = "";
    location.hash = `#bungkusan?${new URLSearchParams({ cari: kata.trim() })}`;
  };
  const lukis = () => {
    padan = input.value.trim() ? tapis(input.value).slice(0, 6) : [];
    if (!padan.length) { tutup(); return; }
    senarai.replaceChildren(...padan.map((b, i) => h("li", {
      id: `cadangan-${i}`, role: "option", "aria-selected": String(i === aktif), onpointerdown: (e) => { e.preventDefault(); buka(b); },
    }, h("b.id", b.bungkusanID), h("span", b.nama_bungkusan, h("small", b.no_pengesanan)), h("span.lokasi", b.lokasi_bungkusan), lencana(b.status_bungkusan))));
    senarai.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (aktif >= 0) input.setAttribute("aria-activedescendant", `cadangan-${aktif}`); else input.removeAttribute("aria-activedescendant");
  };
  input.addEventListener("input", () => { aktif = -1; lukis(); });
  input.addEventListener("focus", lukis);
  input.addEventListener("blur", tutup);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!padan.length) return;
      e.preventDefault();
      aktif = (aktif + (e.key === "ArrowDown" ? 1 : -1) + padan.length) % padan.length;
      lukis();
    } else if (e.key === "Escape") tutup();
  });
  return h("form.carian", { role: "search", onsubmit: (e) => { e.preventDefault(); if (aktif >= 0) buka(padan[aktif]); else cari(input.value); } },
    ikon("cari"), input, h("kbd", { "aria-hidden": "true" }, "/"),
    bolehImbas() && h("button.butang-ikon", { type: "button", "aria-label": t("Imbas kod bar"), onclick: async () => { const kod = await imbas(); if (kod) cari(kod); } }, ikon("imbas")),
    senarai);
};
// "/" terus ke kotak carian, kecuali semasa menaip atau dalam dialog.
addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.target.closest?.("input, textarea, select, dialog")) return;
  const c = document.querySelector("#carian");
  if (c) { e.preventDefault(); c.focus(); }
});

/* ---------- Rangka ---------- */
let utamaEl, statusEl, halamanKini;
const pautanMenu = ([laluan, nama, i]) => h("a", { href: `#${laluan}`, "data-menu": laluan, title: t(nama) }, ikon(i), h("span", t(nama)), laluan === "janji-temu" && h("em", { "data-kira": "janji" }));

const rangka = () => {
  utamaEl = h("main", { id: "isi", tabindex: "-1" });
  statusEl = h("a.kedai", { href: "#operasi" });
  akar.replaceChildren(
    h("a.langkau", { href: "#isi", onclick: (e) => { e.preventDefault(); utamaEl.focus(); } }, t("Terus ke kandungan")),
    h("nav.rel", { "aria-label": t("Menu utama") },
      h("a.jenama", { href: "#utama", "aria-label": "UKM EziParcel" }, h("img", { src: "assets/img/jata.png", alt: "", width: "34", height: "46" }), h("span", "UKM", h("br"), "EziParcel")),
      h("div.rel-menu", MENU.map(pautanMenu)),
      h("div.rel-kaki", pautanMenu(["tetapan", "Tetapan", "tetapan"]),
        h("div.rel-staf", h("b", data.staf.nama.toUpperCase()), h("span", data.staf.staf_id)))),
    h("div.kandungan",
      h("header.atas", kotakCarian(), statusEl,
        window.EZP.demo && h("a.cip-demo", { href: "#tetapan" }, t("Mod demo")),
        h("a.butang-ikon.atas-tetapan", { href: "#tetapan", "aria-label": t("Tetapan") }, ikon("tetapan"))),
      utamaEl));
};

const laluanKini = () => {
  const [laluan, carian] = location.hash.slice(1).split("?");
  const [nama, id] = laluan.split("/").map(decodeURIComponent);
  return { nama: nama in LALUAN ? nama : "utama", id, param: new URLSearchParams(carian) };
};

const segar = () => {
  if (!data.staf || !utamaEl) return;
  if (data.ralat) {
    utamaEl.replaceChildren(h("div.halaman", kosong(t("Data tidak dapat dimuatkan"), huraiRalat(data.ralat), h("button.butang.utama", { type: "button", onclick: () => location.reload() }, t("Cuba lagi")))));
    return;
  }
  if (!data.sedia) return;
  if (!halamanKini) { papar(); return; }
  const o = data.operasi;
  const buka = bukaSekarang();
  statusEl.className = `kedai ${buka ? "buka" : "tutup"}`;
  statusEl.replaceChildren(h("i"), h("b", buka ? t("Kaunter buka") : t("Kaunter tutup")), o ? h("span", `${keJam(o.buka)}–${keJam(o.tutup)}`) : "");
  document.querySelectorAll("[data-kira=janji]").forEach((e) => { e.textContent = data.janji.length || ""; });
  halamanKini.segar?.();
};

/** Segar semula tanpa mengganggu orang yang sedang menggunakan papan kekunci dalam bahagian yang dilukis semula. */
const segarLembut = () => {
  const fokus = document.activeElement;
  const kunci = utamaEl?.contains(fokus) && (fokus.getAttribute("href") ?? null);
  segar();
  if (kunci && !document.contains(fokus)) utamaEl.querySelector(`[href="${CSS.escape(kunci)}"]`)?.focus({ preventScroll: true });
};

const papar = (selepasKlik = false) => {
  if (!data.staf) return;
  const { nama, id, param } = laluanKini();
  if (!data.sedia) { utamaEl.replaceChildren(h("div.memuat", { role: "status" }, h("span"), t("Memuatkan data"))); return; }
  const [bina, menu] = LALUAN[nama];
  halamanKini = bina({ id, param });
  segar();
  utamaEl.replaceChildren(halamanKini.nod);
  document.title = `${halamanKini.tajuk} | UKM EziParcel`;
  document.querySelectorAll("[data-menu]").forEach((a) => (a.dataset.menu === menu ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  if (selepasKlik) {
    scrollTo(0, 0);
    (halamanKini.fokus ?? utamaEl).focus({ preventScroll: true });
  }
};
addEventListener("hashchange", () => papar(true));
langgan(segarLembut);

/* ---------- Pengesahan: tiada halaman dipaparkan tanpa log masuk staf ---------- */
let mesejLog;
onAuthStateChanged(auth, async (pengguna) => {
  tamat();
  halamanKini = null;
  if (!pengguna) {
    utamaEl = null;
    akar.replaceChildren(logMasuk(mesejLog));
    document.title = `${t("Log masuk staf")} | UKM EziParcel`;
    mesejLog = undefined;
    return;
  }
  try {
    // Peraturan Firestore menolak bacaan ini untuk akaun yang bukan staf, jadi kedua-dua keadaan bermakna sama.
    const hasil = await getDocs(query(collection(db, "staf"), where("emel", "==", pengguna.email)))
      .catch((e) => { if (e.code === "permission-denied") return { empty: true }; throw e; });
    if (hasil.empty) {
      mesejLog = t("Akaun {emel} tiada dalam senarai staf. Hubungi pentadbir.", { emel: pengguna.email });
      await signOut(auth);
      return;
    }
    data.staf = hasil.docs[0].data();
    rangka();
    papar();
    mula(data.staf);
  } catch (e) {
    console.error(e);
    akar.replaceChildren(h("main.halaman", kosong(t("Data tidak dapat dimuatkan"), huraiRalat(e), h("button.butang.utama", { type: "button", onclick: () => location.reload() }, t("Cuba lagi")))));
  }
});
