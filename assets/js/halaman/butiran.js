import { t } from "../bahasa.js";
import { butang, h, ikon, kosong, lencana, pautan } from "../ui.js";
import { tarikhMesra } from "../waktu.js";
import { cari, HARI_TERTUNGGAK, janjiUntuk, SILA, SUDAH } from "../gudang.js";
import { cetakLabel, label } from "../label.js";
import { dialogBatalJanji, dialogSerah } from "../tindakan.js";

const langkah = (siap, tajuk, ...baris) => h("li", { class: siap ? "siap" : "" }, h("b", tajuk), baris.filter(Boolean).map((x) => h("span", x)));

export default ({ id }) => {
  const isi = h("div");
  let kunci = "";
  const segar = () => {
    const b = cari(id);
    if (!b) {
      isi.replaceChildren(kosong(t("Bungkusan ini tiada dalam rekod"), t("Mungkin ia sudah dipadam, atau pautan ini tidak lengkap."), pautan(t("Kembali ke senarai"), "#bungkusan")));
      return;
    }
    const janji = janjiUntuk(b);
    // Elak melukis semula (dan memuat semula gambar) jika tiada apa yang berubah.
    const baharu = JSON.stringify([b, janji]);
    if (baharu === kunci) return;
    kunci = baharu;

    const sudah = b.status_bungkusan === SUDAH;
    isi.replaceChildren(
      h("header.kepala", h("div", h("a.pautan-balik", { href: "#bungkusan" }, ikon("kembali"), t("Bungkusan")),
        h("h1", b.nama_bungkusan), h("p.kepala-status", lencana(b.status_bungkusan), !sudah && b.hari > HARI_TERTUNGGAK && h("span.lewat", t("{n} hari di rak", { n: b.hari })))),
      h("div.kepala-butang",
        pautan(t("Kemas kini"), `#kemas-kini/${b.id}`, { ikon: "edit" }),
        butang(t("Cetak label"), { ikon: "cetak", onclick: () => cetakLabel(b) }),
        !sudah && butang(t("Serahkan"), { ikon: "serah", jenis: "serah", onclick: () => dialogSerah(b) }))),
      h("div.butiran",
        label(b),
        h("div.susun",
          h("section.panel", h("h2", t("Perjalanan")), h("ol.perjalanan",
            langkah(true, t("Direkod"), tarikhMesra(b.rekod), t("oleh {staf}", { staf: b.staf })),
            b.status_bungkusan === SILA || janji
              ? langkah(true, t("Janji temu {jam}", { jam: janji?.masa_jt ?? "" }), janji && t("Diambil oleh {nama}", { nama: janji.wakil_jt }),
                janji && h("button.pautan", { type: "button", onclick: () => dialogBatalJanji(janji) }, t("Batalkan janji temu")))
              : !sudah && langkah(false, t("Janji temu"), t("Pelajar belum memilih waktu.")),
            sudah
              ? langkah(true, t("Sudah diambil"), tarikhMesra(b.diambil), b.diambil_oleh && t("oleh {nama}", { nama: b.diambil_oleh }), b.staf_serahan && t("diserahkan oleh {staf}", { staf: b.staf_serahan }))
              : langkah(false, t("Diambil"), t("Belum diserahkan.")))),
          h("section.panel.gambar", h("h2", t("Gambar")),
            b.gambar_bungkusan
              ? h("img", { src: b.gambar_bungkusan, alt: t("Gambar bungkusan {id}", { id: b.bungkusanID }), onerror: (e) => e.target.replaceWith(h("p.senyap", t("Gambar tidak dapat dipaparkan."))) })
              : h("p.senyap", t("Tiada gambar. Tambah melalui Kemas kini."))))));
  };
  return { tajuk: cari(id)?.bungkusanID ?? t("Bungkusan"), nod: h("div.halaman", isi), segar };
};
