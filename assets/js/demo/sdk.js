/*
 * Pengganti SDK Firebase untuk mod demo.
 * Import map dalam versi.js menghalakan firebase-app/auth/firestore/storage ke fail ini, jadi
 * versi baharu dan versi asal berjalan dengan kod yang sama tetapi data kekal dalam pelayar ini.
 * Hanya bahagian SDK yang digunakan oleh projek ini disediakan.
 */
import { semai, STAF_DEMO } from "./data.js";

const KUNCI_DB = "ezp.demo.db";
const KUNCI_STAF = "ezp.demo.staf";
const akar = new URL("../../../", import.meta.url).href;

/* ---------- Storan ---------- */
let ingatan = null; // salinan jika localStorage disekat atau penuh

const bacaTempat = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const tulisTempat = (k, v) => {
  try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; }
};

const minit = (hhmm) => { const [j, m] = hhmm.split(":").map(Number); return j * 60 + m; };

/** Semai semula apabila hari bertukar, supaya demo lama tidak dibuka dalam keadaan "tutup". */
const masihSegar = (db) => {
  const op = db?.statusoperasi?.SO1;
  if (!op || op.tarikh !== new Date().toDateString()) return false;
  const kini = new Date().getHours() * 60 + new Date().getMinutes();
  return kini < minit(op.masatutup) || db.__disentuh;
};

const db = () => {
  if (ingatan) return ingatan;
  try { ingatan = JSON.parse(bacaTempat(KUNCI_DB)); } catch { ingatan = null; }
  if (!masihSegar(ingatan)) { ingatan = semai(akar); simpan(); }
  return ingatan;
};
const simpan = () => tulisTempat(KUNCI_DB, JSON.stringify(ingatan));

export const semaiSemula = () => { ingatan = semai(akar); simpan(); maklum(); };

addEventListener("storage", (e) => {
  if (e.key === KUNCI_DB && e.newValue) { ingatan = JSON.parse(e.newValue); maklum(); }
});

/* ---------- Jenis ---------- */
export class Timestamp {
  constructor(seconds, nanoseconds = 0) { this.seconds = seconds; this.nanoseconds = nanoseconds; }
  static fromMillis(ms) { return new Timestamp(Math.floor(ms / 1000), Math.round(ms % 1000) * 1e6); }
  static fromDate(d) { return Timestamp.fromMillis(d.getTime()); }
  static now() { return Timestamp.fromMillis(Date.now()); }
  toMillis() { return this.seconds * 1000 + this.nanoseconds / 1e6; }
  toDate() { return new Date(this.toMillis()); }
}
const WAKTU_PELAYAN = Symbol("serverTimestamp");
const BUANG = Symbol("deleteField");
export const serverTimestamp = () => WAKTU_PELAYAN;
export const deleteField = () => BUANG;

const keStoran = (v) => {
  if (v === WAKTU_PELAYAN) return { __ts: Date.now() };
  if (v instanceof Timestamp) return { __ts: v.toMillis() };
  if (v instanceof Date) return { __ts: v.getTime() };
  if (Array.isArray(v)) return v.map(keStoran);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, keStoran(x)]));
  return v;
};
const dariStoran = (v) => {
  if (Array.isArray(v)) return v.map(dariStoran);
  if (v && typeof v === "object") {
    if ("__ts" in v) return Timestamp.fromMillis(v.__ts);
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dariStoran(x)]));
  }
  return v;
};
const nilaiBanding = (v) => (v instanceof Timestamp ? v.toMillis() : v);

/* ---------- App dan Auth ---------- */
export const initializeApp = () => ({ name: "demo" });
const auth = { currentUser: null };
const pendengarAuth = new Set();
const penggunaDemo = () => ({ uid: "demo", email: STAF_DEMO.emel });

// Demo terus log masuk; log keluar disimpan supaya halaman log masuk boleh dicuba juga.
auth.currentUser = bacaTempat(KUNCI_STAF) === "keluar" ? null : penggunaDemo();

const ubahPengguna = (u) => {
  auth.currentUser = u;
  tulisTempat(KUNCI_STAF, u ? null : "keluar");
  pendengarAuth.forEach((f) => queueMicrotask(() => f(u)));
};
export const getAuth = () => auth;
export const signInWithEmailAndPassword = async () => { ubahPengguna(penggunaDemo()); return { user: auth.currentUser }; };
export const signOut = async () => ubahPengguna(null);
export const sendPasswordResetEmail = async () => {};
export const onAuthStateChanged = (_a, f) => {
  pendengarAuth.add(f);
  queueMicrotask(() => f(auth.currentUser));
  return () => pendengarAuth.delete(f);
};

/* ---------- Firestore ---------- */
const idBaharu = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) =>
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[b % 62]).join("");

export const getFirestore = () => ({ jenis: "db" });
export const collection = (_db, nama) => ({ jenis: "koleksi", nama });
const rujuk = (nama, id) => ({ jenis: "dokumen", nama, id, path: `${nama}/${id}` });
export const doc = (induk, ...laluan) =>
  induk.jenis === "koleksi" ? rujuk(induk.nama, laluan[0] ?? idBaharu()) : rujuk(...laluan);
export const where = (medan, op, nilai) => ({ jenis: "where", medan, op, nilai });
export const orderBy = (medan, arah = "asc") => ({ jenis: "orderBy", medan, arah });
export const limit = (n) => ({ jenis: "limit", n });
export const query = (asas, ...syarat) => ({ jenis: "koleksi", nama: asas.nama, syarat: [...(asas.syarat ?? []), ...syarat] });

const gambaran = (nama, id, mentah) => {
  const data = mentah === undefined ? undefined : dariStoran(mentah);
  return { id, ref: rujuk(nama, id), exists: () => data !== undefined, data: () => data, get: (m) => data?.[m] };
};
const OP = {
  "==": (a, b) => a === b, "!=": (a, b) => a !== b, "<": (a, b) => a < b, "<=": (a, b) => a <= b,
  ">": (a, b) => a > b, ">=": (a, b) => a >= b, in: (a, b) => b.includes(a),
};
const bacaKoleksi = ({ nama, syarat = [] }) => {
  let hasil = Object.entries(db()[nama] ?? {}).map(([id, d]) => gambaran(nama, id, d));
  for (const s of syarat.filter((x) => x.jenis === "where"))
    hasil = hasil.filter((d) => OP[s.op](nilaiBanding(d.get(s.medan)), nilaiBanding(s.nilai)));
  const susun = syarat.filter((x) => x.jenis === "orderBy");
  if (susun.length) {
    hasil = hasil.filter((d) => susun.every((s) => d.get(s.medan) !== undefined));
    hasil.sort((a, b) => {
      for (const s of susun) {
        const [x, y] = [nilaiBanding(a.get(s.medan)), nilaiBanding(b.get(s.medan))];
        if (x !== y) return (x < y ? -1 : 1) * (s.arah === "desc" ? -1 : 1);
      }
      return 0;
    });
  }
  const had = syarat.find((x) => x.jenis === "limit");
  if (had) hasil = hasil.slice(0, had.n);
  return { docs: hasil, empty: !hasil.length, size: hasil.length, forEach: (f) => hasil.forEach(f) };
};
const bacaSatu = (r) => gambaran(r.nama, r.id, db()[r.nama]?.[r.id]);

const pendengar = new Set();
const maklum = () => pendengar.forEach((p) => queueMicrotask(() => pendengar.has(p) && p.f(p.baca())));

const tulis = (kerja) => {
  const semua = db();
  for (const { jenis, rujukan: r, data, gabung } of kerja) {
    const kol = (semua[r.nama] ??= {});
    if (jenis === "buang") { delete kol[r.id]; continue; }
    if (jenis === "ubah" && !kol[r.id]) throw Object.assign(new Error(`Tiada dokumen: ${r.path}`), { code: "not-found" });
    const asas = jenis === "ubah" || gabung ? { ...kol[r.id] } : {};
    for (const [k, v] of Object.entries(data)) v === BUANG ? delete asas[k] : (asas[k] = keStoran(v));
    kol[r.id] = asas;
  }
  semua.__disentuh = true;
  simpan();
  maklum();
};

export const getDoc = async (r) => bacaSatu(r);
export const getDocs = async (q) => bacaKoleksi(q);
export const setDoc = async (rujukan, data, opsyen) => tulis([{ jenis: "set", rujukan, data, gabung: opsyen?.merge }]);
export const updateDoc = async (rujukan, data) => tulis([{ jenis: "ubah", rujukan, data }]);
export const deleteDoc = async (rujukan) => tulis([{ jenis: "buang", rujukan }]);
export const addDoc = async (kol, data) => { const r = doc(kol); await setDoc(r, data); return r; };
export const onSnapshot = (sasaran, f) => {
  const p = { f, baca: () => (sasaran.jenis === "dokumen" ? bacaSatu(sasaran) : bacaKoleksi(sasaran)) };
  pendengar.add(p);
  queueMicrotask(() => pendengar.has(p) && f(p.baca()));
  return () => pendengar.delete(p);
};
const himpun = () => {
  const kerja = [];
  return {
    kerja,
    set(rujukan, data, o) { kerja.push({ jenis: "set", rujukan, data, gabung: o?.merge }); return this; },
    update(rujukan, data) { kerja.push({ jenis: "ubah", rujukan, data }); return this; },
    delete(rujukan) { kerja.push({ jenis: "buang", rujukan }); return this; },
  };
};
export const writeBatch = () => { const h = himpun(); return Object.assign(h, { commit: async () => tulis(h.kerja) }); };
export const runTransaction = async (_db, f) => {
  const h = himpun();
  const hasil = await f(Object.assign(h, { get: async (r) => bacaSatu(r) }));
  tulis(h.kerja);
  return hasil;
};

/* ---------- Storage: gambar dikecilkan dan disimpan sebagai data URL ---------- */
const gambar = new Map();
export const getStorage = () => ({});
export const ref = (_s, laluan) => ({ laluan });
export const uploadBytes = async (r, fail) => {
  const bmp = await createImageBitmap(fail);
  const skala = Math.min(1, 640 / Math.max(bmp.width, bmp.height));
  const kanvas = Object.assign(document.createElement("canvas"), { width: bmp.width * skala, height: bmp.height * skala });
  kanvas.getContext("2d").drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
  gambar.set(r.laluan, kanvas.toDataURL("image/jpeg", 0.7));
};
export const getDownloadURL = async (r) => gambar.get(r.laluan);
export const deleteObject = async (r) => { gambar.delete(r.laluan); };
