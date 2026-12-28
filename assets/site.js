/* 3MOR Entertainment: home page motion. Everything here is optional: without it the page still reads. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TAN = Math.tan(17.8 * Math.PI / 180), GREEN = '#7AF20B', CREAM = '#F5F0EA';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const root = document.documentElement; root.classList.add('js');
  /* battery saver and "reduce motion" switch effects off; the play button turns them on */
  const lively = () => !reduce || root.classList.contains('motion');

  /* ---------- menu ---------- */
  const menu = $('.menu');
  if (menu) {
    $('.top .burger').addEventListener('click', () => menu.showModal());
    menu.addEventListener('click', e => { if (e.target.closest('a,[data-close]')) menu.close(); });
  }
  const hero = $('.hero');
  if (!hero) return;

  /* a scene draws only while it is on screen */
  const scenes = [];
  const scene = (el, draw, active = () => true) => {
    const s = { el, draw, active, vis: false };
    new IntersectionObserver(l => { s.vis = l[l.length - 1].isIntersecting; }, { rootMargin: '80px' }).observe(el);
    scenes.push(s);
  };
  let last = 0;
  const loop = t => {
    requestAnimationFrame(loop); /* first, so one bad frame can never stop the rest */
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!document.hidden) for (const s of scenes) if (s.vis && s.active()) s.draw(t / 1000, dt);
  };
  const fit = (cv, max = 2) => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return d;
  };

  /* ---------- hero slides: a 17.8° blade wipes the next game in ---------- */
  const slides = $$('.slide', hero), tabs = $$('[role=tab]', hero), pause = $('.pause', hero);
  let now = 0, stopped = reduce, wipe;
  const show = n => {
    n = (n + slides.length) % slides.length;
    if (n === now) return;
    slides.forEach(s => s.classList.remove('was'));
    slides[now].classList.add('was'); slides[now].classList.remove('on');
    slides[n].classList.add('on'); now = n;
    clearTimeout(wipe); wipe = setTimeout(() => slides.forEach(s => s.classList.remove('was')), 1000);
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === now); t.tabIndex = i === now ? 0 : -1; });
  };
  let heroPaused = false;
  const setStopped = v => {
    stopped = v; hero.classList.toggle('playing', !v);
    pause.setAttribute('aria-label', v ? pause.dataset.play : pause.dataset.pause);
    $('path', pause).setAttribute('d', v ? 'M5 3l13 7-13 7z' : 'M4 3h4v14H4zM12 3h4v14h-4z');
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { setStopped(true); show(i); });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); setStopped(true); show(now + d); tabs[now].focus(); }
    });
  });
  hero.addEventListener('animationend', e => { if (e.animationName === 'fill' && !stopped) show(now + 1); });
  const hold = v => hero.classList.toggle('paused', v);
  if (matchMedia('(hover:hover)').matches) {
    $('.hero-bar').addEventListener('mouseenter', () => hold(true));
    $('.hero-bar').addEventListener('mouseleave', () => hold(false));
  }
  pause.addEventListener('click', () => { if (stopped) root.classList.add('motion'); setStopped(!stopped); heroPaused = stopped; hold(false); });
  new IntersectionObserver(l => { hold(!l[0].isIntersecting); }).observe(hero);
  setStopped(stopped);
  $$('[data-load]', hero).forEach(i => { i.src = i.dataset.load; });

  /* ---------- appear on scroll ---------- */
  const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15 });
  $$('.rise,.mark').forEach(el => seen.observe(el));

  /* ---------- hero 1: the night is alive ---------- */
  const night = $('#fx-night');
  if (night) { /* soft light without flicker: runs in every mode */
    const g = night.getContext('2d'), stars = Array.from({ length: 70 }, () => [rnd(0, 1600), rnd(0, 520), rnd(.8, 2.4), rnd(0, 6.3), rnd(.6, 2.4)]);
    const sparks = Array.from({ length: 34 }, () => ({ k: Math.random(), off: rnd(-60, 60), v: rnd(.03, .1), r: rnd(1, 3) }));
    const M = [[300, 330], [360, 170], [450, 280], [540, 160], [610, 320]];
    const beam = k => { const y = -60 + k * 1320; return [800 - (y - 600) * TAN, y]; };
    scene(night, t => {
      const small = night.clientWidth < 700, d = fit(night, small ? 2.5 : 1.5), w = night.width, h = night.height, s = Math.max(w / 1600, h / 1200);
      const B = small ? 2.6 : 1; /* on a phone the scene is tiny, so light is drawn thicker */
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      g.setTransform(s, 0, 0, s, (w - 1600 * s) / 2, (h - 1200 * s) / 2);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [x, y, r0, p, v] of stars) {
        const r = small ? r0 * 1.5 : r0;
        const a = Math.max(0, Math.sin(t * v + p)); g.globalAlpha = a * .9; g.fillStyle = '#fff';
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        if (r0 > 1.9) { g.fillRect(x - r * 7 * a, y - .4 * B, r * 14 * a, .8 * B); g.fillRect(x - .4 * B, y - r * 7 * a, .8 * B, r * 14 * a); }
        g.globalAlpha = a * .22; g.beginPath(); g.arc(x + Math.sin(t * 2 + y) * 3, 1280 - y, r, 0, 7); g.fill();
      }
      /* pulses run down the line */
      /* phone: one flash at a time, the next starts after it has left with its whole tail */
      for (let i = 0; i < (small ? 1 : 2); i++) {
        const k = small ? t % 5.6 / 5.6 * 1.3 : (t * .22 + i * .5) % 1;
        for (let j = 0; j < 26; j++) { const a = beam(k - j * .008), b = beam(k - (j + 1) * .008); g.globalAlpha = (1 - j / 26) * .8; g.strokeStyle = j < 5 ? '#fff' : '#B6FF6A'; g.lineWidth = (7 - j * .2) * B; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
        if (small) { const [x, y] = beam(k); const q = g.createRadialGradient(x, y, 0, x, y, 85); q.addColorStop(0, 'rgba(226,255,190,.95)'); q.addColorStop(.18, 'rgba(180,255,100,.5)'); q.addColorStop(1, 'rgba(122,242,11,0)'); g.globalAlpha = 1; g.fillStyle = q; g.beginPath(); g.arc(x, y, 85, 0, 7); g.fill(); }
      }
      for (const p of sparks) { const k = (p.k + t * p.v) % 1, [x, y] = beam(1 - k); g.globalAlpha = Math.sin(k * 3.14) * .9; g.fillStyle = '#D9FFB0'; g.beginPath(); g.arc(x + p.off + Math.sin(t + p.off) * 14, y, p.r * B, 0, 7); g.fill(); }
      /* the constellation redraws itself, and its reflection */
      const c = (t % 9) / 9, prog = clamp(c * 3) * 4, fade = 1 - clamp((c - .82) * 6);
      for (const m of [0, 1]) {
        const path = []; for (let i = 0; i < 5; i++) { if (i > prog + 1) break; const q = i ? clamp(prog - i + 1) : 1, a = M[Math.max(0, i - 1)], b = M[i], y0 = a[1] + (b[1] - a[1]) * q; path.push([a[0] + (b[0] - a[0]) * q, m ? 1280 - y0 : y0]); }
        for (const [lw, o] of small ? [[30, .1], [16, .2], [6, 1]] : [[2.4, 1]]) { g.globalAlpha = fade * (m ? .35 : .95) * o; g.strokeStyle = '#C9FF94'; g.lineWidth = lw; g.beginPath(); path.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); }
        if (small) for (let i = 0; i < path.length; i++) { const tip = i === path.length - 1 && prog < 4; g.globalAlpha = fade * (m ? .3 : 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(path[i][0], path[i][1], tip ? 15 : 9, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
    }, () => slides[0].classList.contains('on') && !heroPaused);
  }

  /* ---------- pixel glitch shared by the cartridge scenes ---------- */
  const tear = (g, cv, power) => {
    const w = cv.width, h = cv.height;
    for (let i = 0; i < 3 + power * 9; i++) { const y = Math.random() * h | 0, b = 1 + Math.random() * h * .09 | 0, s = rnd(-1, 1) * w * .16 * power | 0; g.drawImage(cv, 0, y, w, b, s, y, w, b); }
    for (let i = 0; i < power * 14; i++) { g.fillStyle = [GREEN, '#FF3C78', '#3CDCFF', '#fff'][Math.random() * 4 | 0]; g.fillRect(Math.random() * w | 0, Math.random() * h | 0, 2 + Math.random() * w * .12 | 0, 1 + (Math.random() * 2 | 0)); }
  };

  /* ---------- hero 2: the cartridge, 320×240 ---------- */
  const neon = $('#fx-neon');
  if (neon) {
    const g = neon.getContext('2d'), im = new Image(); im.src = neon.dataset.src; neon.width = 320; neon.height = 240;
    let next = 2, until = 0;
    const st = Array.from({ length: 40 }, () => [rnd(0, 320) | 0, rnd(0, 150) | 0, rnd(0, 6)]);
    scene(neon, t => {
      if (!im.complete || !im.naturalWidth) return;
      g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 320, 240);
      for (const [x, y, p] of st) if (Math.sin(t * 2 + p) > .75) { g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); }
      g.fillStyle = '#12061C'; g.fillRect(0, 177, 320, 63); g.fillStyle = '#5AB40E';
      const off = (t * 1.1) % 1;
      for (let i = 0; i < 9; i++) { const z = (i + off) / 9, y = 177 + z * z * 63 | 0; g.globalAlpha = .35 + z * .65; g.fillRect(0, y, 320, 1); }
      g.globalAlpha = .8; for (let i = -14; i < 15; i++) for (let y = 177; y < 240; y++) { const x = 160 + i * (8 + (y - 176) / 64 * 38) | 0; g.fillRect(x, y, 1, 1); }
      g.globalAlpha = 1; g.fillStyle = GREEN; g.fillRect(0, 176, 320, 1);
      const small = neon.clientWidth < 700, bob = Math.round(Math.sin(t * 1.6) * (small ? 4 : 2));
      g.fillStyle = '#080410'; g.fillRect(110, 194, 112, 3);
      g.drawImage(im, 100 * im.width / 320, 26 * im.width / 320, 121 * im.width / 320, 165 * im.width / 320, 100, 24 + bob, 121, 165);
      if (t > next) { until = t + .35; next = t + (small ? rnd(1.1, 2.2) : rnd(1.6, 3.6)); }
      if (t < until) tear(g, neon, .7);
    }, () => lively() && slides[1].classList.contains('on') && !heroPaused);
  }

  requestAnimationFrame(loop);
})();
