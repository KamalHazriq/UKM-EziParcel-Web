/*
 * Gudang data: satu set pendengar Firestore untuk seluruh aplikasi, dan semua tindakan yang mengubah data.
 *
 * Nama koleksi, nama medan dan nilai status SAMA seperti versi asal dan aplikasi mudah alih.
 * Medan tambahan yang ditulis oleh versi ini (medan lama tidak diubah):
 *   bungkusan.masa_diambil, bungkusan.diambil_oleh, bungkusan.staf_serahan, bungkusan.masa_kemaskini
 *   statusoperasi.slot_setiap_waktu
 */
import {
  collection, db, deleteField, doc, getDocs, getDownloadURL, onSnapshot, query, ref, runTransaction,
  serverTimestamp, storan, updateDoc, uploadBytes, where, writeBatch,
} from "./firebase.js";
import { bezaHari, hariIni, keJam, keMinit, minitKini, tarikhSimpan } from "./waktu.js";

export const SEDIA = "Sedia Diambil"; // di rak
export const SILA = "Sila Ambil"; // ada janji temu
export const SUDAH = "Sudah Diambil";
export const HARI_TERTUNGGAK = 7;
export const JARAK_SLOT = 15;

export const data = { staf: null, bungkusan: [], janji: [], slot: [], operasi: null, pengumuman: [], sedia: false, ralat: null };

const pendengar = new Set();
export const langgan = (f) => { pendengar.add(f); return () => pendengar.delete(f); };
const maklum = () => pendengar.forEach((f) => f());

const keTarikh = (ts) => ts?.toDate?.() ?? null;
const banding = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const TUKAR = {
  bungkusan: (s) => s.docs.map((d) => {
    const x = d.data({ serverTimestamps: "estimate" });
    const rekod = keTarikh(x.masa_rekod);
    return {
      ...x, id: d.id, rekod,
      // Rekod lama tiada masa_diambil; masa_rekod ialah anggaran terbaik yang ada.
      diambil: x.status_bungkusan === SUDAH ? keTarikh(x.masa_diambil) ?? rekod : null,
      hari: bezaHari(rekod),
    };
  }).sort((a, b) => banding(b.bungkusanID ?? "", a.bungkusanID ?? "")),
  janji: (s) => s.docs.map((d) => {
    const x = d.data();
    return { ...x, id: d.id, minit: keMinit(x.masa_jt), dibuat: keTarikh(x.created_at) };
  }).sort((a, b) => a.minit - b.minit),
  slot: (s) => s.docs.map((d) => {
    const x = d.data();
    return { ...x, id: d.id, minit: keMinit(x.waktu), slots: x.slots ?? [] };
  }).sort((a, b) => a.minit - b.minit),
  operasi: (s) => {
    if (!s.exists()) return null;
    const x = s.data({ serverTimestamps: "estimate" });
    const tutup = keMinit(x.masatutup);
    return { ...x, buka: keMinit(x.masabuka), tutup: tutup === 0 ? 24 * 60 : tutup, dikemaskini: keTarikh(x.updated_at) };
  },
  pengumuman: (s) => s.docs.map((d) => {
    const x = d.data({ serverTimestamps: "estimate" });
    return { ...x, id_dok: d.id, masa: keTarikh(x.masa) };
  }).sort((a, b) => (b.masa ?? 0) - (a.masa ?? 0)),
};

let henti = [];
export const mula = (staf) => {
  data.staf = staf;
  const belum = new Set(Object.keys(TUKAR));
  const dengar = (nama, sasaran) => onSnapshot(sasaran, (s) => {
    data[nama] = TUKAR[nama](s);
    belum.delete(nama);
    data.sedia = belum.size === 0;
    if (data.sedia) { maklum(); jadualKemas(); }
  }, (e) => { console.error(nama, e); data.ralat = e; maklum(); });

  henti = [
    dengar("bungkusan", collection(db, "bungkusan")),
    dengar("janji", collection(db, "janjitemu")),
    dengar("slot", collection(db, "slot_jt")),
    dengar("operasi", doc(db, "statusoperasi", "SO1")),
    dengar("pengumuman", collection(db, "pengumuman")),
  ];
  const jam = setInterval(() => { maklum(); kemasHarian(); }, 30_000);
  henti.push(() => clearInterval(jam));
};
export const tamat = () => {
  henti.forEach((f) => f());
  clearTimeout(pemasa);
  henti = [];
  Object.assign(data, { staf: null, bungkusan: [], janji: [], slot: [], operasi: null, pengumuman: [], sedia: false, ralat: null });
};

/* ---------- Bacaan ---------- */
export const cari = (id) => data.bungkusan.find((b) => b.id === id);
export const cariID = (bungkusanID) => data.bungkusan.find((b) => b.bungkusanID === bungkusanID);
export const janjiUntuk = (b) => data.janji.find((j) => j.bungkusanID === b.bungkusanID);
export const ikutStatus = (status) => data.bungkusan.filter((b) => b.status_bungkusan === status);
export const tertunggak = () => ikutStatus(SEDIA).filter((b) => b.hari > HARI_TERTUNGGAK).sort((a, b) => b.hari - a.hari);
export const bukaSekarang = () => !!data.operasi && minitKini() >= data.operasi.buka && minitKini() < data.operasi.tutup;
/** Orang ini patut berada di kaunter sekarang (atau sudah lewat): butang Serahkan ditonjolkan. */
export const sampaiMasa = (j) => j.minit <= minitKini() + JARAK_SLOT;
export const slotHariIni = () => data.slot.filter((s) => s.tarikh === tarikhSimpan());
export const namaStaf = () => `${data.staf.staf_id} ${data.staf.nama.toUpperCase()}`;

const bersih = (teks) => String(teks ?? "").toLowerCase().replace(/\s+/g, " ").trim();
export const tapis = (kata, senarai = data.bungkusan) => {
  const k = bersih(kata);
  if (!k) return senarai;
  return senarai.filter((b) =>
    [b.bungkusanID, b.no_pengesanan, b.nama_bungkusan, b.lokasi_bungkusan].some((m) => bersih(m).includes(k)));
};
/** Padanan tepat untuk pengimbas kod bar: ID bungkusan atau nombor pengesanan. */
export const padananTepat = (kod) => {
  const k = bersih(kod);
  return data.bungkusan.find((b) => bersih(b.bungkusanID) === k || bersih(b.no_pengesanan) === k);
};
export const noPendua = (no, kecualiId) =>
  data.bungkusan.find((b) => b.id !== kecualiId && bersih(b.no_pengesanan) === bersih(no) && bersih(no));

/** Waktu slot: 15 minit selepas buka hingga sebelum tutup, sama seperti versi asal. */
export const senaraiWaktu = (buka, tutup) => {
  const hasil = [];
  for (let m = buka + JARAK_SLOT; m < tutup; m += JARAK_SLOT) hasil.push(m);
  return hasil;
};

/* ---------- Tulisan ---------- */
/** Firestore mengehadkan 500 tulisan setiap kelompok. */
const tulisKelompok = async (kerja) => {
  for (let i = 0; i < kerja.length; i += 450) {
    const k = writeBatch(db);
    kerja.slice(i, i + 450).forEach((f) => f(k));
    await k.commit();
  }
};
const dok = (kol, id) => doc(db, kol, id);

/**
 * Pembersihan harian. Versi asal menjalankannya setiap 15 saat dan pada bila-bila masa kaunter tertutup,
 * termasuk SEBELUM buka, lalu memadam slot yang baru dijana untuk hari itu.
 * Di sini rekod hanya luput apabila harinya sudah berlalu atau kaunter sudah tutup untuk hari ini.
 */
let sedangKemas = false;
let pemasa;
/** Tunggu semua pendengar menerima perubahan yang sama dahulu: slot baharu boleh tiba sebelum waktu operasi baharu. */
const jadualKemas = () => { clearTimeout(pemasa); pemasa = setTimeout(kemasHarian, 1500); };
const kemasHarian = async () => {
  if (sedangKemas || !data.sedia || !data.operasi) return;
  const sudahTutup = minitKini() >= data.operasi.tutup;
  const slotLuput = data.slot.filter((s) => sudahTutup || s.tarikh !== tarikhSimpan());
  const janjiLuput = data.janji.filter((j) => sudahTutup || (j.dibuat && !hariIni(j.dibuat)));
  const status = bukaSekarang();

  const kerja = [
    ...slotLuput.map((s) => (k) => k.delete(dok("slot_jt", s.id))),
    ...janjiLuput.flatMap((j) => {
      const b = cariID(j.bungkusanID);
      return [
        (k) => k.delete(dok("janjitemu", j.id)),
        // Hanya pulangkan ke rak jika masih menunggu; bungkusan yang sudah diambil tidak diusik.
        ...(b?.status_bungkusan === SILA ? [(k) => k.update(dok("bungkusan", b.id), { status_bungkusan: SEDIA })] : []),
      ];
    }),
    ...(data.operasi.status !== status ? [(k) => k.update(dok("statusoperasi", "SO1"), { status })] : []),
  ];
  if (!kerja.length) return;
  sedangKemas = true;
  try { await tulisKelompok(kerja); } catch (e) { console.error("Pembersihan harian gagal", e); } finally { sedangKemas = false; }
};

/* Bungkusan */
const kecilkan = async (fail) => {
  try {
    const bmp = await createImageBitmap(fail, { imageOrientation: "from-image" });
    const skala = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const kanvas = Object.assign(document.createElement("canvas"), {
      width: Math.round(bmp.width * skala), height: Math.round(bmp.height * skala),
    });
    kanvas.getContext("2d").drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
    return await new Promise((ok) => kanvas.toBlob((b) => ok(b ?? fail), "image/jpeg", 0.82));
  } catch { return fail; }
};
const muatNaikGambar = async (id, bungkusanID, fail) => {
  const r = ref(storan, `bungkusan/${bungkusanID}`);
  await uploadBytes(r, await kecilkan(fail));
  await updateDoc(dok("bungkusan", id), { gambar_bungkusan: await getDownloadURL(r) });
};
/** Rekod disimpan dahulu, gambar kemudian: gambar yang gagal tidak menghilangkan rekod. */
const cubaGambar = async (id, bungkusanID, fail) => {
  if (!fail) return true;
  try { await muatNaikGambar(id, bungkusanID, fail); return true; } catch (e) { console.error("Gambar gagal", e); return false; }
};

const nomborTerbesar = (senarai, medan) =>
  senarai.reduce((m, x) => Math.max(m, parseInt(String(x[medan] ?? "").slice(1), 10) || 0), 0);

/** Cipta dokumen dengan ID berturutan. Transaksi memastikan dua staf serentak tidak mendapat ID yang sama. */
const ciptaBernombor = (kol, awalan, terbesar, medanID, isi) => runTransaction(db, async (tx) => {
  for (let n = terbesar + 1; ; n++) {
    const id = awalan + String(n).padStart(4, "0");
    const r = dok(kol, id);
    if ((await tx.get(r)).exists()) continue;
    tx.set(r, { ...isi, [medanID]: id });
    return id;
  }
});
export const idBerikut = () => `B${String(nomborTerbesar(data.bungkusan, "bungkusanID") + 1).padStart(4, "0")}`;

const kemasTeks = (s) => s.trim().replace(/\s+/g, " ").toUpperCase();
const maklumat = ({ no, nama, lokasi }) => ({
  // Aplikasi mudah alih mencari padanan tepat huruf besar, jadi nombor mesti disimpan begitu.
  no_pengesanan: kemasTeks(no).replace(/ /g, ""), nama_bungkusan: kemasTeks(nama), lokasi_bungkusan: kemasTeks(lokasi),
});

export const tambahBungkusan = async ({ gambar, ...m }) => {
  const id = await ciptaBernombor("bungkusan", "B", nomborTerbesar(data.bungkusan, "bungkusanID"), "bungkusanID", {
    ...maklumat(m), staf: namaStaf(), status_bungkusan: SEDIA, gambar_bungkusan: "", masa_rekod: serverTimestamp(),
  });
  return { id, gambarOk: await cubaGambar(id, id, gambar) };
};

const janjiMilik = async (bungkusanID) =>
  (await getDocs(query(collection(db, "janjitemu"), where("bungkusanID", "==", bungkusanID)))).docs;

/** Kosongkan satu tempat dalam slot supaya pelajar lain boleh menempahnya. */
const lepaskanSlot = (masa) => {
  const s = data.slot.find((x) => x.waktu === masa);
  const i = s?.slots.findIndex((x) => x.status === "diambil") ?? -1;
  if (i < 0) return [];
  const slots = s.slots.map((x, n) => (n === i ? { ...x, status: "kosong" } : x));
  return [(k) => k.update(dok("slot_jt", s.id), { slots })];
};

export const kemaskiniBungkusan = async (b, { gambar, status, ...m }) => {
  const kerja = [];
  const baharu = { ...maklumat(m), masa_kemaskini: serverTimestamp() };
  if (status !== b.status_bungkusan) {
    baharu.status_bungkusan = status;
    if (status === SUDAH) Object.assign(baharu, { masa_diambil: serverTimestamp(), staf_serahan: namaStaf() });
    else Object.assign(baharu, { masa_diambil: deleteField(), diambil_oleh: deleteField(), staf_serahan: deleteField() });
    // Janji temu tidak bermakna lagi apabila status ditukar dengan tangan.
    for (const j of await janjiMilik(b.bungkusanID)) {
      kerja.push((k) => k.delete(j.ref));
      if (status === SEDIA) kerja.push(...lepaskanSlot(j.data().masa_jt));
    }
  }
  kerja.push((k) => k.update(dok("bungkusan", b.id), baharu));
  await tulisKelompok(kerja);
  return { gambarOk: await cubaGambar(b.id, b.bungkusanID, gambar) };
};

export const padamBungkusan = async (b) => {
  const janji = await janjiMilik(b.bungkusanID);
  await tulisKelompok([
    (k) => k.delete(dok("bungkusan", b.id)),
    ...janji.flatMap((j) => [(k) => k.delete(j.ref), ...lepaskanSlot(j.data().masa_jt)]),
  ]);
};

/** Serahkan bungkusan kepada penerima. Memulangkan fungsi untuk membatalkannya. */
export const serahkan = async (b, oleh) => {
  const janji = (await janjiMilik(b.bungkusanID)).map((j) => ({ id: j.id, isi: j.data() }));
  const asal = b.status_bungkusan;
  await tulisKelompok([
    (k) => k.update(dok("bungkusan", b.id), {
      status_bungkusan: SUDAH, masa_diambil: serverTimestamp(), diambil_oleh: kemasTeks(oleh), staf_serahan: namaStaf(),
    }),
    ...janji.map((j) => (k) => k.delete(dok("janjitemu", j.id))),
  ]);
  return () => tulisKelompok([
    (k) => k.update(dok("bungkusan", b.id), {
      status_bungkusan: asal, masa_diambil: deleteField(), diambil_oleh: deleteField(), staf_serahan: deleteField(),
    }),
    ...janji.map((j) => (k) => k.set(dok("janjitemu", j.id), j.isi)),
  ]);
};

/* Janji temu */
export const batalJanji = async (j) => {
  const b = cariID(j.bungkusanID);
  await tulisKelompok([
    (k) => k.delete(dok("janjitemu", j.id)),
    ...(b?.status_bungkusan === SILA ? [(k) => k.update(dok("bungkusan", b.id), { status_bungkusan: SEDIA })] : []),
    ...lepaskanSlot(j.masa_jt),
  ]);
};

/* Waktu operasi */
export const slotBiasa = () => data.operasi?.slot_setiap_waktu ?? data.slot[0]?.slots.length ?? 4;
export const janjiLuarWaktu = (buka, tutup) => {
  const sah = new Set(senaraiWaktu(buka, tutup));
  return data.janji.filter((j) => !sah.has(j.minit));
};
/**
 * Simpan waktu dan jana semula slot hari ini. Tempat yang sudah ditempah dibawa ke slot baharu;
 * versi asal mengosongkan semuanya, jadi satu tempat boleh ditempah dua kali.
 */
export const simpanOperasi = async ({ buka, tutup, bilangan }) => {
  const tarikh = tarikhSimpan();
  const terisi = {};
  data.janji.forEach((j) => { terisi[j.minit] = (terisi[j.minit] ?? 0) + 1; });
  await tulisKelompok([
    (k) => k.set(dok("statusoperasi", "SO1"), {
      staf: namaStaf(), tarikh, masabuka: keJam(buka), masatutup: keJam(tutup), slot_setiap_waktu: bilangan,
      updated_at: serverTimestamp(), status: minitKini() >= buka && minitKini() < tutup,
    }, { merge: true }),
    ...data.slot.map((s) => (k) => k.delete(dok("slot_jt", s.id))),
    ...senaraiWaktu(buka, tutup).map((m) => (k) => k.set(doc(collection(db, "slot_jt")), {
      tarikh, waktu: keJam(m), created_at: serverTimestamp(),
      slots: Array.from({ length: Math.max(bilangan, terisi[m] ?? 0) }, (_, i) => ({ status: i < (terisi[m] ?? 0) ? "diambil" : "kosong" })),
    })),
  ]);
};

/* Pengumuman */
export const tambahPengumuman = ({ tajuk, isi }) =>
  ciptaBernombor("pengumuman", "P", nomborTerbesar(data.pengumuman, "id"), "id", {
    tajuk: tajuk.trim(), isi: isi.trim(), staf: namaStaf(), masa: serverTimestamp(),
  });
export const kemaskiniPengumuman = (p, { tajuk, isi }) => updateDoc(dok("pengumuman", p.id_dok), { tajuk: tajuk.trim(), isi: isi.trim() });
export const padamPengumuman = (p) => tulisKelompok([(k) => k.delete(dok("pengumuman", p.id_dok))]);
