// Format angka dan tanggal untuk Dompet Keluarga.
// Semua tampilan uang memakai format Rupiah Indonesia (Rp1.234.567).

export function formatRupiah(nilai) {
  const angka = Math.round(Number(nilai) || 0);
  return 'Rp' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatRupiahSingkat(nilai) {
  const angka = Math.abs(Number(nilai) || 0);
  if (angka >= 1000000) {
    const jt = angka / 1000000;
    const teks = (jt % 1 === 0 ? String(jt) : jt.toFixed(1).replace('.', ',')) + ' jt';
    return (nilai < 0 ? '-Rp' : 'Rp') + teks;
  }
  if (angka >= 1000) {
    const rb = angka / 1000;
    const teks = (rb % 1 === 0 ? String(rb) : rb.toFixed(0)) + ' rb';
    return (nilai < 0 ? '-Rp' : 'Rp') + teks;
  }
  return formatRupiah(nilai);
}

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const NAMA_BULAN_SINGKAT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function namaBulan(kodeBulan) {
  // kodeBulan: '2026-11'
  const [tahun, bulan] = kodeBulan.split('-').map(Number);
  return NAMA_BULAN[bulan - 1] + ' ' + tahun;
}

export function namaBulanSingkat(kodeBulan) {
  const [tahun, bulan] = kodeBulan.split('-').map(Number);
  return NAMA_BULAN_SINGKAT[bulan - 1] + ' ' + String(tahun).slice(2);
}

export function formatTanggal(iso) {
  // iso: '2026-11-03' -> '3 Nov 2026'
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  return hari + ' ' + NAMA_BULAN_SINGKAT[bulan - 1] + ' ' + tahun;
}

export function persen(bagian, total) {
  if (!total) return 0;
  return Math.round((bagian / total) * 100);
}

export function kodeBulanDariTanggal(iso) {
  return iso.slice(0, 7);
}

export function bulanSebelumnya(kodeBulan) {
  const [tahun, bulan] = kodeBulan.split('-').map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 2, 1));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return y + '-' + m;
}
