#!/usr/bin/env node
'use strict';
const { parseNama, formatNama, sapaan } = require('../index.js');

const args = process.argv.slice(2);
const json = args.includes('--json');
const fmtIdx = args.indexOf('--format');
const format = fmtIdx >= 0 ? args[fmtIdx + 1] : null;
const namaArgs = args.filter((a, i) => !a.startsWith('--') && (fmtIdx < 0 || i !== fmtIdx + 1));

function tampilkan(nama) {
  const p = parseNama(nama);
  if (json) { console.log(JSON.stringify(p, null, 2)); return; }
  if (format) { console.log(formatNama(p, format)); return; }
  console.log(`Nama        : ${p.nama}`);
  if (p.gelarDepan.length) console.log(`Gelar depan : ${p.gelarDepan.map((g) => `${g.baku} (${g.arti})`).join(', ')}`);
  if (p.gelarBelakang.length) console.log(`Gelar blkg  : ${p.gelarBelakang.map((g) => `${g.baku} (${g.arti})`).join(', ')}`);
  console.log(`Resmi       : ${p.resmi}`);
  console.log(`Sapaan      : ${sapaan(p)}`);
  console.log(`Inisial     : ${p.inisial}`);
  for (const w of p.peringatan) console.log(`⚠ ${w}`);
}

if (namaArgs.length) {
  tampilkan(namaArgs.join(' '));
} else if (!process.stdin.isTTY) {
  let buf = '';
  process.stdin.on('data', (d) => { buf += d; });
  process.stdin.on('end', () => {
    buf.split('\n').map((s) => s.trim()).filter(Boolean).forEach(tampilkan);
  });
} else {
  console.error('Pakai: id-gelar "Prof. Dr. H. Ahmad Dahlan, S.T., M.T." [--json] [--format resmi|sertifikat|undangan|singkat|tanpa-gelar]');
  console.error('Batch: cat daftar-nama.txt | id-gelar --format sertifikat');
  process.exit(2);
}
