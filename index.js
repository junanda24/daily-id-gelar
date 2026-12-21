'use strict';
/**
 * id-gelar — Mesin Nama & Gelar Indonesia.
 * Parse, validasi, dan format nama orang Indonesia lengkap dengan
 * gelar depan (Prof., Dr., Ir., H., Hj., KH.…) dan gelar belakang
 * (S.T., M.T., S.Pd.I, A.Md., Ph.D.…). Zero dependency.
 */

// ── Tabel gelar depan: kunci huruf-kecil tanpa titik ─────────────────────
// jenis: akademik | profesi | keagamaan | adat | sapaan
const GELAR_DEPAN = {
  prof:   { baku: 'Prof.',  arti: 'Profesor',                 jenis: 'akademik' },
  dr:     { baku: 'Dr.',    arti: 'Doktor',                   jenis: 'akademik' },
  drs:    { baku: 'Drs.',   arti: 'Doktorandus',              jenis: 'akademik' },
  dra:    { baku: 'Dra.',   arti: 'Doktoranda',               jenis: 'akademik', gender: 'perempuan' },
  ir:     { baku: 'Ir.',    arti: 'Insinyur',                 jenis: 'akademik' },
  drg:    { baku: 'drg.',   arti: 'Dokter Gigi',              jenis: 'profesi' },
  apt:    { baku: 'apt.',   arti: 'Apoteker',                 jenis: 'profesi' },
  ns:     { baku: 'Ns.',    arti: 'Ners',                     jenis: 'profesi' },
  bd:     { baku: 'Bd.',    arti: 'Bidan',                    jenis: 'profesi' },
  h:      { baku: 'H.',     arti: 'Haji',                     jenis: 'keagamaan', gender: 'laki-laki' },
  hj:     { baku: 'Hj.',    arti: 'Hajjah',                   jenis: 'keagamaan', gender: 'perempuan' },
  kh:     { baku: 'KH.',    arti: 'Kiai Haji',                jenis: 'keagamaan', gender: 'laki-laki' },
  nyai:   { baku: 'Nyai',   arti: 'Nyai (istri kiai)',        jenis: 'keagamaan', gender: 'perempuan' },
  ust:    { baku: 'Ust.',   arti: 'Ustaz',                    jenis: 'keagamaan' },
  ustadz: { baku: 'Ust.',   arti: 'Ustaz',                    jenis: 'keagamaan' },
  ustzh:  { baku: 'Ustzh.', arti: 'Ustazah',                  jenis: 'keagamaan', gender: 'perempuan' },
  rm:     { baku: 'R.M.',   arti: 'Raden Mas',                jenis: 'adat', gender: 'laki-laki' },
  ra:     { baku: 'R.A.',   arti: 'Raden Ajeng',              jenis: 'adat', gender: 'perempuan' },
  raden:  { baku: 'Raden',  arti: 'Raden',                    jenis: 'adat' },
  r:      { baku: 'R.',     arti: 'Raden',                    jenis: 'adat' },
  tengku: { baku: 'Tengku', arti: 'Tengku',                   jenis: 'adat' },
  teuku:  { baku: 'Teuku',  arti: 'Teuku',                    jenis: 'adat' },
  cut:    { baku: 'Cut',    arti: 'Cut',                      jenis: 'adat', gender: 'perempuan' },
  andi:   { baku: 'Andi',   arti: 'Andi (bangsawan Bugis)',   jenis: 'adat' },
  datuk:  { baku: 'Datuk',  arti: 'Datuk',                    jenis: 'adat' },
  bapak:  { baku: 'Bapak',  arti: 'Bapak',                    jenis: 'sapaan', gender: 'laki-laki' },
  ibu:    { baku: 'Ibu',    arti: 'Ibu',                      jenis: 'sapaan', gender: 'perempuan' },
  bp:     { baku: 'Bpk.',   arti: 'Bapak',                    jenis: 'sapaan', gender: 'laki-laki' },
  bpk:    { baku: 'Bpk.',   arti: 'Bapak',                    jenis: 'sapaan', gender: 'laki-laki' },
};

// ── Tabel gelar belakang ─────────────────────────────────────────────────
// jenjang: 1 diploma, 2 sarjana, 3 magister, 4 doktor, 5 spesialis/profesi lanjut
// Kunci: huruf kecil tanpa titik & spasi. "S.Pd.I" -> "spdi".
const B = (baku, arti, jenjang) => ({ baku, arti, jenjang });
const GELAR_BELAKANG = {
  // Diploma
  amd: B('A.Md.', 'Ahli Madya', 1), amdkeb: B('A.Md.Keb.', 'Ahli Madya Kebidanan', 1),
  amdkep: B('A.Md.Kep.', 'Ahli Madya Keperawatan', 1), amdpar: B('A.Md.Par.', 'Ahli Madya Pariwisata', 1),
  amdkom: B('A.Md.Kom.', 'Ahli Madya Komputer', 1), amdak: B('A.Md.Ak.', 'Ahli Madya Akuntansi', 1),
  amdt: B('A.Md.T.', 'Ahli Madya Teknik', 1), amds: B('A.Md.', 'Ahli Madya', 1),
  // Sarjana umum
  st: B('S.T.', 'Sarjana Teknik', 2), se: B('S.E.', 'Sarjana Ekonomi', 2),
  sh: B('S.H.', 'Sarjana Hukum', 2), skom: B('S.Kom.', 'Sarjana Komputer', 2),
  ssi: B('S.Si.', 'Sarjana Sains', 2), spd: B('S.Pd.', 'Sarjana Pendidikan', 2),
  spdi: B('S.Pd.I.', 'Sarjana Pendidikan Islam', 2), spsi: B('S.Psi.', 'Sarjana Psikologi', 2),
  ss: B('S.S.', 'Sarjana Sastra', 2), shum: B('S.Hum.', 'Sarjana Humaniora', 2),
  sip: B('S.IP.', 'Sarjana Ilmu Politik', 2), sap: B('S.AP.', 'Sarjana Administrasi Publik', 2),
  sab: B('S.AB.', 'Sarjana Administrasi Bisnis', 2), sak: B('S.Ak.', 'Sarjana Akuntansi', 2),
  sked: B('S.Ked.', 'Sarjana Kedokteran', 2), skep: B('S.Kep.', 'Sarjana Keperawatan', 2),
  skm: B('S.K.M.', 'Sarjana Kesehatan Masyarakat', 2), sfarm: B('S.Farm.', 'Sarjana Farmasi', 2),
  sp: B('S.P.', 'Sarjana Pertanian', 2), spt: B('S.Pt.', 'Sarjana Peternakan', 2),
  spi: B('S.Pi.', 'Sarjana Perikanan', 2), shut: B('S.Hut.', 'Sarjana Kehutanan', 2),
  sars: B('S.Ars.', 'Sarjana Arsitektur', 2), sds: B('S.Ds.', 'Sarjana Desain', 2),
  sn: B('S.Sn.', 'Sarjana Seni', 2), ssn: B('S.Sn.', 'Sarjana Seni', 2),
  sikom: B('S.I.Kom.', 'Sarjana Ilmu Komunikasi', 2), sfil: B('S.Fil.', 'Sarjana Filsafat', 2),
  sth: B('S.Th.', 'Sarjana Teologi', 2), sag: B('S.Ag.', 'Sarjana Agama', 2),
  shi: B('S.H.I.', 'Sarjana Hukum Islam', 2), sei: B('S.E.I.', 'Sarjana Ekonomi Islam', 2),
  sst: B('S.ST.', 'Sarjana Sains Terapan', 2), str: B('S.Tr.', 'Sarjana Terapan', 2),
  strt: B('S.Tr.T.', 'Sarjana Terapan Teknik', 2), strkom: B('S.Tr.Kom.', 'Sarjana Terapan Komputer', 2),
  bsc: B('B.Sc.', 'Bachelor of Science', 2), ba: B('B.A.', 'Bachelor of Arts', 2),
  beng: B('B.Eng.', 'Bachelor of Engineering', 2), bba: B('B.B.A.', 'Bachelor of Business Administration', 2),
  // Magister
  mt: B('M.T.', 'Magister Teknik', 3), mm: B('M.M.', 'Magister Manajemen', 3),
  msi: B('M.Si.', 'Magister Sains', 3), mkom: B('M.Kom.', 'Magister Komputer', 3),
  mh: B('M.H.', 'Magister Hukum', 3), mkn: B('M.Kn.', 'Magister Kenotariatan', 3),
  mpd: B('M.Pd.', 'Magister Pendidikan', 3), mpdi: B('M.Pd.I.', 'Magister Pendidikan Islam', 3),
  mpsi: B('M.Psi.', 'Magister Psikologi', 3), ma: B('M.A.', 'Master of Arts', 3),
  msc: B('M.Sc.', 'Master of Science', 3), mba: B('M.B.A.', 'Master of Business Administration', 3),
  mph: B('M.P.H.', 'Master of Public Health', 3), mkes: B('M.Kes.', 'Magister Kesehatan', 3),
  mkep: B('M.Kep.', 'Magister Keperawatan', 3), mhum: B('M.Hum.', 'Magister Humaniora', 3),
  mip: B('M.IP.', 'Magister Ilmu Politik', 3), map: B('M.AP.', 'Magister Administrasi Publik', 3),
  msi2: B('M.Si.', 'Magister Sains', 3), mfil: B('M.Fil.', 'Magister Filsafat', 3),
  mth: B('M.Th.', 'Magister Teologi', 3), mag: B('M.Ag.', 'Magister Agama', 3),
  mei: B('M.E.I.', 'Magister Ekonomi Islam', 3), me: B('M.E.', 'Magister Ekonomi', 3),
  msn: B('M.Sn.', 'Magister Seni', 3), march: B('M.Arch.', 'Master of Architecture', 3),
  meng: B('M.Eng.', 'Master of Engineering', 3), mfin: B('M.Fin.', 'Master of Finance', 3),
  // Doktor
  phd: B('Ph.D.', 'Doctor of Philosophy', 4), dr: B('Dr.', 'Doktor', 4),
  // Profesi / spesialis / sertifikasi
  sppd: B('Sp.PD', 'Spesialis Penyakit Dalam', 5), spa: B('Sp.A', 'Spesialis Anak', 5),
  spog: B('Sp.OG', 'Spesialis Obstetri & Ginekologi', 5), spb: B('Sp.B', 'Spesialis Bedah', 5),
  spm: B('Sp.M', 'Spesialis Mata', 5), sps: B('Sp.S', 'Spesialis Saraf', 5),
  spjp: B('Sp.JP', 'Spesialis Jantung & Pembuluh Darah', 5), sptht: B('Sp.THT', 'Spesialis THT', 5),
  spkk: B('Sp.KK', 'Spesialis Kulit & Kelamin', 5), spkj: B('Sp.KJ', 'Spesialis Kedokteran Jiwa', 5),
  ak: B('Ak.', 'Akuntan', 5), ca: B('CA', 'Chartered Accountant', 5),
  cpa: B('CPA', 'Certified Public Accountant', 5), lc: B('Lc.', 'Licentiate (Al-Azhar)', 2),
  ma2: B('M.A.', 'Master of Arts', 3),
};

const PARTIKEL = new Set(['bin', 'binti', 'ibnu', 'van', 'der', 'de', 'al', 'el', 'da', 'di', 'la', 'le']);
const kunciGelar = (s) => s.toLowerCase().replace(/[^a-z]/g, '');

/** Normalisasi kapitalisasi satu kata nama (partikel tetap kecil di tengah). */
function kapitalKata(kata, awal) {
  if (!kata) return kata;
  const rendah = kata.toLowerCase();
  if (!awal && PARTIKEL.has(rendah)) return rendah;
  // Nama berstrip / apostrof: kapital tiap bagian
  return rendah.replace(/(^|[-'’])(\p{L})/gu, (_, p, c) => p + c.toUpperCase());
}
function kapitalNama(nama) {
  return nama.split(/\s+/).filter(Boolean).map((k, i) => kapitalKata(k, i === 0)).join(' ');
}

/** Ejaan lama -> baru, untuk dedupe: oe->u, dj->j, tj->c, ch->kh, j->y (awal kata lama ambigu, tidak disentuh). */
function ejaanBaru(s) {
  return s.toLowerCase()
    .replace(/oe/g, 'u').replace(/dj/g, 'j').replace(/tj/g, 'c').replace(/ch/g, 'kh')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Parse nama lengkap menjadi bagian-bagiannya.
 * @param {string} input mis. "Prof. Dr. H. Ahmad Dahlan, S.T., M.T."
 * @returns {object} hasil parse + peringatan[]
 */
function parseNama(input) {
  const peringatan = [];
  let teks = String(input == null ? '' : input).trim().replace(/\s+/g, ' ');
  if (!teks) return { input: teks, gelarDepan: [], nama: '', kataNama: [], gelarBelakang: [], peringatan: ['Nama kosong.'] };

  // 1) Gelar belakang dari segmen koma terakhir yang isinya gelar semua
  let gelarBelakang = [];
  const segmen = teks.split(',').map((s) => s.trim()).filter(Boolean);
  if (segmen.length > 1) {
    const ekor = segmen.slice(1).join(', ');
    const kandidat = ekor.split(/[,\s]+/).filter(Boolean);
    const semuaGelar = kandidat.every((t) => GELAR_BELAKANG[kunciGelar(t)]);
    if (semuaGelar && kandidat.length) {
      gelarBelakang = kandidat.map((t) => buatGelarBelakang(t, peringatan));
      teks = segmen[0];
    } else if (kandidat.some((t) => GELAR_BELAKANG[kunciGelar(t)])) {
      // Campuran: ambil token gelar saja, sisanya peringatan
      const bukan = kandidat.filter((t) => !GELAR_BELAKANG[kunciGelar(t)]);
      gelarBelakang = kandidat.filter((t) => GELAR_BELAKANG[kunciGelar(t)])
        .map((t) => buatGelarBelakang(t, peringatan));
      peringatan.push(`Bagian setelah koma tidak dikenal sebagai gelar: "${bukan.join(' ')}" — diabaikan dari nama.`);
      teks = segmen[0];
    }
  }

  // 2) Token gelar belakang tanpa koma di ekor: "Ahmad Dahlan S.T. M.T."
  let token = teks.split(' ');
  while (token.length > 1) {
    const akhir = token[token.length - 1];
    const g = GELAR_BELAKANG[kunciGelar(akhir)];
    // Jangan telan kata nama biasa: token harus bertitik ATAU semua-kapital singkatan
    const miripGelar = akhir.includes('.') || /^[A-Z]{2,5}$/.test(akhir);
    if (g && miripGelar) { gelarBelakang.unshift(buatGelarBelakang(akhir, peringatan)); token.pop(); }
    else break;
  }
  teks = token.join(' ');

  // 3) Gelar depan dari awal. "dr." huruf kecil = dokter; "Dr." = doktor.
  const gelarDepan = [];
  token = teks.split(' ');
  while (token.length > 1) {
    const awal = token[0];
    if (/^dr\.?$/i.test(awal) && awal === awal.toLowerCase()) {
      gelarDepan.push({ baku: 'dr.', arti: 'Dokter', jenis: 'profesi', ditulis: awal });
      token.shift(); continue;
    }
    const g = GELAR_DEPAN[kunciGelar(awal)];
    if (!g) break;
    // Kata adat/sapaan tanpa titik hanya gelar bila masih ada >=2 kata nama sesudahnya
    const tanpaTitik = !awal.includes('.');
    if (tanpaTitik && ['adat', 'sapaan'].includes(g.jenis) && token.length < 3) break;
    if (tanpaTitik && g.jenis === 'akademik' && !/^[A-Z]/.test(awal)) break;
    gelarDepan.push({ ...g, ditulis: awal });
    if (tanpaTitik && g.baku.endsWith('.')) {
      peringatan.push(`Gelar "${awal}" sebaiknya ditulis "${g.baku}" (dengan titik).`);
    }
    token.shift();
  }

  const namaMentah = token.join(' ');
  const nama = kapitalNama(namaMentah);
  const kataNama = nama.split(' ').filter(Boolean);

  // 4) Validasi gelar belakang: duplikat + urutan jenjang menaik
  const terlihat = new Set();
  for (const g of gelarBelakang) {
    if (terlihat.has(g.baku)) peringatan.push(`Gelar ${g.baku} tertulis dua kali.`);
    terlihat.add(g.baku);
  }
  for (let i = 1; i < gelarBelakang.length; i++) {
    if (gelarBelakang[i].jenjang < gelarBelakang[i - 1].jenjang) {
      const benar = [...gelarBelakang].sort((a, b) => a.jenjang - b.jenjang).map((g) => g.baku).join(', ');
      peringatan.push(`Urutan gelar belakang terbalik jenjangnya — baku: ${benar} (diploma → sarjana → magister → doktor).`);
      break;
    }
  }
  // 5) Konflik umum
  const depanBaku = gelarDepan.map((g) => g.baku);
  if (depanBaku.includes('Drs.') || depanBaku.includes('Dra.')) {
    if (gelarBelakang.length) peringatan.push('Drs./Dra. adalah gelar sarjana gaya lama — biasanya tidak digabung gelar belakang modern.');
  }
  if (depanBaku.includes('Prof.') && !depanBaku.includes('Dr.') && !gelarBelakang.some((g) => g.jenjang >= 4)) {
    peringatan.push('Prof. tanpa Dr./Ph.D. — periksa, profesor umumnya bergelar doktor.');
  }
  const petunjukGender = (gelarDepan.find((g) => g.gender) || {}).gender || null;

  const hasil = {
    input: String(input).trim(),
    gelarDepan, nama, kataNama, gelarBelakang,
    petunjukGender, peringatan,
  };
  hasil.namaBersih = nama;
  hasil.inisial = inisial(hasil);
  hasil.namaPanggilan = namaPanggilan(hasil);
  hasil.kunciUrut = kunciUrut(hasil);
  hasil.kunciDedupe = ejaanBaru(nama);
  hasil.slug = hasil.kunciDedupe.replace(/\s+/g, '-');
  hasil.resmi = formatNama(hasil, 'resmi');
  return hasil;
}

function buatGelarBelakang(token, peringatan) {
  const g = GELAR_BELAKANG[kunciGelar(token)];
  if (!token.includes('.') && g.baku.includes('.')) {
    peringatan.push(`Gelar "${token}" sebaiknya ditulis "${g.baku}" (dengan titik).`);
  }
  return { ...g, ditulis: token };
}

function sebagaiParsed(x) { return typeof x === 'string' ? parseNama(x) : x; }

/**
 * Format nama. gaya: resmi | sertifikat | undangan | singkat | tanpa-gelar
 */
function formatNama(x, gaya = 'resmi') {
  const p = sebagaiParsed(x);
  const depan = p.gelarDepan.map((g) => g.baku).join(' ');
  const belakangUrut = [...p.gelarBelakang].sort((a, b) => a.jenjang - b.jenjang)
    .map((g) => g.baku).join(', ');
  switch (gaya) {
    case 'tanpa-gelar': return p.nama;
    case 'sertifikat': {
      const inti = [depan, p.nama.toUpperCase()].filter(Boolean).join(' ');
      return belakangUrut ? `${inti}, ${belakangUrut}` : inti;
    }
    case 'undangan': { // Bapak/Ibu + nama + gelar belakang, tanpa gelar akademik depan
      const sapaanKata = p.petunjukGender === 'perempuan' ? 'Ibu' : p.petunjukGender === 'laki-laki' ? 'Bapak' : 'Bapak/Ibu';
      const haji = p.gelarDepan.filter((g) => ['H.', 'Hj.', 'KH.'].includes(g.baku)).map((g) => g.baku).join(' ');
      const inti = [sapaanKata, haji, p.nama].filter(Boolean).join(' ');
      return belakangUrut ? `${inti}, ${belakangUrut}` : inti;
    }
    case 'singkat': { // Nama panggilan + gelar belakang tertinggi
      const tertinggi = [...p.gelarBelakang].sort((a, b) => b.jenjang - a.jenjang)[0];
      return tertinggi ? `${namaPanggilan(p)}, ${tertinggi.baku}` : namaPanggilan(p);
    }
    case 'resmi':
    default: {
      const inti = [depan, p.nama].filter(Boolean).join(' ');
      return belakangUrut ? `${inti}, ${belakangUrut}` : inti;
    }
  }
}

/** Inisial dari kata nama (partikel dilewati): "Ahmad Dahlan" -> "AD" */
function inisial(x) {
  const p = sebagaiParsed(x);
  return p.kataNama.filter((k) => !PARTIKEL.has(k.toLowerCase()))
    .map((k) => k[0].toUpperCase()).join('');
}

/** Heuristik nama panggilan: kata nama terakhir yang bukan partikel/inisial. */
function namaPanggilan(x) {
  const p = sebagaiParsed(x);
  const kata = p.kataNama.filter((k) => !PARTIKEL.has(k.toLowerCase()) && k.replace(/\./g, '').length > 1);
  if (!kata.length) return p.nama;
  // "bin/binti X": panggilan adalah kata sebelum bin
  const idxBin = p.kataNama.findIndex((k) => ['bin', 'binti', 'ibnu'].includes(k.toLowerCase()));
  if (idxBin > 0) return p.kataNama[idxBin - 1];
  return kata[kata.length - 1];
}

/** Sapaan sopan: "Bapak Dahlan" / "Ibu Aminah". gender opsional menimpa petunjuk gelar. */
function sapaan(x, gender) {
  const p = sebagaiParsed(x);
  const g = gender || p.petunjukGender;
  const kata = g === 'perempuan' ? 'Ibu' : g === 'laki-laki' ? 'Bapak' : 'Bapak/Ibu';
  const haji = p.gelarDepan.find((d) => ['H.', 'Hj.'].includes(d.baku));
  return [kata, haji ? haji.baku : null, namaPanggilan(p)].filter(Boolean).join(' ');
}

/** Kunci urut alfabet: kata terakhir dulu ("dahlan, ahmad") ala daftar pustaka. */
function kunciUrut(x) {
  const p = sebagaiParsed(x);
  const kata = p.kataNama.filter((k) => !PARTIKEL.has(k.toLowerCase()));
  if (kata.length < 2) return p.nama.toLowerCase();
  return `${kata[kata.length - 1]}, ${kata.slice(0, -1).join(' ')}`.toLowerCase();
}

/** Apakah dua tulisan nama kemungkinan orang yang sama (ejaan lama diabaikan)? */
function orangSama(a, b) {
  return parseNama(a).kunciDedupe === parseNama(b).kunciDedupe && parseNama(a).kunciDedupe !== '';
}

module.exports = {
  parseNama, formatNama, inisial, namaPanggilan, sapaan, kunciUrut,
  orangSama, ejaanBaru, GELAR_DEPAN, GELAR_BELAKANG,
};
