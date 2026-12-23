import { t } from "../bahasa.js";
import { butang, h, kosong } from "../ui.js";
import { keMinit, minitKini, tempoh } from "../waktu.js";
import { cariID, data, sampaiMasa } from "../gudang.js";
import { pembaris } from "../pembaris.js";
import { dialogBatalJanji, dialogSerah } from "../tindakan.js";
import { amaranSlot } from "./utama.js";

export default ({ id }) => {
  const isi = h("div.susun");
  const tuju = id ? keMinit(id) : null;
  let sudahTatal = false;

  const kumpulan = (tajuk, senarai) => senarai.length > 0 && h("section.panel", h("header", h("h2", tajuk)),
    Object.entries(Object.groupBy ? Object.groupBy(senarai, (j) => j.masa_jt) : senarai.reduce((k, j) => { (k[j.masa_jt] ??= []).push(j); return k; }, {}))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([masa, ahli]) => h("div.waktu", { id: `w${keMinit(masa)}`, class: keMinit(masa) === tuju ? "tuju" : "" },
        h("div.waktu-jam", h("strong", masa), h("span", beza(keMinit(masa)))),
        h("ul.senarai", ahli.map((j) => {
          const b = cariID(j.bungkusanID);
          return h("li",
            h("a.pokok", { href: b ? `#bungkusan/${b.id}` : "#janji-temu" }, h("b.id", j.bungkusanID), h("span", j.wakil_jt),
              b && j.wakil_jt !== b.nama_bungkusan && h("small", t("wakil untuk {nama}", { nama: b.nama_bungkusan }))),
            b && h("span.lokasi", b.lokasi_bungkusan),
            h("div.tindakan", butang(t("Batal"), { "aria-label": t("Batalkan janji temu {id}", { id: j.bungkusanID }), onclick: () => dialogBatalJanji(j) }),
              b && butang(t("Serahkan"), { jenis: sampaiMasa(j) ? "serah" : "", onclick: () => dialogSerah(b) })));
        })))));

  const beza = (m) => {
    const d = m - minitKini();
    if (d === 0) return t("sekarang");
    return d > 0 ? t("dalam {tempoh}", { tempoh: tempoh(d) }) : t("lewat {tempoh}", { tempoh: tempoh(-d) });
  };

  const segar = () => {
    const kini = minitKini();
    isi.replaceChildren(...[
      amaranSlot(),
      pembaris() && h("section.panel.panel-pembaris", h("header", h("h2", t("Slot hari ini"))), pembaris()),
      kumpulan(t("Lewat"), data.janji.filter((j) => j.minit < kini)),
      kumpulan(t("Akan datang"), data.janji.filter((j) => j.minit >= kini)),
      !data.janji.length && h("section.panel", kosong(t("Tiada janji temu"), t("Apabila pelajar memilih slot dalam aplikasi, janji temu mereka muncul di sini serta-merta."))),
    ].filter(Boolean));
    if (tuju !== null && !sudahTatal && data.sedia) {
      sudahTatal = true;
      requestAnimationFrame(() => document.getElementById(`w${tuju}`)?.scrollIntoView({ block: "center" }));
    }
  };
  return { tajuk: t("Janji temu"), nod: h("div.halaman", h("header.kepala", h("h1", t("Janji temu"))), isi), segar };
};
