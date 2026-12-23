/* Pembantu antara muka: cipta elemen, ikon, notis dan dialog. */
import { t } from "./bahasa.js";

/**
 * h("div.kelas", { onclick }, "teks", anak)
 * Teks sentiasa dimasukkan sebagai textContent, jadi data daripada pelajar
 * (nama wakil, nama bungkusan) tidak boleh menjadi HTML dalam halaman staf.
 */
export const h = (penanda, sifat, ...anak) => {
  if (sifat instanceof Node || typeof sifat !== "object" || sifat === null || Array.isArray(sifat)) {
    anak.unshift(sifat);
    sifat = {};
  }
  const [nama, ...kelas] = penanda.split(".");
  const el = document.createElement(nama || "div");
  if (kelas.length) el.className = kelas.join(" ");
  for (const [k, v] of Object.entries(sifat)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className += ` ${v}`;
    else if (k === "gaya") for (const [g, n] of Object.entries(v)) el.style.setProperty(g, n);
    else if (k in el && k !== "list" && k !== "form" && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...anak.flat(Infinity).filter((a) => a !== null && a !== undefined && a !== false && a !== true));
  return el;
};

const SVG = "http://www.w3.org/2000/svg";
export const svg = (nama, sifat = {}, ...anak) => {
  const el = document.createElementNS(SVG, nama);
  for (const [k, v] of Object.entries(sifat)) el.setAttribute(k, v);
  el.append(...anak);
  return el;
};
export const ikon = (nama) =>
  svg("svg", { class: "ikon", "aria-hidden": "true" }, svg("use", { href: `${window.EZP.akar}assets/img/ikon.svg#${nama}` }));

/** butang("Simpan", { ikon: "semak", jenis: "utama", onclick }) */
export const butang = (teks, { ikon: i, jenis = "", ...sifat } = {}) =>
  h("button.butang", { type: "button", class: jenis, ...sifat }, i && ikon(i), h("span", teks));
export const pautan = (teks, href, { ikon: i, jenis = "", ...sifat } = {}) =>
  h("a.butang", { href, class: jenis, ...sifat }, i && ikon(i), h("span", teks));

/* ---------- Notis ---------- */
let bekas;
export const notis = (teks, { ralat = false, tindakan } = {}) => {
  bekas ??= document.body.appendChild(h("div.notis-bekas", { role: "status", "aria-live": "polite" }));
  // Dialog modal berada di lapisan atas; popover membawa notis ke lapisan yang sama.
  if (bekas.showPopover) { bekas.popover = "manual"; if (bekas.matches(":popover-open")) bekas.hidePopover(); bekas.showPopover(); }
  const tutup = () => el.remove();
  const el = h("div.notis", { class: ralat ? "ralat" : "" }, ikon(ralat ? "amaran" : "semak"), h("span", teks),
    tindakan && h("button", { type: "button", onclick: () => { tutup(); tindakan.buat(); } }, tindakan.teks));
  bekas.replaceChildren(el);
  setTimeout(tutup, tindakan ? 9000 : ralat ? 8000 : 5000);
};

/** Jalankan kerja async pada butang: kunci butang, tunjuk ralat jika gagal. Pulangkan true jika berjaya. */
export const jalankan = async (el, kerja) => {
  el.disabled = true;
  el.setAttribute("aria-busy", "true");
  try {
    await kerja();
    return true;
  } catch (e) {
    console.error(e);
    notis(huraiRalat(e), { ralat: true });
    return false;
  } finally {
    el.disabled = false;
    el.removeAttribute("aria-busy");
  }
};

const RALAT = {
  "permission-denied": "Akaun ini tiada kebenaran untuk tindakan ini.",
  unavailable: "Tiada sambungan ke pangkalan data. Semak internet dan cuba lagi.",
  "not-found": "Rekod ini sudah tiada. Muat semula halaman.",
  "resource-exhausted": "Had penggunaan Firebase untuk hari ini telah dicapai. Cuba lagi esok.",
};
export const huraiRalat = (e) => t(RALAT[e?.code] ?? "Perubahan tidak dapat disimpan. Semak internet dan cuba lagi.");

/* ---------- Dialog ---------- */
/**
 * dialog({ tajuk, isi, sah, buat, jenis })   jenis: "utama" | "serah" | "bahaya"
 * `buat` dijalankan apabila disahkan; dialog hanya ditutup jika ia berjaya.
 */
export const dialog = ({ tajuk, isi, sah, buat, jenis = "utama", kelas = "" }) => {
  const tutup = () => d.close();
  const hantar = butang(sah, { jenis, type: "submit" });
  const d = h("dialog.dialog", { "aria-labelledby": "dialog-tajuk", class: kelas },
    h("form", {
      onsubmit: async (e) => { e.preventDefault(); if (await jalankan(hantar, buat)) tutup(); },
    },
    h("header", h("h2", { id: "dialog-tajuk" }, tajuk),
      h("button.butang-ikon", { type: "button", "aria-label": t("Tutup"), onclick: tutup }, ikon("tutup"))),
    h("div.dialog-isi", isi),
    h("footer", butang(t("Kembali"), { onclick: tutup }), hantar)));
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", (e) => { if (e.target === d) tutup(); });
  document.body.append(d);
  d.showModal();
  return d;
};

/* ---------- Bahagian berulang ---------- */
export const medan = (label, input, { bantuan, id } = {}) => {
  const kunci = id ?? input.id;
  if (bantuan) input.setAttribute("aria-describedby", `${kunci}-bantuan`);
  return h("div.medan", h("label", { for: kunci }, label), input, bantuan && h("p.bantuan", { id: `${kunci}-bantuan` }, bantuan));
};
export const kosong = (tajuk, teks, tindakan) => h("div.kosong", h("h3", tajuk), h("p", teks), tindakan);

const KELAS = { "Sedia Diambil": "sedia", "Sila Ambil": "sila", "Sudah Diambil": "sudah" };
export const kelasStatus = (status) => KELAS[status] ?? "sedia";
export const lencana = (status) => h("span.lencana", { class: kelasStatus(status) }, t(status));
