/* 2026 NYA KITAA — logika halaman. Data foto ada di js/data.js */
(function () {
  'use strict';

  var NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var slugOf = function (i) { return NAMES[i].toLowerCase(); };
  var $ = function (id) { return document.getElementById(id); };

  var months = $('months'), gallery = $('gallery');
  var modal = $('modal'), mFrame = $('mFrame');
  var current = 0, openIndex = -1, lastFocus = null, revealed = false;

  /* ----- Deteksi foto otomatis -----
     Situs mencari  assets/photos/<bulan>/1.jpg, 2.jpg, 3.jpg ... sampai nomor yang tidak ada.
     Ekstensi yang dicoba: jpg, jpeg, png, webp (huruf kecil & BESAR). */
  var EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  var MAX_PER_MONTH = 100;
  var cache = {}, scanning = {}, lastExt = 'jpg';

  function metaOf(slug, n) {
    var m = (typeof MEMORY_DATA !== 'undefined' && MEMORY_DATA[slug]) || {};
    return (m && !Array.isArray(m) && m[n]) || {};
  }
  function tryLoad(url) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () { resolve(true); };
      im.onerror = function () { resolve(false); };
      im.src = url;
    });
  }
  function findPhoto(slug, n) {
    var order = [lastExt].concat(EXTS.filter(function (e) { return e !== lastExt; }));
    var k = 0;
    function next() {
      if (k >= order.length) return Promise.resolve(null);
      var ext = order[k++];
      var url = './assets/photos/' + slug + '/' + n + '.' + ext;
      return tryLoad(url).then(function (ok) {
        if (ok) { lastExt = ext; return url; }
        return next();
      });
    }
    return next();
  }
  function scanMonth(i) {
    var slug = slugOf(i);
    if (cache[slug]) return Promise.resolve(cache[slug]);
    if (scanning[slug]) return scanning[slug];
    var list = [];
    function step(n) {
      if (n > MAX_PER_MONTH) return Promise.resolve();
      return findPhoto(slug, n).then(function (url) {
        if (!url) return;
        var m = metaOf(slug, n);
        list.push({ n: n, src: url, title: m.title || '', date: m.date || '', story: m.story || '' });
        return step(n + 1);
      });
    }
    scanning[slug] = step(1).then(function () {
      cache[slug] = list;
      delete scanning[slug];
      return list;
    });
    return scanning[slug];
  }
  function photosOf(i) { return cache[slugOf(i)] || []; }
  function srcOf(i, p) { return p.src; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var MISSING = '<div class="missing">Foto belum ditemukan ♡</div>';

  /* ----- Buka cerita (A → B → C → F) ----- */
  function reveal(target) {
    if (!revealed) {
      ['pengantar', 'arsip', 'penutup'].forEach(function (id) { $(id).hidden = false; });
      revealed = true;
    }
    var el = $(target || 'pengantar');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('openBtn').addEventListener('click', function () { reveal('pengantar'); });
  document.querySelectorAll('a[href="#arsip"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); reveal('arsip'); });
  });

  /* ----- Navigasi bulan ----- */
  function renderMonths() {
    months.innerHTML = NAMES.map(function (n, i) {
      var c = photosOf(i).length;
      return '<button type="button" data-i="' + i + '"' + (i === current ? ' aria-current="true"' : '') + '>' +
        n + (c ? '<span class="n">' + c + '</span>' : '') + '</button>';
    }).join('');
  }
  months.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (!b) return;
    var i = Number(b.dataset.i);
    if (i !== current) { current = i; renderMonth(); }
  });

  /* ----- Render bulan + galeri ----- */
  function renderMonth() {
    var name = NAMES[current], slug = slugOf(current);
    renderMonths();
    $('monthTitle').textContent = name;
    $('monthSub').textContent = (typeof MONTH_SUBTITLES !== 'undefined' && MONTH_SUBTITLES[slug]) || '';

    if (!cache[slug]) {                       // belum dicek → cari fotonya dulu
      $('monthCount').textContent = '';
      gallery.innerHTML = '<div class="empty"><b>Memuat foto… ✿</b><p>Sebentar ya.</p></div>';
      var mine = current;
      scanMonth(mine).then(function () {
        renderMonths();
        if (current === mine) renderMonth();
      });
      return;
    }

    var list = cache[slug];
    $('monthCount').textContent = list.length ? list.length + ' foto kenangan' : '';
    if (!list.length) {
      gallery.innerHTML = '<div class="empty"><b>Belum ada foto di bulan ' + name + ' ✿</b>' +
        '<p>Bagian ini masih menunggu cerita barunya.</p></div>';
      return;
    }
    gallery.innerHTML = list.map(function (p, i) {
      var label = p.title || (name + ' · foto ' + p.n);
      var cap = (p.title || p.date)
        ? '<div class="cap">' + (p.title ? '<strong>' + esc(p.title) + '</strong>' : '') +
          (p.date ? '<small>' + esc(p.date) + '</small>' : '') + '</div>'
        : '';
      return '<button type="button" class="card" style="--d:' + (i * 80) + 'ms" data-i="' + i + '" aria-label="Buka kenangan: ' + esc(label) + '">' +
        '<div class="frame"><img src="' + esc(p.src) + '" alt="' + esc(label) + '" loading="lazy"></div>' + cap + '</button>';
    }).join('');
    gallery.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () { img.outerHTML = MISSING; });
    });
  }
  gallery.addEventListener('click', function (e) {
    var c = e.target.closest('.card');
    if (c) { lastFocus = c; openModal(Number(c.dataset.i)); }
  });

  /* ----- Modal ----- */
  function showPhoto(i) {
    var list = photosOf(current), p = list[i];
    if (!p) return;
    openIndex = i;
    mFrame.innerHTML = '<img src="' + esc(p.src) + '" alt="' + esc(p.title || (NAMES[current] + ' foto ' + p.n)) + '">';
    mFrame.querySelector('img').addEventListener('error', function () { this.outerHTML = MISSING; });
    $('mMonth').textContent = NAMES[current];
    $('mDate').textContent = p.date || '2026';
    $('mTitle').textContent = p.title || (NAMES[current] + ' · foto ' + p.n);
    $('mTitle').hidden = !p.title;
    $('mStory').textContent = p.story || '';
    $('mStory').hidden = !p.story;
    $('mCount').textContent = (i + 1) + ' / ' + list.length;
    $('mPrev').disabled = i === 0;
    $('mNext').disabled = i === list.length - 1;
  }
  function openModal(i) {
    showPhoto(i);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('mClose').focus();
  }
  function closeModal() {
    modal.hidden = true;
    openIndex = -1;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $('mClose').addEventListener('click', closeModal);
  $('mPrev').addEventListener('click', function () { showPhoto(openIndex - 1); });
  $('mNext').addEventListener('click', function () { showPhoto(openIndex + 1); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft' && openIndex > 0) showPhoto(openIndex - 1);
    else if (e.key === 'ArrowRight' && openIndex < photosOf(current).length - 1) showPhoto(openIndex + 1);
    else if (e.key === 'Tab') {            // jaga fokus tetap di dalam modal
      var f = modal.querySelectorAll('button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ----- Musik ----- */
  var audio = $('audio'), musicBtn = $('musicBtn'), musicLabel = $('musicLabel');
  function setMusic(on, text) {
    musicBtn.setAttribute('aria-pressed', String(on));
    musicLabel.textContent = text;
  }
  musicBtn.addEventListener('click', function () {
    if (!audio.paused) { audio.pause(); setMusic(false, 'Putar lagu kita'); return; }
    audio.play().then(function () { setMusic(true, 'Lagu kita diputar'); })
      .catch(function () { setMusic(false, 'Lagu belum ditambahkan'); });
  });

  renderMonth();

  /* Cek bulan lain di latar belakang (satu per satu) supaya angka jumlah foto muncul */
  (function warm(i) {
    if (i >= NAMES.length) return;
    scanMonth(i).then(function () { renderMonths(); warm(i + 1); });
  })(0);
})();
