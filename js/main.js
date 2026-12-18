/* ==========================================================================
   Web Whiz Infosys — interactions
   Stack: vanilla JS + GSAP (ScrollTrigger, Flip) + Lenis smooth scroll
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  if (typeof gsap === 'undefined' || reduce) {
    root.classList.add('no-motion'); root.classList.remove('is-t');
    $$('.loader').forEach(l => l.remove());
    wireBasics(null);
    return;
  }
  window.__wwReady = true;
  gsap.registerPlugin(ScrollTrigger, Flip);

  /* ---------------- smooth scroll (Lenis) ---------------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts) => {
    if (lenis) lenis.scrollTo(target, Object.assign({ duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) }, opts));
    else (typeof target === 'number' ? window.scrollTo(0, target) : target.scrollIntoView({ behavior: 'smooth' }));
  };

  wireBasics(lenis);

  /* ---------------- helpers: text splitting ---------------- */
  function splitWords(el, cls) {
    if (el.dataset.done) return $$(cls === 'w' ? '.w>span' : '.sw', el);
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const inner = document.createElement('span');
            inner.textContent = t;
            if (cls === 'w') {
              const w = document.createElement('span'); w.className = 'w'; w.appendChild(inner);
              const p = n.parentElement;
              if (p && p.classList.contains('grad')) { p.classList.add('gp'); inner.classList.add('gw'); }
              frag.appendChild(w);
            } else {
              inner.className = 'sw' + (n.parentElement.classList.contains('key') ? ' key' : '');
              frag.appendChild(inner);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    el.dataset.done = '1';
    el.classList.add('is-split');
    return $$(cls === 'w' ? '.w>span' : '.sw', el);
  }
  function revealSplit(el, delay, immediate) {
    const spans = splitWords(el, 'w');
    gsap.set(spans, { yPercent: 112 });
    gsap.to(spans, {
      yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.05, delay: delay || 0,
      scrollTrigger: immediate ? null : { trigger: el, start: 'top 88%', once: true }
    });
  }

  /* ---------------- header, progress, menu ---------------- */
  const hdr = $('.hdr');
  let hdrHidden = false, introDone = false;
  const bar = $('.scrollbar');
  const prog = $('.prog');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      if (bar) gsap.set(bar, { scaleX: self.progress });
      if (prog) prog.textContent = Math.round(self.progress * 100) + '%';
      if (!hdr) return;
      const y = self.scroll();
      hdr.classList.toggle('solid', y > 60);
      let hide = hdrHidden;
      if (self.direction === 1 && y > 500 && !root.classList.contains('menu-open')) hide = true;
      if (self.direction === -1 || y < 200) hide = false;
      if (hide !== hdrHidden && introDone) { hdrHidden = hide; gsap.to(hdr, { yPercent: hide ? -110 : 0, duration: 0.6, ease: 'expo.out', overwrite: 'auto' }); }
    }
  });

  /* ---------------- custom cursor ---------------- */
  if (fine) {
    const cur = $('.cur');
    if (cur) {
      root.classList.add('cur-on');
      const lbl = $('.ring b', cur);
      const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
      const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
      window.addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); });
      document.addEventListener('pointerover', e => {
        const m = e.target.closest('[data-cursor]');
        const l = e.target.closest('a,button,[data-magnetic],.svc-row,input,textarea,select');
        cur.classList.toggle('is-media', !!m);
        cur.classList.toggle('is-link', !m && !!l);
        if (m) lbl.textContent = m.dataset.cursor;
      });
      document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: .2 }));
      document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: .2 }));
    }
    $$('[data-magnetic]').forEach(el => {
      const strength = 0.32;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: .5, ease: 'power3' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ---------------- page transitions ---------------- */
  const curtain = $('.curtain');
  const flagged = store.get('ww-t') === '1';
  if (curtain) gsap.set(curtain, { y: flagged ? 0 : window.innerHeight });
  root.classList.remove('is-t');
  const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (/^(mailto:|tel:|javascript:)/.test(href)) return;
    if (!a.href.startsWith(base)) return;
    if (href.startsWith('#')) return;
    const samePage = a.pathname === location.pathname;
    if (samePage && a.hash) { e.preventDefault(); const t = $(a.hash); if (t) scrollTo(t, { offset: -80 }); return; }
    if (samePage) { e.preventDefault(); scrollTo(0); return; }
    e.preventDefault();
    root.classList.remove('menu-open');
    store.set('ww-t', '1');
    if (!curtain) { location.href = a.href; return; }
    if (lenis) lenis.stop();
    gsap.to(curtain, { y: 0, duration: 0.85, ease: 'expo.inOut', onComplete: () => { location.href = a.href; } });
  });
  window.addEventListener('pageshow', ev => {
    if (ev.persisted && curtain) { gsap.set(curtain, { y: window.innerHeight }); if (lenis) lenis.start(); }
  });

  /* ---------------- loader / intro ---------------- */
  const loader = $('.loader');
  const firstVisit = !store.get('ww-seen');
  function intro() {
    if (introDone) return;
    introDone = true;
    $$('[data-intro-split]').forEach((el, i) => revealSplit(el, 0.05 + i * 0.12, true));
    gsap.fromTo('[data-intro]', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.1, delay: 0.35, clearProps: 'transform,opacity' });
    if (hdr) gsap.fromTo(hdr, { yPercent: -100 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', delay: 0.2 });
    const wall = $('.wall');
    if (wall) gsap.fromTo(wall, { opacity: 0, xPercent: 12 }, { opacity: 1, xPercent: 0, duration: 1.8, ease: 'expo.out', delay: 0.2 });
    ScrollTrigger.refresh();
  }
  function afterCurtain() {
    if (lenis) lenis.start();
    store.del('ww-t');
    gsap.set(curtain, { y: window.innerHeight });
    intro();
  }
  if (loader && firstVisit) {
    store.set('ww-seen', '1');
    if (lenis) lenis.stop();
    const circ = $('.loader circle'); const len = 2 * Math.PI * 54;
    gsap.set(circ, { strokeDasharray: len, strokeDashoffset: len });
    const cnt = $('.loader .count'); const o = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { loader.remove(); if (lenis) lenis.start(); intro(); } });
    tl.to($('.loader .mark img'), { scale: 1, opacity: 1, duration: 1.1, ease: 'expo.out' }, 0)
      .to(circ, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, 0)
      .to(o, { v: 100, duration: 2, ease: 'power2.inOut', onUpdate: () => { cnt.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0)
      .from('.loader .name', { yPercent: 120, duration: 1, ease: 'expo.out' }, 0.3)
      .to('.loader .in', { opacity: 0, y: -30, duration: .5, ease: 'power2.in' }, 2.15)
      .to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, 2.3);
  } else {
    if (loader) loader.remove();
    if (flagged && curtain) {
      if (lenis) lenis.stop();
      gsap.to(curtain, { y: -window.innerHeight, duration: 1, ease: 'expo.inOut', delay: 0.1, onComplete: afterCurtain });
      gsap.delayedCall(0.55, intro);
    } else intro();
  }

  /* ---------------- generic reveals ---------------- */
  $$('[data-split]').forEach(el => revealSplit(el));
  gsap.set('[data-reveal]', { y: 36 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 92%', once: true,
    onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09 })
  });

  $$('[data-parallax]').forEach(el => {
    const s = parseFloat(el.dataset.parallax) || 0.1;
    gsap.fromTo(el, { yPercent: -s * 100 }, { yPercent: s * 100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.imgmask').forEach(m => {
    gsap.fromTo(m, { clipPath: 'inset(16% 14% 16% 14% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: m, start: 'top 95%', end: 'top 35%', scrub: true } });
    const img = $('img', m);
    if (img) gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* counters */
  $$('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count); const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { v: target, duration: 2.4, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v); } })
    });
  });

  /* manifesto: words light up with scroll */
  $$('[data-words]').forEach(el => {
    const words = splitWords(el, 'sw');
    ScrollTrigger.create({
      trigger: el, start: 'top 78%', end: 'bottom 46%',
      onUpdate: self => { const k = Math.floor(self.progress * words.length * 1.04); words.forEach((w, i) => w.classList.toggle('lit', i < k)); }
    });
  });

  /* marquees: speed reacts to scroll velocity */
  $$('[data-marquee]').forEach(mq => {
    const tr = $('.tr', mq); if (!tr) return;
    const clone = tr.cloneNode(true); clone.setAttribute('aria-hidden', 'true'); tr.after(clone);
    const dir = mq.dataset.dir === 'r' ? -1 : 1; const speed = parseFloat(mq.dataset.speed) || 60;
    let pos = 0; const skewTo = gsap.quickTo(mq, 'skewX', { duration: .5, ease: 'power3' });
    gsap.ticker.add((t, dt) => {
      const w = tr.offsetWidth || 1; const v = lenis ? lenis.velocity : 0;
      pos += dir * (speed * dt / 1000 + v * 0.45);
      pos = ((pos % w) + w) % w;
      gsap.set([tr, clone], { x: -pos });
      skewTo(clamp(-v * 0.6, -8, 8));
    });
  });

  /* ---------------- hero: network canvas ---------------- */
  $$('canvas.net').forEach(cv => {
    const ctx = cv.getContext('2d'); let W, H, nodes = [], pulses = [], mx = -999, my = -999, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      const r = cv.parentElement.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = clamp(Math.round(W * H / 17000), 28, 90);
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .8 }));
    }
    size(); window.addEventListener('resize', size);
    cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
    new IntersectionObserver(es => { running = es[0].isIntersecting; }).observe(cv);
    const D = 150;
    gsap.ticker.add(() => {
      if (!running || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = n.x - mx, dy = n.y - my, d = Math.hypot(dx, dy);
        if (d < 140) { n.x += dx / d * 1.1; n.y += dy / d * 1.1; }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < D) { ctx.strokeStyle = `rgba(27,144,223,${(1 - d / D) * .38})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (Math.random() < .00045 && pulses.length < 14) pulses.push({ a, b, t: 0 }); }
        }
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.t += .02; if (p.t >= 1) { pulses.splice(i, 1); continue; }
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(27,144,223,.25)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(195,219,234,.85)';
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill(); }
    });
  });

  /* hero extras: coordinates readout + wall tilt + scroll-out */
  const coords = $('[data-coords]');
  const wall = $('.wall .tilt');
  if (wall) gsap.set(wall, { rotationX: 14, rotationY: -18, rotationZ: 7, scale: 1.05 });
  window.addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth, ny = e.clientY / innerHeight;
    if (coords) coords.textContent = nx.toFixed(3) + ', ' + ny.toFixed(4);
    if (wall && fine) gsap.to(wall, { rotateY: -18 + (nx - .5) * 10, rotateX: 14 - (ny - .5) * 8, duration: 1.2, ease: 'power3' });
  });
  const hero = $('.hero');
  if (hero) gsap.to('.hero .grid > div:first-child', { yPercent: 14, opacity: .15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------------- services stack (home) ---------------- */
  const cards = $$('.stack .card');
  cards.forEach((c, i) => {
    const im = $('.vis img', c); if (im && !c.querySelector('.phones')) gsap.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (cards[i + 1]) gsap.to(c, { scale: 0.93, opacity: 0.45, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 82%', end: 'top 14%', scrub: true } });
  });

  /* ---------------- horizontal showcase (desktop) ---------------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const hs = $('.hs'); if (!hs) return;
    const track = $('.track', hs), fill = $('.bar i', hs);
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: hs, pin: $('.pin', hs), scrub: 0.8, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: s => fill && gsap.set(fill, { scaleX: s.progress }) }
    });
  });

  /* ---------------- process (sticky list) ---------------- */
  const steps = $$('.proc .step'), plinks = $$('.proc .pl a');
  steps.forEach((st, i) => ScrollTrigger.create({
    trigger: st, start: 'top 58%', end: 'bottom 58%',
    onToggle: s => { st.classList.toggle('on', s.isActive); if (s.isActive) plinks.forEach((l, j) => l.classList.toggle('on', i === j)); }
  }));
  plinks.forEach((l, i) => l.addEventListener('click', e => { e.preventDefault(); scrollTo(steps[i], { offset: -140 }); }));

  /* horizontal steps (about) */
  const fillH = $('.hsteps .fill');
  if (fillH) gsap.to(fillH, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hsteps', start: 'top 80%', end: 'bottom 60%', scrub: true } });

  /* ---------------- footer wordmark ---------------- */
  const word = $('.ftr .word');
  if (word) gsap.fromTo(word, { backgroundSize: '100% 0%' }, { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { trigger: word, start: 'top 105%', end: 'bottom 72%', scrub: true } });

  /* cta rings */
  $$('.cta-band .rings i').forEach((r, i) => { gsap.set(r, { xPercent: -50, yPercent: -50 }); gsap.to(r, { scale: 1.25 + i * .1, opacity: .1, duration: 3 + i, repeat: -1, yoyo: true, ease: 'sine.inOut' }); });

  /* ---------------- services page: hover preview ---------------- */
  const prev = $('.preview');
  if (prev && fine) {
    const imgs = $$('img', prev);
    const px = gsap.quickTo(prev, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(prev, 'y', { duration: .5, ease: 'power3' });
    window.addEventListener('pointermove', e => { px(e.clientX + 30); py(e.clientY - prev.offsetHeight / 2); });
    $$('.svc-row').forEach(row => {
      row.addEventListener('pointerenter', () => { imgs.forEach(i => i.classList.toggle('on', i.dataset.k === row.dataset.k)); gsap.to(prev, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); });
      row.addEventListener('pointerleave', () => gsap.to(prev, { opacity: 0, scale: .7, duration: .5, ease: 'expo.out' }));
    });
  }

  /* ---------------- work page: filter (Flip) + lightbox ---------------- */
  const items = $$('.wi');
  if (items.length) {
    const btns = $$('.filters button');
    const apply = f => {
      btns.forEach(b => b.classList.toggle('on', b.dataset.f === f));
      const state = Flip.getState(items);
      items.forEach(it => it.classList.toggle('hidden', f !== 'all' && !it.dataset.cat.split(' ').includes(f)));
      Flip.from(state, {
        duration: .9, ease: 'expo.inOut', stagger: .015, absolute: true, nested: true,
        onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .7, ease: 'expo.out' }),
        onLeave: els => gsap.to(els, { opacity: 0, scale: .8, duration: .35 })
      });
      setTimeout(() => ScrollTrigger.refresh(), 950);
    };
    btns.forEach(b => b.addEventListener('click', () => { apply(b.dataset.f); history.replaceState(null, '', '#' + b.dataset.f); }));
    const h = location.hash.slice(1); if (h && btns.some(b => b.dataset.f === h)) apply(h);

    const lb = $('.lb'), lbImg = $('.lb img'), lbCap = $('.lb figcaption'); let cur = 0;
    const vis = () => items.filter(i => !i.classList.contains('hidden'));
    const show = i => {
      const list = vis(); cur = (i + list.length) % list.length; const it = list[cur];
      lbImg.src = it.dataset.full; lbImg.alt = it.dataset.title;
      lbCap.innerHTML = '<b></b><small></small>'; $('b', lbCap).textContent = it.dataset.title; $('small', lbCap).textContent = it.dataset.sub || '';
      if (it.dataset.url) { const a = document.createElement('a'); a.href = it.dataset.url; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn btn-fill'; a.style.marginTop = '14px'; a.innerHTML = '<span class="roll"><span>Visit website</span><span>Visit website</span></span>'; lbCap.appendChild(a); }
    };
    const open = it => { show(vis().indexOf(it)); lb.classList.add('open'); if (lenis) lenis.stop(); };
    const close = () => { lb.classList.remove('open'); if (lenis) lenis.start(); };
    items.forEach(it => it.addEventListener('click', () => open(it)));
    $('.lb .x').addEventListener('click', close); lb.addEventListener('click', e => { if (e.target === lb) close(); });
    $('.lb .pv').addEventListener('click', () => show(cur - 1)); $('.lb .nx').addEventListener('click', () => show(cur + 1));
    window.addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  /* ---------------- reels page: active industry ---------------- */
  const inds = $$('.ind'), rnav = $$('.reels-nav a');
  inds.forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: 'top 55%', end: 'bottom 55%',
    onToggle: self => { if (self.isActive) { rnav.forEach((a, j) => a.classList.toggle('on', i === j)); const a = rnav[i]; if (a && a.scrollIntoView && innerWidth < 1100) a.scrollIntoView({ inline: 'center', block: 'nearest' }); } }
  }));
  rnav.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); scrollTo(inds[i], { offset: -90 }); }));
  $$('.rgrid .reel').forEach((r, i) => gsap.from(r, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 94%', once: true }, delay: (i % 5) * 0.06 }));

  /* ---------------- refresh once everything is loaded ---------------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* ====================================================================
     basics that must work with or without animation
     ==================================================================== */
  function wireBasics(l) {
    const burger = $('.burger');
    const setMenu = open => { root.classList.toggle('menu-open', open); if (burger) burger.setAttribute('aria-expanded', open); if (l) open ? l.stop() : l.start(); };
    if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    $$('.menu a').forEach(a => a.addEventListener('click', () => { if (!a.getAttribute('href').startsWith('#')) return; setMenu(false); }));

    // floating labels + contact form
    $$('.form .f').forEach(f => {
      const i = $('input,textarea,select', f); if (!i) return;
      const sync = () => f.classList.toggle('fl', !!i.value);
      i.addEventListener('input', sync); i.addEventListener('change', sync); sync();
    });
    const form = $('form.form');
    if (form) {
      const build = () => {
        const d = Object.fromEntries(new FormData(form).entries());
        const body = `Name: ${d.name || ''}\nEmail: ${d.email || ''}\nPhone: ${d.phone || ''}\nService: ${d.service || ''}\n\n${d.message || ''}`;
        return { subject: `Project enquiry from ${d.name || 'website'}`, body };
      };
      form.addEventListener('submit', e => {
        e.preventDefault(); const { subject, body } = build();
        form.classList.add('sent');
        window.location.href = `mailto:webwhizinfosys@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });
      const wa = $('[data-wa]');
      if (wa) wa.addEventListener('click', e => { e.preventDefault(); const { body } = build(); window.open('https://wa.me/918849629224?text=' + encodeURIComponent(body), '_blank', 'noopener'); });
    }
    // current year
    $$('[data-year]').forEach(y => { y.textContent = new Date().getFullYear(); });
  }
})();
