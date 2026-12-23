/* Dialog tindakan yang dikongsi oleh beberapa halaman. */
import { t } from "./bahasa.js";
import { dialog, h, jalankan, medan, notis } from "./ui.js";
import { batalJanji, janjiUntuk, padamBungkusan, serahkan } from "./gudang.js";

/** Tunjuk ID dan lokasi besar-besar supaya staf boleh padankan dengan label pada kotak sebelum menyerahkannya. */
export const dialogSerah = (b) => {
  const janji = janjiUntuk(b);
  const oleh = h("input", { id: "serah-oleh", required: true, autocomplete: "off", value: janji?.wakil_jt || b.nama_bungkusan || "" });
  dialog({
    tajuk: t("Serahkan bungkusan"),
    isi: [
      h("div.padan", h("div", h("span", t("ID bungkusan")), h("strong", b.bungkusanID)), h("div", h("span", t("Lokasi")), h("strong", b.lokasi_bungkusan))),
      h("p", t("Padankan ID dengan label pada bungkusan, kemudian sahkan nama orang yang mengambilnya.")),
      medan(t("Diambil oleh"), oleh),
    ],
    sah: t("Serahkan"),
    jenis: "serah",
    buat: async () => {
      const batal = await serahkan(b, oleh.value);
      notis(t("{id} diserahkan.", { id: b.bungkusanID }), {
        tindakan: { teks: t("Buat asal"), buat: () => jalankan(document.createElement("button"), async () => { await batal(); notis(t("{id} dikembalikan.", { id: b.bungkusanID })); }) },
      });
    },
  });
  oleh.select();
};

export const dialogBatalJanji = (j) => dialog({
  tajuk: t("Batalkan janji temu {jam}?", { jam: j.masa_jt }),
  isi: h("p", t("{id} kembali menunggu di rak dan slot ini dibuka untuk pelajar lain. Pelajar perlu membuat janji temu baharu.", { id: j.bungkusanID })),
  sah: t("Batalkan janji temu"),
  jenis: "bahaya",
  buat: async () => { await batalJanji(j); notis(t("Janji temu {id} dibatalkan.", { id: j.bungkusanID })); },
});

export const dialogPadam = (b, selepas) => dialog({
  tajuk: t("Padam {id}?", { id: b.bungkusanID }),
  isi: h("p", t("Rekod ini hilang terus dan pelajar tidak akan menemuinya lagi. Gunakan hanya untuk rekod yang tersalah masuk.")),
  sah: t("Padam rekod"),
  jenis: "bahaya",
  buat: async () => { await padamBungkusan(b); selepas?.(); notis(t("{id} dipadam.", { id: b.bungkusanID })); },
});
