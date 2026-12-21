export interface GelarDepan { baku: string; arti: string; jenis: string; gender?: string; ditulis: string; }
export interface GelarBelakang { baku: string; arti: string; jenjang: number; ditulis: string; }
export interface HasilParse {
  input: string; gelarDepan: GelarDepan[]; nama: string; kataNama: string[];
  gelarBelakang: GelarBelakang[]; petunjukGender: string | null; peringatan: string[];
  namaBersih: string; inisial: string; namaPanggilan: string; kunciUrut: string;
  kunciDedupe: string; slug: string; resmi: string;
}
export declare function parseNama(input: string): HasilParse;
export declare function formatNama(x: string | HasilParse, gaya?: 'resmi' | 'sertifikat' | 'undangan' | 'singkat' | 'tanpa-gelar'): string;
export declare function inisial(x: string | HasilParse): string;
export declare function namaPanggilan(x: string | HasilParse): string;
export declare function sapaan(x: string | HasilParse, gender?: 'laki-laki' | 'perempuan'): string;
export declare function kunciUrut(x: string | HasilParse): string;
export declare function orangSama(a: string, b: string): boolean;
export declare function ejaanBaru(s: string): string;
export declare const GELAR_DEPAN: Record<string, { baku: string; arti: string; jenis: string; gender?: string }>;
export declare const GELAR_BELAKANG: Record<string, { baku: string; arti: string; jenjang: number }>;
