# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hening1malam-cmyk/household-budget-site-20261127/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hening1malam-cmyk/household-budget-site-20261127/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia (Rupiah) yang berjalan sepenuhnya dari berkas statis, tanpa jaringan. Dibangun untuk bounty make.fun ["Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Apa isinya

Keluarga contoh Andi & Sari (Jakarta) mengelola uangnya di sini:

- **Beranda** — ringkasan bulan ini: pemasukan Rp6.450.000, pengeluaran Rp3.876.000, sisa Rp2.574.000, tabungan yang dialokasikan Rp1.500.000; grafik batang pemasukan vs pengeluaran 6 bulan; anggaran yang hampir habis; transaksi terbaru; progres tujuan menabung.
- **Transaksi** — tambah, ubah, dan hapus pemasukan/pengeluaran; filter per bulan, kategori, jenis, dan pencarian teks. Semua angka dihitung ulang dari daftar transaksi.
- **Anggaran** — batas belanja per kategori (Belanja Harian, Listrik & Air, Transport, Sekolah Anak, Kesehatan, Hiburan, Lainnya) dengan bilah progres dan lencana Aman / Hampir habis / Lewat batas; batasnya bisa diubah.
- **Tujuan** — Dana Darurat, Sekolah Anak, Liburan Keluarga, DP Rumah, masing-masing dengan progres dan tombol tambah dana; bisa membuat tujuan baru.
- **Kalkulator** — hitung sisa gaji dan nilai kesehatannya dengan patokan 50/30/20 (kebutuhan/keinginan/tabungan).
- **Laporan** — pengeluaran per kategori per bulan, perbandingan dengan bulan lalu, pengeluaran terbesar, dan saran hemat.

Data tersimpan di `localStorage` perangkat Anda dan tidak dikirim ke mana pun. Tombol "Muat ulang data contoh" di kaki halaman mengembalikan data awal.

## Cara menjalankan

```sh
# Layani app/ dengan server statis apa pun, contoh dengan Node:
npx --yes serve app
# atau: python3 -m http.server --directory app 8080
```

Buka `http://localhost:8080` di desktop atau HP. Tidak ada langkah build; tidak ada CDN, font, atau aset dari jaringan — semua berkas ada di `app/`.

## Cara kerja penyerahan

`main.ts` (Node 22, pustaka standar saja) menyalin `app/` dan `screenshots/` ke direktori keluaran lalu menulis `dossier.json` dengan `buildDossier` dari `vendor/makefun-frontend.ts` (salinan kit, tidak diubah):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

```
main.ts                     Program penyerahan entry
vendor/makefun-frontend.ts  Pustaka dossier make.fun (dari kit, tidak diubah)
app/
  index.html                Kerangka halaman + navigasi
  style.css                 Seluruh gaya (font sistem, tanpa aset luar)
  main.js                   Router hash + pengendali semua kontrol
  views.js                  Satu fungsi render per halaman
  data.js                   Data contoh + penyimpanan localStorage
  format.js                 Format Rupiah dan tanggal Indonesia
  chart.js                  Grafik batang SVG (digambar sendiri)
screenshots/               Tangkapan layar situs yang sedang berjalan
```

## Catatan

- Semua angka contoh konsisten: ringkasan dihitung dari daftar transaksi yang sama, dan grafik November memakai total yang sama.
- Situs ini tidak memakai cookie, service worker, `eval`, atau `new Function`.

<sub>Entered on [make.fun](https://make.fun/?ref=kw2rzmmk&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
