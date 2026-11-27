// Grafik SVG Dompet Keluarga — digambar sendiri, tanpa library luar.
// Dipakai untuk grafik batang pemasukan vs pengeluaran per bulan.

import { formatRupiahSingkat, namaBulanSingkat } from './format.js';

const WARNA_MASUK = '#14684f';
const WARNA_KELUAR = '#b3372e';

// baris: [{ bulan: '2026-06', masuk: 6150000, keluar: 4120000 }, ...]
// Mengembalikan string SVG (lebar penuh, tinggi 260).
export function grafikBatangBulanan(baris) {
  const lebar = 640;
  const tinggi = 260;
  const kiri = 52;
  const kanan = 12;
  const atas = 18;
  const bawah = 30;
  const areaLebar = lebar - kiri - kanan;
  const areaTinggi = tinggi - atas - bawah;

  const maks = Math.max(...baris.map((b) => Math.max(b.masuk, b.keluar)), 1000000);
  const skala = areaTinggi / maks;
  const kelompok = areaLebar / baris.length;
  const lebarBatang = Math.min(26, (kelompok - 18) / 2);

  let svg = '<svg class="grafik" viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="Grafik batang pemasukan dan pengeluaran per bulan">';
  // Garis grid dan label sumbu Y.
  for (let i = 0; i <= 4; i++) {
    const nilai = (maks * i) / 4;
    const y = atas + areaTinggi - (nilai * skala);
    svg += '<line x1="' + kiri + '" y1="' + y.toFixed(1) + '" x2="' + (lebar - kanan) + '" y2="' + y.toFixed(1) + '" stroke="#e8e4d8" stroke-width="1"/>';
    svg += '<text x="' + (kiri - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5b6b62">' + formatRupiahSingkat(nilai) + '</text>';
  }
  // Batang.
  baris.forEach((b, i) => {
    const tengah = kiri + kelompok * i + kelompok / 2;
    const tinggiMasuk = b.masuk * skala;
    const tinggiKeluar = b.keluar * skala;
    const xMasuk = tengah - lebarBatang - 2;
    const xKeluar = tengah + 2;
    const yMasuk = atas + areaTinggi - tinggiMasuk;
    const yKeluar = atas + areaTinggi - tinggiKeluar;
    svg += '<rect x="' + xMasuk.toFixed(1) + '" y="' + yMasuk.toFixed(1) + '" width="' + lebarBatang + '" height="' + tinggiMasuk.toFixed(1) + '" rx="3" fill="' + WARNA_MASUK + '"><title>Pemasukan ' + namaBulanSingkat(b.bulan) + ': ' + formatRupiahSingkat(b.masuk) + '</title></rect>';
    svg += '<rect x="' + xKeluar.toFixed(1) + '" y="' + yKeluar.toFixed(1) + '" width="' + lebarBatang + '" height="' + tinggiKeluar.toFixed(1) + '" rx="3" fill="' + WARNA_KELUAR + '"><title>Pengeluaran ' + namaBulanSingkat(b.bulan) + ': ' + formatRupiahSingkat(b.keluar) + '</title></rect>';
    svg += '<text x="' + tengah.toFixed(1) + '" y="' + (tinggi - 10) + '" text-anchor="middle" font-size="12" fill="#1f2a24">' + namaBulanSingkat(b.bulan) + '</text>';
  });
  svg += '</svg>';
  return svg;
}

// Batang horizontal untuk rincian per kategori (dipakai di Laporan).
// item: { nama, warna, jumlah, maks }
export function batangKategori(item) {
  const persen = item.maks > 0 ? Math.min(100, (item.jumlah / item.maks) * 100) : 0;
  return '<div class="rincian-baris">'
    + '<span class="nama"><span class="titik-kategori" style="background:' + item.warna + '"></span>' + item.nama + '</span>'
    + '<span class="batang"><span class="progres"><span style="width:' + persen.toFixed(0) + '%;background:' + item.warna + '"></span></span></span>'
    + '<span class="angka"><strong>' + formatRupiahSingkat(item.jumlah) + '</strong><br><span style="color:#5b6b62;font-size:0.82rem">' + persen.toFixed(0) + '% dari pengeluaran</span></span>'
    + '</div>';
}
