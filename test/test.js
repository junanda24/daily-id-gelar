'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const g = require('../index.js');

test('parse lengkap gelar depan + belakang', () => {
  const p = g.parseNama('Prof. Dr. H. Ahmad Dahlan, S.T., M.T.');
  assert.deepStrictEqual(p.gelarDepan.map((x) => x.baku), ['Prof.', 'Dr.', 'H.']);
  assert.strictEqual(p.nama, 'Ahmad Dahlan');
  assert.deepStrictEqual(p.gelarBelakang.map((x) => x.baku), ['S.T.', 'M.T.']);
  assert.strictEqual(p.petunjukGender, 'laki-laki');
  assert.deepStrictEqual(p.peringatan, []);
});

test('dr. dokter vs Dr. doktor dibedakan', () => {
  const dokter = g.parseNama('dr. Siti Aminah, Sp.PD');
  assert.strictEqual(dokter.gelarDepan[0].arti, 'Dokter');
  assert.strictEqual(dokter.gelarBelakang[0].baku, 'Sp.PD');
  const doktor = g.parseNama('Dr. Siti Aminah, M.Pd.');
  assert.strictEqual(doktor.gelarDepan[0].arti, 'Doktor');
});

test('gelar belakang tanpa koma & tanpa titik diperingatkan', () => {
  const p = g.parseNama('Budi Santoso ST MT');
  assert.deepStrictEqual(p.gelarBelakang.map((x) => x.baku), ['S.T.', 'M.T.']);
  assert.strictEqual(p.nama, 'Budi Santoso');
  assert.ok(p.peringatan.some((w) => w.includes('dengan titik')));
  assert.strictEqual(p.resmi, 'Budi Santoso, S.T., M.T.');
});

test('urutan gelar terbalik diperingatkan + format resmi membetulkan', () => {
  const p = g.parseNama('Dewi Lestari, M.Si., S.Si.');
  assert.ok(p.peringatan.some((w) => w.includes('terbalik')));
  assert.strictEqual(g.formatNama(p, 'resmi'), 'Dewi Lestari, S.Si., M.Si.');
});

test('Hj. = perempuan, sapaan Ibu', () => {
  const p = g.parseNama('Hj. Fatimah Zahra, S.Pd.I');
  assert.strictEqual(p.petunjukGender, 'perempuan');
  assert.strictEqual(g.sapaan(p), 'Ibu Hj. Zahra');
  assert.strictEqual(g.formatNama(p, 'undangan'), 'Ibu Hj. Fatimah Zahra, S.Pd.I.');
});

test('format sertifikat kapital, singkat, tanpa-gelar', () => {
  const p = g.parseNama('Ir. Joko Widodo, M.M.');
  assert.strictEqual(g.formatNama(p, 'sertifikat'), 'Ir. JOKO WIDODO, M.M.');
  assert.strictEqual(g.formatNama(p, 'singkat'), 'Widodo, M.M.');
  assert.strictEqual(g.formatNama(p, 'tanpa-gelar'), 'Joko Widodo');
});

test('inisial, panggilan bin, kunci urut', () => {
  const p = g.parseNama('Muhammad bin Abdullah');
  assert.strictEqual(p.inisial, 'MA');
  assert.strictEqual(p.namaPanggilan, 'Muhammad');
  assert.strictEqual(g.kunciUrut('Ahmad Dahlan'), 'dahlan, ahmad');
});

test('ejaan lama dedupe: Soekarno = Sukarno, Djoko = Joko', () => {
  assert.ok(g.orangSama('Soekarno', 'Sukarno'));
  assert.ok(g.orangSama('Djoko Tjandra', 'Joko Candra'));
  assert.ok(!g.orangSama('Budi Santoso', 'Budi Hartono'));
});

test('kapitalisasi berantakan dirapikan, partikel kecil', () => {
  assert.strictEqual(g.parseNama('AHMAD DAHLAN, s.t.').nama, 'Ahmad Dahlan');
  assert.strictEqual(g.parseNama('Ludwig van Beethoven').nama, 'Ludwig van Beethoven');
});

test('gelar duplikat + Prof tanpa doktor diperingatkan', () => {
  assert.ok(g.parseNama('Andi, S.T., S.T.').peringatan.some((w) => w.includes('dua kali')));
  assert.ok(g.parseNama('Prof. Andi Wijaya').peringatan.some((w) => w.includes('Prof.')));
});

test('nama polos tanpa gelar tetap utuh', () => {
  const p = g.parseNama('Rina Marlina');
  assert.strictEqual(p.nama, 'Rina Marlina');
  assert.deepStrictEqual(p.gelarDepan, []);
  assert.deepStrictEqual(p.gelarBelakang, []);
  assert.strictEqual(p.slug, 'rina-marlina');
});

test('Drs. + gelar belakang modern diperingatkan', () => {
  const p = g.parseNama('Drs. Bambang Sutrisno, M.M.');
  assert.ok(p.peringatan.some((w) => w.includes('gaya lama')));
});
