/* Label bungkusan: rupa yang sama di skrin, dalam borang dan pada kertas bercetak. */
import { t } from "./bahasa.js";
import { h, ikon, svg } from "./ui.js";
import { tarikhPendek } from "./waktu.js";

/* Kod bar Code 128 (set B). Setiap corak: lebar palang dan ruang berselang-seli. */
const CORAK = ("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 " +
  "113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 " +
  "232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 " +
  "211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 " +
  "121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 " +
  "114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 " +
  "114131 311141 411131 211412 211214 211232 2331112").split(" ");

export const kodBar = (teks) => {
  const nilai = [104, ...Array.from(teks, (c) => c.charCodeAt(0) - 32).filter((n) => n >= 0 && n < 95)];
  const semak = nilai.reduce((j, n, i) => j + n * Math.max(1, i), 0) % 103;
  let x = 0;
  const palang = [];
  for (const n of [...nilai, semak, 106])
    [...CORAK[n]].forEach((lebar, i) => {
      if (i % 2 === 0) palang.push(`M${x} 0h${lebar}v1h-${lebar}z`);
      x += Number(lebar);
    });
  return svg("svg", { class: "kod-bar", viewBox: `0 0 ${x} 1`, preserveAspectRatio: "none", role: "img", "aria-label": t("Kod bar {kod}", { kod: teks }) },
    svg("path", { d: palang.join(""), fill: "currentColor", "shape-rendering": "crispEdges" }));
};

const petak = (nama, tajuk, nilai, contoh) =>
  h("div", { class: `label-petak label-${nama}` }, h("span.label-nama", tajuk),
    h("strong", { class: nilai ? "" : "tiada", gaya: { "--n": String(Math.max(3, (nilai || contoh).length)) } }, nilai || contoh));

/** b: { bungkusanID, no_pengesanan, nama_bungkusan, lokasi_bungkusan, rekod } */
export const label = (b) => h("div.label",
  h("div.label-kepala", h("span", "UKM EziParcel"), h("span", tarikhPendek(b.rekod ?? new Date()))),
  h("div.label-baris",
    petak("id", t("ID bungkusan"), b.bungkusanID, "B0000"),
    petak("lokasi", t("Lokasi"), b.lokasi_bungkusan, t("Rak"))),
  petak("orang", t("Nama pada bungkusan"), b.nama_bungkusan, t("Nama penerima")),
  petak("no", t("No. pengesanan"), b.no_pengesanan, "XXXX0000000"),
  h("div.label-kod", kodBar(b.bungkusanID)));

export const cetakLabel = (b) => {
  document.querySelector("#cetak")?.remove();
  document.body.append(h("div", { id: "cetak" }, label(b)));
  window.print();
};

/* ---------- Imbas kod bar dengan kamera ---------- */
export const bolehImbas = () => "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;

/** Buka kamera dan pulangkan teks kod bar pertama yang dibaca, atau null jika ditutup. */
export const imbas = () => new Promise((selesai) => {
  let strim, hidup = true, hasil = null;
  const video = h("video", { muted: true, playsinline: true });
  const mesej = h("p", t("Halakan kamera pada kod bar bungkusan."));
  const d = h("dialog.dialog.imbas", { "aria-label": t("Imbas kod bar") }, video,
    h("footer", mesej, h("button.butang", { type: "button", onclick: () => d.close() }, ikon("tutup"), h("span", t("Tutup")))));
  d.addEventListener("close", () => { hidup = false; strim?.getTracks().forEach((j) => j.stop()); d.remove(); selesai(hasil); });
  document.body.append(d);
  d.showModal();
  (async () => {
    try {
      strim = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (!hidup) { strim.getTracks().forEach((j) => j.stop()); return; }
      video.srcObject = strim;
      await video.play();
      const pengesan = new window.BarcodeDetector();
      while (hidup) {
        const [kod] = await pengesan.detect(video).catch(() => []);
        if (kod?.rawValue) { hasil = kod.rawValue; navigator.vibrate?.(60); d.close(); return; }
        await new Promise((r) => setTimeout(r, 150));
      }
    } catch (e) {
      console.error(e);
      mesej.textContent = t("Kamera tidak dapat dibuka. Benarkan akses kamera dalam tetapan pelayar, atau taip nombor itu.");
    }
  })();
});
