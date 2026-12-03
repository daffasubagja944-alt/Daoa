/* 2026 NYA KITAA — logika halaman. Data foto ada di js/data.js */
(function () {
  'use strict';

  var NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var slugOf = function (i) { return NAMES[i].toLowerCase(); };
  var $ = function (id) { return document.getElementById(id); };

  var months = $('months'), gallery = $('gallery');
  var modal = $('modal'), mFrame = $('mFrame');
  var current = 0, openIndex = -1, lastFocus = null, revealed = false;

  function photosOf(i) { return (typeof MEMORY_DATA !== 'undefined' && MEMORY_DATA[slugOf(i)]) || []; }
  function srcOf(i, p) {
    var f = p.file || p.src || '';
    return /^(\.|\/|https?:)/.test(f) || f.indexOf('/') > -1 ? f : './assets/photos/' + slugOf(i) + '/' + f;
  }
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
    var list = photosOf(current), name = NAMES[current];
    renderMonths();
    $('monthTitle').textContent = name;
    $('monthSub').textContent = (typeof MONTH_SUBTITLES !== 'undefined' && MONTH_SUBTITLES[slugOf(current)]) || '';
    $('monthCount').textContent = list.length ? list.length + ' foto kenangan' : '';

    if (!list.length) {
      gallery.innerHTML = '<div class="empty"><b>Belum ada foto di bulan ' + name + ' ✿</b>' +
        '<p>Bagian ini masih menunggu cerita barunya.</p></div>';
      return;
    }
    gallery.innerHTML = list.map(function (p, i) {
      return '<button type="button" class="card" style="--d:' + (i * 80) + 'ms" data-i="' + i + '" aria-label="Buka kenangan: ' + esc(p.title || 'foto') + '">' +
        '<div class="frame"><img src="' + esc(srcOf(current, p)) + '" alt="' + esc(p.title || 'Foto kenangan') + '" loading="lazy"></div>' +
        '<div class="cap"><strong>' + esc(p.title || 'Momen kita') + '</strong><small>' + esc(p.date || name + ' 2026') + '</small></div></button>';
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
    mFrame.innerHTML = '<img src="' + esc(srcOf(current, p)) + '" alt="' + esc(p.title || 'Foto kenangan') + '">';
    mFrame.querySelector('img').addEventListener('error', function () { this.outerHTML = MISSING; });
    $('mMonth').textContent = NAMES[current];
    $('mDate').textContent = p.date || '2026';
    $('mTitle').textContent = p.title || 'Momen kita';
    $('mStory').textContent = p.story || '';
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
})();
