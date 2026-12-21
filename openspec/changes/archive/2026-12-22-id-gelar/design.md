# Design: id-gelar

- Node >=18, zero dependency, CommonJS entry + ESM wrapper + index.d.ts.
- `index.js`: tabel gelar (depan ~35, belakang ~90 dengan jenjang 1-5:
  diploma/sarjana/magister/doktor/profesi-spesialis), parser token, validator,
  formatter, turunan. State: tidak ada (fungsi murni) — keranjang: tidak berlaku.
- `bin/cli.js`: argumen/stdin batch, --json, --format.
- Test: node:test bawaan, tanpa framework.
- Aturan kunci: "dr." vs "Dr." case-sensitive; gelar belakang dikenali dari
  segmen koma terakhir ATAU token ekor; urutan baku = jenjang menaik.
