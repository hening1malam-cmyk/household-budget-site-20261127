// Data contoh dan penyimpanan Dompet Keluarga.
//
// Keluarga contoh: Andi (gaji Rp5.600.000/bulan) dan Sari (jualan online),
// dua anak, tinggal di Jakarta. Semua angka di bawah ini nyata dan saling
// konsisten: ringkasan dihitung dari daftar transaksi, bukan ditulis manual.
// Data tersimpan di localStorage; kalau penyimpanan tidak tersedia, situs
// tetap jalan dengan data di memori.

export const KATEGORI = {
  'Gaji': { warna: '#14684f', jenis: 'masuk' },
  'Penghasilan Lain': { warna: '#2f6690', jenis: 'masuk' },
  'Belanja Harian': { warna: '#14684f', jenis: 'keluar' },
  'Listrik & Air': { warna: '#b98a00', jenis: 'keluar' },
  'Transport': { warna: '#2f6690', jenis: 'keluar' },
  'Sekolah Anak': { warna: '#7a5fa0', jenis: 'keluar' },
  'Kesehatan': { warna: '#b3372e', jenis: 'keluar' },
  'Hiburan': { warna: '#d96c2c', jenis: 'keluar' },
  'Lainnya': { warna: '#6b7c6f', jenis: 'keluar' },
};

export const KATEGORI_PENGELUARAN = [
  'Belanja Harian', 'Listrik & Air', 'Transport', 'Sekolah Anak',
  'Kesehatan', 'Hiburan', 'Lainnya',
];

export const KATEGORI_PEMASUKAN = ['Gaji', 'Penghasilan Lain'];

// Anggaran bulanan tiap kategori (November 2026).
export const ANGGARAN_AWAL = {
  'Belanja Harian': 2000000,
  'Listrik & Air': 450000,
  'Transport': 500000,
  'Sekolah Anak': 750000,
  'Kesehatan': 300000,
  'Hiburan': 250000,
  'Lainnya': 450000,
};

// Dana yang dialokasikan ke tabungan setiap bulan.
export const TABUNGAN_BULANAN = 1500000;

// Ringkasan bulan-bulan sebelumnya (Juni–Oktober 2026). November dihitung
// langsung dari daftar transaksi supaya angkanya selalu cocok.
export const RIWAYAT_BULANAN = [
  { bulan: '2026-06', masuk: 6150000, keluar: 4120000 },
  { bulan: '2026-07', masuk: 6300000, keluar: 4380000 },
  { bulan: '2026-08', masuk: 6200000, keluar: 3980000 },
  { bulan: '2026-09', masuk: 6450000, keluar: 4520000 },
  { bulan: '2026-10', masuk: 6350000, keluar: 4150000 },
];

export const TUJUAN_AWAL = [
  { id: 'g1', nama: 'Dana Darurat', target: 10000000, terkumpul: 6250000, keterangan: 'Untuk keadaan tak terduga — target 6x pengeluaran bulanan' },
  { id: 'g2', nama: 'Sekolah Anak', target: 5000000, terkumpul: 2800000, keterangan: 'Biaya masuk sekolah tahun ajaran baru' },
  { id: 'g3', nama: 'Liburan Keluarga', target: 3000000, terkumpul: 1150000, keterangan: 'Liburan ke Yogyakarta sekeluarga' },
  { id: 'g4', nama: 'DP Rumah', target: 25000000, terkumpul: 4500000, keterangan: 'Uang muka rumah pertama keluarga' },
];

export const TRANSAKSI_AWAL = [
  { id: 't01', tanggal: '2026-11-01', keterangan: 'Gaji bulanan Bapak Andi', kategori: 'Gaji', jenis: 'masuk', jumlah: 5600000 },
  { id: 't02', tanggal: '2026-11-02', keterangan: 'Belanja pasar minggu pertama', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 285000 },
  { id: 't03', tanggal: '2026-11-03', keterangan: 'Bensin motor', kategori: 'Transport', jenis: 'keluar', jumlah: 50000 },
  { id: 't04', tanggal: '2026-11-04', keterangan: 'Token listrik', kategori: 'Listrik & Air', jenis: 'keluar', jumlah: 200000 },
  { id: 't05', tanggal: '2026-11-05', keterangan: 'SPP anak pertama', kategori: 'Sekolah Anak', jenis: 'keluar', jumlah: 350000 },
  { id: 't06', tanggal: '2026-11-06', keterangan: 'Beras 10 kg dan minyak goreng', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 178000 },
  { id: 't07', tanggal: '2026-11-07', keterangan: 'Nonton bioskop sekeluarga', kategori: 'Hiburan', jenis: 'keluar', jumlah: 150000 },
  { id: 't08', tanggal: '2026-11-08', keterangan: 'Isi ulang gas LPG', kategori: 'Lainnya', jenis: 'keluar', jumlah: 68000 },
  { id: 't09', tanggal: '2026-11-09', keterangan: 'Sayur dan lauk minggu kedua', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 264000 },
  { id: 't10', tanggal: '2026-11-10', keterangan: 'Ojek online', kategori: 'Transport', jenis: 'keluar', jumlah: 35000 },
  { id: 't11', tanggal: '2026-11-11', keterangan: 'Obat batuk anak', kategori: 'Kesehatan', jenis: 'keluar', jumlah: 85000 },
  { id: 't12', tanggal: '2026-11-12', keterangan: 'Pulsa dan paket data', kategori: 'Lainnya', jenis: 'keluar', jumlah: 120000 },
  { id: 't13', tanggal: '2026-11-13', keterangan: 'Belanja mingguan', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 242000 },
  { id: 't14', tanggal: '2026-11-14', keterangan: 'Servis AC', kategori: 'Lainnya', jenis: 'keluar', jumlah: 150000 },
  { id: 't15', tanggal: '2026-11-15', keterangan: 'Jualan online Ibu Sari', kategori: 'Penghasilan Lain', jenis: 'masuk', jumlah: 850000 },
  { id: 't16', tanggal: '2026-11-15', keterangan: 'Bensin motor', kategori: 'Transport', jenis: 'keluar', jumlah: 50000 },
  { id: 't17', tanggal: '2026-11-16', keterangan: 'Buku dan alat tulis', kategori: 'Sekolah Anak', jenis: 'keluar', jumlah: 125000 },
  { id: 't18', tanggal: '2026-11-17', keterangan: 'Tagihan air PAM', kategori: 'Listrik & Air', jenis: 'keluar', jumlah: 185000 },
  { id: 't19', tanggal: '2026-11-18', keterangan: 'Daging dan ayam', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 195000 },
  { id: 't20', tanggal: '2026-11-19', keterangan: 'Jajanan dan bekal anak', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 88000 },
  { id: 't21', tanggal: '2026-11-20', keterangan: 'Belanja pasar minggu ketiga', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 258000 },
  { id: 't22', tanggal: '2026-11-21', keterangan: 'Periksa ke puskesmas', kategori: 'Kesehatan', jenis: 'keluar', jumlah: 95000 },
  { id: 't23', tanggal: '2026-11-22', keterangan: 'Servis motor', kategori: 'Transport', jenis: 'keluar', jumlah: 175000 },
  { id: 't24', tanggal: '2026-11-23', keterangan: 'Iuran RT dan kebersihan', kategori: 'Lainnya', jenis: 'keluar', jumlah: 75000 },
  { id: 't25', tanggal: '2026-11-24', keterangan: 'Buah dan susu', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 132000 },
  { id: 't26', tanggal: '2026-11-25', keterangan: 'SPP anak kedua', kategori: 'Sekolah Anak', jenis: 'keluar', jumlah: 175000 },
  { id: 't27', tanggal: '2026-11-26', keterangan: 'Belanja harian', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: 96000 },
  { id: 't28', tanggal: '2026-11-26', keterangan: 'Parkir dan tol', kategori: 'Transport', jenis: 'keluar', jumlah: 22000 },
  { id: 't29', tanggal: '2026-11-27', keterangan: 'Ojek online', kategori: 'Transport', jenis: 'keluar', jumlah: 28000 },
];

const KUNCI_SIMpan = 'dompet-keluarga-v1';

function salinAwal() {
  return {
    transaksi: TRANSAKSI_AWAL.map((t) => ({ ...t })),
    anggaran: { ...ANGGARAN_AWAL },
    tujuan: TUJUAN_AWAL.map((g) => ({ ...g })),
  };
}

let memori = null;

export function muatState() {
  try {
    const mentah = window.localStorage.getItem(KUNCI_SIMpan);
    if (mentah) {
      const data = JSON.parse(mentah);
      if (Array.isArray(data.transaksi) && data.anggaran && Array.isArray(data.tujuan)) {
        return data;
      }
    }
  } catch (e) {
    // Penyimpanan tidak tersedia: pakai memori saja.
  }
  if (!memori) memori = salinAwal();
  return memori;
}

export function simpanState(state) {
  memori = state;
  try {
    window.localStorage.setItem(KUNCI_SIMpan, JSON.stringify(state));
  } catch (e) {
    // Abaikan: data tetap ada di memori selama halaman dibuka.
  }
}

export function resetState() {
  memori = salinAwal();
  try {
    window.localStorage.setItem(KUNCI_SIMpan, JSON.stringify(memori));
  } catch (e) {
    // Abaikan.
  }
  return memori;
}

export function bulanAktif() {
  return '2026-11';
}

export function ringkasanBulan(state, kodeBulan) {
  let masuk = 0;
  let keluar = 0;
  const perKategori = {};
  for (const t of state.transaksi) {
    if (t.tanggal.slice(0, 7) !== kodeBulan) continue;
    if (t.jenis === 'masuk') {
      masuk += t.jumlah;
    } else {
      keluar += t.jumlah;
      perKategori[t.kategori] = (perKategori[t.kategori] || 0) + t.jumlah;
    }
  }
  return { masuk, keluar, sisa: masuk - keluar, perKategori };
}

export function totalAnggaran(state) {
  return Object.values(state.anggaran).reduce((a, b) => a + b, 0);
}

export function daftarBulan(state) {
  const bulan = new Set(RIWAYAT_BULANAN.map((r) => r.bulan));
  for (const t of state.transaksi) bulan.add(t.tanggal.slice(0, 7));
  return [...bulan].sort().reverse();
}
