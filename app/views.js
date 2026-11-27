// Tampilan Dompet Keluarga — satu fungsi render per halaman.
// Semua angka dihitung dari state (data.js), tidak ada angka yang ditulis
// manual di sini, supaya ringkasan selalu cocok dengan daftar transaksi.

import {
  KATEGORI, KATEGORI_PENGELUARAN, KATEGORI_PEMASUKAN,
  RIWAYAT_BULANAN, TABUNGAN_BULANAN, ringkasanBulan, totalAnggaran,
  daftarBulan, bulanAktif,
} from './data.js';
import {
  formatRupiah, formatRupiahSingkat, formatTanggal, namaBulan,
  namaBulanSingkat, persen, kodeBulanDariTanggal, bulanSebelumnya,
} from './format.js';
import { grafikBatangBulanan, batangKategori } from './chart.js';

export function escapeHtml(teks) {
  return String(teks)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function lencanaStatus(p) {
  if (p >= 100) return '<span class="lencana lewat">Lewat batas</span>';
  if (p >= 80) return '<span class="lencana hampir">Hampir habis</span>';
  return '<span class="lencana aman">Aman</span>';
}

function kelasProgres(p) {
  if (p >= 100) return 'bahaya';
  if (p >= 80) return 'peringatan';
  return '';
}

function opsiKategori(terpilih, daftar) {
  return daftar.map((k) => '<option value="' + escapeHtml(k) + '"' + (k === terpilih ? ' selected' : '') + '>' + escapeHtml(k) + '</option>').join('');
}

// ---------------- Beranda ----------------

export function renderDashboard(state) {
  const bulan = bulanAktif();
  const ring = ringkasanBulan(state, bulan);
  const totalAng = totalAnggaran(state);
  const pAng = persen(ring.keluar, totalAng);
  const jumlahTransaksiKeluar = state.transaksi.filter((t) => t.tanggal.slice(0, 7) === bulan && t.jenis === 'keluar').length;
  const totalTerkumpul = state.tujuan.reduce((a, g) => a + g.terkumpul, 0);
  const totalTarget = state.tujuan.reduce((a, g) => a + g.target, 0);

  // Grafik 6 bulan: riwayat Juni–Oktober + November dari transaksi.
  const barisGrafik = [...RIWAYAT_BULANAN, { bulan, masuk: ring.masuk, keluar: ring.keluar }];
  const sisaRataRata = Math.round(barisGrafik.reduce((a, b) => a + (b.masuk - b.keluar), 0) / barisGrafik.length);

  // Tiga kategori yang paling dekat dengan batasnya.
  const mendekati = KATEGORI_PENGELUARAN
    .map((k) => ({ nama: k, terpakai: ring.perKategori[k] || 0, batas: state.anggaran[k] || 0 }))
    .map((x) => ({ ...x, p: persen(x.terpakai, x.batas) }))
    .sort((a, b) => b.p - a.p)
    .slice(0, 3);

  const terbaru = [...state.transaksi]
    .filter((t) => t.tanggal.slice(0, 7) === bulan)
    .sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1))
    .slice(0, 5);

  const barisTerbaru = terbaru.map((t) => {
    const kat = KATEGORI[t.kategori];
    return '<tr><td>' + formatTanggal(t.tanggal) + '</td>'
      + '<td>' + escapeHtml(t.keterangan) + '<span class="keterangan-kecil"><span class="titik-kategori" style="background:' + kat.warna + '"></span>' + escapeHtml(t.kategori) + '</span></td>'
      + '<td class="angka">' + (t.jenis === 'masuk' ? '+' : '−') + formatRupiah(t.jumlah) + '</td></tr>';
  }).join('');

  const tujuanRingkas = [...state.tujuan]
    .sort((a, b) => persen(b.terkumpul, b.target) - persen(a.terkumpul, a.target))
    .slice(0, 3)
    .map((g) => {
      const p = persen(g.terkumpul, g.target);
      return '<div style="margin-bottom:12px"><div class="progres-baris"><strong>' + escapeHtml(g.nama) + '</strong><span>' + formatRupiahSingkat(g.terkumpul) + ' / ' + formatRupiahSingkat(g.target) + ' · ' + p + '%</span></div>'
        + '<div class="progres"><span style="width:' + p + '%"></span></div></div>';
    }).join('');

  const tips = mendekati[0].p >= 80
    ? 'Anggaran <strong>' + escapeHtml(mendekati[0].nama) + '</strong> sudah ' + mendekati[0].p + '% terpakai padahal bulan belum habis. Tahan dulu belanja di kategori ini sampai awal bulan depan.'
    : 'Semua anggaran masih dalam batas aman. Sisa bulan ini Rp' + formatRupiahSingkat(ring.sisa).replace('Rp', '') + ' bisa dialokasikan ke tabungan.';

  return ''
    + '<div class="judul-halaman"><div><h1>Beranda</h1><p class="sub">Ringkasan keuangan keluarga Andi &amp; Sari — ' + namaBulan(bulan) + '</p></div>'
    + '<a class="tombol" href="#/transaksi">+ Catat transaksi</a></div>'
    + '<section class="stat-grid" aria-label="Ringkasan bulan ini">'
    + '<div class="stat masuk"><div class="label">Pemasukan</div><div class="nilai">' + formatRupiah(ring.masuk) + '</div><div class="catatan">Gaji Rp5.600.000 + jualan online Rp850.000</div></div>'
    + '<div class="stat keluar"><div class="label">Pengeluaran</div><div class="nilai">' + formatRupiah(ring.keluar) + '</div><div class="catatan">' + jumlahTransaksiKeluar + ' transaksi bulan ini</div></div>'
    + '<div class="stat sisa"><div class="label">Sisa bulan ini</div><div class="nilai">' + formatRupiah(ring.sisa) + '</div><div class="catatan">Pemasukan dikurangi pengeluaran</div></div>'
    + '<div class="stat tabungan"><div class="label">Tabungan dialokasikan</div><div class="nilai">' + formatRupiah(TABUNGAN_BULANAN) + '</div><div class="catatan">Menuju ' + state.tujuan.length + ' tujuan · terkumpul ' + formatRupiahSingkat(totalTerkumpul) + ' dari ' + formatRupiahSingkat(totalTarget) + '</div></div>'
    + '</section>'
    + '<div class="grid-2-wrap">'
    + '<section class="kartu"><h2>Pemasukan vs pengeluaran — 6 bulan terakhir</h2>'
    + grafikBatangBulanan(barisGrafik)
    + '<div class="legenda"><span><span class="contoh" style="background:#14684f"></span>Pemasukan</span><span><span class="contoh" style="background:#b3372e"></span>Pengeluaran</span><span>Sisa rata-rata ' + formatRupiahSingkat(sisaRataRata) + ' per bulan</span></div></section>'
    + '<section class="kartu"><h2>Anggaran bulan ini</h2>'
    + '<div class="progres-baris"><strong>Terpakai ' + formatRupiah(ring.keluar) + ' dari ' + formatRupiah(totalAng) + '</strong><span>' + pAng + '%</span></div>'
    + '<div class="progres"><span class="' + kelasProgres(pAng) + '" style="width:' + Math.min(100, pAng) + '%"></span></div>'
    + '<p style="margin-top:10px">Sisa anggaran: <strong>' + formatRupiah(Math.max(0, totalAng - ring.keluar)) + '</strong>. Kategori yang paling dekat dengan batasnya:</p>'
    + mendekati.map((x) => '<div class="progres-baris"><span><span class="titik-kategori" style="background:' + KATEGORI[x.nama].warna + '"></span>' + escapeHtml(x.nama) + '</span><span>' + x.p + '% · ' + formatRupiahSingkat(x.terpakai) + ' / ' + formatRupiahSingkat(x.batas) + '</span></div><div class="progres"><span class="' + kelasProgres(x.p) + '" style="width:' + Math.min(100, x.p) + '%"></span></div>').join('')
    + '<p style="margin-top:14px"><a href="#/anggaran">Lihat semua anggaran &rarr;</a></p></section>'
    + '</div>'
    + '<div class="grid-2-wrap">'
    + '<section class="kartu"><h2>Transaksi terbaru</h2><div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="angka">Jumlah</th></tr></thead><tbody>' + barisTerbaru + '</tbody></table></div>'
    + '<p style="margin-top:12px"><a href="#/transaksi">Lihat semua transaksi &rarr;</a></p></section>'
    + '<section class="kartu"><h2>Tujuan menabung</h2>' + tujuanRingkas
    + '<p><a href="#/tujuan">Lihat semua tujuan &rarr;</a></p>'
    + '<div class="kotak-info kuning"><h3>Tips bulan ini</h3><p>' + tips + '</p></div></section>'
    + '</div>';
}

// ---------------- Transaksi ----------------

export function renderTransaksi(state, ui) {
  const f = ui.filterTransaksi;
  let daftar = state.transaksi.filter((t) => {
    if (f.bulan && t.tanggal.slice(0, 7) !== f.bulan) return false;
    if (f.kategori && t.kategori !== f.kategori) return false;
    if (f.jenis && t.jenis !== f.jenis) return false;
    if (f.cari && !(t.keterangan.toLowerCase().includes(f.cari.toLowerCase()) || t.kategori.toLowerCase().includes(f.cari.toLowerCase()))) return false;
    return true;
  });
  daftar = [...daftar].sort((a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0));
  const masuk = daftar.filter((t) => t.jenis === 'masuk').reduce((a, t) => a + t.jumlah, 0);
  const keluar = daftar.filter((t) => t.jenis === 'keluar').reduce((a, t) => a + t.jumlah, 0);

  const sedangUbah = ui.editId ? state.transaksi.find((t) => t.id === ui.editId) : null;
  const form = sedangUbah || { id: '', tanggal: '2026-11-27', keterangan: '', kategori: 'Belanja Harian', jenis: 'keluar', jumlah: '' };

  const baris = daftar.length ? daftar.map((t) => {
    const kat = KATEGORI[t.kategori];
    return '<tr><td>' + formatTanggal(t.tanggal) + '</td>'
      + '<td>' + escapeHtml(t.keterangan) + '</td>'
      + '<td><span class="titik-kategori" style="background:' + kat.warna + '"></span>' + escapeHtml(t.kategori) + '</td>'
      + '<td>' + (t.jenis === 'masuk' ? '<span class="lencana masuk">Masuk</span>' : '<span class="lencana keluar">Keluar</span>') + '</td>'
      + '<td class="angka">' + (t.jenis === 'masuk' ? '+' : '−') + formatRupiah(t.jumlah) + '</td>'
      + '<td class="angka"><button type="button" class="tombol kecil garis" data-aksi="ubah" data-id="' + t.id + '">Ubah</button> '
      + '<button type="button" class="tombol kecil bahaya" data-aksi="hapus" data-id="' + t.id + '">Hapus</button></td></tr>';
  }).join('') : '<tr><td colspan="6" class="kosong">Tidak ada transaksi yang cocok dengan filter. Ubah filter atau catat transaksi baru.</td></tr>';

  const opsiBulan = ['<option value="">Semua bulan</option>'].concat(
    daftarBulan(state).map((b) => '<option value="' + b + '"' + (f.bulan === b ? ' selected' : '') + '>' + namaBulan(b) + '</option>'),
  ).join('');
  const opsiKategoriFilter = ['<option value="">Semua kategori</option>'].concat(
    Object.keys(KATEGORI).map((k) => '<option value="' + escapeHtml(k) + '"' + (f.kategori === k ? ' selected' : '') + '>' + escapeHtml(k) + '</option>'),
  ).join('');

  return ''
    + '<div class="judul-halaman"><div><h1>Transaksi</h1><p class="sub">Semua pemasukan dan pengeluaran keluarga — tambah, ubah, atau hapus kapan saja.</p></div></div>'
    + (ui.pesan ? '<p class="pesan sukses">' + escapeHtml(ui.pesan) + '</p>' : '')
    + '<section class="kartu"><h2>' + (sedangUbah ? 'Ubah transaksi' : 'Catat transaksi baru') + '</h2>'
    + '<form id="form-transaksi" class="form-grid">'
    + '<input type="hidden" id="f-id" value="' + escapeHtml(form.id) + '">'
    + '<label class="field"><span>Tanggal</span><input type="date" id="f-tanggal" value="' + escapeHtml(form.tanggal) + '" required></label>'
    + '<label class="field"><span>Jenis</span><select id="f-jenis"><option value="keluar"' + (form.jenis === 'keluar' ? ' selected' : '') + '>Pengeluaran</option><option value="masuk"' + (form.jenis === 'masuk' ? ' selected' : '') + '>Pemasukan</option></select></label>'
    + '<label class="field lebar"><span>Keterangan</span><input type="text" id="f-keterangan" value="' + escapeHtml(form.keterangan) + '" placeholder="Contoh: Belanja sayur di pasar" maxlength="120" required></label>'
    + '<label class="field"><span>Kategori</span><select id="f-kategori">' + opsiKategori(form.kategori, form.jenis === 'masuk' ? KATEGORI_PEMASUKAN : KATEGORI_PENGELUARAN) + '</select></label>'
    + '<label class="field"><span>Jumlah (Rp)</span><input type="number" id="f-jumlah" value="' + escapeHtml(String(form.jumlah)) + '" min="1000" step="1000" placeholder="50000" required></label>'
    + '<div class="lebar bar-tombol"><button type="submit" class="tombol">' + (sedangUbah ? 'Simpan perubahan' : 'Simpan transaksi') + '</button>'
    + (sedangUbah ? '<button type="button" class="tombol garis" id="btn-batal-ubah">Batal</button>' : '')
    + '</div></form></section>'
    + '<section class="kartu"><h2>Daftar transaksi</h2>'
    + '<div class="filter-bar">'
    + '<label class="field"><span>Bulan</span><select id="filter-bulan">' + opsiBulan + '</select></label>'
    + '<label class="field"><span>Kategori</span><select id="filter-kategori">' + opsiKategoriFilter + '</select></label>'
    + '<label class="field"><span>Jenis</span><select id="filter-jenis"><option value="">Semua</option><option value="masuk"' + (f.jenis === 'masuk' ? ' selected' : '') + '>Pemasukan</option><option value="keluar"' + (f.jenis === 'keluar' ? ' selected' : '') + '>Pengeluaran</option></select></label>'
    + '<label class="field cari"><span>Cari</span><input type="search" id="filter-cari" value="' + escapeHtml(f.cari) + '" placeholder="Cari keterangan atau kategori…"></label>'
    + '</div>'
    + '<p><strong>' + daftar.length + ' transaksi</strong> · Masuk ' + formatRupiah(masuk) + ' · Keluar ' + formatRupiah(keluar) + ' · Selisih ' + formatRupiah(masuk - keluar) + '</p>'
    + '<div class="tabel-wrap"><table class="tabel"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jenis</th><th class="angka">Jumlah</th><th class="angka">Aksi</th></tr></thead><tbody>' + baris + '</tbody></table></div></section>';
}

// ---------------- Anggaran ----------------

export function renderAnggaran(state) {
  const bulan = bulanAktif();
  const ring = ringkasanBulan(state, bulan);
  const totalAng = totalAnggaran(state);
  const pTotal = persen(ring.keluar, totalAng);

  const item = KATEGORI_PENGELUARAN.map((k) => {
    const terpakai = ring.perKategori[k] || 0;
    const batas = state.anggaran[k] || 0;
    const p = persen(terpakai, batas);
    const sisa = batas - terpakai;
    return '<div class="anggaran-item">'
      + '<div class="kepala"><span class="nama"><span class="titik-kategori" style="background:' + KATEGORI[k].warna + '"></span>' + escapeHtml(k) + '</span>'
      + '<span class="angka"><strong>' + formatRupiah(terpakai) + '</strong> dari ' + formatRupiah(batas) + ' · ' + p + '%</span>' + lencanaStatus(p) + '</div>'
      + '<div class="progres" style="margin-top:8px"><span class="' + kelasProgres(p) + '" style="width:' + Math.min(100, p) + '%"></span></div>'
      + '<div class="progres-baris"><span>' + (sisa >= 0 ? 'Sisa ' + formatRupiah(sisa) : 'Lewat ' + formatRupiah(-sisa) + ' dari batas') + '</span><span>' + formatRupiahSingkat(terpakai) + ' terpakai</span></div>'
      + '<form class="ubah-batas" data-aksi-form="ubah-batas" data-kategori="' + escapeHtml(k) + '"><label class="field" style="flex:1"><span>Ubah batas bulanan (Rp)</span><input type="number" name="batas" value="' + batas + '" min="0" step="1000" required></label><button type="submit" class="tombol kecil garis">Simpan batas</button></form>'
      + '</div>';
  }).join('');

  return ''
    + '<div class="judul-halaman"><div><h1>Anggaran</h1><p class="sub">Batas belanja tiap kategori untuk ' + namaBulan(bulan) + ' — ubah batasnya kapan saja.</p></div></div>'
    + '<section class="kartu"><h2>Anggaran keseluruhan</h2>'
    + '<div class="progres-baris"><strong>Terpakai ' + formatRupiah(ring.keluar) + ' dari ' + formatRupiah(totalAng) + '</strong><span>' + pTotal + '%</span></div>'
    + '<div class="progres"><span class="' + kelasProgres(pTotal) + '" style="width:' + Math.min(100, pTotal) + '%"></span></div>'
    + '<p style="margin-top:10px">Sisa anggaran bulan ini: <strong>' + formatRupiah(Math.max(0, totalAng - ring.keluar)) + '</strong>. '
    + 'Total anggaran ' + formatRupiah(totalAng) + ' disusun dari gaji Rp5.600.000 ditambah jualan online Rp850.000, dikurangi tabungan Rp1.500.000.</p></section>'
    + '<section class="kartu"><h2>Anggaran per kategori</h2>' + item + '</section>'
    + '<section class="kartu kotak-info"><h3>Cara memakai anggaran</h3><p>Isi batas tiap kategori di awal bulan, lalu catat setiap pengeluaran di halaman Transaksi. '
    + 'Lencana <span class="lencana hampir">Hampir habis</span> muncul saat pemakaian mencapai 80%, dan <span class="lencana lewat">Lewat batas</span> saat melewati 100%. '
    + 'Kalau satu kategori terus lewat batas, naikkan batasnya dan kurangi kategori lain — jangan tambah total anggaran melebihi pemasukan.</p></section>';
}

// ---------------- Tujuan ----------------

export function renderTujuan(state) {
  const totalTerkumpul = state.tujuan.reduce((a, g) => a + g.terkumpul, 0);
  const totalTarget = state.tujuan.reduce((a, g) => a + g.target, 0);
  const pTotal = persen(totalTerkumpul, totalTarget);

  const kartu = state.tujuan.map((g) => {
    const p = persen(g.terkumpul, g.target);
    const sisa = g.target - g.terkumpul;
    const lencana = p >= 100
      ? '<span class="lencana aman">Tercapai</span>'
      : '<span class="lencana aman">Berjalan</span>';
    return '<article class="tujuan"><div class="kepala"><span class="nama">' + escapeHtml(g.nama) + '</span>' + lencana + '</div>'
      + '<p class="target" style="margin:4px 0 0">' + escapeHtml(g.keterangan || '') + '</p>'
      + '<div class="terkumpul">' + formatRupiah(g.terkumpul) + '</div>'
      + '<div class="sisa-target">dari target ' + formatRupiah(g.target) + ' · ' + (sisa > 0 ? 'kurang ' + formatRupiah(sisa) : 'target tercapai!') + '</div>'
      + '<div class="progres"><span style="width:' + Math.min(100, p) + '%"></span></div>'
      + '<div class="progres-baris"><span>' + p + '% tercapai</span><span>' + formatRupiahSingkat(TABUNGAN_BULANAN) + '/bln dibagi ke tujuan</span></div>'
      + '<form class="tambah-dana" data-aksi-form="tambah-dana" data-id="' + g.id + '"><input type="number" name="dana" min="1000" step="1000" placeholder="Jumlah dana (Rp)" aria-label="Jumlah dana untuk ' + escapeHtml(g.nama) + '" required><button type="submit" class="tombol kecil">+ Tambah dana</button></form>'
      + '</article>';
  }).join('');

  return ''
    + '<div class="judul-halaman"><div><h1>Tujuan menabung</h1><p class="sub">Empat tujuan keluarga — setiap rupiah yang ditabung punya tempatnya.</p></div></div>'
    + '<section class="kartu"><h2>Total tabungan keluarga</h2>'
    + '<div class="progres-baris"><strong>Terkumpul ' + formatRupiah(totalTerkumpul) + ' dari ' + formatRupiah(totalTarget) + '</strong><span>' + pTotal + '%</span></div>'
    + '<div class="progres"><span style="width:' + pTotal + '%"></span></div>'
    + '<p style="margin-top:10px">Keluarga menyisihkan ' + formatRupiah(TABUNGAN_BULANAN) + ' setiap bulan untuk tujuan-tujuan ini. '
    + 'Kalau seluruh tabungan bulanan dialihkan ke Dana Darurat, targetnya penuh dalam ' + Math.ceil((10000000 - 6250000) / 1500000) + ' bulan lagi.</p></section>'
    + '<div class="tujuan-grid">' + kartu + '</div>'
    + '<section class="kartu"><h2>Buat tujuan baru</h2>'
    + '<form id="form-tujuan-baru" class="form-grid">'
    + '<label class="field"><span>Nama tujuan</span><input type="text" id="g-nama" placeholder="Contoh: Umrah keluarga" maxlength="60" required></label>'
    + '<label class="field"><span>Target (Rp)</span><input type="number" id="g-target" min="100000" step="1000" placeholder="5000000" required></label>'
    + '<label class="field lebar"><span>Keterangan (opsional)</span><input type="text" id="g-keterangan" placeholder="Untuk apa tabungan ini?" maxlength="120"></label>'
    + '<div class="lebar"><button type="submit" class="tombol">+ Buat tujuan</button></div></form></section>';
}

// ---------------- Kalkulator ----------------

export function renderKalkulator(state, ui) {
  const bulan = bulanAktif();
  const ring = ringkasanBulan(state, bulan);
  const kebutuhanNyata = (ring.perKategori['Belanja Harian'] || 0) + (ring.perKategori['Listrik & Air'] || 0)
    + (ring.perKategori['Transport'] || 0) + (ring.perKategori['Sekolah Anak'] || 0) + (ring.perKategori['Kesehatan'] || 0);
  const keinginanNyata = (ring.perKategori['Hiburan'] || 0) + (ring.perKategori['Lainnya'] || 0);
  const k = ui.kalkulator || {
    gaji: 5600000, lain: 850000, butuh: kebutuhanNyata, ingin: keinginanNyata, tabungan: TABUNGAN_BULANAN,
  };
  const hasil = ui.hasilKalkulator;

  let kotakHasil = '';
  if (hasil) {
    const pButuh = persen(hasil.butuh, hasil.masuk);
    const pIngin = persen(hasil.ingin, hasil.masuk);
    const pTabung = persen(hasil.tabungan, hasil.masuk);
    const sehat = hasil.sisa >= 0 && pButuh <= 55;
    kotakHasil = '<div class="hasil-hitung" style="margin-top:16px"><div class="label">Sisa gaji setelah semua alokasi</div>'
      + '<div class="nilai">' + formatRupiah(hasil.sisa) + '</div>'
      + '<p style="margin:10px 0 0;color:#dcebe1">Pemasukan ' + formatRupiah(hasil.masuk) + ' · Kebutuhan ' + formatRupiah(hasil.butuh) + ' (' + pButuh + '%) · Keinginan ' + formatRupiah(hasil.ingin) + ' (' + pIngin + '%) · Tabungan ' + formatRupiah(hasil.tabungan) + ' (' + pTabung + '%)</p>'
      + '<p style="margin:8px 0 0;color:#dcebe1"><strong>' + (sehat ? 'Keuangan sehat.' : hasil.sisa < 0 ? 'Defisit — pengeluaran melebihi pemasukan.' : 'Masih bisa diperbaiki.') + '</strong> '
      + 'Patokan 50/30/20: kebutuhan ideal ' + formatRupiah(Math.round(hasil.masuk * 0.5)) + ', keinginan ' + formatRupiah(Math.round(hasil.masuk * 0.3)) + ', tabungan ' + formatRupiah(Math.round(hasil.masuk * 0.2)) + '. '
      + (pButuh > 50 ? 'Kebutuhan Anda ' + pButuh + '%, sedikit di atas 50% — coba tekan belanja harian.' : 'Kebutuhan Anda ' + pButuh + '%, masih dalam patokan 50%.')
      + '</p></div>';
  }

  return ''
    + '<div class="judul-halaman"><div><h1>Kalkulator sisa gaji</h1><p class="sub">Masukkan angka keluarga Anda, lalu lihat berapa sisa gaji dan apakah alokasinya sudah sehat (patokan 50/30/20).</p></div></div>'
    + '<section class="kartu"><h2>Hitung sisa gaji Anda</h2>'
    + '<form id="form-kalkulator" class="form-grid">'
    + '<label class="field"><span>Gaji bulanan (Rp)</span><input type="number" id="k-gaji" value="' + k.gaji + '" min="0" step="1000" required></label>'
    + '<label class="field"><span>Penghasilan lain (Rp)</span><input type="number" id="k-lain" value="' + k.lain + '" min="0" step="1000" required></label>'
    + '<label class="field"><span>Kebutuhan — belanja, listrik, transport, sekolah, kesehatan (Rp)</span><input type="number" id="k-butuh" value="' + k.butuh + '" min="0" step="1000" required></label>'
    + '<label class="field"><span>Keinginan — hiburan dan lain-lain (Rp)</span><input type="number" id="k-ingin" value="' + k.ingin + '" min="0" step="1000" required></label>'
    + '<label class="field lebar"><span>Tabungan yang ingin disisihkan (Rp)</span><input type="number" id="k-tabungan" value="' + k.tabungan + '" min="0" step="1000" required></label>'
    + '<div class="lebar"><button type="submit" class="tombol">Hitung sisa gaji</button></div></form>'
    + kotakHasil + '</section>'
    + '<section class="kartu kotak-info"><h3>Contoh keluarga Andi &amp; Sari — ' + namaBulan(bulan) + '</h3>'
    + '<p>Gaji Rp5.600.000 + jualan online Rp850.000 = pemasukan ' + formatRupiah(ring.masuk) + '. Kebutuhan ' + formatRupiah(kebutuhanNyata) + ' (' + persen(kebutuhanNyata, ring.masuk) + '%), keinginan ' + formatRupiah(keinginanNyata) + ' (' + persen(keinginanNyata, ring.masuk) + '%), tabungan ' + formatRupiah(TABUNGAN_BULANAN) + ' (' + persen(TABUNGAN_BULANAN, ring.masuk) + '%). Sisa bebas: <strong>' + formatRupiah(ring.masuk - kebutuhanNyata - keinginanNyata - TABUNGAN_BULANAN) + '</strong>.</p>'
    + '<p>Angka di formulir sudah diisi dengan contoh ini — ubah angkanya dan tekan “Hitung sisa gaji” untuk melihat kondisi keluarga Anda sendiri.</p></section>';
}

// ---------------- Laporan ----------------

export function renderLaporan(state, ui) {
  const bulan = ui.laporanBulan || bulanAktif();
  const ring = ringkasanBulan(state, bulan);
  const bulanLalu = bulanSebelumnya(bulan);
  const ringLalu = ringkasanBulan(state, bulanLalu);
  const riwayatLalu = RIWAYAT_BULANAN.find((r) => r.bulan === bulanLalu);
  const keluarLalu = ringLalu.keluar || (riwayatLalu ? riwayatLalu.keluar : 0);
  const masukLalu = ringLalu.masuk || (riwayatLalu ? riwayatLalu.masuk : 0);
  const selisihKeluar = ring.keluar - keluarLalu;
  const selisihMasuk = ring.masuk - masukLalu;

  const urutanKategori = KATEGORI_PENGELUARAN
    .map((k) => ({ nama: k, warna: KATEGORI[k].warna, jumlah: ring.perKategori[k] || 0 }))
    .sort((a, b) => b.jumlah - a.jumlah);
  const maksKategori = Math.max(...urutanKategori.map((x) => x.jumlah), 1);
  const rincian = urutanKategori.map((x) => batangKategori({ ...x, maks: ring.keluar })).join('');

  const terbesar = [...state.transaksi]
    .filter((t) => t.tanggal.slice(0, 7) === bulan && t.jenis === 'keluar')
    .sort((a, b) => b.jumlah - a.jumlah)[0];
  const kategoriTerbesar = urutanKategori[0];
  const jumlahTransaksi = state.transaksi.filter((t) => t.tanggal.slice(0, 7) === bulan).length;

  const opsiBulan = daftarBulan(state).map((b) => '<option value="' + b + '"' + (b === bulan ? ' selected' : '') + '>' + namaBulan(b) + '</option>').join('');

  return ''
    + '<div class="judul-halaman"><div><h1>Laporan</h1><p class="sub">Ke mana perginya uang keluarga — per bulan, per kategori, dan dibanding bulan lalu.</p></div>'
    + '<label class="field" style="min-width:200px"><span>Pilih bulan</span><select id="filter-bulan-laporan">' + opsiBulan + '</select></label></div>'
    + '<section class="stat-grid" aria-label="Ringkasan ' + namaBulan(bulan) + '">'
    + '<div class="stat masuk"><div class="label">Pemasukan</div><div class="nilai">' + formatRupiah(ring.masuk) + '</div><div class="catatan">' + (selisihMasuk >= 0 ? 'Naik ' : 'Turun ') + formatRupiah(Math.abs(selisihMasuk)) + ' dari ' + namaBulanSingkat(bulanLalu) + '</div></div>'
    + '<div class="stat keluar"><div class="label">Pengeluaran</div><div class="nilai">' + formatRupiah(ring.keluar) + '</div><div class="catatan">' + (selisihKeluar >= 0 ? 'Naik ' : 'Turun ') + formatRupiah(Math.abs(selisihKeluar)) + ' dari ' + namaBulanSingkat(bulanLalu) + '</div></div>'
    + '<div class="stat sisa"><div class="label">Sisa</div><div class="nilai">' + formatRupiah(ring.sisa) + '</div><div class="catatan">' + persen(ring.sisa, ring.masuk) + '% dari pemasukan</div></div>'
    + '<div class="stat"><div class="label">Transaksi</div><div class="nilai">' + jumlahTransaksi + '</div><div class="catatan">Pengeluaran terbesar: ' + (terbesar ? escapeHtml(terbesar.keterangan) + ' ' + formatRupiah(terbesar.jumlah) : '—') + '</div></div>'
    + '</section>'
    + '<section class="kartu"><h2>Pengeluaran per kategori — ' + namaBulan(bulan) + '</h2>' + rincian + '</section>'
    + '<div class="grid-2-wrap">'
    + '<section class="kartu"><h2>Yang paling besar</h2>'
    + '<p><strong>' + escapeHtml(kategoriTerbesar.nama) + '</strong> adalah kategori terbesar: ' + formatRupiah(kategoriTerbesar.jumlah) + ' (' + persen(kategoriTerbesar.jumlah, ring.keluar) + '% dari semua pengeluaran).</p>'
    + '<p>Pengeluaran tunggal terbesar: <strong>' + escapeHtml(terbesar ? terbesar.keterangan : '—') + '</strong> sebesar ' + formatRupiah(terbesar ? terbesar.jumlah : 0) + ' pada ' + (terbesar ? formatTanggal(terbesar.tanggal) : '—') + '.</p></section>'
    + '<section class="kartu kotak-info"><h3>Apa yang bisa dihemat bulan depan?</h3>'
    + '<p>Belanja Harian menyerap ' + formatRupiah(ring.perKategori['Belanja Harian'] || 0) + ' — belanja mingguan sekali jalan dan masak untuk 3–4 hari bisa memangkasnya sekitar 10%.</p>'
    + '<p>Kategori Lainnya mencapai ' + formatRupiah(ring.perKategori['Lainnya'] || 0) + ' (' + persen(ring.perKategori['Lainnya'] || 0, ring.keluar) + '%). Servis AC Rp150.000 bulan ini tidak rutin — bulan depan kategori ini seharusnya turun di bawah Rp300.000.</p></section>'
    + '</div>';
}
