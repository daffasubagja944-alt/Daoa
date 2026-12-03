/* ==========================================================
   DATA KENANGAN — file ini yang kamu edit setiap menambah foto
   ----------------------------------------------------------
   1. Upload foto ke  assets/photos/<nama-bulan>/   (huruf kecil)
      contoh: assets/photos/januari/foto-1.jpg
   2. Tambahkan satu blok { ... } di bulan yang sesuai di bawah.
   3. Commit & push — selesai.

   Field:
     file  : nama file foto (cukup nama filenya saja)
     title : judul singkat
     date  : tanggal, bebas formatnya
     story : cerita / pesan kecil (boleh kosong)
   ========================================================== */

const MEMORY_DATA = {
  januari: [
    // {
    //   file: 'foto-1.jpg',
    //   title: 'Hari yang menyenangkan',
    //   date: '12 Januari 2026',
    //   story: 'Tulis cerita atau pesan kecil tentang foto ini.'
    // },
  ],
  februari: [],
  maret: [],
  april: [],
  mei: [],
  juni: [],
  juli: [],
  agustus: [],
  september: [],
  oktober: [],
  november: [],
  desember: []
};

/* Kalimat kecil di bawah nama bulan (boleh diubah) */
const MONTH_SUBTITLES = {
  januari: 'Awal dari banyak cerita yang akan kita simpan.',
  februari: 'Hal-hal kecil yang ternyata begitu berarti.',
  maret: 'Hari-hari manis yang ingin diulang lagi.',
  april: 'Cerita sederhana yang membuat hari berbeda.',
  mei: 'Lebih banyak tawa, lebih banyak cerita.',
  juni: 'Momen kecil yang ingin diputar kembali.',
  juli: 'Hari-hari hangat untuk dikenang.',
  agustus: 'Tentang waktu yang kita luangkan bersama.',
  september: 'Satu lagi bab yang penuh cerita.',
  oktober: 'Hal sederhana yang menjadi istimewa.',
  november: 'Sedikit lagi sebelum tahun berganti.',
  desember: 'Menutup tahun dengan banyak rasa syukur.'
};
