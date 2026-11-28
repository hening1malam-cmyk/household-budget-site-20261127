// Dompet Keluarga — program penyerahan entry (Node 22, pustaka standar saja).
//
// Tugas program ini: menyalin situs statis di app/ dan tangkapan layar di
// screenshots/ ke direktori keluaran, lalu menulis dossier.json — ringkasan
// yang dibaca juri (tangkapan layar, berkas first load beserta ukurannya,
// dan isi sumber) — dengan pustaka make.fun yang disertakan di vendor/.
// Pustaka vendor TIDAK BOLEH diubah: pemeriksa membangun ulang dossier
// dengan salinannya sendiri dan membandingkan byte per byte.
//
// Di dalam grader, keluaran ditulis ke /output. Di luar grader, variabel
// lingkungan MAKEFUN_OUTPUT_DIR menggantikannya:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Program berjalan dua kali dan kedua jalan harus menulis byte yang sama:
// tidak ada waktu, angka acak, atau urutan yang bergantung pada mesin.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Batas yang dipakai pemeriksa untuk bounty ini (lihat competition.yaml):
// teks dossier maks 160 KiB, maks 4 tangkapan layar @ maks 256 KiB,
// app/ maks 993 berkas+direktori dan 16 MiB.
const BATAS_DOSSIER = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const direktoriRepo = fileURLToPath(new URL('.', import.meta.url));
const direktoriKeluaran = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function salinSitus(asal, tujuan) {
  mkdirSync(tujuan, { recursive: true });
  cpSync(join(asal, 'app'), join(tujuan, 'app'), { recursive: true });
  if (existsSync(join(asal, 'screenshots'))) {
    cpSync(join(asal, 'screenshots'), join(tujuan, 'screenshots'), { recursive: true });
  }
}

function tulisDossier(tujuan) {
  const dossier = buildDossier(tujuan, BATAS_DOSSIER);
  writeFileSync(join(tujuan, 'dossier.json'), dossier);
}

// Mulai dari direktori keluaran yang bersih supaya jalan kedua menulis
// byte yang sama persis dengan jalan pertama. Jangan pernah hapus
// direktorinya sendiri: di grader /output adalah mount yang tidak bisa
// dihapus (rmdir gagal "Device or resource busy") — hapus isinya saja.
mkdirSync(direktoriKeluaran, { recursive: true });
for (const nama of readdirSync(direktoriKeluaran)) {
  rmSync(join(direktoriKeluaran, nama), { recursive: true, force: true });
}
salinSitus(direktoriRepo, direktoriKeluaran);
tulisDossier(direktoriKeluaran);
