(function () {
  'use strict';
  window.FF_READY = true;
  var d = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var P = window.FF_PROJECTS || [];
  var LG = d.lang === 'en' ? 1 : 0;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- sonido (Web Audio, solo si el visitante eligió sonido) ---------- */
  var AU = { on: false, ctx: null };
  AU.ensure = function () {
    if (!AU.on) return null;
    try { AU.ctx = AU.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    if (AU.ctx.state === 'suspended') AU.ctx.resume();
    return AU.ctx;
  };
  AU.tone = function (f, o) {
    o = o || {}; var c = AU.ensure(); if (!c || c.state !== 'running') return;
    var osc = c.createOscillator(), g = c.createGain(), t = c.currentTime, dur = o.d || .6;
    osc.type = o.type || 'triangle'; osc.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g || .14, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(g).connect(c.destination); osc.start(t); osc.stop(t + dur + .05);
  };
  var DOREMI = [523.25, 587.33, 659.25];

  /* ---------- idioma ---------- */
  var META = {
    title: ['Federico Fernández · Editor y postproductor de audio', 'Federico Fernández · Audio editor & post-production'],
    desc: ['Federico Fernández, editor y postproductor de audio en Buenos Aires. Edición de diálogos, diseño sonoro y Foley para animación, cine y series. Mafalda, Mini Beat Power Rockers, Underdogs United.',
           'Federico Fernández, audio editor and post-production engineer in Buenos Aires. Dialogue editing, sound design and Foley for animation, film and series. Mafalda, Mini Beat Power Rockers, Underdogs United.']
  };
  var T = function (v) { return Array.isArray(v) ? v[LG] : v; };
  function applyLang() {
    d.lang = LG ? 'en' : 'es';
    $$('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = LG ? el.dataset.en : el.dataset.es;
    });
    $$('[data-en-alt]').forEach(function (el) { if (el.dataset.esAlt === undefined) el.dataset.esAlt = el.alt; el.alt = LG ? el.dataset.enAlt : el.dataset.esAlt; });
    $$('[data-en-label]').forEach(function (el) { el.setAttribute('aria-label', LG ? el.dataset.enLabel : el.dataset.esLabel); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.l === 'en') === !!LG)); });
    document.title = META.title[LG];
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', META.desc[LG]);
    themeLabel();
    renderCues();
    if (typeof abLang === 'function' && cards) abLang();
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.dataset.l === 'en' ? 1 : 0; if (n === LG) return;
      LG = n; store.set('ff-lang', LG ? 'en' : 'es'); applyLang();
    });
  });

  /* ---------- tema ---------- */
  var themeBtn = $('#theme');
  function themeLabel() {
    var dark = d.dataset.site !== 'light';
    var es = dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro', en = dark ? 'Switch to light mode' : 'Switch to dark mode';
    themeBtn.dataset.esLabel = es; themeBtn.dataset.enLabel = en; themeBtn.setAttribute('aria-label', LG ? en : es);
  }
  themeBtn.addEventListener('click', function () {
    var t = d.dataset.site === 'light' ? 'dark' : 'light';
    d.dataset.site = t; store.set('ff-theme', t); themeLabel();
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'light' ? '#ffffff' : '#141312');
    setTimeout(redrawAll, 470);
  });

  /* ---------- menú móvil ---------- */
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var o = !nav.classList.contains('open'); nav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', String(o));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(); });

  /* ---------- ondas ---------- */
  function cssVar(n) { return getComputedStyle(d).getPropertyValue(n).trim(); }
  var peaksCache = {};
  function seeded(seed, n) {
    var s = (seed * 7919) % 2147483647 || 1, r = function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
    var a = [], p0 = r() * 6, p1 = r() * 6;
    for (var i = 0; i < n; i++) {
      var t = i / n, e = Math.abs(Math.sin(t * Math.PI * (2 + seed % 3) + p0)) * .55 + Math.abs(Math.sin(t * Math.PI * 9 + p1)) * .3 + .1;
      e *= .55 + r() * .45; if (r() < .08) e *= .2; a.push(e);
    }
    return a;
  }
  function drawWave(cv) {
    var W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var n = Math.floor(W / 3), src = peaksCache[cv.dataset.src];
    var pk = src ? resample(src, n) : seeded(+cv.dataset.seed || 1, n);
    var prog = +cv.dataset.prog || 0, off = cssVar('--wave'), on = cssVar('--wave-on');
    for (var i = 0; i < n; i++) {
      var bh = Math.max(1, pk[i] * H * .92);
      x.fillStyle = (i / n) < prog ? on : off;
      x.fillRect(i * 3, (H - bh) / 2, 2, bh);
    }
  }
  function resample(a, n) {
    var out = [], step = a.length / n;
    for (var i = 0; i < n; i++) { var m = 0, s = Math.floor(i * step), e = Math.max(s + 1, Math.floor((i + 1) * step)); for (var j = s; j < e; j++) m = Math.max(m, a[j]); out.push(m); }
    return out;
  }
  function loadPeaks(src, cv) {
    if (peaksCache[src] || !window.fetch) return;
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    fetch(src).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      var ctx = new C(); return ctx.decodeAudioData(buf).then(function (ab) { ctx.close && ctx.close(); return ab; });
    }).then(function (ab) {
      var ch = ab.getChannelData(0), N = 600, blk = Math.floor(ch.length / N), out = [], mx = 0;
      for (var i = 0; i < N; i++) { var m = 0; for (var j = 0; j < blk; j += 16) { var v = Math.abs(ch[i * blk + j]); if (v > m) m = v; } out.push(m); if (m > mx) mx = m; }
      peaksCache[src] = out.map(function (v) { return mx ? v / mx : 0; });
      drawWave(cv);
    }).catch(function () {});
  }
  var wt = 0, ro = 'ResizeObserver' in window ? new ResizeObserver(function () { clearTimeout(wt); wt = setTimeout(redrawAll, 120); }) : null;
  function redrawAll() { $$('#cues canvas').forEach(drawWave); }

  /* ---------- reproductor ---------- */
  var player = $('#player'), cur = null, raf = 0, tcEl = $('#tc');
  function fmt(s) { s = Math.max(0, s || 0); var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function tc(s) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return '01:' + p(Math.floor(s / 60) % 60) + ':' + p(Math.floor(s) % 60) + ':' + p(Math.floor((s % 1) * 25)); }
  function tick() {
    if (!cur) return;
    var p = player.duration ? player.currentTime / player.duration : 0;
    cur.cv.dataset.prog = p; drawWave(cur.cv);
    cur.range.value = Math.round(p * 1000);
    cur.time.textContent = fmt(player.currentTime) + ' / ' + fmt(player.duration);
    tcEl.textContent = tc(player.currentTime);
    if (!player.paused) raf = requestAnimationFrame(tick);
  }
  function setPlaying(btn, on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? (LG ? 'Pause' : 'Pausar') : (LG ? 'Play' : 'Reproducir'));
  }
  function bindPlayer(root, p) {
    var btn = $('.play', root), cv = $('canvas', root), range = $('input', root), time = $('.time', root);
    var me = { btn: btn, cv: cv, range: range, time: time, src: p.audio };
    btn.addEventListener('click', function () {
      if (cur && cur.src === p.audio && !player.paused) { player.pause(); return; }
      if (!cur || cur.src !== p.audio) {
        if (cur) { setPlaying(cur.btn, false); cur.cv.dataset.prog = 0; drawWave(cur.cv); }
        cur = me; player.src = p.audio;
      }
      player.play().catch(function () {});
    });
    range.addEventListener('input', function () {
      if (!cur || cur.src !== p.audio) { btn.click(); }
      var go = function () { if (player.duration) player.currentTime = (range.value / 1000) * player.duration; tick(); };
      player.readyState >= 1 ? go() : player.addEventListener('loadedmetadata', go, { once: true });
    });
    if (cur && cur.src === p.audio) { cur = me; setPlaying(btn, !player.paused); tick(); }
  }
  player.addEventListener('play', function () { if (cur) setPlaying(cur.btn, true); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
  player.addEventListener('pause', function () { if (cur) setPlaying(cur.btn, false); tick(); });
  player.addEventListener('ended', function () { if (cur) { setPlaying(cur.btn, false); } });
  player.addEventListener('loadedmetadata', tick);

  /* ---------- lista de cues ---------- */
  var openIdx = 0, box = $('#cues');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MEDIA = 'media/trabajos/', sel = {};
  function matLabel(nv, nf) {
    var a = [];
    if (nv) a.push(nv + (LG ? (nv > 1 ? ' videos' : ' video') : (nv > 1 ? ' videos' : ' video')));
    if (nf) a.push(nf + (LG ? (nf > 1 ? ' photos' : ' photo') : (nf > 1 ? ' fotos' : ' foto')));
    return a.join(', ');
  }
  function sndLabel(b, on) {
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? (LG ? 'Playing' : 'Sonando') : (LG ? 'Listen' : 'Escuchar');
  }
  function muteWorks(exceptVid) {
    $$('#cues video').forEach(function (v) {
      if (v === exceptVid) return;
      if (!v.muted) { v.muted = true; var b = $('.snd', v.parentNode); if (b) sndLabel(b, false); }
    });
  }
  function pauseWorks() { $$('#cues video').forEach(function (v) { v.pause(); }); }
  function showMedia(el, i, j) {
    var p = P[i], x = p.media[j], st = $('.stage', el); sel[i] = j;
    $$('.thumbs button', el).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.j === j)); });
    var wh = x.ar.split('/').map(Number), tall = wh[1] > wh[0];
    st.style.aspectRatio = x.ar;
    st.style.width = tall ? 'min(100%, calc(min(70vh, 640px) * ' + (wh[0] / wh[1]).toFixed(4) + '))' : '100%';
    st.classList.toggle('tall', tall);
    var lab = T(x.l), slate = '<span class="slate" aria-hidden="true">' + esc(p.code) + '-' + (i < 9 ? '0' : '') + (i + 1) + ' · ' + esc(lab.toUpperCase()) + '</span>';
    pauseWorks();
    if (x.v) {
      st.innerHTML = '<video src="' + MEDIA + esc(x.v) + '.mp4" poster="' + MEDIA + esc(x.v) + '.jpg" muted loop playsinline preload="metadata" aria-label="' + esc(T(p.title) + ' · ' + lab) + '"></video>' + slate +
        (x.mute ? '<span class="mute">' + (LG ? 'NO AUDIO' : 'SIN AUDIO') + '</span>' : '<button type="button" class="snd" aria-pressed="false"></button>');
      var v = $('video', st), b = $('.snd', st);
      if (!RM.matches && worksVis) v.play().catch(function () {});
      if (b) {
        sndLabel(b, false);
        b.addEventListener('click', function () {
          if (v.muted) { stopOthers('trabajo'); muteWorks(v); v.muted = false; v.currentTime = 0; v.play().catch(function () {}); sndLabel(b, true); }
          else { v.muted = true; sndLabel(b, false); if (RM.matches) v.pause(); }
        });
      }
    } else {
      st.innerHTML = '<img src="' + MEDIA + esc(x.i) + '" alt="' + esc(T(p.title) + ' · ' + lab) + '">' + slate;
    }
    var ml = $('.mlbl', el); if (ml) ml.textContent = lab;
  }
  var worksVis = false;
  function renderCues() {
    if (!box) return;
    pauseWorks();
    if (ro) ro.disconnect();
    box.innerHTML = '';
    $('#cueCount').textContent = P.length + ' cues';
    P.forEach(function (p, i) {
      var o = openIdx === i, id = 'cue-' + i;
      var audio = p.audio ? '<div class="au"><div class="wv"><canvas data-seed="' + (i * 13 + 7) + '" data-src="' + esc(p.audio) + '" data-prog="0"></canvas><input type="range" min="0" max="1000" value="0" aria-label="' + (LG ? 'Seek in sample' : 'Avanzar en la muestra') + '"></div><div class="act"><button type="button" class="play" aria-pressed="false" aria-label="' + (LG ? 'Play' : 'Reproducir') + '"></button><span class="time">0:00</span><span>' + (LG ? 'Sample' : 'Muestra') + ' · ' + esc(T(p.title)) + '</span></div></div>' : '';
      var link = p.link ? '<a class="xlink" href="' + esc(p.link[1]) + '" target="_blank" rel="noopener">' + esc(p.link[0]) + ' ↗</a>' : '';
      var md = p.media || [], nv = md.filter(function (x) { return x.v; }).length, nf = md.length - nv;
      var badge = md.length ? '<em class="mat" aria-label="' + esc(matLabel(nv, nf)) + '">' + (nv ? '▶ ' + nv : '') + (nv && nf ? ' · ' : '') + (nf ? '▣ ' + nf : '') + '</em>' : '';
      var viewer = md.length ? '<div class="mv"><div class="stage"></div>' + (md.length > 1 ? '<div class="thumbs" role="group" aria-label="' + (LG ? 'Material' : 'Material') + '">' + md.map(function (x, j) {
        return '<button type="button" data-j="' + j + '" aria-pressed="false" aria-label="' + esc(T(x.l)) + '"><img src="' + MEDIA + esc(x.v ? x.v + '.jpg' : x.i) + '" alt="" loading="lazy"><i aria-hidden="true">' + (x.v ? '▶' : '▣') + '</i></button>';
      }).join('') + '</div>' : '') + '</div>' : '';
      var el = document.createElement('div'); el.className = 'cue';
      el.innerHTML =
        '<h3 style="margin:0;font:inherit"><button type="button" class="rowb" aria-expanded="' + o + '" aria-controls="' + id + '">' +
        '<span class="n">' + esc(p.code) + '-' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
        '<span class="pt">' + esc(T(p.title)) + badge + '<i aria-hidden="true"></i></span>' +
        '<span class="st">' + esc(T(p.studio)) + '</span>' +
        '<span class="ta">' + esc(T(p.role)) + '</span>' +
        '<span class="lg">' + esc(p.lang) + '</span></button></h3>' +
        '<div class="xp' + (o ? ' open' : '') + '" id="' + id + '" role="region"><div><div class="xin' + (md.length ? ' has-media' : (p.audio ? '' : ' solo')) + '">' + viewer +
        '<p>' + esc(T(p.desc)) + '<span class="via">' + esc(T(p.role)) + ' · ' + esc(T(p.via)) + '</span>' + (md.length ? '<span class="mlbl"></span>' : '') + link + '</p>' + audio +
        '</div></div></div>';
      box.appendChild(el);
      $('.rowb', el).addEventListener('click', function () { toggle(i); });
      if (p.audio) bindPlayer(el, p);
      if (md.length) {
        $$('.thumbs button', el).forEach(function (b) { b.addEventListener('click', function () { showMedia(el, i, +b.dataset.j); }); });
        if (o) showMedia(el, i, sel[i] || 0);
      }
    });
    $$('#cues canvas').forEach(function (c) { if (ro) ro.observe(c); });
    if (P[openIdx] && P[openIdx].audio) loadPeaks(P[openIdx].audio, $$('.cue')[openIdx].querySelector('canvas'));
  }
  function toggle(i) {
    openIdx = openIdx === i ? -1 : i;
    $$('.cue').forEach(function (c, j) {
      var o = openIdx === j;
      $('.rowb', c).setAttribute('aria-expanded', String(o));
      $('.xp', c).classList.toggle('open', o);
      if (o && P[j].audio) { var cv = $('canvas', c); setTimeout(function () { drawWave(cv); loadPeaks(P[j].audio, cv); }, 60); }
      if (P[j].media) { if (o) showMedia(c, j, sel[j] || 0); else $$('video', c).forEach(function (v) { v.pause(); v.muted = true; }); }
    });
    if (AU.on) AU.tone(DOREMI[i % 3] * 2, { d: .2, type: 'sine', g: .04 });
  }

  /* ---------- aparición al scrollear + sección activa ---------- */
  if ('IntersectionObserver' in window && !RM.matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.rv').forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 4) * 70 + 'ms';
      io.observe(el);
    });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
  if ('IntersectionObserver' in window) {
    var links = $$('.nav a');
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['muestras', 'trabajos', 'servicios', 'perfil', 'contacto'].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- copiar mail ---------- */
  var toast = $('#toast'), tt = 0;
  function say(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 1800); }
  $('#copy').addEventListener('click', function () {
    var mail = 'Federicoafernandezs@gmail.com';
    var ok = function () { say(LG ? 'Email copied' : 'Mail copiado'); };
    if (navigator.clipboard) navigator.clipboard.writeText(mail).then(ok, function () { say(mail); }); else say(mail);
  });
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- muestras antes / después ---------- */
  var S = window.FF_SAMPLES || [], absBox = $('#abs'), AC = null, cards = [], abRaf = 0;
  var vid = $('#monitor'), vidBox = vid ? vid.parentNode : null;
  function abCtx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  var LUTS = {};
  function lut(t) {
    if (LUTS[t]) return LUTS[t];
    var st = t === 'light'
      ? [[0, [255, 255, 255]], [.22, [236, 234, 231]], [.45, [168, 163, 157]], [.62, [240, 120, 60]], [.8, [214, 66, 0]], [1, [36, 12, 2]]]
      : [[0, [20, 19, 18]], [.22, [44, 42, 40]], [.45, [112, 106, 100]], [.62, [190, 70, 12]], [.8, [243, 79, 1]], [1, [255, 228, 205]]];
    var L = new Uint8ClampedArray(768);
    for (var v = 0; v < 256; v++) {
      var x = v / 255, k = 0; while (k < st.length - 2 && x > st[k + 1][0]) k++;
      var a = st[k], b = st[k + 1], f = (x - a[0]) / (b[0] - a[0]);
      for (var c = 0; c < 3; c++) L[v * 3 + c] = a[1][c] + (b[1][c] - a[1][c]) * Math.max(0, Math.min(1, f));
    }
    return (LUTS[t] = L);
  }
  function paint(cv) {
    var img = cv._img; if (!img || !img.complete || !img.naturalWidth) return;
    var t = d.dataset.site === 'light' ? 'light' : 'dark'; if (cv._t === t) return; cv._t = t;
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    var x = cv.getContext('2d'); x.drawImage(img, 0, 0);
    var id = x.getImageData(0, 0, cv.width, cv.height), p = id.data, L = lut(t);
    for (var i = 0; i < p.length; i += 4) { var v = p[i] * 3; p[i] = L[v]; p[i + 1] = L[v + 1]; p[i + 2] = L[v + 2]; p[i + 3] = 255; }
    x.putImageData(id, 0, 0);
    var ld = $('.ld', cv.parentNode); if (ld) ld.remove();
  }
  function loadSpec(cv, src) { var im = new Image(); im.decoding = 'async'; im.onload = function () { paint(cv); }; im.src = src; cv._img = im; }
  function pct(db) { return Math.max(.04, Math.min(1, (db + 80) / 60)); }
  function dbf(v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', LG ? '.' : ',') + ' dB'; }
  function abText(c) {
    var s = c.s, el = c.el;
    $('h3', el).textContent = T(s.title);
    $('.tg', el).textContent = T(s.tag);
    $('.st span', el).textContent = c.side === 'b' ? (LG ? 'After · cleaned' : 'Después · limpio') : (LG ? 'Before · original' : 'Antes · original');
    $('.lbl', el).textContent = c.side === 'b' ? (LG ? 'Cleaned' : 'Limpio') : 'Original';
    var bs = $$('.sw button', el); bs[0].textContent = LG ? 'Before' : 'Antes'; bs[1].textContent = LG ? 'After' : 'Después';
    $('.sw', el).setAttribute('aria-label', LG ? 'Version' : 'Versión');
    $('.meter .cap', el).textContent = LG ? 'Noise floor (dBFS)' : 'Piso de ruido (dBFS)';
    var rs = $$('.meter .r', el);
    $('.k', rs[0]).textContent = LG ? 'Before' : 'Antes'; $('.v', rs[0]).textContent = dbf(s.floor[0]);
    $('.k', rs[1]).textContent = LG ? 'After' : 'Después'; $('.v', rs[1]).textContent = dbf(s.floor[1]);
    $('.ab-hint', el).textContent = LG ? 'Switch while it plays. Tap the spectrogram to jump to any point.' : 'Cambiá mientras suena. Tocá el espectrograma para saltar a cualquier momento.';
    $('.ab-view input', el).setAttribute('aria-label', LG ? 'Seek in ' + T(s.title) : 'Avanzar en ' + T(s.title));
    setAbPlay(c, c.playing);
    $('.ab-view', el).setAttribute('aria-label', LG
      ? 'Spectrogram of ' + T(s.title) + '. The original shows background noise across the whole range; the cleaned version leaves only the voice.'
      : 'Espectrograma de ' + T(s.title) + '. El original muestra ruido de fondo en todo el rango; la versión limpia deja solo la voz.');
  }
  function abLang() { cards.forEach(abText); }
  function setAbPlay(c, on) {
    var b = $('.play', c.el);
    b.setAttribute('aria-pressed', String(!!on));
    b.setAttribute('aria-label', (on ? (LG ? 'Pause ' : 'Pausar ') : (LG ? 'Play ' : 'Reproducir ')) + T(c.s.title));
  }
  function pos(c) { if (!c.playing) return c.off; return Math.min(c.dur, AC.currentTime - c.t0); }
  function draw(c) {
    var p = pos(c), f = p / c.dur, view = $('.ab-view', c.el);
    $('.head', c.el).style.transform = 'translateX(' + (f * view.clientWidth) + 'px)';
    $('time', c.el).textContent = fmt(p) + ' / ' + fmt(c.dur);
    $('.ab-view input', c.el).value = Math.round(f * 1000);
  }
  function loop() { var any = false; cards.forEach(function (c) { if (c.playing) { any = true; draw(c); if (pos(c) >= c.dur - .02) abStop(c, true); } }); abRaf = any ? requestAnimationFrame(loop) : 0; }
  function fetchBuf(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }).then(function (b) { return new Promise(function (res, rej) { AC.decodeAudioData(b, res, rej); }); }); }
  function ensure(c) {
    if (c.ready) return c.ready;
    var b = $('.play', c.el); b.classList.add('busy');
    c.ready = Promise.all([fetchBuf(c.s.a), fetchBuf(c.s.b)]).then(function (bf) {
      c.bufA = bf[0]; c.bufB = bf[1]; c.dur = Math.min(bf[0].duration, bf[1].duration); b.classList.remove('busy');
    }, function (e) { b.classList.remove('busy'); c.ready = null; say(LG ? 'Could not load the audio' : 'No se pudo cargar el audio'); throw e; });
    return c.ready;
  }
  function stopOthers(keep) {
    cards.forEach(function (c) { if (c !== keep && c.playing) abStop(c); });
    if (keep !== 'player' && !player.paused) player.pause();
    if (keep !== 'video' && vid && !vid.paused) vid.pause();
    if (keep !== 'trabajo') muteWorks(null);
  }
  function abStart(c) {
    var ctx = abCtx(); if (!ctx) return;
    stopOthers(c);
    ensure(c).then(function () {
      if (c.off >= c.dur - .05) c.off = 0;
      var t = ctx.currentTime + .04;
      c.gA = ctx.createGain(); c.gB = ctx.createGain();
      c.gA.gain.value = c.side === 'a' ? 1 : 0; c.gB.gain.value = c.side === 'b' ? 1 : 0;
      c.sA = ctx.createBufferSource(); c.sA.buffer = c.bufA; c.sA.connect(c.gA).connect(ctx.destination);
      c.sB = ctx.createBufferSource(); c.sB.buffer = c.bufB; c.sB.connect(c.gB).connect(ctx.destination);
      c.sA.start(t, c.off); c.sB.start(t, c.off);
      c.t0 = t - c.off; c.playing = true; setAbPlay(c, true);
      if (!abRaf) abRaf = requestAnimationFrame(loop);
    }).catch(function () {});
  }
  function abStop(c, ended) {
    if (!c.playing) return;
    c.off = ended ? 0 : pos(c); c.playing = false;
    try { c.sA.stop(); c.sB.stop(); } catch (e) {}
    c.sA.disconnect(); c.sB.disconnect();
    setAbPlay(c, false); draw(c);
  }
  function setSide(c, side) {
    if (c.side === side) return;
    var back = side === 'a'; c.side = side; c.el.dataset.side = side; c.touched = true;
    $$('.sw button', c.el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.side === side)); });
    if (c.playing && AC) {
      var t = AC.currentTime;
      c.gA.gain.setTargetAtTime(side === 'a' ? 1 : 0, t, .015);
      c.gB.gain.setTargetAtTime(side === 'b' ? 1 : 0, t, .015);
    }
    var sc = $('.scan', c.el);
    if (!RM.matches) { sc.classList.remove('go', 'back'); void sc.offsetWidth; sc.classList.add(back ? 'back' : 'go'); }
    abText(c);
  }
  function buildAB() {
    if (!absBox || !S.length) return;
    S.forEach(function (s, i) {
      var el = document.createElement('article'); el.className = 'ab'; el.dataset.side = 'a';
      el.innerHTML =
        '<header class="ab-h"><span class="n">DIA-CLN ' + esc(s.id) + '</span><h3></h3><span class="tg"></span><span class="st"><i aria-hidden="true"></i><span></span></span></header>' +
        '<div class="ab-view" role="group"><div class="ld">' + (LG ? 'Loading…' : 'Cargando…') + '</div><canvas class="ca" aria-hidden="true"></canvas><canvas class="cb" aria-hidden="true"></canvas>' +
        '<div class="scan" aria-hidden="true"></div><div class="head" aria-hidden="true"></div><span class="lbl" aria-hidden="true"></span>' +
        '<span class="hz" aria-hidden="true"><span>10 kHz</span><span>1 kHz</span><span>100 Hz</span></span>' +
        '<input type="range" min="0" max="1000" value="0"></div>' +
        '<div class="ab-ctl"><button type="button" class="play" aria-pressed="false"></button><time>0:00 / 0:' + (s.dur < 10 ? '0' : '') + s.dur + '</time>' +
        '<div class="sw" role="group"><button type="button" data-side="a" aria-pressed="true"></button><button type="button" data-side="b" aria-pressed="false"></button></div>' +
        '<div class="meter"><span class="cap"></span>' +
        '<div class="r a"><span class="k"></span><span class="bar"><i style="--w:' + (pct(s.floor[0]) * 100) + '%"></i></span><span class="v"></span></div>' +
        '<div class="r b"><span class="k"></span><span class="bar"><i style="--w:' + (pct(s.floor[1]) * 100) + '%"></i></span><span class="v"></span></div></div>' +
        '<p class="ab-hint"></p></div>';
      absBox.appendChild(el);
      var c = { s: s, el: el, side: 'a', off: 0, dur: s.dur, playing: false };
      cards.push(c);
      $('.meter .bar i', el).style.width = 'var(--w)'; $$('.meter .bar i', el)[1].style.width = 'var(--w)';
      abText(c);
      $('.play', el).addEventListener('click', function () { c.playing ? abStop(c) : abStart(c); });
      $$('.sw button', el).forEach(function (b) { b.addEventListener('click', function () { setSide(c, b.dataset.side); }); });
      var rng = $('.ab-view input', el);
      rng.addEventListener('input', function () {
        c.off = (rng.value / 1000) * c.dur;
        if (c.playing) { abStop(c); abStart(c); } else draw(c);
      });
      rng.addEventListener('change', function () { if (!c.playing) abStart(c); });
      el._cards = c;
    });
    // espectrogramas: se cargan cuando la sección se acerca
    var load = function (c) { if (c.loaded) return; c.loaded = true; loadSpec($('.ca', c.el), c.s.specA); loadSpec($('.cb', c.el), c.s.specB); };
    if ('IntersectionObserver' in window) {
      var lo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target._cards); e.target.classList.add('in'); lo.unobserve(e.target); } }); }, { rootMargin: '400px 0px' });
      cards.forEach(function (c) { lo.observe(c.el); });
    } else cards.forEach(function (c) { load(c); c.el.classList.add('in'); });
    new MutationObserver(function () { cards.forEach(function (c) { paint($('.ca', c.el)); paint($('.cb', c.el)); }); }).observe(d, { attributes: true, attributeFilter: ['data-site'] });
    window.addEventListener('resize', function () { cards.forEach(draw); });
  }
  buildAB();
  if ('IntersectionObserver' in window && box) {
    new IntersectionObserver(function (es) {
      worksVis = es[0].isIntersecting;
      $$('#cues .xp.open video').forEach(function (v) { if (worksVis && !RM.matches) v.play().catch(function () {}); else if (!worksVis) v.pause(); });
    }, { rootMargin: '100px 0px' }).observe(box);
  } else worksVis = true;
  player.addEventListener('play', function () { stopOthers('player'); });
  if (vid) {
    var rdPlay = $('#rdPlay');
    vid.controls = false;                                   // controles nativos recién al reproducir
    vid.addEventListener('play', function () { vid.controls = true; });
    rdPlay.addEventListener('click', function () { vid.play().catch(function () {}); });
    vid.addEventListener('play', function () { vidBox.classList.add('on'); stopOthers('video'); });
    vid.addEventListener('ended', function () { vidBox.classList.remove('on'); });
  }

  /* ---------- timecode del hero (corre solo; con audio, sigue al reproductor) ---------- */
  var hero = $('.hero'), t0 = performance.now(), heroVis = true;
  setInterval(function () {
    if (!heroVis || document.hidden || RM.matches || (cur && !player.paused)) return;
    tcEl.textContent = tc((performance.now() - t0) / 1000);
  }, 80);
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; hero.classList.toggle('paused', !heroVis); }).observe(hero);
  }

  /* ---------- intro automática ---------- */
  var intro = $('#intro'), done = false;
  function ready() { document.body.classList.add('ready'); }
  function endIntro() {
    if (done) return; done = true;
    try { sessionStorage.setItem('ff-intro', '1'); } catch (e) {}
    d.classList.remove('intro-on'); ready();
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function runIntro() {
    AU.on = true;
    AU.ensure();   // si el navegador permite audio sin interacción, suena; si no, la intro va en silencio
    var ks = $$('.knob', intro), i = 0;
    wait(500).then(function step() {
      if (done) return;
      if (i < 3) { ks[i].style.setProperty('--r', (40 + i * 25) + 'deg'); AU.tone(DOREMI[i], { d: .6 }); i++; return wait(420).then(step); }
      $('.fd', intro).classList.add('up'); AU.tone(DOREMI[0] * 2, { d: 1, type: 'sine', g: .08 });
      return wait(320).then(function () { $('.inm', intro).classList.add('on'); return wait(1200); })
        .then(function () { if (done) return; intro.classList.add('out'); return wait(780).then(endIntro); });
    });
  }
  if (d.classList.contains('intro-on')) {
    $('#skip').addEventListener('click', endIntro);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !done) endIntro(); });
    runIntro();
  } else { ready(); }

  /* ---------- arranque ---------- */
  if (LG) applyLang(); else { themeLabel(); renderCues(); }
})();
