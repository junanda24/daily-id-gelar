# Proposal: id-gelar — Mesin Nama & Gelar Indonesia

## Apa
npm package zero-dependency yang mem-parse nama orang Indonesia lengkap dengan
gelar depan (Prof., Dr., Ir., H., Hj., KH., Raden…) dan gelar belakang
(S.T., M.T., S.Pd.I, A.Md., Ph.D.…), memvalidasi urutannya, lalu memformat
ulang untuk sertifikat, undangan, kop surat, sapaan, inisial, dan kunci urut.

## Kenapa mengejutkan
Semua aplikasi Indonesia menyimpan nama sebagai string bebas, lalu berantakan
di sertifikat/undangan: "dr." (dokter) tertukar "Dr." (doktor), gelar belakang
terbalik urutannya, "ST" tanpa titik, H. dipakai perempuan. Belum ada package
yang memperlakukan gelar Indonesia sebagai data terstruktur. Ini mesin kecil
yang menyelesaikan kekacauan itu sekali untuk semua.

## Kenapa npm package, tanpa backend
Logika murni deterministik (tabel gelar + aturan), dipakai developer/admin di
mana saja. Backend tidak menambah apa-apa.

## Anti-receh check
Bukan utilitas satu fungsi: parser + validator urutan + 6 gaya format +
sapaan + inisial + normalisasi ejaan lama (oe/dj/tj) untuk dedupe + CLI batch.
Selevel id-plat/id-alamat.
