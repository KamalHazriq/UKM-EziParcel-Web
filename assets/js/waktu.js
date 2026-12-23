/* Pembantu waktu. "Minit" bermaksud bilangan minit sejak tengah malam (10:30 = 630). */
import { lokal, t } from "./bahasa.js";

const SEHARI = 86_400_000;
const dua = (n) => String(n).padStart(2, "0");

export const keMinit = (hhmm) => {
  const [j, m] = String(hhmm ?? "").split(":").map(Number);
  return Number.isFinite(j) && Number.isFinite(m) ? j * 60 + m : null;
};
export const keJam = (minit) => `${dua(Math.floor(minit / 60) % 24)}:${dua(minit % 60)}`;
export const minitKini = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/** Format yang disimpan dalam medan `tarikh` oleh versi asal, cth. "Thu Jul 18 2024". */
export const tarikhSimpan = (d = new Date()) => d.toDateString();
export const hariIni = (d) => !!d && d.toDateString() === new Date().toDateString();

const mulaHari = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const bezaHari = (d) => (d ? Math.round((mulaHari(new Date()) - mulaHari(d)) / SEHARI) : 0);

const format = (opsyen) => { const f = new Intl.DateTimeFormat(lokal, opsyen); return (d) => (d ? f.format(d) : t("Tiada rekod")); };
export const tarikhPenuh = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const tarikhPendek = format({ day: "numeric", month: "short", year: "numeric" });
export const hariPendek = format({ weekday: "short" });
export const jamSahaja = (d) => (d ? `${dua(d.getHours())}:${dua(d.getMinutes())}` : t("Tiada rekod"));
export const tarikhMasa = (d) => (d ? `${tarikhPendek(d)}, ${jamSahaja(d)}` : t("Tiada rekod"));

/** "Hari ini, 10:42" / "Semalam, 16:05" / "18 Jul 2024, 09:10" */
export const tarikhMesra = (d) => {
  if (!d) return t("Tiada rekod");
  const beza = bezaHari(d);
  if (beza === 0) return t("Hari ini, {jam}", { jam: jamSahaja(d) });
  if (beza === 1) return t("Semalam, {jam}", { jam: jamSahaja(d) });
  return tarikhMasa(d);
};

export const tempoh = (minit) => {
  if (minit < 60) return t("{n} min", { n: minit });
  const j = Math.floor(minit / 60);
  return minit % 60 ? t("{j} jam {m} min", { j, m: minit % 60 }) : t("{j} jam", { j });
};
