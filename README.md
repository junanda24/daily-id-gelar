# id-gelar — Mesin Nama & Gelar Indonesia

Package npm zero-dependency yang memperlakukan nama orang Indonesia sebagai
data terstruktur: gelar depan (`Prof.`, `Dr.`, `Ir.`, `H.`, `Hj.`, `KH.`…),
nama inti, dan gelar belakang (`S.T.`, `M.T.`, `S.Pd.I`, `A.Md.`, `Ph.D.`…)
di-parse, divalidasi urutannya, lalu diformat ulang untuk sertifikat,
undangan, sapaan, dan daftar urut.

**Masalahnya nyata:** semua aplikasi menyimpan nama sebagai string bebas.
Hasilnya di sertifikat/undangan: `dr.` (dokter) tertukar `Dr.` (doktor),
gelar belakang terbalik (`M.T., S.T.`), `ST` tanpa titik, `H.` untuk
perempuan. id-gelar membetulkan semua itu sekali, di satu tempat.

## Kenapa ide ini
Belum ada package yang tahu bahwa `dr.` ≠ `Dr.`, bahwa urutan baku gelar
belakang adalah jenjang menaik (diploma → sarjana → magister → doktor),
atau bahwa "Soekarno" dan "Sukarno" kemungkinan orang yang sama. Ini mesin
kecil untuk kekacauan administratif yang dialami setiap kampus, kantor,
dan panitia di Indonesia.

## Fitur
- **Parse** gelar depan (~25: akademik, profesi, keagamaan, adat, sapaan)
  dan gelar belakang (~90 dengan jenjang 1–5), dengan atau tanpa koma
- **`dr.` vs `Dr.`** dibedakan dari huruf besar/kecil, sesuai kaidah
- **Peringatan yang bisa ditindaklanjuti**: urutan gelar terbalik, gelar
  tanpa titik, duplikat, `Prof.` tanpa doktor, `Drs.` + gelar modern
- **5 gaya format**: `resmi`, `sertifikat` (kapital), `undangan`
  (Bapak/Ibu + haji), `singkat`, `tanpa-gelar` — gelar selalu bentuk baku
- **Turunan**: inisial, nama panggilan (sadar `bin`/`binti`), sapaan
  Bapak/Ibu, kunci urut daftar pustaka, slug, kunci dedupe
- **Dedupe ejaan lama**: `oe→u`, `dj→j`, `tj→c`, `ch→kh` — Soekarno = Sukarno
- **CLI batch**: satu nama per baris stdin → format massal untuk sertifikat
- CJS + ESM + TypeScript types, Node ≥ 18, nol dependency

## Cara pakai
Belum diterbitkan ke npm registry. Install dari GitHub:

```bash
npm i github:junanda24/daily-id-gelar
```

```js
const { parseNama, formatNama, sapaan, orangSama } = require('id-gelar');

const p = parseNama('Prof. Dr. H. Ahmad Dahlan, M.T., S.T.');
p.nama;            // 'Ahmad Dahlan'
p.gelarDepan;      // [{ baku:'Prof.', arti:'Profesor', … }, Dr., H.]
p.gelarBelakang;   // [M.T., S.T.] sesuai tulisan
p.peringatan;      // ['Urutan gelar belakang terbalik jenjangnya — baku: S.T., M.T. …']
p.resmi;           // 'Prof. Dr. H. Ahmad Dahlan, S.T., M.T.' (sudah dibetulkan)

formatNama('Hj. Fatimah Zahra, S.Pd.I', 'undangan');   // 'Ibu Hj. Fatimah Zahra, S.Pd.I.'
formatNama('dr. Siti Aminah, Sp.PD', 'sertifikat');    // 'dr. SITI AMINAH, Sp.PD'
sapaan('H. Ahmad Dahlan');                             // 'Bapak H. Dahlan'
orangSama('Djoko Tjandra', 'Joko Candra');             // true
```

CLI:

```bash
npx id-gelar "dr. Siti Aminah, Sp.PD"
cat daftar-peserta.txt | npx id-gelar --format sertifikat
npx id-gelar "Budi Santoso ST MT" --json
```

## Menjalankan dari source
```bash
npm test          # 12 tes node:test, hijau
node bin/cli.js "Prof. Dr. H. Ahmad Dahlan, S.T., M.T."
```

## Tech stack
Node.js ≥ 18 murni, zero dependency. `index.js` (mesin), `index.mjs`
(ESM wrapper), `index.d.ts` (types), `bin/cli.js` (CLI), `test/test.js`.

## Struktur
```
index.js / index.mjs / index.d.ts   mesin + types
bin/cli.js                          CLI argumen/stdin batch
test/test.js                        12 tes
openspec/changes/archive/…          proposal, spec, design, tasks
```

## Catatan build
- Nama panggilan adalah heuristik (kata terakhir non-partikel, atau kata
  sebelum `bin`/`binti`) — untuk sapaan resmi yang kritis, tetap verifikasi.
- Kata adat tanpa titik (`Andi`, `Cut`, `Tengku`) hanya dianggap gelar bila
  masih ada ≥2 kata nama sesudahnya, supaya "Andi Wijaya" tidak terpotong.
- `j→y` ejaan lama sengaja tidak dinormalisasi (terlalu ambigu: "Joko" modern).
- Dirilis 2026-12-22 sebagai project harian #67 program 1 Hari 1 Project.
  Repo: https://github.com/junanda24/daily-id-gelar
