/*
 * Teks dalam kod ditulis terus dalam Bahasa Melayu: t("Log masuk").
 * Jika bahasa Inggeris dipilih, terjemahan diambil dari bahasa-en.js.
 * {nama} dalam teks diganti dengan nilai yang diberi.
 */
import en from "./bahasa-en.js";

export const bahasa = window.EZP.simpanan.baca("bahasa") === "en" ? "en" : "ms";
export const lokal = bahasa === "en" ? "en-MY" : "ms-MY";
document.documentElement.lang = bahasa;

export const t = (teks, nilai = {}) => {
  let hasil = teks;
  if (bahasa === "en") {
    if (teks in en) hasil = en[teks];
    else console.warn("Tiada terjemahan:", teks);
  }
  return hasil.replace(/\{(\w+)\}/g, (_, k) => nilai[k] ?? "");
};

export const tukarBahasa = (kod) => {
  window.EZP.simpanan.tulis("bahasa", kod);
  location.reload();
};
