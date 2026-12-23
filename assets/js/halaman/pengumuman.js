import { t } from "../bahasa.js";
import { butang, dialog, h, kosong, medan, notis } from "../ui.js";
import { tarikhMesra } from "../waktu.js";
import { data, kemaskiniPengumuman, padamPengumuman, tambahPengumuman } from "../gudang.js";

const tulis = (p) => {
  const tajuk = h("input", { id: "p-tajuk", required: true, maxlength: "90", autocomplete: "off", value: p?.tajuk ?? "" });
  const isi = h("textarea", { id: "p-isi", required: true, maxlength: "800", rows: "7" }, p?.isi ?? "");
  dialog({
    tajuk: p ? t("Ubah pengumuman") : t("Tulis pengumuman"),
    kelas: "lebar",
    isi: [medan(t("Tajuk"), tajuk), medan(t("Isi"), isi, { bantuan: t("Dipaparkan terus kepada semua pelajar dalam aplikasi mudah alih.") })],
    sah: p ? t("Simpan perubahan") : t("Siarkan"),
    buat: async () => {
      const m = { tajuk: tajuk.value, isi: isi.value };
      if (p) await kemaskiniPengumuman(p, m); else await tambahPengumuman(m);
      notis(p ? t("Pengumuman dikemas kini.") : t("Pengumuman disiarkan."));
    },
  });
};
const padam = (p) => dialog({
  tajuk: t("Padam pengumuman ini?"),
  isi: h("p", t("“{tajuk}” akan hilang daripada aplikasi pelajar.", { tajuk: p.tajuk })),
  sah: t("Padam pengumuman"),
  jenis: "bahaya",
  buat: async () => { await padamPengumuman(p); notis(t("Pengumuman dipadam.")); },
});

export default () => {
  const senarai = h("div");
  const carian = h("input", { id: "cari-pengumuman", type: "search", placeholder: t("Cari dalam pengumuman"), "aria-label": t("Cari dalam pengumuman"), oninput: () => segar() });
  const segar = () => {
    const k = carian.value.trim().toLowerCase();
    const padan = data.pengumuman.filter((p) => `${p.tajuk} ${p.isi}`.toLowerCase().includes(k));
    senarai.replaceChildren(padan.length ? h("ol.siaran", padan.map((p) => h("li.panel",
      h("div.siaran-meta", h("time", tarikhMesra(p.masa)), h("span", p.staf)),
      h("div", h("h2", p.tajuk), h("p", p.isi)),
      h("div.tindakan", butang(t("Ubah"), { ikon: "edit", "aria-label": t("Ubah {tajuk}", { tajuk: p.tajuk }), onclick: () => tulis(p) }),
        butang(t("Padam"), { ikon: "padam", "aria-label": t("Padam {tajuk}", { tajuk: p.tajuk }), onclick: () => padam(p) })))))
      : h("section.panel", k ? kosong(t("Tiada padanan untuk “{kata}”", { kata: carian.value }), t("Cuba perkataan lain daripada tajuk atau isi."))
        : kosong(t("Belum ada pengumuman"), t("Beritahu pelajar tentang waktu tutup, kelewatan atau peraturan kaunter."), butang(t("Tulis pengumuman"), { ikon: "tambah", jenis: "utama", onclick: () => tulis() }))));
  };
  return {
    tajuk: t("Pengumuman"),
    nod: h("div.halaman", h("header.kepala", h("h1", t("Pengumuman")), h("div.kepala-butang", carian, butang(t("Tulis pengumuman"), { ikon: "tambah", jenis: "utama", onclick: () => tulis() }))), senarai),
    segar,
  };
};
