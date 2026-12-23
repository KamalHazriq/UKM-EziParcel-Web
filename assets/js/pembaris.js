/*
 * Pembaris slot: hari operasi sebagai satu garis masa. Setiap lajur ialah satu waktu janji temu,
 * setiap petak satu tempat. Merah = akan datang ambil, hijau = sudah diambil, kosong = belum ditempah.
 */
import { t } from "./bahasa.js";
import { h } from "./ui.js";
import { keJam, minitKini } from "./waktu.js";
import { bukaSekarang, data, JARAK_SLOT, slotHariIni } from "./gudang.js";

export const pembaris = () => {
  const slot = slotHariIni();
  if (!slot.length || !data.operasi) return null;
  const kini = minitKini();
  const tinggi = Math.max(...slot.map((s) => s.slots.length));
  const pada = (m) => data.janji.filter((j) => j.minit === m);

  const lajur = slot.map((s) => {
    const janji = pada(s.minit);
    const ditempah = Math.max(janji.length, s.slots.filter((x) => x.status === "diambil").length);
    const sekarang = kini >= s.minit && kini < s.minit + JARAK_SLOT;
    const petak = Array.from({ length: tinggi }, (_, i) =>
      h("i", { class: i >= Math.max(s.slots.length, ditempah) ? "tiada" : i < janji.length ? "sila" : i < ditempah ? "sudah" : "" }));
    const nama = janji.map((j) => `${j.bungkusanID} ${j.wakil_jt}`).join(", ");
    return h("a.lajur", {
      href: `#janji-temu/${keJam(s.minit)}`,
      class: [s.minit + JARAK_SLOT <= kini ? "lepas" : "", sekarang ? "sekarang" : "", s.minit % 60 === 0 ? "jam" : ""].join(" "),
      "data-jam": s.minit % 60 === 0 ? keJam(s.minit) : null,
      "aria-label": t("{jam}: {n} daripada {had} tempat ditempah", { jam: keJam(s.minit), n: ditempah, had: s.slots.length }) + (nama ? `. ${nama}` : ""),
    }, h("span.petak", petak),
    h("span.petua", h("b", keJam(s.minit)), h("span", t("{n} daripada {had} ditempah", { n: ditempah, had: s.slots.length })),
      janji.map((j) => h("span", h("b", j.bungkusanID), ` ${j.wakil_jt}`))));
  });

  const el = h("div.pembaris", { gaya: { "--lajur": String(slot.length) } },
    h("div.pembaris-lorek", { tabindex: "-1" }, h("div.pembaris-grid", lajur)),
    h("ul.petunjuk",
      h("li", h("i.sila"), t("Akan datang")), h("li", h("i.sudah"), t("Sudah diambil")), h("li", h("i"), t("Kosong")),
      bukaSekarang() && h("li", h("i.kini"), t("Sekarang, {jam}", { jam: keJam(kini) }))));
  // Pada skrin kecil, mula dari waktu sekarang.
  requestAnimationFrame(() => {
    const lorek = el.querySelector(".pembaris-lorek");
    const ini = el.querySelector(".sekarang");
    if (ini) lorek.scrollLeft = ini.offsetLeft - 48;
  });
  return el;
};
