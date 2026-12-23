import { t } from "../bahasa.js";
import { butang, h, ikon, jalankan, kosong, medan, notis, pautan } from "../ui.js";
import {
  cari, data, idBerikut, kemaskiniBungkusan, noPendua, SEDIA, SILA, SUDAH, tambahBungkusan,
} from "../gudang.js";
import { bolehImbas, cetakLabel, imbas, label } from "../label.js";
import { dialogPadam } from "../tindakan.js";

/** Lokasi yang paling kerap digunakan, sebagai butang pintas. */
const lokasiBiasa = () => {
  const kira = {};
  data.bungkusan.slice(0, 200).forEach((b) => { if (b.lokasi_bungkusan) kira[b.lokasi_bungkusan] = (kira[b.lokasi_bungkusan] ?? 0) + 1; });
  return Object.entries(kira).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([l]) => l).sort((a, b) => a.localeCompare(b, "ms", { numeric: true }));
};

/** Borang yang sama untuk tambah (tanpa id) dan kemas kini (dengan id). */
export default ({ id }) => {
  const b = id ? cari(id) : null;
  if (id && !b) {
    return { tajuk: t("Kemas kini"), nod: h("div.halaman", kosong(t("Bungkusan ini tiada dalam rekod"), t("Mungkin ia sudah dipadam, atau pautan ini tidak lengkap."), pautan(t("Kembali ke senarai"), "#bungkusan"))) };
  }
  let fail = null;
  let urlPratonton = null;

  const no = h("input", { id: "no", required: true, autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "SPXMY0512345", value: b?.no_pengesanan ?? "" });
  const nama = h("input", { id: "nama", required: true, autocomplete: "off", autocapitalize: "characters", placeholder: t("Seperti tertulis pada bungkusan"), value: b?.nama_bungkusan ?? "" });
  const lokasi = h("input", { id: "lokasi", required: true, autocomplete: "off", autocapitalize: "characters", placeholder: "RAK A1", value: b?.lokasi_bungkusan ?? "" });
  const pendua = h("p.pendua", { role: "status" });
  const contoh = h("div.borang-label");
  const pratonton = h("div.pratonton");

  const lukisLabel = () => contoh.replaceChildren(label({
    bungkusanID: b?.bungkusanID ?? idBerikut(), rekod: b?.rekod,
    no_pengesanan: no.value.trim().toUpperCase(), nama_bungkusan: nama.value.trim().toUpperCase(), lokasi_bungkusan: lokasi.value.trim().toUpperCase(),
  }));
  const semakPendua = () => {
    const lain = noPendua(no.value, b?.id);
    pendua.replaceChildren(...(lain ? [ikon("amaran"), t("Nombor ini sudah direkod sebagai {id}.", { id: lain.bungkusanID }), " ", h("a", { href: `#bungkusan/${lain.id}` }, t("Buka rekod"))] : []));
    return !lain;
  };
  const lukisGambar = () => {
    if (urlPratonton) URL.revokeObjectURL(urlPratonton);
    urlPratonton = fail ? URL.createObjectURL(fail) : null;
    const src = urlPratonton ?? b?.gambar_bungkusan;
    pratonton.replaceChildren(...(src ? [h("img", { src, alt: t("Gambar yang dipilih") })] : [ikon("kamera")]));
  };

  for (const el of [no, nama, lokasi]) el.addEventListener("input", lukisLabel);
  no.addEventListener("input", semakPendua);
  // Pengimbas kod bar menghantar Enter selepas nombor: pindah ke medan seterusnya, jangan simpan borang.
  no.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); nama.focus(); } });

  const inputGambar = h("input.sorok", { id: "gambar", type: "file", accept: "image/*", onchange: (e) => { fail = e.target.files[0] ?? null; lukisGambar(); } });
  const zon = h("label.zon", { for: "gambar" }, pratonton, h("span", h("b", b?.gambar_bungkusan ? t("Tukar gambar") : t("Ambil atau pilih gambar")), h("span", t("Pilihan. Memudahkan pelajar mengenali bungkusan."))));
  for (const nama of ["dragover", "drop"]) zon.addEventListener(nama, (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (nama === "drop" && f?.type.startsWith("image/")) { fail = f; lukisGambar(); }
  });

  // "Sila Ambil" hanya wujud apabila pelajar membuat janji temu, jadi ia tidak boleh dipilih dengan tangan.
  const pilihanStatus = b && [SEDIA, ...(b.status_bungkusan === SILA ? [SILA] : []), SUDAH];
  const status = () => borang.querySelector("[name=status]:checked")?.value;
  const simpan = butang(b ? t("Simpan perubahan") : t("Simpan bungkusan"), { type: "submit", jenis: "utama" });
  const simpanLagi = !b && butang(t("Simpan dan tambah lagi"), { type: "submit", name: "lagi", value: "1" });

  const kosongkan = () => {
    fail = null;
    no.value = ""; nama.value = ""; inputGambar.value = "";
    // Lokasi dikekalkan: bungkusan biasanya direkod serak demi serak.
    lukisLabel(); lukisGambar(); semakPendua(); no.focus();
  };

  const borang = h("form.panel.borang", {
    onsubmit: async (e) => {
      e.preventDefault();
      if (!semakPendua()) { no.focus(); return; }
      const isi = { no: no.value, nama: nama.value, lokasi: lokasi.value, gambar: fail };
      const lagi = e.submitter === simpanLagi;
      await jalankan(e.submitter ?? simpan, async () => {
        if (b) {
          const { gambarOk } = await kemaskiniBungkusan(b, { ...isi, status: status() });
          notis(gambarOk ? t("{id} dikemas kini.", { id: b.bungkusanID }) : t("{id} dikemas kini, tetapi gambar gagal dimuat naik.", { id: b.bungkusanID }), { ralat: !gambarOk });
          location.hash = `#bungkusan/${b.id}`;
          return;
        }
        const { id: baharu, gambarOk } = await tambahBungkusan(isi);
        notis(gambarOk ? t("{id} disimpan.", { id: baharu }) : t("{id} disimpan, tetapi gambar gagal dimuat naik.", { id: baharu }), {
          ralat: !gambarOk,
          tindakan: lagi ? { teks: t("Cetak label"), buat: () => { const x = cari(baharu); if (x) cetakLabel(x); } } : null,
        });
        if (lagi) kosongkan(); else location.hash = `#bungkusan/${baharu}`;
      });
    },
  },
  h("div.medan", h("label", { for: "no" }, t("No. pengesanan")),
    h("div.medan-gabung", no, bolehImbas() && butang(t("Imbas"), { ikon: "imbas", onclick: async () => { const kod = await imbas(); if (kod) { no.value = kod; no.dispatchEvent(new Event("input")); nama.focus(); } } })), pendua),
  medan(t("Nama pada bungkusan"), nama),
  h("div.medan", h("label", { for: "lokasi" }, t("Lokasi")), lokasi,
    h("div.pintas", lokasiBiasa().map((l) => h("button", { type: "button", onclick: () => { lokasi.value = l; lukisLabel(); } }, l)))),
  h("div.medan", h("span.medan-nama", t("Gambar")), zon, inputGambar),
  b && h("fieldset.medan", h("legend", t("Status")), h("div.pilihan", pilihanStatus.map((s) =>
    h("label", h("input", { type: "radio", name: "status", value: s, checked: s === b.status_bungkusan }), h("span", t(s))))),
  b.status_bungkusan === SILA && h("p.bantuan", t("Menukar status akan membatalkan janji temu bungkusan ini."))),
  h("footer", simpan, simpanLagi, b && butang(t("Padam rekod"), { ikon: "padam", jenis: "bahaya-lembut", onclick: () => dialogPadam(b, () => { location.hash = "#bungkusan"; }) })));

  lukisLabel();
  lukisGambar();
  return {
    tajuk: b ? t("Kemas kini {id}", { id: b.bungkusanID }) : t("Tambah bungkusan"),
    nod: h("div.halaman",
      h("header.kepala", h("div", h("a.pautan-balik", { href: b ? `#bungkusan/${b.id}` : "#bungkusan" }, ikon("kembali"), b ? b.bungkusanID : t("Bungkusan")),
        h("h1", b ? t("Kemas kini bungkusan") : t("Tambah bungkusan")))),
      h("div.borang-susun", borang, contoh)),
    fokus: b ? null : no,
  };
};
