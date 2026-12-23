/* Carta palang 7 hari: bungkusan direkod berbanding diambil. */
import { t } from "./bahasa.js";
import { h } from "./ui.js";
import { bezaHari, hariPendek, tarikhPendek } from "./waktu.js";
import { data } from "./gudang.js";

let jadualTerbuka = false; // kekal semasa data disegar semula

const paksi = (maks) => {
  const langkah = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((l) => maks / l <= 4) ?? Math.ceil(maks / 4);
  const atas = Math.max(langkah, Math.ceil(maks / langkah) * langkah);
  return { atas, tanda: Array.from({ length: atas / langkah + 1 }, (_, i) => i * langkah) };
};

export const carta7Hari = () => {
  const hari = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const beza = 6 - i;
    return {
      d,
      nama: beza === 0 ? t("Hari ini") : hariPendek(d),
      direkod: data.bungkusan.filter((b) => b.rekod && bezaHari(b.rekod) === beza).length,
      diambil: data.bungkusan.filter((b) => b.diambil && bezaHari(b.diambil) === beza).length,
    };
  });
  const { atas, tanda } = paksi(Math.max(1, ...hari.flatMap((x) => [x.direkod, x.diambil])));
  const palang = (siri, n) => h("i", { class: siri, gaya: { height: `${(n / atas) * 100}%` } });

  return h("figure.carta",
    h("figcaption", h("h2", t("7 hari lepas")),
      h("ul.petunjuk", h("li", h("i.direkod"), t("Direkod")), h("li", h("i.diambil"), t("Diambil")))),
    h("div.carta-plot", { "aria-hidden": "true" },
      h("div.carta-paksi", tanda.map((n) => h("span", { gaya: { bottom: `${(n / atas) * 100}%` } }, String(n)))),
      h("div.carta-lajur", h("div.carta-garis", tanda.slice(1).map((n) => h("i", { gaya: { bottom: `${(n / atas) * 100}%` } }))), hari.map((x) => h("div.carta-hari",
        h("div.carta-palang", palang("direkod", x.direkod), palang("diambil", x.diambil),
          h("span.petua", h("b", tarikhPendek(x.d)),
            h("span", h("b", String(x.direkod)), ` ${t("direkod")}`), h("span", h("b", String(x.diambil)), ` ${t("diambil")}`))),
        h("span.carta-nama", x.nama))))),
    h("details.carta-jadual", { open: jadualTerbuka, ontoggle: (e) => { jadualTerbuka = e.target.open; } }, h("summary", t("Lihat sebagai jadual")),
      h("table", h("thead", h("tr", [t("Hari"), t("Direkod"), t("Diambil")].map((x) => h("th", { scope: "col" }, x)))),
        h("tbody", hari.map((x) => h("tr", h("th", { scope: "row" }, tarikhPendek(x.d)), h("td", String(x.direkod)), h("td", String(x.diambil))))))));
};
