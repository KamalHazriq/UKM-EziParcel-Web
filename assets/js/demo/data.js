/*
 * Data contoh untuk mod demo. Semua nama dan nombor adalah rekaan.
 * Tarikh dan waktu dikira dari saat demo dibuka, supaya kaunter sentiasa kelihatan sedang beroperasi.
 */
const MINIT = 60_000;
const HARI = 24 * 60 * MINIT;

const NAMA = [
  "NUR AINA SOFEA", "AHMAD DANISH", "TAN WEI LING", "SITI KHADIJAH", "KAVITHA RAJAN", "MUHAMMAD IRFAN",
  "LIM JIA HAO", "FARAH NADHIRAH", "ARIF HAKIMI", "WONG MEI YEE", "NURUL HUDA", "SURESH KUMAR",
  "AMIRUL HAZIM", "CHONG KAH MUN", "PUTERI BALQIS", "HAFIZ RAHMAN", "DIVYA NAIR", "ZULAIKHA IDRIS",
  "LEE XIN YI", "SYAFIQ AIMAN", "NUR IZZATI", "GOH ZHI XUAN", "AIDA MARLIANA", "FAIZ IKHWAN",
];
const RAK = ["RAK A1", "RAK A2", "RAK A3", "RAK B1", "RAK B2", "RAK C1", "RAK C2", "LANTAI 1"];
const KURIER = [
  (n) => `SPXMY05${n}7`, (n) => `6300${n}91`, (n) => `ERA${n}28MY`, (n) => `MYNJVF${n}4`, (n) => `LEX${n}60MY`,
];
const GAMBAR = ["kotak", "sampul", "tiub", "kotak-besar"];

const dua = (n) => String(n).padStart(2, "0");
const jam = (minit) => `${dua(Math.floor(minit / 60))}:${dua(minit % 60)}`;
const cap = (ms) => ({ __ts: Math.round(ms) });

/** Penjana nombor rawak tetap, supaya demo sama setiap kali disemai. */
const rawak = (benih) => () => {
  benih = (benih * 1664525 + 1013904223) % 4294967296;
  return benih / 4294967296;
};

export const STAF_DEMO = { emel: "demo@eziparcel.test", nama: "Aisyah", staf_id: "STF01" };

export function semai(akar) {
  const kini = Date.now();
  const hariIni = new Date();
  const minitKini = hariIni.getHours() * 60 + hariIni.getMinutes();
  const tengahMalam = new Date(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate()).getTime();
  const r = rawak(20240718);
  const pilih = (senarai) => senarai[Math.floor(r() * senarai.length)];

  // Waktu operasi 7 jam yang merangkumi waktu sekarang, tanpa melepasi tengah malam.
  const bundar = Math.floor(minitKini / 30) * 30;
  const buka = Math.max(0, Math.min(bundar - 150, 23 * 60 + 30 - 420));
  const tutup = Math.min(23 * 60 + 45, buka + 420);

  const bungkusan = {};
  const janjitemu = {};
  const slot_jt = {};
  let no = 0;

  const rekod = (hariLalu, status) => {
    no += 1;
    const id = `B${dua(Math.floor(no / 100))}${dua(no % 100)}`;
    const nombor = String(100000 + Math.floor(r() * 899999));
    const waktuHariIni = Math.max(buka + 5, minitKini - 20 - Math.floor(r() * 110));
    const waktu = hariLalu === 0
      ? Math.min(kini - 4 * MINIT, tengahMalam + waktuHariIni * MINIT)
      : tengahMalam - hariLalu * HARI + (560 + Math.floor(r() * 380)) * MINIT;
    bungkusan[id] = {
      bungkusanID: id,
      staf: r() > 0.4 ? "STF01 AISYAH" : "STF02 HARIZ",
      no_pengesanan: pilih(KURIER)(nombor),
      nama_bungkusan: NAMA[(no * 7) % NAMA.length],
      status_bungkusan: status,
      lokasi_bungkusan: pilih(RAK),
      gambar_bungkusan: `${akar}assets/demo/${pilih(GAMBAR)}.svg`,
      masa_rekod: cap(waktu),
    };
    return bungkusan[id];
  };

  // Rekod mengikut hari: [hari lalu, masih di rak, sudah diambil]
  for (const [hari, diRak, diambil] of [
    [12, 1, 2], [9, 2, 3], [6, 1, 6], [5, 2, 7], [4, 2, 4], [3, 3, 8], [2, 4, 5], [1, 7, 3], [0, 4, 1],
  ]) {
    for (let i = 0; i < diRak; i++) rekod(hari, "Sedia Diambil");
    for (let i = 0; i < diambil; i++) {
      const b = rekod(hari, "Sudah Diambil");
      const lewat = Math.min(hari, Math.floor(r() * 3));
      const masa = lewat === hari
        ? Math.max(b.masa_rekod.__ts + 3 * MINIT, kini - (15 + Math.floor(r() * 90)) * MINIT)
        : b.masa_rekod.__ts + lewat * HARI + Math.floor(r() * 90) * MINIT;
      b.masa_diambil = cap(Math.min(masa, kini - MINIT));
      b.diambil_oleh = b.nama_bungkusan;
      b.staf_serahan = "STF01 AISYAH";
    }
  }

  const tarikh = hariIni.toDateString();
  const waktuSlot = [];
  for (let m = buka + 15; m < tutup; m += 15) {
    waktuSlot.push(m);
    slot_jt[`S${jam(m).replace(":", "")}`] = {
      tarikh, waktu: jam(m), created_at: cap(kini - 2 * 60 * MINIT),
      slots: Array.from({ length: 4 }, () => ({ status: "kosong" })),
    };
  }

  const belum = waktuSlot.filter((m) => m > minitKini);
  const baruLepas = waktuSlot.filter((m) => m <= minitKini).slice(-1);
  const pilihan = [...baruLepas, belum[0], belum[1], belum[1], belum[3], belum[4], belum[6], belum[6], belum[9]];
  pilihan.filter((m) => m !== undefined).forEach((m, i) => {
    const b = rekod(1 + (i % 3), "Sila Ambil");
    const s = slot_jt[`S${jam(m).replace(":", "")}`].slots;
    s[s.findIndex((x) => x.status === "kosong")].status = "diambil";
    janjitemu[`J${i + 1}`] = {
      bungkusanID: b.bungkusanID,
      nama_bungkusan: b.nama_bungkusan,
      masa_jt: jam(m),
      wakil_jt: i % 3 === 1 ? NAMA[(i * 5 + 3) % NAMA.length] : b.nama_bungkusan,
      created_at: cap(kini - (20 + i * 9) * MINIT),
    };
  });

  const siar = [
    ["Kaunter tutup awal hari Jumaat ini", "Kaunter bungkusan ditutup pada pukul 12:00 tengah hari Jumaat ini. Sila pilih slot janji temu sebelum waktu itu.", 0.02],
    ["Bungkusan lebih 14 hari akan dipulangkan", "Bungkusan yang tidak diambil dalam tempoh 14 hari akan dipulangkan kepada syarikat penghantaran. Semak nombor pengesanan anda dalam aplikasi.", 2],
    ["Bawa kad matrik semasa mengambil bungkusan", "Tunjukkan kad matrik dan sebut ID bungkusan anda di kaunter. Wakil perlu tahu nama penuh pemilik bungkusan.", 6],
  ];
  const pengumuman = {};
  siar.forEach(([tajuk, isi, hari], i) => {
    pengumuman[`P${i}`] = {
      id: `P000${siar.length - i}`, tajuk, isi, staf: "STF01 AISYAH", masa: cap(kini - hari * HARI - 40 * MINIT),
    };
  });

  return {
    staf: { S1: STAF_DEMO },
    bungkusan, janjitemu, slot_jt, pengumuman,
    statusoperasi: {
      SO1: {
        status_operasi_ID: "S01", staf: "STF01 AISYAH", tarikh, status: true,
        masabuka: jam(buka), masatutup: jam(tutup), updated_at: cap(kini - 2 * 60 * MINIT),
      },
    },
  };
}
