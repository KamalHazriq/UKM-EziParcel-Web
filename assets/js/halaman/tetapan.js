import { bahasa, t, tukarBahasa } from "../bahasa.js";
import { butang, h, ikon } from "../ui.js";
import { data } from "../gudang.js";
import { logKeluar } from "../sesi.js";

const EZP = window.EZP;
const pilih = (nama, semasa, pilihan, tukar) => h("div.pilihan", pilihan.map(([nilai, teks, i]) =>
  h("label", h("input", { type: "radio", name: nama, value: nilai, checked: nilai === semasa, onchange: () => tukar(nilai) }), h("span", i && ikon(i), teks))));

export default () => ({
  tajuk: t("Tetapan"),
  nod: h("div.halaman.sempit",
    h("header.kepala", h("h1", t("Tetapan"))),
    h("div.susun",
      h("section.panel.tetapan", h("h2", t("Versi paparan")),
        h("p", t("Kedua-dua versi menggunakan data yang sama. Anda boleh bertukar bila-bila masa; pilihan ini diingati dalam pelayar ini.")),
        h("div.versi",
          h("div.versi-kad.aktif", h("img", { src: `${EZP.akar}assets/img/versi-baharu.png`, alt: "", loading: "lazy" }), h("div", h("b", t("Versi baharu")), h("span.lencana.sudah", t("Sedang digunakan")))),
          h("div.versi-kad", h("img", { src: `${EZP.akar}assets/img/versi-asal.png`, alt: "", loading: "lazy" }), h("div", h("b", t("Versi asal")), butang(t("Guna versi asal"), { ikon: "versi", onclick: () => EZP.guna("asal") })))),
        h("p.bantuan", t("Untuk kembali, tekan “Guna versi baharu” di penjuru bawah kanan versi asal."))),
      h("section.panel.tetapan", h("h2", t("Tema")),
        pilih("tema", EZP.simpanan.baca("tema") ?? "peranti", [["peranti", t("Ikut peranti"), "peranti"], ["cerah", t("Cerah"), "cerah"], ["gelap", t("Gelap"), "gelap"]], EZP.tema)),
      h("section.panel.tetapan", h("h2", t("Bahasa")),
        pilih("bahasa", bahasa, [["ms", "Bahasa Melayu"], ["en", "English"]], tukarBahasa)),
      EZP.demo && h("section.panel.tetapan", h("h2", t("Mod demo")),
        h("p", t("Anda sedang menggunakan data contoh yang disimpan dalam pelayar ini sahaja. Pangkalan data sebenar tidak disentuh.")),
        h("div.tindakan", butang(t("Mulakan semula demo"), { ikon: "semula", onclick: () => { EZP.simpanan.tulis("demo.db", null); location.hash = "#utama"; location.reload(); } }),
          butang(t("Keluar dari demo"), { ikon: "keluar", onclick: () => EZP.tukarDemo(false) }))),
      h("section.panel.tetapan", h("h2", t("Akaun")),
        h("p", h("b", data.staf.nama.toUpperCase()), h("br"), `${data.staf.staf_id}, ${data.staf.emel}`),
        h("div.tindakan", butang(t("Log keluar"), { ikon: "keluar", onclick: logKeluar }))))),
});
