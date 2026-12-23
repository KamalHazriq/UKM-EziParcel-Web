/*
 * Dimuatkan dahulu (bukan modul) di <head> versi baharu DAN versi asal.
 * Tiga tugas, semuanya mesti selesai sebelum modul lain dimuatkan:
 *   1. Versi paparan  - ingat pilihan "baharu" atau "asal" dan bawa pengguna ke situ.
 *   2. Mod demo       - tukar SDK Firebase kepada data contoh dalam pelayar (import map).
 *   3. Tema           - set terang/gelap sebelum halaman dilukis supaya tidak berkelip.
 *
 * Pautan terus:  ?demo  |  ?demo=0  |  ?versi=asal  |  ?versi=baharu
 */
(function () {
  var skrip = document.currentScript;
  var halamanAsal = skrip.dataset.halaman === "asal";
  var akar = new URL("../../", skrip.src).href;
  var param = new URLSearchParams(location.search);

  var simpanan = {
    baca: function (kunci) {
      try { return localStorage.getItem("ezp." + kunci); } catch (e) { return null; }
    },
    tulis: function (kunci, nilai) {
      try {
        if (nilai === null) localStorage.removeItem("ezp." + kunci);
        else localStorage.setItem("ezp." + kunci, nilai);
      } catch (e) { /* storan disekat: tetapan hanya untuk lawatan ini */ }
    },
  };

  if (param.has("demo")) {
    // Pautan demo sentiasa bermula dengan data contoh yang baharu.
    simpanan.tulis("demo", param.get("demo") === "0" ? null : "1");
    simpanan.tulis("demo.db", null);
    simpanan.tulis("demo.staf", null);
  }
  if (param.has("versi")) simpanan.tulis("versi", param.get("versi") === "asal" ? "asal" : null);

  var demo = simpanan.baca("demo") === "1" || (param.has("demo") && param.get("demo") !== "0");
  if (demo && param.has("demo")) history.replaceState(null, "", location.pathname + location.hash);

  window.EZP = {
    akar: akar,
    demo: demo,
    simpanan: simpanan,
    guna: function (versi) {
      simpanan.tulis("versi", versi === "asal" ? "asal" : null);
      location.href = versi === "asal" ? akar + "asal/home.html" : akar + "index.html";
    },
    tukarDemo: function (hidup) {
      simpanan.tulis("demo", hidup ? "1" : null);
      location.href = akar + "index.html";
    },
    /* SDK Firebase atau modul tidak dapat dimuatkan: jangan biarkan pengguna menunggu tanpa jawapan */
    gagalMuat: function () {
      var en = simpanan.baca("bahasa") === "en";
      var papar = function () {
        document.getElementById("app").innerHTML =
          '<div class="kosong gagal-muat" role="alert"><h1></h1><p></p><div><button class="butang utama" type="button"></button><button class="butang" type="button"></button></div></div>';
        var isi = en
          ? ["Can't reach the server", "Check your internet connection, then try again. The demo works without the server.", "Try again", "Open demo"]
          : ["Pelayan tidak dapat dihubungi", "Semak sambungan internet anda, kemudian cuba lagi. Demo boleh dibuka tanpa pelayan.", "Cuba lagi", "Buka demo"];
        document.querySelectorAll(".gagal-muat h1, .gagal-muat p, .gagal-muat button").forEach(function (el, i) { el.textContent = isi[i]; });
        var butang = document.querySelectorAll(".gagal-muat button");
        butang[0].onclick = function () { location.reload(); };
        butang[1].onclick = function () { window.EZP.tukarDemo(true); };
      };
      if (document.getElementById("app")) papar();
      else addEventListener("DOMContentLoaded", papar);
    },
    tema: function (pilihan) {
      if (pilihan) simpanan.tulis("tema", pilihan);
      var t = pilihan || simpanan.baca("tema") || "peranti";
      if (t === "peranti") t = matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "cerah";
      document.documentElement.dataset.tema = t;
    },
  };

  /* 1. Versi paparan */
  if (!halamanAsal && simpanan.baca("versi") === "asal") {
    location.replace(akar + "asal/" + (demo ? "home.html" : "index.html"));
    return;
  }

  /* 2. Mod demo: kedua-dua versi mengimport Firebase dari gstatic, jadi satu peta cukup */
  if (demo) {
    var sdk = akar + "assets/js/demo/sdk.js";
    var asas = "https://www.gstatic.com/firebasejs/10.11.1/firebase-";
    var peta = document.createElement("script");
    peta.type = "importmap";
    peta.textContent = JSON.stringify({
      imports: ["app", "auth", "firestore", "storage"].reduce(function (semua, nama) {
        semua[asas + nama + ".js"] = sdk;
        return semua;
      }, {}),
    });
    skrip.after(peta);
  }

  /* 3. Tema (versi baharu sahaja) */
  if (!halamanAsal) {
    window.EZP.tema();
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
      window.EZP.tema();
    });
    return;
  }

  /* Versi asal: satu-satunya tambahan ialah butang untuk kembali */
  addEventListener("DOMContentLoaded", function () {
    var bar = document.createElement("div");
    bar.id = "ezp-tukar-versi";
    bar.style.cssText =
      "position:fixed;right:16px;bottom:16px;z-index:99999;display:flex;align-items:center;gap:12px;" +
      "padding:8px 8px 8px 16px;background:#0D1282;color:#fff;border-radius:10px;font:500 14px/1.3 Poppins,sans-serif";
    var teks = document.createElement("span");
    teks.textContent = demo ? "Versi asal, data demo" : "Versi asal";
    var butang = document.createElement("button");
    butang.type = "button";
    butang.textContent = "Guna versi baharu";
    butang.style.cssText =
      "border:0;border-radius:6px;padding:10px 14px;background:#F0DE36;color:#0D1282;font:600 14px/1 Poppins,sans-serif;cursor:pointer";
    butang.addEventListener("click", function () { window.EZP.guna("baharu"); });
    bar.append(teks, butang);
    document.body.append(bar);
  });
})();
