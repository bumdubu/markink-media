/* media base: the folder next to this script, unless set */
(function(){try{if(window.MI_SERVICES_MEDIA)return;var cs=document.currentScript;if(cs&&/xidmetler(\.min)?\.js/.test(cs.src))window.MI_SERVICES_MEDIA=cs.src.replace(/xidmetler(\.min)?\.js.*$/,'media/');}catch(e){}})();
/* =========================================================
   MARK&INK — XİDMƏTLƏR (v4) · hərəkət sistemi
   - Pin yoxdur: yapışan hissələr CSS sticky ilə, animasiyalar scrub ilə.
     Sürətli yuxarı/aşağı skrollda və ölçü dəyişəndə ilişmir.
   - GSAP + ScrollTrigger temada var. Yoxdursa səhifə statik, tam oxunaqlı qalır.
   ========================================================= */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ua = navigator.userAgent;
  var webkitOnly0 = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ||
    (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android/.test(ua));
  var G = function () { return !!(window.gsap && window.ScrollTrigger) && !reduce; };
  function cv(el, n, fb) { var v = getComputedStyle(el).getPropertyValue(n).trim(); return v || fb; }
  function io(el, onIn, onOut, opt) {
    if (!('IntersectionObserver' in window)) { onIn && onIn(); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? onIn && onIn() : onOut && onOut(); }); }, opt || { threshold: 0.15 }).observe(el);
  }
  function once(el, fn, margin) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { o.disconnect(); fn(); } }, { rootMargin: margin || '0px' });
    o.observe(el);
  }
  /* mətni hərflərə böl (söz bütövlüyü qorunur) */
  function chars(el, noLabel) {
    if (el._c) return el._c;
    var out = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
        Array.from(part).forEach(function (ch) { var s = document.createElement('span'); s.className = 'c'; s.textContent = ch; w.appendChild(s); out.push(s); });
        frag.appendChild(w);
      });
      el.replaceChild(frag, n);
    });
    if (!noLabel && !el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    return (el._c = out);
  }
  function kinetic(el, cs) {
    if (!finePointer || reduce || !window.gsap) return;
    el.addEventListener('mouseenter', function () {
      var sh = cv(el, '--ink', '#12382E');
      gsap.killTweensOf(cs);
      gsap.timeline()
        .to(cs, { y: -6, scale: 1.18, textShadow: '2px 2px 0 ' + sh, rotation: function () { return gsap.utils.random(-14, 14); }, duration: 0.28, ease: 'power2.out', stagger: 0.02 })
        .to(cs, { y: 0, scale: 1, rotation: 0, textShadow: '0px 0px 0 rgba(0,0,0,0)', duration: 0.6, ease: 'back.out(3)', stagger: 0.02 }, 0.22);
    });
  }
  function lines(el, delay) {
    if (!el || !G()) return;
    var ls = $$('.xs-line > span', el); if (!ls.length) return;
    gsap.set(ls, { yPercent: 118 });
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { gsap.to(ls, { yPercent: 0, duration: 1.15, ease: 'power4.out', stagger: 0.1, delay: delay || 0 }); } });
  }

  /* ---------- şəkillər ---------- */
  function initImages(root) {
    var imgBase = window.MI_SERVICES_IMG || root.getAttribute('data-img');
    var media = window.MI_SERVICES_MEDIA || root.getAttribute('data-media') || '';
    var proj = $$('img[data-src]', root), med = $$('img[data-m]', root);
    proj.concat(med).forEach(function (im) { im.loading = 'lazy'; im.decoding = 'async'; });
    med.forEach(function (im) { im.src = media + im.getAttribute('data-m') + '.webp'; });
    function apply(map) { proj.forEach(function (im) { var n = im.getAttribute('data-src'); im.src = map ? (map[n] || '') : imgBase + n + '.webp'; }); }
    if (imgBase) { apply(null); return; }
    fetch('/feeds/posts/default?alt=json&max-results=150').then(function (r) { return r.json(); }).then(function (d) {
      var map = {};
      ((d.feed && d.feed.entry) || []).forEach(function (e) {
        var html = (e.content && e.content.$t) || '', m, re = /src="([^"]+)"/g;
        while ((m = re.exec(html))) { var u = m[1]; map[u.split('/').pop().replace(/\.(jpe?g|png|webp)$/i, '')] = u.replace(/\/s\d+(-[^/]*)?\//, '/s1200/'); }
      });
      apply(map); window.ScrollTrigger && ScrollTrigger.refresh();
    }).catch(function () {});
  }

  /* ---------- şəffaf animasiyalar (WebM alfa / Safari üçün WebP) ---------- */
  var ARROWJS = '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 12 L12 2 M4 2 H12 V10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var IP0 = 1; var IP = '<svg class="i-pause" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor"/><rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor"/></svg>';
  var IPL = '<svg class="i-play" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9l7.5-4.5z" fill="currentColor"/></svg>';
  function initAnim(st, base) {
    var name = st.getAttribute('data-anim'), label = st.getAttribute('data-label') || '';
    var loopFrom = parseFloat(st.getAttribute('data-loop-from') || '0'), poster = base + name + '-poster.webp';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'xs-toggle';
    btn.setAttribute('aria-label', 'Animasiyanı dayandır və ya oynat'); btn.innerHTML = IP + IPL;
    var el, built = false, paused = reduce, vis = false, t, webkitOnly = webkitOnly0;
    function build() {
      if (built) return; built = true;
      if (webkitOnly) { el = new Image(); el.className = 'xs-anim'; el.alt = label; el.src = poster; }
      else {
        el = document.createElement('video'); el.className = 'xs-anim';
        el.muted = true; el.defaultMuted = true; el.playsInline = true; el.setAttribute('muted', ''); el.setAttribute('playsinline', '');
        el.setAttribute('aria-label', label); el.preload = 'auto'; el.poster = poster;
        if (!loopFrom) el.loop = true; else el.addEventListener('ended', function () { el.currentTime = loopFrom; el.play().catch(function () {}); });
        el.src = base + name + '.webm';
        el.addEventListener('canplay', function () { if (vis && !paused) { var q = el.play(); q && q.catch && q.catch(function () {}); } });
        el.addEventListener('error', function () { var im = new Image(); im.className = 'xs-anim'; im.alt = label; im.src = base + name + '.webp'; el.replaceWith(im); el = im; webkitOnly = true; });
      }
      st.insertBefore(el, st.firstChild); st.appendChild(btn);
      if (st.hasAttribute('data-sound') && !webkitOnly) {
        var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'xs-snd'; sb.setAttribute('aria-pressed', 'false'); sb.textContent = 'Səsi aç';
        sb.addEventListener('click', function () { var on = el.muted; el.muted = !on; sb.setAttribute('aria-pressed', on ? 'true' : 'false'); sb.textContent = on ? 'Səsi bağla' : 'Səsi aç'; if (on) { var q = el.play(); q && q.catch && q.catch(function () {}); } });
        st.appendChild(sb);
      }
    }
    function play() {
      st.classList.remove('is-paused'); if (!el) return;
      if (webkitOnly) {
        if (loopFrom) { el.src = base + name + '-intro.webp'; (new Image()).src = base + name + '-loop.webp'; clearTimeout(t); t = setTimeout(function () { if (vis && !paused) el.src = base + name + '-loop.webp'; }, loopFrom * 1000); }
        else el.src = base + name + '.webp';
      } else { if (el.readyState === 0 && el.networkState !== 2) el.load(); var p = el.play(); p && p.catch && p.catch(function () {}); }
    }
    function pause() { st.classList.add('is-paused'); if (!el) return; clearTimeout(t); webkitOnly ? (el.src = poster) : el.pause(); }
    btn.addEventListener('click', function () { paused = !paused; paused ? pause() : play(); });
    var hold = st.hasAttribute('data-hold'), armed = false;
    st._play = function () { if (armed) return; armed = true; build(); if (!webkitOnly && el) { try { el.currentTime = 0; } catch (e) {} } if (!paused) play(); };
    st._reset = function () { if (!armed) return; armed = false; if (!el) return; if (webkitOnly) { el.src = poster; } else { el.pause(); try { el.currentTime = 0; } catch (e) {} } };
    once(st, build, '700px 0px');
    io(st, function () { vis = true; build(); if (hold && !armed) return; paused ? st.classList.add('is-paused') : play(); }, function () { vis = false; if (built) pause(); }, { threshold: 0.01 });
  }
  function initVids(root) {
    $$('.xs-vid[data-video]', root).forEach(function (box) {
      box.setAttribute('data-video', box.getAttribute('data-video'));
      var v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none';
      var im = $('img', box); if (im) v.poster = im.src || '';
      once(box, function () { v.src = box.getAttribute('data-video'); }, '500px 0px');
      io(box, function () { var p = v.play(); p && p.catch && p.catch(function () {}); }, function () { v.pause(); });
      if (im) im.replaceWith(v); else box.appendChild(v);
      box.classList.add('has-video');
    });
  }

  /* ---------- başlıq arxasında bulanıqlıq ---------- */
  function initNavBlur() {
    var html = document.documentElement, on = null;
    function upd() { var s = window.pageYOffset > 40; if (s !== on) { on = s; html.classList.toggle('xs-scrolled', s); } }
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* =========================================================
     AÇILIŞ
     ========================================================= */
  function initHero(root) {
    var h = $('.xs-hero', root); if (!h) return;
    var pin = $('.xs-hero-pin', h), t = $('.xs-hero-h', h), foot = $('.xs-hero-foot', h) || document.createElement('i');
    if (G()) {
      var ls = $$('.xs-line > span', h), sw = $('.xs-swash path', h), hl = $('.xs-hl', h), cat = $('.xs-hero-cat', h);
      gsap.set(ls, { yPercent: 118 });
      gsap.to(ls, { yPercent: 0, duration: 1.3, ease: 'power4.out', stagger: 0.14, delay: 0.1 });
      if (hl) gsap.fromTo(hl, { scale: 0.4, rotation: -18 }, { scale: 1, rotation: -3, duration: 0.9, ease: 'back.out(2.6)', delay: 0.75 });
      if (sw) { var L = sw.getTotalLength(); gsap.fromTo(sw, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 1 }); }
      if (cat) {
        gsap.fromTo(cat, { yPercent: 70, autoAlpha: 0, rotation: 14 }, { yPercent: 0, autoAlpha: 1, rotation: 0, duration: 1.1, ease: 'back.out(1.8)', delay: 1.2 });
        gsap.to(cat, { rotation: -4, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.4, transformOrigin: '50% 100%' });
      }
    }
    // ana səhifədəki kimi: əvvəl ekranı dolduran söz, skrollda kiçilib yuxarıda qalır
    var rib = null; root._setRib = function (r) { rib = r; };
    if (G()) gsap.from($$('.xs-hpill', h), { scale: 0, rotation: function (i) { return i ? -40 : 40; }, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.15, delay: 1.3 });
    function navB() { var n = document.querySelector('.nav,header,nav'); var b = n ? n.getBoundingClientRect().bottom : 0; return Math.max(72, Math.min(120, b + 10)); }
    function upd() {
      if (window.innerWidth < 768 || reduce) { if (rib && !rib.on) { rib.on = true; rib.draw(); } t.style.transform = ''; foot.style.opacity = ''; foot.style.transform = ''; return; }
      var r = h.getBoundingClientRect(), ph = pin.offsetHeight, H = Math.max(1, h.offsetHeight - ph);
      var raw = Math.min(Math.max(-r.top, 0), H) / H, p = Math.min(1, raw / 0.7); p = p * p * (3 - 2 * p);
      var th = t.offsetHeight, y0 = Math.max(navB() + 20, (ph - th) / 2 - ph * 0.04), y1 = navB() - 4, k = 1 - 0.48 * p;
      t.style.transform = 'translate3d(0,' + (y0 + (y1 - y0) * p).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
      if (rib) { if (p > 0.55 && !rib.on) { rib.on = true; rib.draw(); } else if (p < 0.2 && rib.on) { rib.on = false; rib.hide(); } }
      var f = Math.min(1, Math.max(0, (p - 0.45) / 0.45));
      foot.style.opacity = f.toFixed(3); foot.style.transform = 'translate3d(0,' + ((1 - f) * 30).toFixed(1) + 'px,0)';
      foot.style.visibility = f > 0.01 ? 'visible' : 'hidden';
    }
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    if (document.fonts) document.fonts.ready.then(upd);
    if (window.gsap) gsap.ticker.add(function () { var b = h.getBoundingClientRect(); if (b.bottom > -50 && b.top < innerHeight) upd(); });
    upd();
  }

  /* lent: ekrana gələndə sağdan sola çəkilir və yerində qalır; mətn skrollla axır */
  function initTapes(root) {
    var sec = $('.xs-tapes', root); if (!sec) return;
    var bg = $('.xs-rib-bg', sec), mk = $('.xs-rib-m', sec), tp = $('textPath', sec);
    if (!G()) return;
    var L = bg.getTotalLength();
    gsap.set([bg, mk], { strokeDasharray: L + ' ' + (L + 10), strokeDashoffset: -L });
    var r = { on: false, draw: function () { gsap.to([bg, mk], { strokeDashoffset: 0, duration: 1.3, ease: 'power2.out', overwrite: true }); }, hide: function () { gsap.to([bg, mk], { strokeDashoffset: -L, duration: 0.6, ease: 'power2.in', overwrite: true }); } };
    if (sec.closest('.xs-hero') && root._setRib) root._setRib(r);
    else gsap.to([bg, mk], { strokeDashoffset: 0, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 85%', once: true } });
    var st = { o: 0 };
    gsap.fromTo(st, { o: 0 }, { o: -1500, ease: 'none', scrollTrigger: { trigger: sec.closest('.xs-hero') || sec, start: 'top top', end: 'bottom top', scrub: 0.8 },
      onUpdate: function () { tp.setAttribute('startOffset', st.o.toFixed(1)); } });
  }

  /* bölmə başlıqları: hərflər fırlanaraq qalxır, sətirlər əks tərəfə sürüşür */
  function initHeads(root) {
    $$('.xs-svc .xs-h, .xs-motion .xs-h, .xs-process > .xs-h, .xs-works .xs-h, .xs-cta .xs-h, .xd .xs-h, .xa .xs-h:not(.ab-h1)', root).forEach(function (h) {
      var spans = $$('.xs-line > span', h); if (!G()) return;
      var cs = []; spans.forEach(function (sp) { cs = cs.concat(chars(sp, true)); });
      gsap.set(cs, { yPercent: 120, rotation: function () { return gsap.utils.random(-22, 22); }, transformOrigin: '50% 100%' });
      ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () {
        gsap.to(cs, { yPercent: 0, rotation: 0, duration: 1.05, ease: 'back.out(1.7)', stagger: { each: 0.028, from: 'start' } });
      } });
    });
  }

  /* =========================================================
     BƏYANAT: hərf dalğası + kənardan açılan teqlər
     ========================================================= */
  function initSays(root) {
    if (!G()) return;
    $$('.xs-say-t', root).forEach(function (p) {
      gsap.from(p, { y: 36, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 90%', once: true } });
    });
  }

  /* necə işləyirik: xətt çəkilir, başlıq hərf-hərf qalxır */
  function initRules(root) {
    if (!G()) return;
    $$('.xs-rule', root).forEach(function (r, k) { r.style.setProperty('--k', k);
      var ln = $('.xs-rule-line', r), h = $('.xs-rule-h', r), b = $('.xs-rule-b', r), st = $('.xs-rule-st', r);
      gsap.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 90%', once: true } });
      var tn = []; Array.prototype.slice.call(h.childNodes).forEach(function (n) { if (n.nodeType === 3) tn.push(n); });
      var wrap = document.createElement('span'); wrap.style.display = 'inline-block'; tn.forEach(function (n) { wrap.appendChild(document.createTextNode(n.textContent)); n.remove(); }); h.appendChild(wrap);
      var cs = chars(wrap, true);
      gsap.set(cs, { yPercent: 110, rotation: function () { return gsap.utils.random(-18, 18); }, transformOrigin: '50% 100%' });
      h.style.overflow = 'hidden'; h.style.paddingTop = '.12em';
      ScrollTrigger.create({ trigger: r, start: 'top 82%', once: true, onEnter: function () {
        gsap.to(cs, { yPercent: 0, rotation: 0, duration: 1, ease: 'back.out(1.6)', stagger: 0.025 });
        gsap.from(b, { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: 0.2 });
        if (st) gsap.from(st, { scale: 0.3, rotation: -30, duration: 0.9, ease: 'back.out(2.2)', delay: 0.4 });
      } });
    });
  }

  /* =========================================================
     MENYU — şəkil yalnız siçan həqiqətən tərpənəndə çıxır
     ========================================================= */
  function initMenu(root) {
    var sec = $('.xs-menu', root); if (!sec) return;
    lines($('.xs-menu-title', sec));
    var rows = $$('.xs-menu-row', sec), peek = $('.xs-peek', sec), list = $('.xs-menu-list', sec);
    rows.forEach(function (r) {
      kinetic(r, chars($('.xs-menu-name', r)));
      r.addEventListener('click', function (e) { var t = document.getElementById(r.getAttribute('href').slice(1)); if (t) { e.preventDefault(); hide(true); go(t); } });
    });
    if (G()) gsap.from(rows, { y: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: list, start: 'top 82%', once: true } });
    if (!peek) return;
    if (!finePointer || !window.gsap) { peek.remove(); return; }
    var base = sec.closest('.xs'), cur = null, shown = false, scrolling = false, st, mx = 0, my = 0;
    sec.appendChild(peek);
    var imgs = rows.map(function (r) {
      var im = document.createElement('img'); im.alt = ''; peek.appendChild(im);
      im._src = function () { var n = r.getAttribute('data-peek'), m = r.getAttribute('data-peekm'); var s = n ? $('img[data-src="' + n + '"]', base) : $('img[data-m="' + m + '"]', base); return s && (s.getAttribute('src') || s.currentSrc); };
      return im;
    });
    gsap.set(peek, { autoAlpha: 0, scale: 0.6, yPercent: -50 });
    var qx = gsap.quickTo(peek, 'x', { duration: 0.45, ease: 'power3' }), qy = gsap.quickTo(peek, 'y', { duration: 0.45, ease: 'power3' });
    function hide(now) {
      shown = false; cur = null;
      gsap.to(peek, { autoAlpha: 0, scale: 0.6, duration: now ? 0.12 : 0.25, overwrite: 'auto' });
    }
    function show(i) {
      var im = imgs[i]; if (!im.getAttribute('src')) { var s = im._src(); if (s) im.src = s; }
      imgs.forEach(function (x) { x.classList.toggle('on', x === im); });
      var rb = rows[i].getBoundingClientRect(), sb = sec.getBoundingClientRect();
      var go = $('.xs-menu-go', rows[i]), gb = go ? go.getBoundingClientRect() : rb; mx = gb.left - sb.left - peek.offsetWidth - 18; my = rb.top - sb.top + rb.height / 2;
      if (!shown) { gsap.set(peek, { x: mx, y: my }); }
      shown = true; cur = i;
      gsap.to(peek, { autoAlpha: 1, scale: 1, rotation: gsap.utils.random(-6, 6), duration: 0.4, ease: 'back.out(2)', overwrite: 'auto' });
    }
    // skroll gedərkən siçanın altından keçən sətirlər şəkil açmır; siçan tərpənən kimi dərhal açılır
    window.addEventListener('scroll', function () { scrolling = true; if (shown) hide(true); clearTimeout(st); st = setTimeout(function () { scrolling = false; }, 160); }, { passive: true });
    function pos(e) {}
    rows.forEach(function (r, i) {
      r.addEventListener('mouseenter', function (e) { if (scrolling) return; show(i); qx(mx); qy(my); });
      r.addEventListener('mouseleave', function (e) { var to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.xs-menu-row'); if (!to) hide(); });
    });
    sec.addEventListener('mousemove', function (e) {
      pos(e);
      var row = e.target.closest && e.target.closest('.xs-menu-row'), i = rows.indexOf(row);
      if (i < 0) return;
      scrolling = false;
      if (i !== cur) { show(i); qx(mx); qy(my); }
    });
    // şəkilləri əvvəlcədən yüklə ki, gecikmə olmasın
    once(sec, function () { imgs.forEach(function (im) { if (!im.getAttribute('src')) { var s = im._src(); if (s) im.src = s; } }); }, '600px 0px');
    io(sec, null, function () { hide(true); }, { threshold: 0 });
    window.addEventListener('blur', function () { hide(true); });
  }

  /* =========================================================
     XİDMƏT SƏHNƏLƏRİ
     ========================================================= */
  function initStages(root) {
    if (!G()) return;
    $$('.xs-stage:not(.xd-pin-stage)', root).forEach(function (sc) {
      gsap.from(sc, { yPercent: 10, autoAlpha: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: sc, start: 'top 85%', once: true } });
      $$('.xs-bub', sc).forEach(function (b, i) {
        gsap.fromTo(b, { scale: 0, rotation: (i % 2 ? 1 : -1) * 24 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.4)', delay: 0.5 + i * 0.18, scrollTrigger: { trigger: sc, start: 'top 70%', once: true } });
      });
    });
    $$('.xs-go', root).forEach(function (g) { gsap.from(g, { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 92%', once: true } }); });
  }

  function initParallax(root) {
    if (!G()) return;
    $$('[data-speed]', root).forEach(function (el) {
      var sp = parseFloat(el.getAttribute('data-speed')); if (!sp) return;
      var sec = el.closest('section');
      gsap.fromTo(el, { y: function () { return -sp * innerHeight; } }, { y: function () { return sp * innerHeight; }, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    });
    $$('.xs-deck > .xs-st, .xs-device > .xs-st', root).forEach(function (s) {
      gsap.from(s, { scale: 0.3, rotation: -20, autoAlpha: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: s.parentNode, start: 'top 80%', once: true } });
    });
  }

  /* loqolar: lentlər növbə ilə sola və sağa axır */
  function initFolio(root) {
    $$('.xs-belt', root).forEach(function (b, i) {
      var tr = $('.xs-belt-track', b), d = parseFloat(b.getAttribute('data-dir') || 1);
      $$('.xs-lg', tr).forEach(function (c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tr.appendChild(k); });
      if (!G()) return;
      var shift = function () { return Math.max(0, Math.min(tr.scrollWidth - b.clientWidth, window.innerWidth * 0.55)); };
      gsap.fromTo(tr, { x: function () { return d < 0 ? 0 : -shift(); } }, { x: function () { return d < 0 ? -shift() : 0; }, ease: 'none',
        scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });
      gsap.from($$('.xs-lg', tr), { y: 60, autoAlpha: 0, rotation: function (k) { return [-4, 3, -2, 4][k % 4]; }, duration: 0.9, ease: 'back.out(1.5)', stagger: 0.05, scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
    });
    var sk = $('.xs-stickers', root) || $('.xd-hero--stickers', root);
    if (sk && G()) $$('.xs-sk', sk).forEach(function (im, i) {
      gsap.fromTo(im, { scale: 0, rotation: (i % 2 ? 1 : -1) * 40 }, { scale: 1, rotation: 0, ease: 'back.out(2.6)', duration: 0.8,
        scrollTrigger: { trigger: sk, start: 'top ' + (85 - i * 7) + '%', toggleActions: 'play none none reverse' } });
      gsap.to(im, { y: (i % 2 ? -1 : 1) * (window.innerWidth < 861 ? 8 : 18), ease: 'none', scrollTrigger: { trigger: sk, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  function initStacks(root) {
    if (!G()) return;
    [['.xs-deck-card', '.xs-deck'], ['.xs-step', '.xs-steps']].forEach(function (pr) {
      $$(pr[1], root).forEach(function (wrap) {
        var cards = $$(pr[0], wrap);
        cards.forEach(function (c, i) {
          var nx = cards[i + 1]; if (!nx) return;
          gsap.to(c, { scale: 0.92 + i * 0.015, rotation: pr[0] === '.xs-step' ? (i % 2 ? 2 : -2) : 0, ease: 'none', scrollTrigger: { trigger: nx, start: 'top bottom', end: 'top 30%', scrub: true } });
        });
      });
    });
    $$('.xs-step', root).forEach(function (s) {
      var st = $('.xs-st', s); if (!st) return;
      gsap.from(st, { yPercent: 40, scale: 0.6, rotation: -8, autoAlpha: 0, duration: 0.9, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 70%', once: true } });
    });
  }

  /* qrafik dizayn — əvvəl yana, sonra aşağı. Bütün ekran ölçülərində. */
  function initHScroll(root) {
    var wrap = $('.xs-hwrap', root); if (!wrap) return;
    var sticky = $('.xs-hsticky', wrap), track = $('.xs-htrack', wrap), bar = $('.xs-hbar i', wrap), dist = 0, prog = 0;
    if (reduce || !window.ScrollTrigger) { sticky.style.position = 'relative'; sticky.style.height = 'auto'; sticky.style.overflowX = 'auto'; return; }
    function measure() {
      var vh = sticky.offsetHeight || window.innerHeight;
      dist = Math.max(0, track.scrollWidth - sticky.clientWidth);
      wrap.style.height = (vh + dist) + 'px';
      update(prog);
    }
    function update(p) {
      prog = p;
      track.style.transform = 'translate3d(' + (-dist * p).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    measure();
    ScrollTrigger.create({ trigger: wrap, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { update(s.progress); }, onRefreshInit: measure, onRefresh: function (s) { update(s.progress); } });
    $$('img', track).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true }); });
    if ('ResizeObserver' in window) { var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { ScrollTrigger.refresh(); }, 120); }).observe(track); }
  }

  /* UX/UI — ekranlar içəridə sürüşür, arxa divar skroll sürətinə reaksiya verir */
  function initUX(root) {
    var sec = $('.xs-ux', root); if (!sec) return;
    var seq = $('.xs-uxseq', sec), wall = $('.xs-wall', sec), dev = $('.xs-device', sec); if (!seq || !G()) return;
    var lanes = $$('.xs-lane', wall);
    var tl = gsap.timeline({ scrollTrigger: { trigger: seq, start: 'top bottom', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    // 1) panel lentləri kənarlardan gəlir
    lanes.forEach(function (l, i) {
      var tr = $('.xs-lane-track', l), d = parseFloat(l.getAttribute('data-dir') || 1);
      var mid = function () { return -(tr.scrollWidth - innerWidth) / 2 + (i - 1) * 60; };
      tl.fromTo(tr, { x: function () { return d > 0 ? -tr.scrollWidth : innerWidth; } }, { x: mid, ease: 'power2.out', duration: 0.34 }, i * 0.03)
      // 2) qısa dayanıb, gəldiyi istiqamətdə ekrandan tam çıxır
        .to(tr, { x: function () { return d > 0 ? innerWidth : -tr.scrollWidth; }, ease: 'power2.in', duration: 0.2 }, 0.44 + i * 0.03);
    });
    // 3) lentlər çıxandan sonra cihaz təmiz fonda açılır (üst-üstə düşmür)
    tl.fromTo(dev, { autoAlpha: 0, y: 80, scale: 0.9, clipPath: 'inset(40% 30% 40% 30% round 24px)' },
      { autoAlpha: 1, y: 0, scale: 1, clipPath: 'inset(-10% -10% -10% -10% round 0px)', ease: 'power3.out', duration: 0.16 }, 0.66);
    // 4) ekranlar cihazın içində sürüşür
    $$('.xs-scroll', dev).forEach(function (sc) {
      var dir = parseFloat(sc.getAttribute('data-scroll') || 1), view = sc.parentNode;
      tl.fromTo(sc, { y: function () { return dir > 0 ? 0 : -(sc.scrollHeight - view.clientHeight); } },
        { y: function () { return dir > 0 ? -(sc.scrollHeight - view.clientHeight) : 0; }, ease: 'none', duration: 0.18 }, 0.82);
    });
  }

  /* motion: kartlar tam ekranda açılır */
  var openLB = function () {};
  function initLightbox(root) {
    var vids = $$('.xs-vid', root); if (!vids.length && !$('.xd-logo, .xd-mu', root)) return;
    var lb = document.createElement('div'); lb.className = 'xs-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Video baxışı');
    lb.innerHTML = '<div class="xs-lb-media"></div><button type="button" class="xs-lb-x" aria-label="Bağla"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
    document.body.appendChild(lb);
    var box = $('.xs-lb-media', lb), x = $('.xs-lb-x', lb), last = null;
    openLB = function (html, from) { last = from; box.innerHTML = html; lb.classList.add('on'); if (window.lenis && lenis.stop) lenis.stop(); x.focus(); };
    function close() { lb.classList.remove('on'); var v = $('video', box); if (v) v.pause(); if (window.lenis && lenis.start) lenis.start(); setTimeout(function () { if (!lb.classList.contains('on')) box.innerHTML = ''; }, 400); if (last) last.focus(); }
    vids.forEach(function (b) {
      b.addEventListener('click', function () {
        last = b; var src = b.getAttribute('data-video'), im = $('img', b);
        if (src) box.innerHTML = '<video src="' + src + '" controls autoplay playsinline></video>';
        else if (im) box.innerHTML = '<img src="' + (im.getAttribute('src') || '') + '" alt="' + (im.alt || '') + '">';
        lb.classList.add('on'); if (window.lenis && lenis.stop) lenis.stop(); x.focus();
      });
    });
    x.addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  }

  function initFan(root) {
    var w = $('.xs-fan', root); if (!w || !G()) return;
    var cards = $$('[data-fan]', w);
    cards.forEach(function (c) {
      var f = parseFloat(c.getAttribute('data-fan'));
      gsap.fromTo(c, { xPercent: -50, yPercent: -46, rotation: f * 3, scale: 0.86 },
        { xPercent: -50 + f * 86, yPercent: -50 + Math.abs(f) * 8, rotation: f * 12, scale: f ? 0.96 : 1.05, ease: 'power2.out', scrollTrigger: { trigger: w, start: 'top 85%', end: 'center 50%', scrub: 0.8 } });
    });
    gsap.from($$('.xs-cast img', root), { y: 80, scale: 0.6, autoAlpha: 0, duration: 0.9, ease: 'back.out(2)', stagger: 0.1, scrollTrigger: { trigger: $('.xs-cast', root), start: 'top 85%', once: true } });
  }

  function initPack(root) {
    var h = $('.xs-pack-hero', root); if (!h || !G()) return;
    gsap.fromTo(h, { clipPath: 'inset(12% 14% 12% 14% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'center center', scrub: true } });
    gsap.fromTo($('img', h), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
    var row = $('.xs-pack-row', root);
    $$('[data-pk]', row).forEach(function (c) {
      var k = parseFloat(c.getAttribute('data-pk'));
      gsap.fromTo(c, { y: 140 + Math.abs(k) * 60, rotationY: k ? -k * 75 : 0, rotationX: 55, z: -200, transformPerspective: 1100 },
        { y: Math.abs(k) * 22, rotationY: k * -8, rotationX: 0, z: 0, rotation: k * 3, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top bottom', end: 'center 55%', scrub: 0.8 } });
    });
  }

  /* art direksiya: mərkəzdəki kadr böyüyür, digərləri kənara açılır */
  function initArt(root) {
    var z = $('.xs-zoom', root); if (!z) return;
    var c = $('.xs-z--c', z), others = $$('.xs-z:not(.xs-z--c)', z), cap = $('.xs-z-cap', z);
    var P = [[-0.27, -0.2], [0.27, -0.22], [-0.3, 0.22], [0.29, 0.2]];
    function place(el, x, y) { return { x: x * innerWidth, y: y * innerHeight }; }
    gsap.set($$('.xs-z', z), { xPercent: -50, yPercent: -50 });
    if (!G()) { others.forEach(function (o, i) { gsap.set(o, place(o, P[i][0], P[i][1])); }); return; }
    var tl = gsap.timeline({ scrollTrigger: { trigger: z, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } });
    tl.fromTo(c, { scale: 1 }, { scale: function () { return Math.max(innerWidth / c.offsetWidth, innerHeight / c.offsetHeight) * 1.02; }, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo($('.xs-shot', c), { borderRadius: 26 }, { borderRadius: 0, ease: 'power2.in', duration: 1 }, 0)
      .to({}, { duration: 0.35 });
    others.forEach(function (o, i) {
      tl.fromTo(o, { x: function () { return P[i][0] * innerWidth; }, y: function () { return P[i][1] * innerHeight; }, rotation: (i % 2 ? 4 : -4) },
        { x: function () { return P[i][0] * innerWidth * 2.1; }, y: function () { return P[i][1] * innerHeight * 2.3; }, rotation: (i % 2 ? 12 : -12), ease: 'power2.in', duration: 1 }, 0);
    });
    if (cap) tl.fromTo(cap, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.75);
  }

  function initWorks(root) {
    var w = $('.xs-works', root); if (!w) return;
    var track = $('.xs-show-track', w); if (!track) return;
    var orig = $$('.xs-slide', track), n = orig.length;
    for (var g = 0; g < 3; g++) orig.forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c); });
    var slides = $$('.xs-slide', track), setW = 0;
    function measure() { setW = slides[n].offsetLeft - slides[0].offsetLeft; }
    measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
    if (reduce) return;
    var x = 0, dir = -1, boost = 0, on = false, lastY = window.pageYOffset, hover = false;
    window.addEventListener('scroll', function () { var y = window.pageYOffset; dir = y > lastY ? -1 : 1; boost = Math.min(Math.abs(y - lastY) * 0.4, 26); lastY = y; }, { passive: true });
    track.addEventListener('mouseenter', function () { hover = true; }); track.addEventListener('mouseleave', function () { hover = false; });
    io(w, function () { on = true; }, function () { on = false; }, { threshold: 0 });
    (function loop() {
      if (on && setW) { x += dir * ((hover ? 0.3 : 1.4) + boost); boost *= 0.92; if (x <= -setW) x += setW; if (x > 0) x -= setW; track.style.transform = 'translate3d(' + x + 'px,0,0)'; }
      requestAnimationFrame(loop);
    })();
  }

  function initCta(root) {
    var c = $('.xs-cta', root); if (!c || !G()) return;
    gsap.from($('.xs-cta-walk', c), { xPercent: -30, autoAlpha: 0, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
  }

  function initContact(root) {
    $$('[data-xs-contact]', root).forEach(function (b) {
      b.addEventListener('click', function (e) { var t = document.querySelector('[data-contact-open]:not([data-xs-contact])'); if (t) { e.preventDefault(); t.click(); } });
    });
    $$('a[href^="#"]:not(.xs-menu-row):not([data-xs-contact])', root).forEach(function (a) {
      a.addEventListener('click', function (e) { var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id); if (t) { e.preventDefault(); go(t); } });
    });
  }


  /* =========================================================
     XİDMƏT SƏHİFƏLƏRİNİN İMZA MODULLARI
     ========================================================= */
  function initFlip(root) {
    $$('.xd-flip', root).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }); });
    if (G()) gsap.from($$('.xd-flip', root), { y: 80, rotation: function (i) { return [-6, 4, -3, 5][i % 4]; }, autoAlpha: 0, duration: 1, ease: 'back.out(1.6)', stagger: 0.1, scrollTrigger: { trigger: $('.xd-flips', root), start: 'top 85%', once: true } });
  }
  function initGrid(root) {
    var g = $('.xd-grid', root); if (!g) return;
    var sw = $('.xd-switch', g), lines = $$('.xd-grid-svg circle, .xd-grid-svg line, .xd-grid-svg rect', g);
    sw.addEventListener('click', function () { var on = sw.getAttribute('aria-pressed') !== 'true'; sw.setAttribute('aria-pressed', on); g.classList.toggle('off', !on); });
    if (!G()) return;
    lines.forEach(function (l) { var L = l.getTotalLength ? l.getTotalLength() : 600; gsap.set(l, { strokeDasharray: L, strokeDashoffset: L }); });
    gsap.to(lines, { strokeDashoffset: 0, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: g, start: 'top 80%', end: 'center 45%', scrub: 0.6 } });
  }
  function initPalette(root) {
    var card = $('.xd-pal-card', root); if (!card) return;
    $$('.xd-sw', root).forEach(function (b, i) {
      if (i === 3) b.setAttribute('aria-pressed', 'true'); else b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-c').split(',');
        card.style.setProperty('--p1', c[0]); card.style.setProperty('--p2', c[1]); card.style.setProperty('--p3', c[2]);
        $$('.xd-sw', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (window.gsap && !reduce) gsap.fromTo(card, { rotation: -2, scale: 0.97 }, { rotation: 0, scale: 1, duration: 0.7, ease: 'back.out(2.5)' });
      });
    });
  }
  function initTilt(root) {
    if (!finePointer || reduce || !window.gsap) return;
    $$('[data-tilt]', root).forEach(function (el) {
      el.style.transformPerspective = '900px';
      el.addEventListener('mousemove', function (e) { var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; gsap.to(el, { rotationY: x * 12, rotationX: -y * 12, transformPerspective: 900, duration: 0.5, ease: 'power2.out' }); });
      el.addEventListener('mouseleave', function () { gsap.to(el, { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' }); });
    });
    var p = $('.xd-poster-in', root);
    if (p && G()) gsap.fromTo(p, { rotation: -6, y: 120, scale: 0.9 }, { rotation: 2, y: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top bottom', end: 'center 60%', scrub: 0.8 } });
  }
  function initPhone(root) {
    var seq = $('.xd-phoneseq', root); if (!seq) return;
    var feed = $('.xd-phone-feed', seq), list = $('.xd-phone-list', seq), last = 0;
    $$('.xd-post', seq).forEach(function (p) {
      function like() { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
      p.addEventListener('dblclick', like);
      p.addEventListener('touchend', function () { var t = Date.now(); if (t - last < 320) like(); last = t; }, { passive: true });
    });
    if (!window.ScrollTrigger || reduce) { feed.style.overflowY = 'auto'; return; }
    ScrollTrigger.create({ trigger: seq, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { var d = Math.max(0, list.scrollHeight - feed.clientHeight); list.style.transform = 'translate3d(0,' + (-d * s.progress).toFixed(1) + 'px,0)'; } });
  }
  function initWire(root) {
    var w = $('.xd-wire', root); if (!w) return;
    var r = $('.xd-wire-r', w);
    function set(v) { w.style.setProperty('--p', v + '%'); }
    r.addEventListener('input', function () { set(r.value); });
    if (G()) { var o = { v: 92 }; gsap.to(o, { v: 50, duration: 1.6, ease: 'power3.inOut', onUpdate: function () { set(o.v); r.value = o.v; }, scrollTrigger: { trigger: w, start: 'top 70%', once: true } }); }
  }
  function initEase(root) {
    var box = $('.xd-ease', root); if (!box || !window.gsap) return;
    var ball = $('.xd-ease-ball', box), tr = $('.xd-ease-track', box), side = 0;
    $$('button', box).forEach(function (b, i) {
      if (i === 1) b.classList.add('on');
      b.addEventListener('click', function () {
        $$('button', box).forEach(function (x) { x.classList.toggle('on', x === b); });
        side = side ? 0 : 1;
        var d = tr.clientWidth - ball.offsetWidth - 32;
        gsap.to(ball, { x: side * d, duration: 1.1, ease: b.getAttribute('data-e'), overwrite: true });
      });
    });
  }
  function initAud(root) {
    var f = $('.xd-aud-field', root); if (!f) return;
    var N = window.innerWidth < 860 ? 300 : 600, dots = [], frag = document.createDocumentFragment(), seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < N; i++) { var d = document.createElement('i'), r1 = rnd(), r2 = rnd();
      d._a = { loc: r1 < 0.55 ? 'city' : (r1 < 0.72 ? 'gnc' : 'x'), age: r2 < 0.45 ? 'age' : (r2 < 0.8 ? 'age2' : 'x'), int: rnd() < 0.3, int2: rnd() < 0.3, int3: rnd() < 0.25, time: rnd() < 0.5, dev: rnd() < 0.8 };
      dots.push(d); frag.appendChild(d); }
    f.appendChild(frag);
    var out = $('.xd-aud-n b', root), meter = $('.xd-adp-meter', root), note = $('.xd-adp-note', root), on = {};
    function ok(d) {
      var loc = ['city', 'gnc'].filter(function (k) { return on[k]; }), age = ['age', 'age2'].filter(function (k) { return on[k]; }), it = ['int', 'int2', 'int3'].filter(function (k) { return on[k]; });
      if (loc.length && loc.indexOf(d._a.loc) < 0) return false;
      if (age.length && age.indexOf(d._a.age) < 0) return false;
      if (it.length && !it.some(function (k) { return d._a[k]; })) return false;
      if (on.time && !d._a.time) return false; if (on.dev && !d._a.dev) return false;
      return true;
    }
    function upd() {
      var any = Object.keys(on).some(function (k) { return on[k]; }), c = 0;
      dots.forEach(function (d) { var y = ok(d); d.classList.toggle('off', !y); d.classList.toggle('hit', y && any); if (y) c++; });
      var r = c / N; if (meter) meter.style.setProperty('--m', (6 + r * 88).toFixed(1) + '%');
      if (note) note.textContent = r > 0.6 ? 'Çox geniş: büdcə səpələnir' : r > 0.2 ? 'Yaxşı balans: həm geniş, həm dəqiq' : r > 0.04 ? 'Dəqiq: reklam düz hədəfə gedir' : 'Çox dar: reklamı az adam görəcək';
      if (window.gsap) { var o = { v: parseInt(out.textContent, 10) || 0 }; gsap.to(o, { v: c, duration: 0.6, ease: 'power2.out', onUpdate: function () { out.textContent = Math.round(o.v); } }); } else out.textContent = c;
    }
    out.textContent = N;
    $$('.xd-chip', root).forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-f'); on[k] = !on[k]; b.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); upd(); }); });
  }
  function initDrag(root) {
    var area = $('.xd-drag', root); if (!area) return;
    $$('.xd-dsk', area).forEach(function (s) {
      var sx, sy, ox, oy, id = null;
      s.addEventListener('pointerdown', function (e) { id = e.pointerId; s.setPointerCapture(id); s.classList.add('drag'); sx = e.clientX; sy = e.clientY; ox = s.offsetLeft; oy = s.offsetTop; area.appendChild(s); e.preventDefault(); });
      s.addEventListener('pointermove', function (e) { if (id !== e.pointerId) return; var x = Math.max(-40, Math.min(area.clientWidth - s.offsetWidth + 40, ox + e.clientX - sx)), y = Math.max(-40, Math.min(area.clientHeight - s.offsetHeight + 40, oy + e.clientY - sy)); s.style.left = x + 'px'; s.style.top = y + 'px'; });
      function up() { id = null; s.classList.remove('drag'); }
      s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    });
    if (G()) gsap.from($$('.xd-dsk', area), { scale: 0, rotation: function (i) { return i % 2 ? 50 : -50; }, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.1, scrollTrigger: { trigger: area, start: 'top 80%', once: true } });
  }
  function initCube(root) {
    var c = $('.xd-cube', root); if (!c) return;
    var wrap = c.parentNode, ry = -25, rx = -12, drag = false, sx, sy, bx, by, auto = 0;
    wrap.setAttribute('data-lenis-prevent', '');
    function set() { c.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + (ry + auto) + 'deg)'; }
    set();
    wrap.addEventListener('pointerdown', function (e) { drag = true; try { wrap.setPointerCapture(e.pointerId); } catch (x) {} sx = e.clientX; sy = e.clientY; bx = rx; by = ry; wrap.classList.add('drag'); e.preventDefault(); });
    wrap.addEventListener('pointermove', function (e) { if (!drag) return; ry = by + (e.clientX - sx) * 0.5; rx = Math.max(-60, Math.min(60, bx - (e.clientY - sy) * 0.4)); set(); });
    function up() { drag = false; wrap.classList.remove('drag'); }
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up); wrap.addEventListener('lostpointercapture', up);
    c.parentNode.setAttribute('tabindex', '0');
    wrap.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { ry -= 30; set(); } if (e.key === 'ArrowRight') { ry += 30; set(); } });
    if (G()) ScrollTrigger.create({ trigger: wrap, start: 'top bottom', end: 'bottom top', onUpdate: function (st) { if (!drag) { auto = st.progress * 200; set(); } } });
  }
  function initSpots(root) {
    $$('.xd-spot', root).forEach(function (b) { b.addEventListener('click', function () { var on = !b.classList.contains('on'); $$('.xd-spot', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.toggle('on', on); }); });
    if (G()) gsap.from($$('.xd-spot', root), { scale: 0, duration: 0.7, ease: 'back.out(3)', stagger: 0.15, scrollTrigger: { trigger: $('.xd-spots', root) || root, start: 'top 70%', once: true } });
  }
  function initCases(root) {
    if (!G()) return;
    $$('.xd-case', root).forEach(function (c) {
      gsap.from($$('.xd-case-t > *', c), { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: c, start: 'top 80%', once: true } });
      gsap.from($$('.xd-ci, .xd-vid', c), { y: 90, rotation: function (i) { return i % 2 ? 3 : -3; }, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: c, start: 'top 80%', once: true } });
    });
    $$('.xd-intro-t p, .xd-sig-p, .xd-brief-p', root).forEach(function (p) { gsap.from(p, { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 90%', once: true } }); });
    gsap.from($$('.xd-bq li', root), { x: 30, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: $('.xd-bq', root) || root, start: 'top 80%', once: true } });
  }

  /* brief: şablonu doldur, e-poçtla göndər, kopyala və ya yüklə */
  var GENERAL_Q = [['Nə lazımdır?', 'Xidmət və ya xidmətlər'], ['Biznesiniz haqqında', 'Qısa təsvir'], ['Hədəf', 'Nəyə nail olmaq istəyirsiniz?'], ['Müddət və büdcə', 'Təxmini']];
  function briefData(root) {
    var card = $('.xd-brief-card', root);
    var name = card ? card.getAttribute('data-name') : 'Ümumi müraciət';
    var qs = card ? $$('.xd-bq li', card).map(function (li) { return [li.getAttribute('data-q'), li.getAttribute('data-h')]; }) : GENERAL_Q;
    return { name: name, qs: qs };
  }
  function briefText(d, vals) {
    var t = 'Mark&INK Studio — Brief: ' + d.name + '\n\n';
    if (vals) t += 'Ad: ' + (vals.n || '') + '\nƏlaqə: ' + (vals.c || '') + '\nŞirkət: ' + (vals.co || '') + '\n\n';
    d.qs.forEach(function (q, i) { t += (i + 1) + '. ' + q[0] + '\n' + (vals ? (vals['q' + i] || '—') : '(' + q[1] + ')\n') + '\n\n'; });
    return t;
  }
  function download(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function initBrief(root) {
    var btns = $$('[data-brief]', root), dl = $$('[data-brief-dl]', root);
    if (!btns.length && !dl.length) return;
    var mail = window.MI_BRIEF_EMAIL || 'hello@markink.studio';
    dl.forEach(function (b) { b.addEventListener('click', function () { var d = briefData(root); download('brief-' + (root.getAttribute('data-page') || 'markink') + '.txt', briefText(d)); }); });
    var X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var m = null, last = null;
    function build() {
      var d = briefData(root);
      m = document.createElement('div'); m.className = 'xs-bf'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'xs-bf-t');
      var f = '<div class="xs-bf-p" data-lenis-prevent><button type="button" class="xs-bf-x" aria-label="Bağla">' + X + '</button><h2 id="xs-bf-t">Brief: ' + esc(d.name) + '</h2><p class="xs-bf-s">Bildiyinizi yazın, bilmədiyinizi boş saxlayın — qalanını söhbətdə dəqiqləşdirərik.</p><form novalidate>' +
        '<div class="xs-bf-row"><label>Adınız<input name="n" autocomplete="name" required></label><label>E-poçt və ya telefon<input name="c" autocomplete="email" required></label></div>' +
        '<label>Şirkət və ya brend<input name="co" autocomplete="organization"></label>';
      d.qs.forEach(function (q, i) { f += '<label>' + (i + 1) + '. ' + esc(q[0]) + '<span>' + esc(q[1]) + '</span><textarea name="q' + i + '" rows="2"></textarea></label>'; });
      f += '<div class="xs-bf-acts"><button type="submit" class="xs-btn"><i></i>E-poçtla göndər<b>' + ARROWJS + '</b></button><button type="button" class="xd-link" data-copy>Mətni kopyala</button><button type="button" class="xd-link" data-save>.txt yüklə</button></div>' +
        '<p class="xs-bf-note" aria-live="polite">Göndər düyməsi e-poçt proqramınızı hazır mətnlə açır (' + esc(mail) + ').</p></form></div>';
      m.innerHTML = f; document.body.appendChild(m);
      var form = $('form', m), note = $('.xs-bf-note', m);
      function vals() { var v = {}; $$('input,textarea', form).forEach(function (x) { v[x.name] = x.value.trim(); }); return v; }
      $('.xs-bf-x', m).addEventListener('click', close);
      m.addEventListener('click', function (e) { if (e.target === m) close(); });
      form.addEventListener('submit', function (e) {
        e.preventDefault(); var v = vals();
        if (!v.n || !v.c) { note.textContent = 'Zəhmət olmasa adınızı və əlaqə məlumatınızı yazın.'; (v.n ? form.c : form.n).focus(); return; }
        var body = briefText(d, v); if (body.length > 1800) body = body.slice(0, 1800) + '\n…';
        window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Brief: ' + d.name) + '&body=' + encodeURIComponent(body);
        note.textContent = 'E-poçt proqramınız açılır. Açılmasa, mətni kopyalayıb ' + mail + ' ünvanına göndərin.';
      });
      $('[data-copy]', m).addEventListener('click', function () { var t = briefText(d, vals()); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { note.textContent = 'Kopyalandı.'; }, function () { note.textContent = 'Kopyalamaq alınmadı — .txt yükləyin.'; }); });
      $('[data-save]', m).addEventListener('click', function () { download('brief-' + (root.getAttribute('data-page') || 'markink') + '.txt', briefText(d, vals())); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('on')) close(); });
    }
    function open(b) { if (!m) build(); last = b; m.classList.add('on'); if (window.lenis && lenis.stop) lenis.stop(); setTimeout(function () { var i = $('input', m); i && i.focus(); }, 60); }
    function close() { m.classList.remove('on'); if (window.lenis && lenis.start) lenis.start(); if (last) last.focus(); }
    btns.forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(b); }); });
  }


  /* xidmət açılışı: ana səhifə kimi böyük başlıq kiçilir, sonra animasiya gəlir */
  function navBottom() { var n = document.querySelector('.nav,header.nav,nav'); var b = n ? n.getBoundingClientRect().bottom : 0; return Math.max(64, Math.min(140, b)); }
  function initXdShrink(root) {
    var h = $('.xd-hero--shrink', root); if (!h) return;
    var pin = $('.xd-pin', h), w = $('.xd-h1w', h), t = $('.xd-h1', h), st = $('.xd-pin-stage', h), back = $('.xd-back', h), behind = h.classList.contains('xd-hero--behind');
    var mob = null;
    function upd() {
      if (!document.contains(h)) return;
      var small = window.innerWidth < 768 || reduce;
      if (small) { if (mob !== true) { mob = true; [h, pin, w, st, back].forEach(function (x) { if (x) x.removeAttribute('style'); }); } return; }
      mob = false;
      var r = h.getBoundingClientRect(), ph = pin.offsetHeight, vw = window.innerWidth, H = Math.max(1, h.offsetHeight - ph);
      var raw = Math.min(Math.max(-r.top, 0), H) / H, p = Math.min(1, raw / 0.55); p = p * p * (3 - 2 * p);
      var nb = navBottom(), th = w.offsetHeight, kEnd = 0.5;
      var y0 = Math.max(nb + 70, (ph - th) / 2), y1 = nb + 12, k = 1 - (1 - kEnd) * p;
      w.style.transform = 'translate3d(0,' + (y0 + (y1 - y0) * p).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
      var a = Math.min(1, Math.max(0, (p - 0.3) / 0.5));
      st.style.opacity = a.toFixed(3); st.style.transform = 'translate3d(0,' + ((1 - a) * 10).toFixed(2) + '%,0)';
      if (back) { back.style.opacity = (1 - Math.min(1, p * 2.2)).toFixed(3); back.style.top = (nb + 14) + 'px'; back.style.visibility = p > 0.45 ? 'hidden' : 'visible'; }
      if (st._play) { if (p > 0.97) st._play(); else if (p < 0.15) st._reset(); }
    }
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    if (document.fonts) document.fonts.ready.then(upd);
    if (window.gsap) gsap.ticker.add(function () { var b = h.getBoundingClientRect(); if (b.bottom > -50 && b.top < innerHeight) upd(); });
    upd();
    if (G()) gsap.from($$('.xd-hp', h), { scale: 0, rotation: function (i) { return i ? -40 : 40; }, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.15, delay: 1.1 });
  }
  /* menyu hündürlüyü: açılış və mat zolaq ona görə hesablanır */
  function initNavH(root) {
    function set() { var nb = navBottom(); root.style.setProperty('--navh', nb + 'px'); var b = $('.xs-navblur', root); if (b) b.style.height = (nb - 8 + 8) + 'px'; }
    set(); window.addEventListener('resize', set); setTimeout(set, 800);
  }
  /* yuxarı qayıt */
  function initTop() {
    if (document.querySelector('.xs-top')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'xs-top'; b.setAttribute('aria-label', 'Səhifənin əvvəlinə qayıt');
    b.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    document.body.appendChild(b);
    b.addEventListener('click', function () { if (window.lenis && lenis.scrollTo) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    function upd() { b.classList.toggle('on', window.pageYOffset > window.innerHeight * 1.2 && !!document.querySelector('.xs')); }
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }
  /* motion nümunələri: klikdə harada və niyə işlədiyi açılır */
  function initMuses(root) {
    $$('.xd-mu', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var im = $('img', b), t = $('.xd-mu-t', b).textContent, vid = b.getAttribute('data-video');
        var media = vid ? '<video src="' + vid + '" controls autoplay playsinline></video>' : '<img src="' + (im ? im.getAttribute('src') || '' : '') + '" alt="">';
        var info = '<div class="xs-lb-info"><h3></h3><p><b>Harada</b><span class="w"></span></p><p><b>Niyə lazımdır</b><span class="y"></span></p></div>';
        openLB('<div>' + media + '</div>' + info, b);
        var box = document.querySelector('.xs-lb.on'); if (box) { $('h3', box).textContent = t; $('.w', box).textContent = b.getAttribute('data-where'); $('.y', box).textContent = b.getAttribute('data-why'); }
      });
    });
  }
  /* stiker oyunu: hər stikeri öz kölgəsinə sürüklə */
  function initGame(root) {
    var g = $('.xd-game', root); if (!g) return;
    var board = $('.xd-gboard', g), tray = $('.xd-gtray', g), cnt = $('.xd-gcount b', g), win = $('.xd-gwin', g), n = 0;
    function reset() { n = 0; cnt.textContent = '0'; win.classList.remove('on'); win.textContent = ''; $$('.xd-gslot', g).forEach(function (s) { s.classList.remove('done'); }); $$('.xd-gp', g).forEach(function (p) { p.classList.remove('placed'); }); }
    $('.xd-greset', g).addEventListener('click', reset);
    $$('.xd-gp', g).forEach(function (p) {
      var ghost = null, id = null;
      p.addEventListener('pointerdown', function (e) {
        if (p.classList.contains('placed')) return; e.preventDefault(); id = e.pointerId;
        ghost = p.cloneNode(); ghost.classList.add('drag'); ghost.style.width = p.offsetWidth + 'px'; document.body.appendChild(ghost);
        move(e); p.style.opacity = '.25'; p.setPointerCapture(id);
      });
      function move(e) { if (!ghost) return; ghost.style.left = (e.clientX - ghost.offsetWidth / 2) + 'px'; ghost.style.top = (e.clientY - ghost.offsetHeight / 2) + 'px'; }
      p.addEventListener('pointermove', function (e) { if (e.pointerId === id) move(e); });
      function up(e) {
        if (!ghost) return; var slot = $('.xd-gslot[data-k="' + p.getAttribute('data-k') + '"]', g), sb = slot.getBoundingClientRect();
        var dx = e.clientX - (sb.left + sb.width / 2), dy = e.clientY - (sb.top + sb.height / 2), ok = Math.sqrt(dx * dx + dy * dy) < Math.max(70, sb.width * 0.6);
        ghost.remove(); ghost = null; id = null; p.style.opacity = '';
        if (ok) { slot.classList.add('done'); p.classList.add('placed'); n++; cnt.textContent = n;
          if (window.gsap) gsap.fromTo(slot, { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
          if (n === 6) { win.textContent = 'Afərin! Komanda tamdır.'; win.classList.add('on'); }
        } else if (window.gsap) gsap.fromTo(p, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
      }
      p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
    });
  }
  /* loqo: forma yanaşmaları */  /* loqo: forma yanaşmaları */
  var FORMS = { geo: ['', 'Dəqiq xətlər, sabit ritm — texnologiya və etibar deyən brendlər üçün.'], org: ['', 'Sərbəst, canlı əyrilər — təbiət, qida və insan isti brendlər üçün.'],
    typo: ['Aa', 'Bəzən simvol lazım deyil: ad özü işarəyə çevrilir.'], mono: ['M&I', 'Hərflərin birləşməsi — vəkil, butik və şəxsi brendlər üçün.'] };
  function initForm(root) {
    var box = $('.xd-form', root); if (!box) return;
    var sh = $('.xd-form-shape', box), tx = $('.xd-form-txt', box), d = $('.xd-form-d', box);
    $$('.xd-form-btns button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-m'); sh.setAttribute('data-m', m); tx.textContent = FORMS[m][0]; d.textContent = FORMS[m][1];
        $$('.xd-form-btns button', box).forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    if (G()) gsap.from(sh, { scale: 0.2, rotation: -90, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: box, start: 'top 75%', once: true } });
  }
  /* loqo lentləri: ağ loqo faylı yoxdursa ad göstərilir; klikdə tam şəkil */
  function initLogos(root) {
    var media = window.MI_SERVICES_MEDIA || root.getAttribute('data-media') || '';
    $$('.xd-logo', root).forEach(function (b) {
      var im = $('.xd-lw', b);
      if (im) { im.addEventListener('error', function () { b.classList.add('no-logo'); }); if (im.complete && im.getAttribute('src') && !im.naturalWidth) b.classList.add('no-logo'); }
      b.addEventListener('click', function () { openLB('<img src="' + media + b.getAttribute('data-full') + '.webp" alt="' + (b.getAttribute('aria-label') || '').replace(/"/g, '') + '">', b); });
    });
  }
  /* bloqdakı yazılardan etiketə görə avtomatik işlər */
  function initFeed(root) {
    var sec = $('.xd-feed', root); if (!sec || !window.fetch) return;
    var lab = sec.getAttribute('data-label'), g = $('.xd-feed-g', sec);
    fetch('/feeds/posts/default/-/' + encodeURIComponent(lab) + '?alt=json&max-results=12').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var es = (d.feed && d.feed.entry) || []; if (!es.length) return;
      es.forEach(function (en) {
        var link = (en.link || []).filter(function (l) { return l.rel === 'alternate'; })[0], html = (en.content && en.content.$t) || '', m = /src="([^"]+)"/.exec(html);
        var a = document.createElement('a'); a.className = 'xd-fc'; a.href = link ? link.href : '#';
        var src = en.media$thumbnail ? en.media$thumbnail.url.replace(/\/s\d+(-c)?\//, '/s800/') : (m ? m[1] : '');
        a.innerHTML = (src ? '<img loading="lazy" alt="" src="' + src + '">' : '') + '<b></b>'; $('b', a).textContent = en.title.$t; g.appendChild(a);
      });
      sec.hidden = false; window.ScrollTrigger && ScrollTrigger.refresh();
    }).catch(function () {});
  }
  function initCaseParallax(root) {
    return;
    $$('.xd-case-g', root).forEach(function (g, i) {
      $$('.xd-ci', g).forEach(function (c, k) { gsap.fromTo(c, { y: (k % 2 ? 50 : 20) }, { y: (k % 2 ? -50 : -20), ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    });
  }


  /* brend laboratoriyası */
  function initBrandLab(root) {
    var lab = $('.xd-bl', root); if (!lab) return;
    var card = $('.xd-bl-card', lab), head = $('.xd-bl-head', lab);
    $$('.xd-bl-o', lab).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
        $$('.xd-bl-o[data-k="' + k + '"]', lab).forEach(function (x) { x.classList.toggle('on', x === b); });
        if (k === 'c') { var c = v.split(','); card.style.setProperty('--p1', c[0]); card.style.setProperty('--p2', c[1]); card.style.setProperty('--p3', c[2]); }
        else if (k === 't') head.textContent = v;
        else lab.setAttribute('data-' + k, v);
        if (window.gsap && !reduce) gsap.fromTo(card, { rotation: k === 't' ? 1.5 : -1.5, scale: 0.98 }, { rotation: 0, scale: 1, duration: 0.7, ease: 'back.out(2.5)' });
      });
    });
  }
  /* qrafik dizayn: bir saniyə testi */
  function initOneSec(root) {
    var box = $('.xd-1s-box', root), go = $('.xd-1s-go', root); if (!box || !go) return;
    var q = $('.xd-1s-q', box), r = $('.xd-1s-r', box);
    go.addEventListener('click', function () {
      q.hidden = true; r.textContent = ''; box.classList.remove('ask'); box.classList.add('show');
      setTimeout(function () { box.classList.remove('show'); box.classList.add('ask'); q.hidden = false; }, 1000);
    });
    $$('.xd-1s-a button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        r.textContent = b.getAttribute('data-a') === '1' ? 'Düzdür, 50%! Bir saniyə kifayət etdi — çünki rəqəm posterin ən iri elementidir. Qrafik dizayn məhz budur.' : 'Yox, 50% idi. Narahat olmayın: dayanacaqdakı adam da səhv salır — əgər poster pis qurulubsa. Bizimkilər belə qurulmur.';
      });
    });
  }
  /* illüstrasiya: yaddaş oyunu — 40 gedişdən az bitirənə 10% endirim */
  function initMemory(root) {
    var m = $('.xd-mem', root); if (!m) return;
    var grid = $('.xd-mem-grid', m), mv = $('.xd-mem-moves', m), pr = $('.xd-mem-pairs', m), win = $('.xd-mem-win', m);
    var media = window.MI_SERVICES_MEDIA || root.getAttribute('data-media') || '';
    var SK = ['sk-paint', 'sk-cat', 'sk-dart', 'sk-selfie', 'sk-board', 'sk-wheel'], open = [], moves = 0, pairs = 0, lock = false;
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function deal() {
      grid.innerHTML = ''; open = []; moves = 0; pairs = 0; lock = false; mv.textContent = 0; pr.textContent = 0; win.hidden = true;
      shuffle(SK.concat(SK)).forEach(function (k, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'xd-mc'; b.setAttribute('data-k', k); b.setAttribute('aria-label', 'Kart ' + (i + 1));
        b.innerHTML = '<span class="xd-mc-in"><span class="xd-mc-f">M&amp;I</span><span class="xd-mc-b"><img alt="" src="' + media + k + '.webp"></span></span>';
        b.addEventListener('click', function () { flip(b); }); grid.appendChild(b);
      });
    }
    function flip(b) {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open'); open.push(b);
      if (open.length < 2) return;
      moves++; mv.textContent = moves; lock = true;
      var a = open[0], c = open[1];
      if (a.getAttribute('data-k') === c.getAttribute('data-k')) {
        setTimeout(function () { a.classList.add('done'); c.classList.add('done'); open = []; lock = false; pairs++; pr.textContent = pairs;
          if (pairs === 6) setTimeout(function () {
            if (moves <= 40) { win.hidden = false; if (window.gsap) gsap.from(win, { scale: 0.8, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)' }); }
            else { win.hidden = false; $('.xd-mem-wt', win).textContent = 'Az qaldı!'; $('.xd-mem-wd', win).innerHTML = moves + ' gediş oldu — endirim üçün 40-dan az lazımdır. Bir də cəhd edək?'; $('.xd-mem-code', win).style.display = 'none'; }
          }, 500);
        }, 350);
      } else {
        setTimeout(function () { a.classList.remove('open'); c.classList.remove('open'); open = []; lock = false; }, 850);
      }
    }
    $('.xd-mem-reset', m).addEventListener('click', function () { $('.xd-mem-wt', win).textContent = 'Təbriklər!'; $('.xd-mem-wd', win).innerHTML = 'Komandanı tapdınız və <b>10% endirim</b> qazandınız. Brief göndərəndə bu kodu yazın:'; $('.xd-mem-code', win).style.display = ''; deal(); });
    deal();
  }
  /* UX: lentlərdən cihaza keçiddə sarı dalğa */
  function initUxFlash(root) {
    var seq = $('.xd-ux .xs-uxseq', root); if (!seq || !G()) return;
    var sticky = $('.xs-uxseq-sticky', seq), f = document.createElement('i'); f.className = 'xd-uxflash'; sticky.insertBefore(f, $('.xs-device', sticky));
    var tl = gsap.timeline({ scrollTrigger: { trigger: seq, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    tl.set(f, { scale: 0, opacity: 0 }, 0).to(f, { scale: 1.6, opacity: 1, ease: 'power2.inOut', duration: 0.1 }, 0.5).to(f, { scale: 1.1, opacity: 0.22, ease: 'power2.out', duration: 0.12 }, 0.62).to({}, { duration: 0.26 });
  }

  /* Haqqımızda: lent, başlıq, qaydalar, qalereya, bacarıqlar */
  function initAbout(root) {
    if (!root.classList.contains('xa')) return;
    var flow = $('.ab-flow', root), rib = $('.ab-rib-p', root), svg = $('.ab-rib', root), fill = $('.ab-fill', root);
    /* Lent bölmələrin real yerlərinə görə qurulur: başlıq illüstrasiyasının arxasından çıxır,
       illüstrasiyaların arxası ilə ilan kimi enir, sonda ilgək vurur, ucundan dairə böyüyüb ekranı tutur. */
    var L = 0, samples = [], endPt = null, cur = 0, fillS0 = 0;
    function box(el) { var f = flow.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height, cx: r.left - f.left + r.width / 2, cy: r.top - f.top + r.height / 2, b: r.bottom - f.top }; }
    function cr(P) { /* Catmull-Rom -> Bezier */
      var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
      for (var i = 0; i < P.length - 1; i++) {
        var p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
        d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      return d;
    }
    function build() {
      if (!rib) return;
      /* ölçü: yalnız axının öz hündürlüyü (doldurma dairəsi scrollHeight-i böyütməsin) */
      var W = flow.clientWidth, vh = window.innerHeight;
      var A0 = box($('.ab-hero-art', root)), A1 = box($('.ab-sec--a .ab-art', root)), A2 = box($('.ab-sec--b .ab-art', root)), T2 = box($('.ab-sec--b .ab-txt', root));
      var mob = W < 861, sw = parseFloat(getComputedStyle(rib).strokeWidth) || 100;
      var R = Math.max(sw * 1.45, Math.min(W * (mob ? 0.24 : 0.15), 240));
      /* ilgək: prolat sikloida — bir dəfə kəsişən, hamar, "yazı" kimi ilgək */
      var d = mob ? [-0.28, 0.96] : [-0.5, 0.866], nv = [d[1], -d[0]];
      var r = R * 0.38, D = R * 1.15;
      var C = [mob ? W * 0.55 : W * 0.34, Math.max(T2.b, A2.b) + R * (mob ? 1.6 : 0.9)];
      function at(along, perp) { return [C[0] + d[0] * along + nv[0] * perp, C[1] + d[1] * along + nv[1] * perp]; }
      var P = [
        [A0.cx, A0.cy],
        [Math.min(W * 0.9, A0.cx + W * 0.22), A0.b + vh * 0.06],
        [W * (mob ? 0.15 : 0.1), A1.y - vh * 0.06],
        [A1.cx, A1.cy],
        [W * (mob ? 0.8 : 0.62), A1.b + vh * 0.08],
        [W * (mob ? 0.2 : 0.93), A2.y - vh * 0.05],
        [A2.cx, A2.cy],
        at(-r * Math.PI - R * 1.6, D)
      ];
      for (var k = 0; k <= 20; k++) { var tt = -Math.PI + k * Math.PI / 10; P.push(at(r * tt - D * Math.sin(tt), D * Math.cos(tt) * -1)); }
      P.push(at(r * Math.PI + R * 1.0, D));
      P.push(at(r * Math.PI + R * 1.9, D));
      endPt = P[P.length - 1];
      /* axının hündürlüyünü ucun altından ~0.62 ekran qalacaq qədər tənzimlə (hamısı aşağıda, yuxarıdakılar yerindən oynamır) */
      var secB = $('.ab-sec--b', root);
      if (secB) {
        var curPad = parseFloat(getComputedStyle(secB).paddingBottom) || 0, want = endPt[1] + vh * 0.62, delta = want - flow.offsetHeight;
        if (Math.abs(delta) > 2) secB.style.paddingBottom = Math.max(120, curPad + delta) + 'px';
      }
      var H = flow.offsetHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.height = H + 'px';
      rib.setAttribute('d', cr(P));
      L = rib.getTotalLength(); samples = [];
      var m = -1e9, N = 700;
      for (var i = 0; i <= N; i++) { var l = L * i / N, pt = rib.getPointAtLength(l); m = Math.max(m, pt.y); samples.push([l, m]); }
      rib.style.strokeDasharray = L + ' ' + (L + 10);
      if (fill) { var rr = Math.hypot(window.innerWidth, vh) * 1.05; fillS0 = (sw / 2) / rr; fill.style.left = endPt[0] + 'px'; fill.style.top = endPt[1] + 'px'; fill.style.width = fill.style.height = (2 * rr) + 'px'; }
      tick(true);
    }
    function target() {
      var f = flow.getBoundingClientRect(), ty = window.innerHeight * 0.94 - f.top;
      var lo = 0, hi = samples.length - 1, ans = 0;
      while (lo <= hi) { var mid = (lo + hi) >> 1; if (samples[mid][1] <= ty) { ans = samples[mid][0]; lo = mid + 1; } else hi = mid - 1; }
      return Math.max(L * 0.04, ans);
    }
    var raf = 0;
    function tick(snap) {
      if (!L) return;
      var t = reduce ? L : target();
      cur = snap ? t : cur + (t - cur) * 0.32;
      rib.style.strokeDashoffset = (L - cur).toFixed(1);
      if (fill && endPt) {
        /* lentin ucu şişib böyüyür: lentin qalınlığından başlayır, ekranı yavaş-yavaş tutur */
        var f = flow.getBoundingClientRect(), ey = f.top + endPt[1], vh = window.innerHeight;
        var p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.97 - ey) / (vh * 0.75)));
        if (cur < L - 2 && !reduce) p = 0;
        var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var s0 = fillS0 || 0.02, sc = p <= 0 ? 0 : s0 + (1 - s0) * e;
        fill.style.transform = 'translate(-50%,-50%) scale(' + sc.toFixed(4) + ')';
      }
      if (!snap && Math.abs(t - cur) > 0.5) raf = requestAnimationFrame(function () { tick(false); }); else raf = 0;
    }
    if (rib && flow) {
      build();
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { tick(false); }); }, { passive: true });
      var rt, lastW = window.innerWidth; window.addEventListener('resize', function () { if (Math.abs(window.innerWidth - lastW) < 2) return; lastW = window.innerWidth; clearTimeout(rt); rt = setTimeout(build, 150); });
      $$('img', flow).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { clearTimeout(rt); rt = setTimeout(build, 150); }, { once: true }); });
      if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', function () { clearTimeout(rt); rt = setTimeout(build, 60); });
    }
    if (!G() || reduce) return;
    var h1 = $('.ab-h1', root);
    if (h1) {
      var cs = []; $$('.xs-line > span', h1).forEach(function (sp) { cs = cs.concat(chars(sp, true)); });
      gsap.from(cs, { yPercent: 120, rotation: function () { return gsap.utils.random(-22, 22); }, transformOrigin: '50% 100%', duration: 1.1, ease: 'back.out(1.7)', stagger: 0.03, delay: 0.15 });
      gsap.from($$('.ab-hp', h1), { scale: 0, rotation: function (k) { return k ? 30 : -30; }, duration: 0.8, ease: 'back.out(2.5)', delay: 0.9, stagger: 0.15 });
      gsap.from($('.ab-hero-art', root), { y: 80, autoAlpha: 0, duration: 1.1, ease: 'power3.out', delay: 0.4 });
      gsap.from($('.ab-lead', root), { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: 0.7 });
    }
    $$('[data-par]', root).forEach(function (a) {
      gsap.fromTo(a, { yPercent: 12 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: a, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.ab-txt', root).forEach(function (t) {
      gsap.from(t.children, { y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: t, start: 'top 80%', once: true } });
    });
    var ps = $$('.ab-p', root);
    if (ps.length && !reduce) gsap.from(ps, { y: 140, rotation: function (k) { return [-8, 6, -4, 5][k % 4]; }, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)', stagger: 0.14, scrollTrigger: { trigger: $('.ab-ps', root), start: 'top 85%', once: true } });
    $$('.ab-gal-row', root).forEach(function (r) {
      var tr = $('.ab-gal-track', r), d = +r.getAttribute('data-dir');
      gsap.fromTo(tr, { xPercent: d < 0 ? 0 : -25 }, { xPercent: d < 0 ? -25 : 0, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
    $$('.ab-rule', root).forEach(function (r) {
      var bar = $('.ab-rule-bar', r);
      gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top 75%', end: 'bottom 30%', scrub: true } });
      gsap.from($$('.ab-rule-h, .ab-rule-p', r), { y: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: r, start: 'top 75%', once: true } });
    });
    var cap = $$('.ab-cap', root);
    if (cap.length) gsap.from(cap, { scale: 0.4, y: 30, autoAlpha: 0, duration: 0.6, ease: 'back.out(2.2)', stagger: { each: 0.025, from: 'random' }, scrollTrigger: { trigger: $('.ab-cloud', root), start: 'top 85%', once: true } });
  }

  function go(el) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - 20;
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* =========================================================
     BAŞLAT
     ========================================================= */
  function init(root) {
    if (root.getAttribute('data-xs-init')) return;
    root.setAttribute('data-xs-init', '1');
    /* Blogger teması: səhifə başlığını və .p-body məhdudiyyətlərini bu səhifələrdə söndür */
    var pb = root.parentElement;
    if (pb && pb.classList.contains('p-body')) { pb.classList.remove('p-body'); pb.classList.add('p-body--xs'); }
    if (pb && pb.previousElementSibling && pb.previousElementSibling.classList.contains('pg-hero')) pb.previousElementSibling.style.display = 'none';
    if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    var media = window.MI_SERVICES_MEDIA || root.getAttribute('data-media') || '';
    initImages(root); initVids(root); initNavBlur();
    initHero(root); initTapes(root); initMenu(root); initHeads(root); initRules(root);
    initStages(root); initSays(root); initFolio(root); initStacks(root);
    initHScroll(root); initUX(root); initFan(root); initPack(root); initArt(root);
    initParallax(root); initLightbox(root); initWorks(root);
    initFlip(root); initGrid(root); initPalette(root); initTilt(root); initPhone(root); initWire(root); initEase(root); initAud(root); initDrag(root); initCube(root); initSpots(root); initCases(root); initBrief(root);
    initNavH(root); initTop(); initMuses(root); initGame(root);
    initAbout(root); initBrandLab(root); initOneSec(root); initMemory(root); initUxFlash(root);
    initXdShrink(root); initForm(root); initLogos(root); initFeed(root); initCaseParallax(root); initCta(root); initContact(root);
    $$('[data-anim]', root).forEach(function (st) { initAnim(st, media); });
    if (window.ScrollTrigger) {
      var rf; $$('img', root).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { clearTimeout(rf); rf = setTimeout(function () { ScrollTrigger.refresh(); }, 250); }, { once: true }); });
      ScrollTrigger.refresh();
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
      document.fonts && document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
  }
  function boot() {
    function scan() {
      $$('.xs').forEach(function (r) { if (!r.getAttribute('data-xs-init')) {
        if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { var el = t.trigger; if (el && !document.contains(el)) t.kill(); });
        setTimeout(function () { init(r); }, 60);
      } });
    }
    scan();
    if (!('MutationObserver' in window)) return;
    var pend = 0;
    new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(scan, 80); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
