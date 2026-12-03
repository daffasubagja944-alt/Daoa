/* 2026 NYA KITAA — logika halaman + animasi. Data opsional ada di js/data.js */
(function () {
  'use strict';

  var NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var slugOf = function (i) { return NAMES[i].toLowerCase(); };
  var $ = function (id) { return document.getElementById(id); };
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var canHover = mq('(hover: hover) and (pointer: fine)');

  var months = $('months'), gallery = $('gallery'), monthHead = $('monthHead');
  var modal = $('modal'), mBox = modal.querySelector('.m-box'), mFrame = $('mFrame'), mText = modal.querySelector('.m-text');
  var current = 0, openIndex = -1, lastFocus = null, revealed = false;

  /* ==========================================================
     DETEKSI FOTO OTOMATIS
     Mencari assets/photos/<bulan>/1.jpg, 2.jpg, 3.jpg ... sampai nomor yang tidak ada.
     Ekstensi: jpg, jpeg, png, webp (huruf kecil & BESAR).
     ========================================================== */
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

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var MISSING = '<div class="missing">Foto belum ditemukan ♡</div>';

  /* ==========================================================
     EFEK: ping (cincin) + ledakan hati/bintang saat klik
     ========================================================== */
  var fx = document.createElement('div');
  fx.className = 'fx';
  fx.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fx);

  function ring(x, y, color) {
    var r = document.createElement('i');
    r.className = 'ring';
    r.style.left = x + 'px'; r.style.top = y + 'px'; r.style.borderColor = color;
    fx.appendChild(r);
    var a = r.animate(
      [{ transform: 'scale(.2)', opacity: 0.95, filter: 'blur(0px)' },
       { transform: 'scale(4.8)', opacity: 0, filter: 'blur(3px)' }],
      { duration: 850, easing: 'cubic-bezier(.12,.7,.2,1)', fill: 'forwards' });
    a.onfinish = function () { r.remove(); };
  }
  var GLYPHS = ['♡', '♥', '✦', '✿', '✧'], COLORS = ['#f5a6c1', '#8abbd9', '#ffc978', '#e78eaa'];
  function burst(x, y, n) {
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'p';
      s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      s.style.color = COLORS[(Math.random() * COLORS.length) | 0];
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.fontSize = (14 + Math.random() * 14).toFixed(0) + 'px';
      fx.appendChild(s);
      var ang = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 80;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 24, rot = (Math.random() - 0.5) * 140;
      (function (el, dx, dy, rot) {
        var a = el.animate([
          { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1, filter: 'blur(0px)' },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.1) rotate(' + rot + 'deg)', opacity: 1, filter: 'blur(0px)', offset: 0.55 },
          { transform: 'translate(' + dx * 1.12 + 'px,' + (dy + 40) + 'px) scale(.6) rotate(' + rot * 1.4 + 'deg)', opacity: 0, filter: 'blur(4px)' }
        ], { duration: 900 + Math.random() * 450, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
        a.onfinish = function () { el.remove(); };
      })(s, dx, dy, rot);
    }
  }
  if (!reduce) {
    document.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      ring(e.clientX, e.clientY, '#f5a6c1');
      setTimeout(function () { ring(e.clientX, e.clientY, '#8abbd9'); }, 130);
      if (e.target.closest && e.target.closest('button, .btn, .card')) burst(e.clientX, e.clientY, 8);
    }, { passive: true });
  }
  function pop(el) {   // efek "kenyal" kecil
    if (reduce || !el.animate) return;
    el.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }],
      { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }

  /* ----- Judul: huruf muncul satu-satu (blur → tajam), bisa "dicolek" ----- */
  (function splitTitle() {
    var h = document.querySelector('.title');
    if (!h) return;
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    var idx = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'ch';
        s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--i', idx++);
        s.textContent = ch === ' ' ? '\u00A0' : ch;
        frag.appendChild(s);
      });
      h.replaceChild(frag, n);
    });
    h.addEventListener('animationend', function (e) {
      var t = e.target;
      if (!t.classList || !t.classList.contains('ch')) return;
      if (e.animationName === 'chIn') t.classList.add('done');
      else if (e.animationName === 'jig') t.classList.remove('jig');
    });
    if (canHover && !reduce) {
      h.addEventListener('pointerover', function (e) {
        var t = e.target;
        if (t.classList && t.classList.contains('ch') && t.classList.contains('done') && !t.classList.contains('jig')) t.classList.add('jig');
      });
    }
  })();

  /* ----- Buka cerita (A → B → C → F) ----- */
  function reveal(target) {
    if (!revealed) {
      ['pengantar', 'arsip', 'penutup'].forEach(function (id) { $(id).hidden = false; });
      revealed = true;
    }
    var el = $(target || 'pengantar');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('openBtn').addEventListener('click', function () {
    var r = this.getBoundingClientRect();
    if (!reduce) burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    reveal('pengantar');
  });
  document.querySelectorAll('a[href="#arsip"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); reveal('arsip'); });
  });

  /* ----- Navigasi bulan (dibuat sekali, lalu hanya di-update) ----- */
  function buildMonths() {
    months.innerHTML = NAMES.map(function (n, i) {
      return '<button type="button" data-i="' + i + '" style="--k:' + i + '"><span class="t">' + n + '</span><span class="n"></span></button>';
    }).join('');
  }
  function syncMonths() {
    var bs = months.querySelectorAll('button');
    for (var k = 0; k < bs.length; k++) {
      var b = bs[k], i = Number(b.dataset.i);
      if (i === current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      var c = (cache[slugOf(i)] || []).length;
      b.querySelector('.n').textContent = c ? c : '';
    }
  }
  var swapTimer = 0;
  function goMonth(i) {
    if (i === current) return;
    current = i;
    syncMonths();
    clearTimeout(swapTimer);
    if (reduce) { renderMonth(); return; }
    gallery.classList.add('out');
    monthHead.classList.add('out');
    swapTimer = setTimeout(function () {
      renderMonth();
      gallery.classList.remove('out');
      monthHead.classList.remove('out');
    }, 260);
  }
  months.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (!b) return;
    pop(b);
    goMonth(Number(b.dataset.i));
  });

  /* ----- Kartu muncul saat masuk layar (blur → tajam, berurutan) ----- */
  var io = null;
  function observeCards() {
    var cards = gallery.querySelectorAll('.card');
    if (io) { io.disconnect(); io = null; }
    if (reduce || !('IntersectionObserver' in window)) {
      for (var k = 0; k < cards.length; k++) cards[k].classList.add('in');
      return;
    }
    io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var c = en.target;
        io.unobserve(c);
        c.style.transitionDelay = (n++ * 90) + 'ms';
        c.classList.add('in');
        setTimeout(function () { c.style.transitionDelay = ''; }, 1400);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    for (var j = 0; j < cards.length; j++) io.observe(cards[j]);
  }

  /* ----- Render bulan + galeri ----- */
  function renderMonth() {
    var name = NAMES[current], slug = slugOf(current);
    syncMonths();
    $('monthTitle').textContent = name;
    $('monthSub').textContent = (typeof MONTH_SUBTITLES !== 'undefined' && MONTH_SUBTITLES[slug]) || '';

    if (!cache[slug]) {                       // belum dicek → cari fotonya dulu
      $('monthCount').textContent = '';
      gallery.innerHTML = '<div class="empty"><b>Memuat foto… ✿</b><p>Sebentar ya.</p></div>';
      var mine = current;
      scanMonth(mine).then(function () {
        syncMonths();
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
      return '<button type="button" class="card" data-i="' + i + '" aria-label="Buka kenangan: ' + esc(label) + '">' +
        '<div class="frame"><img src="' + esc(p.src) + '" alt="' + esc(label) + '" loading="lazy"></div>' + cap + '</button>';
    }).join('');
    gallery.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () { img.outerHTML = MISSING; });
    });
    observeCards();
  }

  /* ----- Kartu miring 3D mengikuti kursor + kilau ----- */
  if (canHover && !reduce) {
    gallery.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.card');
      if (!c) return;
      var f = c.querySelector('.frame');
      if (!f) return;
      var r = c.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      f.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
      f.style.setProperty('--rx', ((0.5 - py) * 16).toFixed(2) + 'deg');
      f.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      f.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    gallery.addEventListener('pointerout', function (e) {
      var c = e.target.closest('.card');
      if (!c || c.contains(e.relatedTarget)) return;
      var f = c.querySelector('.frame');
      if (f) { f.style.setProperty('--rx', '0deg'); f.style.setProperty('--ry', '0deg'); }
    });
  }

  gallery.addEventListener('click', function (e) {
    var c = e.target.closest('.card');
    if (c) { lastFocus = c; openModal(Number(c.dataset.i), c); }
  });

  /* ----- Modal ----- */
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function showPhoto(i, dir) {
    var list = photosOf(current), p = list[i];
    if (!p) return;
    openIndex = i;
    mFrame.style.setProperty('--sx', ((dir || 0) * 70) + 'px');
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
    if (!reduce) restart(mText, 'swap');
  }
  function openModal(i, card) {
    showPhoto(i, 0);
    modal.classList.remove('closing');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (card && !reduce) {        // zoom keluar dari posisi kartu yang diklik
      var cr = card.getBoundingClientRect();
      var ox = cr.left + cr.width / 2 - (modal.clientWidth - mBox.offsetWidth) / 2;
      var oy = cr.top + cr.height / 2 - (modal.clientHeight - mBox.offsetHeight) / 2;
      mBox.style.transformOrigin = ox.toFixed(0) + 'px ' + oy.toFixed(0) + 'px';
    } else {
      mBox.style.transformOrigin = '';
    }
    $('mClose').focus();
  }
  function closeModal() {
    if (modal.hidden || modal.classList.contains('closing')) return;
    function done() {
      modal.hidden = true;
      modal.classList.remove('closing');
      openIndex = -1;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    if (reduce) { done(); return; }
    modal.classList.add('closing');
    setTimeout(done, 270);
  }
  function step(d) {
    var n = openIndex + d;
    if (n < 0 || n >= photosOf(current).length) return;
    showPhoto(n, d);
  }
  $('mClose').addEventListener('click', closeModal);
  $('mPrev').addEventListener('click', function () { step(-1); });
  $('mNext').addEventListener('click', function () { step(1); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  var sx = null;   // geser kiri/kanan di HP
  var photoBox = modal.querySelector('.m-photo');
  photoBox.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  photoBox.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  });
  photoBox.addEventListener('pointercancel', function () { sx = null; });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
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

  /* ==========================================================
     INTERAKSI HALUS (hanya perangkat dengan mouse & gerak normal)
     ========================================================== */
  if (canHover && !reduce) {
    /* Tombol "magnetik": sedikit ikut tertarik ke arah kursor */
    document.querySelectorAll('.btn, .music').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.translate = (dx * 14).toFixed(1) + 'px ' + (dy * 10).toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = ''; });
    });

    /* Ornamen sudut bergeser tipis mengikuti kursor (parallax) */
    var corners = document.querySelector('.corners');
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var loop = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      corners.style.setProperty('--mx', cx.toFixed(4));
      corners.style.setProperty('--my', cy.toFixed(4));
      raf = (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* Motion blur saat scroll cepat: galeri sedikit blur + miring, lalu kembali tajam */
  if (!reduce) {
    var lastY = window.scrollY, vel = 0, running = false, active = false;
    var tick = function () {
      var y = window.scrollY, d = y - lastY;
      lastY = y;
      vel += (d - vel) * 0.25;
      var a = Math.min(Math.max((Math.abs(vel) - 10) / 50, 0), 1);
      if (a > 0.03) {
        gallery.style.setProperty('--bl', (a * 2.4).toFixed(2) + 'px');
        gallery.style.setProperty('--sk', ((vel > 0 ? -1 : 1) * a * 1.3).toFixed(2) + 'deg');
        if (!active) { gallery.classList.add('moving'); active = true; }
      } else if (active) {
        gallery.classList.remove('moving'); active = false;
      }
      if (Math.abs(vel) > 0.3 || Math.abs(d) > 0) requestAnimationFrame(tick); else running = false;
    };
    window.addEventListener('scroll', function () {
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  /* ----- Mulai ----- */
  buildMonths();
  renderMonth();

  /* Cek bulan lain di latar belakang (satu per satu) supaya angka jumlah foto muncul */
  (function warm(i) {
    if (i >= NAMES.length) return;
    scanMonth(i).then(function () { syncMonths(); warm(i + 1); });
  })(0);
})();
