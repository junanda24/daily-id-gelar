# Spec: id-gelar

## Requirement: Parse gelar depan dan belakang
Sistem SHALL memisahkan gelar depan, nama inti, dan gelar belakang dari string nama.
- WHEN input "Prof. Dr. H. Ahmad Dahlan, S.T., M.T." THEN gelarDepan=[Prof.,Dr.,H.], nama="Ahmad Dahlan", gelarBelakang=[S.T.,M.T.]
- WHEN input tanpa koma "Ahmad Dahlan S.T." THEN gelar belakang tetap terdeteksi
- WHEN input "dr. Siti Aminah, Sp.PD" THEN "dr." dikenali dokter (huruf kecil), bukan doktor

## Requirement: Validasi dan peringatan
Sistem SHALL memberi peringatan yang bisa ditindaklanjuti.
- WHEN urutan gelar belakang menurun jenjangnya (M.T. sebelum S.T.) THEN peringatan urutan + saran urutan benar
- WHEN gelar ditulis tanpa titik ("ST", "MT") THEN peringatan penulisan + bentuk baku
- WHEN gelar ganda THEN peringatan duplikat
- WHEN "Hj." dipakai THEN petunjuk gender perempuan; "H." laki-laki

## Requirement: Format ulang
Sistem SHALL memformat nama dalam gaya resmi, sertifikat (KAPITAL), undangan,
singkat, dan tanpa-gelar, dengan gelar selalu dalam bentuk baku bertitik.

## Requirement: Turunan nama
Sistem SHALL menghasilkan inisial, nama panggilan (heuristik), sapaan
Bapak/Ibu, kunci urut alfabet, slug nama file, dan kunci dedupe yang
menormalisasi ejaan lama (oe→u, dj→j, tj→c, ch→kh).

## Requirement: CLI
CLI SHALL menerima nama sebagai argumen atau baris stdin (batch), mendukung
--json dan --format, exit code non-nol hanya untuk kesalahan pemakaian.
