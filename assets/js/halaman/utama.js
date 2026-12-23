import { t } from "../bahasa.js";
import { butang, h, ikon, jalankan, kosong, notis, pautan } from "../ui.js";
import { hariIni, keJam, minitKini, tarikhPenuh } from "../waktu.js";
import {
  bukaSekarang, cariID, data, HARI_TERTUNGGAK, ikutStatus, sampaiMasa, SEDIA, simpanOperasi, slotBiasa, slotHariIni, tertunggak,
} from "../gudang.js";
import { pembaris } from "../pembaris.js";
import { carta7Hari } from "../carta.js";
import { dialogSerah } from "../tindakan.js";

const tajukUtama = () => {
  const n = data.janji.length;
  if (!data.operasi) return t("Tetapkan waktu operasi untuk bermula");
  if (!bukaSekarang()) {
    return minitKini() < data.operasi.buka
      ? t("Kaunter dibuka pada {jam}", { jam: keJam(data.operasi.buka) })
      : t("Kaunter sudah tutup untuk hari ini");
  }
  if (!n) return t("Tiada janji temu lagi hari ini");
  return n === 1 ? t("Seorang lagi akan datang hari ini") : t("{n} orang lagi akan datang hari ini", { n });
};

/** Slot dipadam setiap hari selepas tutup. Satu butang membuka semula hari baharu dengan waktu yang sama. */
export const amaranSlot = () => {
  const op = data.operasi;
  if (!op || slotHariIni().length || minitKini() >= op.tutup - 15) return null;
  const b = butang(t("Buka slot hari ini"), { jenis: "utama" });
  b.addEventListener("click", () => jalankan(b, async () => {
    await simpanOperasi({ buka: op.buka, tutup: op.tutup, bilangan: slotBiasa() });
    notis(t("Slot janji temu hari ini dibuka."));
  }));
  return h("div.amaran", ikon("amaran"),
    h("p", h("b", t("Pelajar belum boleh membuat janji temu hari ini.")), " ",
      t("Buka slot dengan waktu terakhir, {buka} hingga {tutup}, atau tukar waktunya dahulu.", { buka: keJam(op.buka), tutup: keJam(op.tutup) })),
    h("div.amaran-butang", b, pautan(t("Tukar waktu"), "#operasi")));
};

const angka = (n, teks, href, kelas) => h("a.angka", { href, class: kelas }, h("strong", String(n)), h("span", teks));

export default () => {
  const tajuk = h("h1");
  const isi = h("div.susun");
  const segar = () => {
    tajuk.textContent = tajukUtama();
    const lama = tertunggak();
    const seterusnya = data.janji.filter((j) => cariID(j.bungkusanID)).slice(0, 5);
    const kini = minitKini();
    isi.replaceChildren(...[
      amaranSlot(),
      h("section.panel.panel-pembaris", h("header", h("h2", t("Janji temu hari ini")), h("a.pautan", { href: "#janji-temu" }, t("Lihat semua"))),
        pembaris() ?? h("p.senyap", t("Slot akan muncul di sini selepas dibuka."))),
      h("nav.angka-baris", { "aria-label": t("Ringkasan bungkusan") },
        angka(ikutStatus(SEDIA).length, t("menunggu di rak"), "#bungkusan?status=sedia", "sedia"),
        angka(data.janji.length, t("ada janji temu"), "#bungkusan?status=sila", "sila"),
        angka(data.bungkusan.filter((b) => hariIni(b.diambil)).length, t("diambil hari ini"), "#bungkusan?status=sudah", "sudah"),
        angka(data.bungkusan.filter((b) => hariIni(b.rekod)).length, t("direkod hari ini"), "#bungkusan?status=semua", "rekod")),
      h("div.dua-lajur",
        h("section.panel", h("header", h("h2", t("Seterusnya"))),
          seterusnya.length ? h("ul.senarai", seterusnya.map((j) => {
            const b = cariID(j.bungkusanID);
            const lewat = kini - j.minit;
            return h("li", h("span.masa", { class: lewat > 0 ? "lewat" : "" }, j.masa_jt),
              h("a.pokok", { href: `#bungkusan/${b.id}` }, h("b.id", b.bungkusanID), h("span", j.wakil_jt)),
              h("span.lokasi", b.lokasi_bungkusan),
              butang(t("Serahkan"), { jenis: sampaiMasa(j) ? "serah" : "", onclick: () => dialogSerah(b) }));
          })) : kosong(t("Tiada sesiapa dalam giliran"), t("Janji temu yang dibuat pelajar dalam aplikasi akan muncul di sini serta-merta."))),
        h("section.panel", h("header", h("h2", t("Paling lama di rak")), lama.length > 5 && h("a.pautan", { href: "#bungkusan?status=sedia&susun=lama" }, t("Lihat semua"))),
          lama.length ? h("ul.senarai", lama.slice(0, 5).map((b) =>
            h("li", h("span.masa", t("{n} hari", { n: b.hari })),
              h("a.pokok", { href: `#bungkusan/${b.id}` }, h("b.id", b.bungkusanID), h("span", b.nama_bungkusan)),
              h("span.lokasi", b.lokasi_bungkusan))))
            : kosong(t("Rak dalam keadaan baik"), t("Tiada bungkusan menunggu lebih {n} hari.", { n: HARI_TERTUNGGAK })))),
      h("section.panel", carta7Hari()),
    ].filter(Boolean));
  };
  return {
    tajuk: t("Laman utama"),
    nod: h("div.halaman", h("header.kepala", h("div", h("p.kepala-tarikh", tarikhPenuh(new Date())), tajuk),
      pautan(t("Tambah bungkusan"), "#tambah-bungkusan", { ikon: "tambah", jenis: "utama" })), isi),
    segar,
  };
};
