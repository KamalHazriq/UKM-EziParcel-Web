import { bahasa, t, tukarBahasa } from "../bahasa.js";
import { auth, sendPasswordResetEmail, signInWithEmailAndPassword } from "../firebase.js";
import { butang, h, ikon, medan } from "../ui.js";
import { kodBar } from "../label.js";

const EZP = window.EZP;
const RALAT = {
  "auth/invalid-credential": "Emel atau kata laluan tidak betul.",
  "auth/wrong-password": "Emel atau kata laluan tidak betul.",
  "auth/user-not-found": "Emel atau kata laluan tidak betul.",
  "auth/invalid-email": "Format emel tidak betul. Contoh: nama@ukm.edu.my",
  "auth/too-many-requests": "Terlalu banyak cubaan. Tunggu beberapa minit, kemudian cuba lagi.",
  "auth/user-disabled": "Akaun ini telah dinyahaktifkan. Hubungi pentadbir.",
  "auth/network-request-failed": "Tiada sambungan internet. Semak rangkaian dan cuba lagi.",
};
const hurai = (e) => t(RALAT[e.code] ?? "Log masuk tidak berjaya. Cuba lagi sebentar.");

/** mesej: dipaparkan selepas dipulangkan ke sini, cth. akaun tanpa rekod staf */
export default (mesej) => {
  const emel = h("input", { id: "emel", type: "email", required: true, autocomplete: "username", placeholder: "nama@ukm.edu.my" });
  const kata = h("input", { id: "kata", type: "password", required: true, autocomplete: "current-password" });
  const status = h("p.log-status", { role: "alert" }, mesej ?? "");
  const lihat = h("button.butang-ikon", { type: "button", "aria-label": t("Tunjuk kata laluan"), "aria-pressed": "false", onclick: () => {
    const tunjuk = kata.type === "password";
    kata.type = tunjuk ? "text" : "password";
    lihat.setAttribute("aria-pressed", String(tunjuk));
    lihat.replaceChildren(ikon(tunjuk ? "matatutup" : "mata"));
  } }, ikon("mata"));
  const masuk = butang(t("Log masuk"), { type: "submit", jenis: "utama" });
  const papar = (teks, ok = false) => { status.textContent = teks; status.classList.toggle("ok", ok); };

  return h("main.log",
    h("div.log-gambar", { role: "img", "aria-label": t("Dewan Canselor Tun Abdul Razak, UKM") }),
    h("div.log-isi",
      h("div.label.log-label",
        h("div.label-kepala", h("img", { src: `${EZP.akar}assets/img/jata.png`, alt: "" }), h("span", "UKM EziParcel"),
          h("button.pautan", { type: "button", onclick: () => tukarBahasa(bahasa === "en" ? "ms" : "en") }, bahasa === "en" ? "Bahasa Melayu" : "English")),
        h("form", {
          onsubmit: async (e) => {
            e.preventDefault();
            papar("");
            masuk.disabled = true;
            try { await signInWithEmailAndPassword(auth, emel.value.trim(), kata.value); } catch (x) { papar(hurai(x)); kata.select(); } finally { masuk.disabled = false; }
          },
        },
        h("h1", t("Log masuk staf")),
        medan(t("Emel"), emel),
        h("div.medan", h("label", { for: "kata" }, t("Kata laluan")), h("div.medan-gabung.dalam", kata, lihat)),
        status,
        masuk,
        h("button.pautan", { type: "button", onclick: async () => {
          if (!emel.value.trim() || !emel.checkValidity()) { papar(t("Isi emel anda dahulu, kemudian tekan sekali lagi.")); emel.focus(); return; }
          try { await sendPasswordResetEmail(auth, emel.value.trim()); papar(t("Jika akaun itu wujud, pautan set semula sudah dihantar ke emel anda."), true); } catch (x) { papar(hurai(x)); }
        } }, t("Lupa kata laluan?"))),
        h("div.log-demo", h("div", h("b", t("Tiada akaun?")), h("p", t("Cuba sistem penuh dengan data contoh."))),
          butang(t("Buka demo"), { jenis: "serah", onclick: () => { EZP.simpanan.tulis("demo.db", null); EZP.simpanan.tulis("demo.staf", null); EZP.tukarDemo(true); } })),
        h("div.label-kod", kodBar("UKM EZIPARCEL"))),
      h("p.log-kaki", t("Kaunter bungkusan Universiti Kebangsaan Malaysia. Projek tahun akhir."))));
};
