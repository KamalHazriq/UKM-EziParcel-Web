import { t } from "../bahasa.js";
import { dialog, h, jalankan, butang, notis } from "../ui.js";
import { keJam, minitKini, tarikhMesra, tempoh } from "../waktu.js";
import { bukaSekarang, data, janjiLuarWaktu, senaraiWaktu, simpanOperasi, slotBiasa, slotHariIni } from "../gudang.js";
import { pembaris } from "../pembaris.js";

const pilihWaktu = (id, dari, hingga, nilai) => h("select", { id },
  Array.from({ length: (hingga - dari) / 30 + 1 }, (_, i) => dari + i * 30).map((m) => h("option", { value: String(m), selected: m === nilai }, keJam(m))));

export default () => {
  const papan = h("div.susun");
  const op = data.operasi;
  const bundar = (m) => Math.round(m / 30) * 30;

  const buka = pilihWaktu("buka", 6 * 60, 22 * 60, bundar(op?.buka ?? 540));
  const tutup = pilihWaktu("tutup", 6 * 60 + 30, 23 * 60 + 30, bundar(op?.tutup ?? 1020));
  // Waktu luar julat (cth. 00:00 dalam rekod lama) masih dipaparkan supaya tidak berubah tanpa disedari.
  for (const [el, m] of [[buka, op?.buka], [tutup, op?.tutup]])
    if (m !== undefined && m !== null && ![...el.options].some((o) => Number(o.value) === m)) el.add(new Option(keJam(m), String(m), false, true), 0);
  const bilangan = h("input", { id: "bilangan", type: "number", min: "1", max: "20", required: true, inputmode: "numeric", value: String(slotBiasa()) });
  const ringkas = h("p.ringkas", { role: "status" });
  const simpan = butang(t("Simpan dan buka slot"), { type: "submit", jenis: "utama" });

  const nilai = () => ({ buka: Number(buka.value), tutup: Number(tutup.value), bilangan: Number(bilangan.value) });
  const kira = () => {
    const n = nilai();
    const sah = n.tutup > n.buka;
    tutup.setCustomValidity(sah ? "" : t("Waktu tutup mesti selepas waktu buka."));
    const waktu = sah ? senaraiWaktu(n.buka, n.tutup).length : 0;
    ringkas.textContent = !sah ? t("Waktu tutup mesti selepas waktu buka.")
      : t("{waktu} waktu setiap 15 minit × {n} tempat = {jumlah} janji temu sehari.", { waktu, n: n.bilangan || 0, jumlah: waktu * (n.bilangan || 0) });
    ringkas.classList.toggle("lewat", !sah);
  };
  for (const el of [buka, tutup, bilangan]) el.addEventListener("input", kira);
  kira();

  const borang = h("form.panel.borang", {
    onsubmit: async (e) => {
      e.preventDefault();
      const n = nilai();
      const buat = async () => { await simpanOperasi(n); notis(t("Waktu operasi disimpan. Pelajar boleh menempah slot sekarang.")); };
      const luar = janjiLuarWaktu(n.buka, n.tutup);
      if (!luar.length) { await jalankan(simpan, buat); return; }
      dialog({
        tajuk: t("Ada janji temu di luar waktu baharu"),
        isi: [h("p", t("Janji temu ini kekal, tetapi kaunter mungkin tutup pada waktu tersebut:")),
          h("ul.senarai", luar.map((j) => h("li", h("span.masa", j.masa_jt), h("span.pokok", h("b.id", j.bungkusanID), h("span", j.wakil_jt)))))],
        sah: t("Simpan juga"),
        buat,
      });
    },
  },
  h("h2", t("Tukar waktu hari ini")),
  h("div.sebaris",
    h("div.medan", h("label", { for: "buka" }, t("Waktu buka")), buka),
    h("div.medan", h("label", { for: "tutup" }, t("Waktu tutup")), tutup),
    h("div.medan", h("label", { for: "bilangan" }, t("Tempat setiap 15 minit")), bilangan)),
  ringkas,
  h("footer", simpan));

  const segar = () => {
    const o = data.operasi;
    if (!o) { papan.replaceChildren(h("section.panel", h("p.senyap", t("Waktu operasi belum pernah ditetapkan. Isi borang di bawah untuk bermula.")))); return; }
    const terbuka = bukaSekarang();
    const kini = minitKini();
    papan.replaceChildren(h("section.papan", { class: terbuka ? "buka" : "tutup" },
      h("div.papan-status", h("strong", terbuka ? t("Kaunter buka") : t("Kaunter tutup")),
        h("span", terbuka ? t("Tutup dalam {tempoh}", { tempoh: tempoh(o.tutup - kini) })
          : kini < o.buka ? t("Dibuka dalam {tempoh}", { tempoh: tempoh(o.buka - kini) }) : t("Sudah tutup untuk hari ini"))),
      h("div.papan-waktu", `${keJam(o.buka)}–${keJam(o.tutup)}`),
      h("p", slotHariIni().length ? t("Slot hari ini sudah dibuka kepada pelajar.") : t("Slot hari ini belum dibuka kepada pelajar."), " ",
        t("Dikemas kini {masa} oleh {staf}.", { masa: tarikhMesra(o.dikemaskini), staf: o.staf ?? "" }))),
    ...(pembaris() ? [h("section.panel.panel-pembaris", h("header", h("h2", t("Slot hari ini"))), pembaris())] : []));
  };
  return { tajuk: t("Waktu operasi"), nod: h("div.halaman", h("header.kepala", h("h1", t("Waktu operasi"))), h("div.susun", papan, borang)), segar };
};
