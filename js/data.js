/* ==========================================================
   FOTO OTOMATIS — file ini OPSIONAL
   ----------------------------------------------------------
   Cukup upload foto ke folder bulannya, dinamai berurutan:

     assets/photos/januari/1.jpg
     assets/photos/januari/2.jpg
     assets/photos/januari/3.jpg  ...  dst (februari … desember)

   Situs otomatis menampilkan semuanya, tidak perlu edit file ini.
   Ekstensi boleh jpg / jpeg / png / webp.
   Nomor harus berurutan tanpa lompat (1, 2, 3, ...).

   Kalau mau menambahkan judul / tanggal / cerita pada foto tertentu,
   isi di bawah dengan nomor fotonya (semua field boleh dikosongkan):

     januari: {
       1: { title: 'Hari yang menyenangkan', date: '12 Januari 2026', story: 'Cerita kecil...' },
       3: { story: 'Hanya cerita, tanpa judul.' }
     },
   ========================================================== */

const MEMORY_DATA = {
  januari: {},
  februari: {},
  maret: {},
  april: {},
  mei: {},
  juni: {},
  juli: {},
  agustus: {},
  september: {},
  oktober: {},
  november: {},
  desember: {}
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
