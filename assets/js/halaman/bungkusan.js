import { t } from "../bahasa.js";
import { butang, h, ikon, kosong, lencana, pautan } from "../ui.js";
import { tarikhMasa, tarikhMesra } from "../waktu.js";
import { data, HARI_TERTUNGGAK, SEDIA, SILA, SUDAH, tapis } from "../gudang.js";
import { dialogSerah } from "../tindakan.js";

const SETIAP = 20;
const TAPISAN = { sedia: SEDIA, sila: SILA, sudah: SUDAH, semua: null };
const NAMA = { sedia: "Di rak", sila: "Janji temu", sudah: "Sudah diambil", semua: "Semua" };
const SUSUN = {
  baharu: ["Terbaharu dahulu", (a, b) => (b.rekod ?? 0) - (a.rekod ?? 0)],
  lama: ["Paling lama dahulu", (a, b) => (a.rekod ?? 0) - (b.rekod ?? 0)],
  lokasi: ["Ikut lokasi", (a, b) => String(a.lokasi_bungkusan).localeCompare(String(b.lokasi_bungkusan), "ms", { numeric: true })],
  nama: ["Ikut nama", (a, b) => String(a.nama_bungkusan).localeCompare(String(b.nama_bungkusan), "ms")],
};

/** Petikan pada setiap nilai; nilai yang bermula dengan = + - @ tidak boleh menjadi formula dalam Excel. */
const csv = (baris) => baris.map((b) => b.map((x) => {
  const s = String(x ?? "");
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}).join(",")).join("\r\n");
const muatTurun = (senarai) => {
  const isi = csv([
    ["ID", "No. pengesanan", "Nama", "Status", "Lokasi", "Direkod", "Diambil", "Diambil oleh", "Staf"].map((x) => t(x)),
    ...senarai.map((b) => [b.bungkusanID, b.no_pengesanan, b.nama_bungkusan, t(b.status_bungkusan), b.lokasi_bungkusan,
      b.rekod ? tarikhMasa(b.rekod) : "", b.diambil ? tarikhMasa(b.diambil) : "", b.diambil_oleh, b.staf]),
  ]);
  const a = h("a", { href: URL.createObjectURL(new Blob(["\ufeff", isi], { type: "text/csv" })), download: "bungkusan-eziparcel.csv" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
};

export default ({ param }) => {
  const tapisan = param.get("status") in TAPISAN ? param.get("status") : param.get("cari") ? "semua" : "sedia";
  const susun = param.get("susun") in SUSUN ? param.get("susun") : "baharu";
  const kata = param.get("cari") ?? "";
  let muka = Math.max(1, Number(param.get("muka")) || 1);

  const pergi = (ubah) => {
    const p = new URLSearchParams({ status: tapisan, susun, ...(kata && { cari: kata }), ...ubah });
    for (const [k, v] of [...p]) if (!v || (k === "susun" && v === "baharu") || (k === "muka" && v === "1")) p.delete(k);
    return `#bungkusan?${p}`;
  };

  const tab = h("nav.tab", { "aria-label": t("Tapis ikut status") });
  const senarai = h("div");
  const kaki = h("div.muka");
  let hasil = [];
  const pilihSusun = h("select", { id: "susun", "aria-label": t("Susunan"), onchange: (e) => { location.hash = pergi({ susun: e.target.value, muka: "" }); } },
    Object.entries(SUSUN).map(([k, [nama]]) => h("option", { value: k, selected: k === susun }, t(nama))));

  const segar = () => {
    const padan = tapis(kata);
    tab.replaceChildren(...Object.keys(TAPISAN).map((k) => h("a", { href: pergi({ status: k, muka: "" }), "aria-current": k === tapisan ? "true" : null },
      t(NAMA[k]), h("span", String(TAPISAN[k] ? padan.filter((b) => b.status_bungkusan === TAPISAN[k]).length : padan.length)))));
    hasil = padan.filter((b) => !TAPISAN[tapisan] || b.status_bungkusan === TAPISAN[tapisan]).sort(SUSUN[susun][1]);

    const jumlahMuka = Math.max(1, Math.ceil(hasil.length / SETIAP));
    muka = Math.min(muka, jumlahMuka);
    const papar = hasil.slice((muka - 1) * SETIAP, muka * SETIAP);

    senarai.replaceChildren(papar.length ? h("table.jadual", { class: TAPISAN[tapisan] ? "" : "campur" },
      h("thead", h("tr", [t("ID"), t("Nama"), t("No. pengesanan"), t("Lokasi"), t("Status"), t("Direkod"), ""].map((x) => h("th", { scope: "col" }, x)))),
      h("tbody", papar.map((b) => h("tr",
        h("td.sel-id", h("a.id", { href: `#bungkusan/${b.id}` }, b.bungkusanID)),
        h("td.sel-nama", b.nama_bungkusan),
        h("td.sel-no", b.no_pengesanan),
        h("td.sel-lokasi", h("span.lokasi", b.lokasi_bungkusan)),
        h("td.sel-status", lencana(b.status_bungkusan)),
        h("td.sel-masa", b.status_bungkusan !== SUDAH && b.hari > HARI_TERTUNGGAK
          ? h("span.lewat", t("{n} hari di rak", { n: b.hari }))
          : b.diambil ? t("Diambil {masa}", { masa: tarikhMesra(b.diambil) }) : tarikhMesra(b.rekod)),
        h("td.sel-buat", b.status_bungkusan !== SUDAH && butang(t("Serahkan"), { onclick: () => dialogSerah(b) }))))))
      : kata
        ? kosong(t("Tiada padanan untuk “{kata}”", { kata }), t("Semak ejaan, atau cari dengan ID bungkusan seperti B0012."), pautan(t("Kosongkan carian"), pergi({ cari: "", muka: "" })))
        : kosong(t("Tiada bungkusan di sini"), t("Bungkusan yang direkod akan muncul dalam senarai ini."), pautan(t("Tambah bungkusan"), "#tambah-bungkusan", { ikon: "tambah", jenis: "utama" })));

    const arah = (n, nama, i) => (n < 1 || n > jumlahMuka
      ? h("span.butang-ikon.mati", ikon(i))
      : h("a.butang-ikon", { href: pergi({ muka: String(n) }), "aria-label": nama }, ikon(i)));
    kaki.replaceChildren(...(hasil.length ? [
      h("span", t("{dari} hingga {ke} daripada {semua}", { dari: (muka - 1) * SETIAP + 1, ke: (muka - 1) * SETIAP + papar.length, semua: hasil.length })),
      jumlahMuka > 1 && arah(muka - 1, t("Halaman sebelumnya"), "kiri"), jumlahMuka > 1 && arah(muka + 1, t("Halaman seterusnya"), "kanan"),
    ].filter(Boolean) : []));
  };

  return {
    tajuk: t("Bungkusan"),
    nod: h("div.halaman",
      h("header.kepala", h("h1", kata ? t("Hasil carian “{kata}”", { kata }) : t("Bungkusan")),
        h("div.kepala-butang",
          kata && pautan(t("Kosongkan carian"), pergi({ cari: "", muka: "" }), { ikon: "tutup" }),
          butang(t("Muat turun CSV"), { ikon: "muat", jenis: "kecil", onclick: () => muatTurun(hasil) }),
          pautan(t("Tambah bungkusan"), "#tambah-bungkusan", { ikon: "tambah", jenis: "utama" }))),
      h("div.panel.panel-jadual", h("div.alat", tab, pilihSusun), senarai, kaki)),
    segar,
  };
};
