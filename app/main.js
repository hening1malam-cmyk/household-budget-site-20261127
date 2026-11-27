// Dompet Keluarga — router dan pengendali.
// Rute hash: #/ (Beranda), #/transaksi, #/anggaran, #/tujuan,
// #/kalkulator, #/laporan. Semua data tinggal di data.js + localStorage.

import {
  KATEGORI, KATEGORI_PENGELUARAN, KATEGORI_PEMASUKAN,
  muatState, simpanState, resetState,
} from './data.js';
import {
  renderDashboard, renderTransaksi, renderAnggaran,
  renderTujuan, renderKalkulator, renderLaporan, escapeHtml,
} from './views.js';

const RUTE = {
  '/': { judul: 'Beranda', render: (s, u) => renderDashboard(s) },
  '/transaksi': { judul: 'Transaksi', render: (s, u) => renderTransaksi(s, u) },
  '/anggaran': { judul: 'Anggaran', render: (s, u) => renderAnggaran(s) },
  '/tujuan': { judul: 'Tujuan', render: (s, u) => renderTujuan(s) },
  '/kalkulator': { judul: 'Kalkulator', render: (s, u) => renderKalkulator(s, u) },
  '/laporan': { judul: 'Laporan', render: (s, u) => renderLaporan(s, u) },
};

const state = muatState();

// Keadaan antarmuka yang tidak disimpan: filter, transaksi yang sedang
// diubah, pesan sekali tampil, dan masukan kalkulator terakhir.
const ui = {
  filterTransaksi: { bulan: '', kategori: '', jenis: '', cari: '' },
  laporanBulan: '2026-11',
  editId: null,
  pesan: '',
  kalkulator: null,
  hasilKalkulator: null,
};

const app = document.getElementById('app');

function ruteAktif() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return RUTE[hash] ? hash : '/';
}

function render() {
  const rute = ruteAktif();
  const halaman = RUTE[rute];
  app.innerHTML = halaman.render(state, ui);
  document.title = halaman.judul + ' — Dompet Keluarga';
  document.querySelectorAll('[data-nav]').forEach((tautan) => {
    const kunci = '/' + (tautan.dataset.nav === 'dashboard' ? '' : tautan.dataset.nav);
    tautan.classList.toggle('active', kunci === rute);
  });
  ui.pesan = '';
  pasangKendali(rute);
}

function pasangKendali(rute) {
  if (rute === '/transaksi') pasangTransaksi();
  if (rute === '/anggaran') pasangAnggaran();
  if (rute === '/tujuan') pasangTujuan();
  if (rute === '/kalkulator') pasangKalkulator();
  if (rute === '/laporan') pasangLaporan();
}

// ---------- Transaksi ----------

function opsiKategoriUntuk(jenis, terpilih) {
  const daftar = jenis === 'masuk' ? KATEGORI_PEMASUKAN : KATEGORI_PENGELUARAN;
  return daftar.map((k) => '<option value="' + escapeHtml(k) + '"' + (k === terpilih ? ' selected' : '') + '>' + escapeHtml(k) + '</option>').join('');
}

function pasangTransaksi() {
  const form = document.getElementById('form-transaksi');
  const pilihJenis = document.getElementById('f-jenis');
  const pilihKategori = document.getElementById('f-kategori');

  pilihJenis.addEventListener('change', () => {
    pilihKategori.innerHTML = opsiKategoriUntuk(pilihJenis.value, '');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('f-id').value;
    const data = {
      tanggal: document.getElementById('f-tanggal').value,
      keterangan: document.getElementById('f-keterangan').value.trim(),
      kategori: document.getElementById('f-kategori').value,
      jenis: document.getElementById('f-jenis').value,
      jumlah: Math.round(Number(document.getElementById('f-jumlah').value)),
    };
    if (!data.tanggal || !data.keterangan || !(data.jumlah > 0)) return;
    if (id) {
      const lama = state.transaksi.find((t) => t.id === id);
      if (lama) Object.assign(lama, data);
      ui.pesan = 'Transaksi "' + data.keterangan + '" berhasil diubah.';
    } else {
      state.transaksi.push({ id: 't' + Date.now().toString(36), ...data });
      ui.pesan = 'Transaksi "' + data.keterangan + '" berhasil dicatat.';
    }
    ui.editId = null;
    simpanState(state);
    render();
  });

  const batal = document.getElementById('btn-batal-ubah');
  if (batal) {
    batal.addEventListener('click', () => {
      ui.editId = null;
      render();
    });
  }

  const terapkanFilter = () => {
    ui.filterTransaksi = {
      bulan: document.getElementById('filter-bulan').value,
      kategori: document.getElementById('filter-kategori').value,
      jenis: document.getElementById('filter-jenis').value,
      cari: document.getElementById('filter-cari').value,
    };
    render();
  };
  document.getElementById('filter-bulan').addEventListener('change', terapkanFilter);
  document.getElementById('filter-kategori').addEventListener('change', terapkanFilter);
  document.getElementById('filter-jenis').addEventListener('change', terapkanFilter);
  document.getElementById('filter-cari').addEventListener('input', () => {
    ui.filterTransaksi.cari = document.getElementById('filter-cari').value;
    // Cari mengetik: perbarui daftar tanpa mengulang render penuh supaya
    // fokus tidak hilang — cukup render ulang bagian tabel.
    const posisi = document.getElementById('filter-cari').selectionStart;
    render();
    const ulang = document.getElementById('filter-cari');
    ulang.focus();
    ulang.setSelectionRange(posisi, posisi);
  });

  app.querySelectorAll('[data-aksi]').forEach((tombol) => {
    tombol.addEventListener('click', () => {
      const aksi = tombol.dataset.aksi;
      const id = tombol.dataset.id;
      if (aksi === 'ubah') {
        ui.editId = id;
        render();
        document.getElementById('form-transaksi').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (aksi === 'hapus') {
        const target = state.transaksi.find((t) => t.id === id);
        if (target && window.confirm('Hapus transaksi "' + target.keterangan + '" (' + target.jumlah.toLocaleString('id-ID') + ')?')) {
          state.transaksi = state.transaksi.filter((t) => t.id !== id);
          simpanState(state);
          ui.pesan = 'Transaksi "' + target.keterangan + '" dihapus.';
          render();
        }
      }
    });
  });
}

// ---------- Anggaran ----------

function pasangAnggaran() {
  app.querySelectorAll('[data-aksi-form="ubah-batas"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const kategori = form.dataset.kategori;
      const batas = Math.round(Number(form.elements.batas.value));
      if (batas < 0) return;
      state.anggaran[kategori] = batas;
      simpanState(state);
      ui.pesan = 'Batas ' + kategori + ' diubah.';
      render();
    });
  });
}

// ---------- Tujuan ----------

function pasangTujuan() {
  app.querySelectorAll('[data-aksi-form="tambah-dana"]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const dana = Math.round(Number(form.elements.dana.value));
      if (!(dana > 0)) return;
      const tujuan = state.tujuan.find((g) => g.id === form.dataset.id);
      if (tujuan) {
        tujuan.terkumpul += dana;
        simpanState(state);
        render();
      }
    });
  });

  const formBaru = document.getElementById('form-tujuan-baru');
  formBaru.addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = document.getElementById('g-nama').value.trim();
    const target = Math.round(Number(document.getElementById('g-target').value));
    const keterangan = document.getElementById('g-keterangan').value.trim();
    if (!nama || !(target > 0)) return;
    state.tujuan.push({ id: 'g' + Date.now().toString(36), nama, target, terkumpul: 0, keterangan });
    simpanState(state);
    render();
  });
}

// ---------- Kalkulator ----------

function pasangKalkulator() {
  document.getElementById('form-kalkulator').addEventListener('submit', (e) => {
    e.preventDefault();
    const gaji = Math.round(Number(document.getElementById('k-gaji').value)) || 0;
    const lain = Math.round(Number(document.getElementById('k-lain').value)) || 0;
    const butuh = Math.round(Number(document.getElementById('k-butuh').value)) || 0;
    const ingin = Math.round(Number(document.getElementById('k-ingin').value)) || 0;
    const tabungan = Math.round(Number(document.getElementById('k-tabungan').value)) || 0;
    ui.kalkulator = { gaji, lain, butuh, ingin, tabungan };
    ui.hasilKalkulator = {
      masuk: gaji + lain,
      butuh,
      ingin,
      tabungan,
      sisa: gaji + lain - butuh - ingin - tabungan,
    };
    render();
  });
}

// ---------- Laporan ----------

function pasangLaporan() {
  document.getElementById('filter-bulan-laporan').addEventListener('change', (e) => {
    ui.laporanBulan = e.target.value;
    render();
  });
}

// ---------- Muat ulang data contoh ----------

document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) {
    const baru = resetState();
    state.transaksi = baru.transaksi;
    state.anggaran = baru.anggaran;
    state.tujuan = baru.tujuan;
    ui.editId = null;
    ui.pesan = 'Data contoh dimuat ulang.';
    render();
  }
});

window.addEventListener('hashchange', render);
render();
