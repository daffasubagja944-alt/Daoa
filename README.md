# 2026 NYA KITAA ♡

Album kenangan digital: dua belas bulan, banyak cerita.
Situs statis (HTML + CSS + JavaScript biasa) — tanpa build, tanpa dependensi.

## Struktur

```
index.html            halaman utama
css/style.css         tampilan (bingkai biru-pink, galeri, modal)
js/data.js            ← DATA FOTO & CERITA (file yang paling sering diedit)
js/script.js          logika halaman
fonts/                Oliver & Papernotes
assets/photos/<bulan>/  taruh foto di sini (januari … desember)
assets/music/our-song.mp3   taruh lagu di sini
assets/referensi-bingkai.png  acuan desain (tidak dipakai di halaman)
```

## Menambah foto

1. Upload foto ke `assets/photos/<nama-bulan>/` (huruf kecil), mis. `assets/photos/januari/foto-1.jpg`.
2. Buka `js/data.js`, tambahkan blok di bulan yang sesuai:

```js
januari: [
  {
    file: 'foto-1.jpg',
    title: 'Hari yang menyenangkan',
    date: '12 Januari 2026',
    story: 'Tulis cerita atau pesan kecil tentang foto ini.'
  },
],
```

3. Commit & push. Foto tampil sesuai rasio aslinya (tidak dipotong).

Tips: kecilkan foto dulu (lebar ±1600 px, di bawah 500 KB) supaya situs cepat dibuka.

## Menambah musik

Simpan file MP3 sebagai `assets/music/our-song.mp3`. Browser memblokir autoplay,
jadi musik baru berbunyi setelah tombol **Putar lagu kita** ditekan.

## Menjalankan lokal

Buka `index.html` di browser, atau pakai VS Code + Live Server.

## Online lewat GitHub Pages

Settings → Pages → Source: **GitHub Actions**. Setiap push ke `main` otomatis terbit di
`https://<username>.github.io/<nama-repo>/`.

> Jika repository dibuat **public**, semua foto bisa dilihat siapa saja. Untuk album pribadi,
> pakai repository private (Pages untuk repo private butuh paket GitHub berbayar).

## Lisensi font

- **Oliver** — gratis untuk penggunaan pribadi saja (lihat `fonts/OLIVER-LICENSE.txt`).
- **Papernotes** — periksa lisensi dari sumber unduhanmu sebelum penggunaan komersial.
