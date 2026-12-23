import { auth, signOut } from "./firebase.js";

/** Dalam demo, log keluar juga menutup demo supaya halaman log masuk sebenar dipaparkan. */
export const logKeluar = async () => {
  if (window.EZP.demo) { window.EZP.tukarDemo(false); return; }
  await signOut(auth);
};
