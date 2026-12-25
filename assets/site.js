/* 3MOR Entertainment: home page motion. Everything here is optional: without it the page still reads. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TAN = Math.tan(17.8 * Math.PI / 180), GREEN = '#7AF20B', CREAM = '#F5F0EA';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  document.documentElement.classList.add('js');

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
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!document.hidden) for (const s of scenes) if (s.vis && s.active()) s.draw(t / 1000, dt);
    requestAnimationFrame(loop);
  };
  const fit = (cv, max = 2) => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, max), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return d;
  };

  /* ---------- hero slides: a 17.8° blade wipes the next game in ---------- */
  const slides = $$('.slide', hero), tabs = $$('[role=tab]', hero), pause = $('.pause', hero), video = $('video', hero);
  let now = 0, stopped = reduce, wipe;
  const show = n => {
    n = (n + slides.length) % slides.length;
    if (n === now) return;
    slides.forEach(s => s.classList.remove('was'));
    slides[now].classList.add('was'); slides[now].classList.remove('on');
    slides[n].classList.add('on'); now = n;
    clearTimeout(wipe); wipe = setTimeout(() => slides.forEach(s => s.classList.remove('was')), 1000);
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === now); t.tabIndex = i === now ? 0 : -1; });
    play();
  };
  const play = () => { if (!video) return; if (now === 2 && !reduce && !heroPaused) { video.preload = 'auto'; video.play().catch(() => {}); } else video.pause(); };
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
  $('.hero-bar').addEventListener('mouseenter', () => hold(true));
  $('.hero-bar').addEventListener('mouseleave', () => hold(false));
  pause.addEventListener('click', () => { setStopped(!stopped); heroPaused = stopped; hold(false); play(); });
  new IntersectionObserver(l => { hold(!l[0].isIntersecting); if (video) l[0].isIntersecting ? play() : video.pause(); }).observe(hero);
  setStopped(stopped);
  $$('[data-load]', hero).forEach(i => { i.src = i.dataset.load; });

  /* ---------- appear on scroll ---------- */
  const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15 });
  $$('.rise,.mark').forEach(el => seen.observe(el));

  /* ---------- the statement lights up word by word ---------- */
  const h1 = $('.state h1');
  if (h1 && !reduce) {
    const split = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.data.split(/( +)/).forEach(w => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.append(s); });
        c.replaceWith(f);
      } else split(c);
    });
    split(h1);
    const ws = $$('.w', h1);
    const light = () => { const r = h1.getBoundingClientRect(), k = clamp((innerHeight * .92 - r.top) / (innerHeight * .5)); ws.forEach((w, i) => w.classList.toggle('lit', k * ws.length > i + .3)); };
    addEventListener('scroll', light, { passive: true }); light();
  }

  /* ---------- hero 1: the night is alive ---------- */
  const night = $('#fx-night');
  if (night && !reduce) {
    const g = night.getContext('2d'), stars = Array.from({ length: 70 }, () => [rnd(0, 1600), rnd(0, 520), rnd(.8, 2.4), rnd(0, 6.3), rnd(.6, 2.4)]);
    const sparks = Array.from({ length: 34 }, () => ({ k: Math.random(), off: rnd(-60, 60), v: rnd(.03, .1), r: rnd(1, 3) }));
    const M = [[300, 330], [360, 170], [450, 280], [540, 160], [610, 320]];
    const beam = k => { const y = -60 + k * 1320; return [800 - (y - 600) * TAN, y]; };
    scene(night, t => {
      const d = fit(night, 1.5), w = night.width, h = night.height, s = Math.max(w / 1600, h / 1200);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      g.setTransform(s, 0, 0, s, (w - 1600 * s) / 2, (h - 1200 * s) / 2);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [x, y, r, p, v] of stars) {
        const a = Math.max(0, Math.sin(t * v + p)); g.globalAlpha = a * .9; g.fillStyle = '#fff';
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        if (r > 1.9) { g.fillRect(x - r * 7 * a, y - .4, r * 14 * a, .8); g.fillRect(x - .4, y - r * 7 * a, .8, r * 14 * a); }
        g.globalAlpha = a * .22; g.beginPath(); g.arc(x + Math.sin(t * 2 + y) * 3, 1280 - y, r, 0, 7); g.fill();
      }
      /* pulses run down the line */
      for (let i = 0; i < 2; i++) {
        const k = (t * .22 + i * .5) % 1;
        for (let j = 0; j < 26; j++) { const a = beam(k - j * .008), b = beam(k - (j + 1) * .008); g.globalAlpha = (1 - j / 26) * .8; g.strokeStyle = j < 5 ? '#fff' : '#B6FF6A'; g.lineWidth = 7 - j * .2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
      }
      for (const p of sparks) { const k = (p.k + t * p.v) % 1, [x, y] = beam(1 - k); g.globalAlpha = Math.sin(k * 3.14) * .9; g.fillStyle = '#D9FFB0'; g.beginPath(); g.arc(x + p.off + Math.sin(t + p.off) * 14, y, p.r, 0, 7); g.fill(); }
      /* the constellation redraws itself, and its reflection */
      const c = (t % 9) / 9, prog = clamp(c * 3) * 4, fade = 1 - clamp((c - .82) * 6);
      for (const m of [0, 1]) {
        g.globalAlpha = fade * (m ? .35 : .95); g.strokeStyle = '#C9FF94'; g.lineWidth = 2.4; g.beginPath();
        for (let i = 0; i < 5; i++) { if (i > prog + 1) break; const q = i ? clamp(prog - i + 1) : 1, a = M[Math.max(0, i - 1)], b = M[i], x = a[0] + (b[0] - a[0]) * q, y0 = a[1] + (b[1] - a[1]) * q, y = m ? 1280 - y0 : y0; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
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
  if (neon && !reduce) {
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
      const bob = Math.round(Math.sin(t * 1.6) * 2);
      g.fillStyle = '#080410'; g.fillRect(110, 194, 112, 3);
      g.drawImage(im, 100 * im.width / 320, 26 * im.width / 320, 121 * im.width / 320, 165 * im.width / 320, 100, 24 + bob, 121, 165);
      if (t > next) { until = t + .35; next = t + rnd(1.6, 3.6); }
      if (t < until) tear(g, neon, .7);
    }, () => slides[1].classList.contains('on') && !heroPaused);
  }

  /* ---------- Mirror: draw a line, the sky reflects across it ---------- */
  const sky = $('#sky');
  if (sky) {
    const g = sky.getContext('2d'), box = sky.parentElement, hint = $('.hint', box);
    /* one small star figure, in units of the short side */
    const FIG = [[-.13, .1], [-.1, -.1], [0, .02], [.1, -.13], [.14, .08]], LINK = [[0, 1], [1, 2], [2, 3], [3, 4]];
    const dust = Array.from({ length: 170 }, () => [Math.random(), Math.random(), rnd(.4, 1.6), rnd(0, 6.3)]);
    let W = 1, H = 1, U = 1, figs = [], line = null, drag = null, touched = 0, auto = 1.2, step = 0, shards = [], reset = 0;
    const seed = () => { figs = [{ p: FIG.map(([x, y]) => [.33 + x * U / W * 1.5, .36 + y * U / H * 1.5]), born: -9, from: null }]; step = 0; };
    const refl = ([x, y], L) => { const X = x * W, Y = y * H, [ax, ay, bx, by] = L, dx = bx - ax, dy = by - ay, k = ((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy); return [(2 * (ax + dx * k) - X) / W, (2 * (ay + dy * k) - Y) / H]; };
    const long = L => { const [a, b, c, d] = L, l = Math.hypot(c - a, d - b) || 1, k = (W + H) / l; return [a - (c - a) * k, b - (d - b) * k, c + (c - a) * k, d + (d - b) * k]; };
    const strike = (L, t) => {
      line = { L, t0: t };
      const add = figs.slice(-4).map(f => ({ p: f.p.map(p => refl(p, L)), from: f.p, born: t }));
      figs = figs.concat(add); step++;
      if (figs.length > 14 || step > 3) reset = t + 2.6;
      const [a, b, c, d] = L, l = Math.hypot(c - a, d - b) || 1;
      for (let i = 0; i < 26; i++) { const k = Math.random(), s = Math.random() < .5 ? -1 : 1; shards.push({ x: a + (c - a) * k, y: b + (d - b) * k, vx: s * -(d - b) / l * rnd(20, 130), vy: s * (c - a) / l * rnd(20, 130), r: rnd(0, 6), w: rnd(-4, 4), s: rnd(4, 15), t }); }
    };
    const AUTO = [[.52, .12, .5, .9], [.1, .6, .9, .5], [.2, .95, .95, .2], [.75, .05, .7, .95]];
    const at = e => { const r = sky.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    sky.addEventListener('pointerdown', e => { if (e.button) return; drag = [...at(e), ...at(e)]; touched = performance.now(); box.classList.add('used'); try { sky.setPointerCapture(e.pointerId); } catch (_) {} });
    sky.addEventListener('pointermove', e => { if (drag) { [drag[2], drag[3]] = at(e); touched = performance.now(); if (reduce) paint(performance.now() / 1000, 0); } });
    const up = e => { if (drag && e.type === 'pointerup' && Math.hypot(drag[2] - drag[0], drag[3] - drag[1]) > 24) strike(drag, performance.now() / 1000); drag = null; if (reduce) { reset = 0; if (step > 3) seed(); paint(performance.now() / 1000 + 2, 0); } };
    sky.addEventListener('pointerup', up); sky.addEventListener('pointercancel', up);
    const paint = (t, dt) => {
      const d = fit(sky, 1.75), w = sky.width / d, h = sky.height / d, fresh = Math.abs(w - W) > 1 || Math.abs(h - H) > 1;
      if (fresh) { W = w; H = h; U = Math.min(W, H); seed(); }
      if (reset && t > reset) { reset = 0; seed(); line = null; auto = t + 1; }
      if (!reduce && !drag && t > auto && performance.now() - touched > 9000 && !reset) { if (step < AUTO.length) strike(AUTO[step].map((v, i) => v * (i % 2 ? H : W)), t); auto = t + 2.8; }
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#170D35'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff';
      for (const [x, y, r, p] of dust) { g.globalAlpha = .18 + .4 * Math.max(0, Math.sin(t * .9 + p)); g.beginPath(); g.arc(x * W, y * H, r, 0, 7); g.fill(); }
      const out = reset ? clamp((reset - t) / .7) : 1;
      g.lineCap = 'round';
      const draw = (p, a) => {
        g.strokeStyle = '#C8D8FF'; for (const [i, j] of LINK) { g.beginPath(); g.moveTo(p[i][0] * W, p[i][1] * H); g.lineTo(p[j][0] * W, p[j][1] * H); g.globalAlpha = a * .16; g.lineWidth = 9; g.stroke(); g.globalAlpha = a * .95; g.lineWidth = 2; g.stroke(); }
        for (const [x, y] of p) { g.fillStyle = '#8FB4FF'; g.globalAlpha = a * .16; g.beginPath(); g.arc(x * W, y * H, 21, 0, 7); g.fill(); g.globalAlpha = a * .32; g.beginPath(); g.arc(x * W, y * H, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.globalAlpha = a; g.beginPath(); g.arc(x * W, y * H, 5, 0, 7); g.fill(); }
      };
      for (const f of figs) {
        const k = f.from ? 1 - Math.pow(1 - clamp((t - f.born) / .8), 3) : 1;
        if (k < 1) draw(f.p.map((p, i) => [f.from[i][0] + (p[0] - f.from[i][0]) * k, f.from[i][1] + (p[1] - f.from[i][1]) * k]), out * k); else draw(f.p, out);
      }
      const beamLine = (L, a) => { const l = long(L); for (const [lw, c, o] of [[26, GREEN, .1], [10, GREEN, .3], [2.5, '#F4FFE6', 1]]) { g.globalAlpha = a * o; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); } };
      if (drag && Math.hypot(drag[2] - drag[0], drag[3] - drag[1]) > 8) { beamLine(drag, .9); for (const f of figs.slice(-4)) draw(f.p.map(p => refl(p, drag)), .4); }
      if (line) beamLine(line.L, (1 - clamp((t - line.t0 - .5) / 1.6)) * out);
      shards = shards.filter(s => t - s.t < 1.5);
      for (const s of shards) { s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.w * dt; g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.globalAlpha = 1 - (t - s.t) / 1.5; g.strokeStyle = '#E9FFD0'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s.s); g.lineTo(s.s * .35, s.s * .2); g.lineTo(-s.s * .15, s.s); g.closePath(); g.stroke(); g.restore(); }
      g.globalAlpha = 1;
    };
    if (reduce) { const once = () => paint(performance.now() / 1000, 0); once(); addEventListener('resize', once); } else scene(sky, paint);
  }

  /* ---------- 999: the label glitches into three tiny games you can steer ---------- */
  const cart = $('#cart');
  if (cart) {
    const g = cart.getContext('2d'), label = new Image(), pane = cart.parentElement; label.src = cart.dataset.src;
    let W = 200, H = 200, mode = -1, want = 0, glitch = 0, until = 0, aim = null, aimT = -9, S = {};
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    const spr = (rows, pal, x, y) => { x |= 0; y |= 0; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } } }); };
    const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
    const num = (n, x, y, c, k = 2) => { String(n).padStart(5, '0').split('').forEach((ch, i) => { const f = FONT[ch]; for (let j = 0; j < 15; j++) if (f[j] === '1') R(x + (i * 4 + j % 3) * k, y + (j / 3 | 0) * k, k, k, c); }); };
    const BUG = ['..k......k..', '...k....k...', '....gggg....', '..gggGGggg..', 'k.gGGggGGg.k', '.kgggggggGk.', '..gGGggGGg..', 'kkggggggggkk', '..gGGggGGg..', '.kgggggggg.k', 'k..gGGGGg..k', '....gggg....'], BP = { k: '#1B0A2A', g: '#7AF20B', G: '#3F8F06' };
    const SHIP = ['......w......', '......w......', '.....www.....', '.....wbw.....', '....wwbww....', '....wwwww....', '..c.wwwww.c..', '..c.wpppw.c..', '.wwwwwpwwwww.', 'wwwwwwpwwwwww', 'ww..ppppp..ww', '....y...y....'], SP = { w: '#F5F0EA', b: '#3CDCFF', c: '#FF3C78', p: '#8E6BD8', y: '#FFD65A' };
    const FOE = ['.....yy.....', '....pppp....', 'pp.ppwwpp.pp', 'ppppwkkwpppp', '.pppwkkwppp.', '..pppwwppp..', '...p.pp.p...', '..p..yy..p..'], FP = { p: '#FF3C78', w: '#fff', k: '#1B0A2A', y: '#FFA648' };
    const CAR = ['..rrrrrrrr..', '.rrrrrrrrrr.', '.rwwwwwwwwr.', 'rrwbbbbbbwrr', 'rrrrrrrrrrrr', 'rrrryyyyrrrr', 'oorrrrrrrroo', 'rrrrrrrrrrrr', 'kkkr....rkkk', 'kkk......kkk'], CP = { r: '#FF4A5A', w: '#F5F0EA', b: '#3CDCFF', y: '#FFD65A', o: '#FFD65A', k: '#0C0614' };
    const steer = (x, half, t, dt, bot) => { const go = t - aimT < 4 && aim !== null ? aim * W : bot; return clamp(x + clamp(go - x, -W * 1.5 * dt, W * 1.5 * dt), half, W - half); };
    const BANDS = ['#FFD65A', '#FFA648', '#F2605C', '#C43E8C', '#7434A2'];
    const GAMES = [
      { /* brick breaker */
        init() { S = { x: W / 2, b: [[W / 2, H - 34, 62, -84]], score: 0, br: [], tr: [], ps: [] }; S.cw = Math.max(16, Math.floor(W / 9)); S.n = Math.floor(W / S.cw); S.ox = (W - S.n * S.cw) >> 1; for (let j = 0; j < 6; j++) for (let i = 0; i < S.n; i++) S.br.push([i, j]); S.br.splice(9, 1); },
        run(t, dt) {
          R(0, 0, W, H, '#120722'); for (let y = 0; y < H; y += 12) for (let x = (y / 12 % 2) * 12; x < W; x += 24) R(x, y, 12, 12, '#170A2B');
          const b = S.b[0]; S.x = steer(S.x, 17, t, dt, b[0] + Math.sin(t * 3) * 9);
          b[0] += b[2] * dt; b[1] += b[3] * dt; if (b[0] < 4) b[2] = Math.abs(b[2]); if (b[0] > W - 4) b[2] = -Math.abs(b[2]); if (b[1] < 20) b[3] = Math.abs(b[3]);
          if (b[3] > 0 && b[1] > H - 26 && b[1] < H - 14 && Math.abs(b[0] - S.x) < 20) { b[3] = -Math.min(150, Math.abs(b[3]) * 1.02); b[2] = (b[0] - S.x) * 6 + rnd(-12, 12); }
          if (b[1] > H + 6) { b[0] = S.x; b[1] = H - 34; b[3] = -84; glitch = Math.max(glitch, .3); }
          const y0 = 30;
          S.br = S.br.filter(([i, j]) => { const x = S.ox + i * S.cw, y = y0 + j * 10; if (b[0] > x - 3 && b[0] < x + S.cw + 2 && b[1] > y - 3 && b[1] < y + 12) { b[3] = b[1] > y + 5 ? Math.abs(b[3]) : -Math.abs(b[3]); S.score += 50; for (let k = 0; k < 9; k++) S.ps.push([x + rnd(0, S.cw), y + 5, rnd(-50, 50), rnd(-60, 10), t, BANDS[j % 5]]); return false; } const c = BANDS[j % 5]; R(x + 1, y + 1, S.cw - 2, 8, c); R(x + 1, y + 1, S.cw - 2, 1, 'rgba(255,255,255,.55)'); R(x + 1, y + 8, S.cw - 2, 1, 'rgba(0,0,0,.35)'); return true; });
          if (!S.br.length) { const s = S.score; this.init(); S.score = s; }
          S.tr.push([b[0], b[1]]); if (S.tr.length > 9) S.tr.shift(); S.tr.forEach(([x, y], i) => { g.globalAlpha = i / 14; R(x - 2, y - 2, 4, 4, GREEN); }); g.globalAlpha = 1;
          R(b[0] - 3, b[1] - 2, 6, 4, '#fff'); R(b[0] - 2, b[1] - 3, 4, 6, '#fff');
          R(S.x - 18, H - 20, 36, 7, GREEN); R(S.x - 18, H - 20, 36, 2, '#C9FF94'); R(S.x - 18, H - 15, 36, 2, '#3F8F06'); R(S.x - 18, H - 20, 5, 7, '#F5F0EA'); R(S.x + 13, H - 20, 5, 7, '#F5F0EA');
        } },
      { /* space */
        init() { S = { x: W / 2, sh: [], foe: [], ps: [], score: 0, f: 0, e: 0, st: Array.from({ length: 60 }, () => [rnd(0, W), rnd(0, H), rnd(1, 4) | 0]) }; },
        run(t, dt) {
          R(0, 0, W, H, '#0B0620'); g.globalAlpha = 1; R(W * .62, H * .16, 46, 46, '#241046'); R(W * .62 + 4, H * .16 - 4, 38, 54, '#241046'); R(W * .62 - 4, H * .16 + 4, 54, 38, '#241046'); R(W * .62 + 6, H * .16 + 4, 16, 8, '#38186A'); R(W * .62 - 16, H * .16 + 24, 78, 3, '#C43E8C');
          for (const s of S.st) { s[1] += s[2] * 32 * dt; if (s[1] > H) { s[1] = 0; s[0] = rnd(0, W); } R(s[0], s[1], 1, s[2], s[2] > 2 ? '#fff' : '#7A6AA8'); }
          const tgt = S.foe.reduce((a, f) => !a || f[1] > a[1] ? f : a, null); S.x = steer(S.x, 9, t, dt, tgt ? tgt[0] : W / 2 + Math.sin(t) * W * .3);
          if ((S.f -= dt) < 0) { S.f = .2; S.sh.push([S.x - 5, H - 34], [S.x + 4, H - 34]); }
          if ((S.e -= dt) < 0) { S.e = .75; S.foe.push([rnd(14, W - 14), -8, rnd(0, 6), rnd(22, 44)]); }
          S.sh = S.sh.filter(s => { s[1] -= 210 * dt; R(s[0], s[1], 2, 6, GREEN); R(s[0], s[1], 2, 2, '#fff'); return s[1] > -8; });
          S.foe = S.foe.filter(f => { f[1] += f[3] * dt; f[0] = clamp(f[0] + Math.sin(t * 2 + f[2]) * 22 * dt, 8, W - 8); const h = S.sh.findIndex(s => Math.abs(s[0] - f[0]) < 8 && Math.abs(s[1] - f[1]) < 8); if (h >= 0) { S.sh.splice(h, 1); S.score += 100; for (let k = 0; k < 18; k++) S.ps.push([f[0], f[1], rnd(-80, 80), rnd(-80, 60), t, ['#FFD65A', '#FF3C78', '#fff'][k % 3]]); return false; } spr(FOE, FP, f[0] - 6, f[1] - 4); return f[1] < H + 10; });
          spr(SHIP, SP, S.x - 6, H - 32); R(S.x - 3, H - 20, 2, 3 + (t * 20 | 0) % 4, '#FFA648'); R(S.x + 2, H - 20, 2, 3 + (t * 20 + 1 | 0) % 4, '#FFA648');
        } },
      { /* night road */
        init() { S = { x: W / 2, z: 0, foe: [], e: 1, ps: [], score: 0 }; },
        run(t, dt) {
          const hz = H * .4 | 0, bh = hz / 5; BANDS.slice().reverse().forEach((c, i) => R(0, i * bh, W, bh + 1, c));
          const cx = W / 2, sr = Math.min(38, hz * .45) | 0; for (let y = -sr; y < 0; y++) { if (y > -sr * .55 && (y + sr) % 6 > 3) continue; const w = Math.sqrt(sr * sr - y * y) | 0; R(cx - w, hz + y, w * 2, 1, '#FFEC96'); }
          for (let i = 0; i < W; i += 14) { const h = 8 + (i * 7919 % 23); R(i, hz - h, 14, h, '#2A0E3E'); for (let k = 0; k < 3; k++) if ((i * 31 + k * 17) % 5 < 2) R(i + 3 + k * 4, hz - h + 3 + k * 3, 2, 2, '#FFD65A'); }
          S.z += dt * 9; S.score += dt * 60;
          const bend = Math.sin(t * .5) * W * .16, mid = z => cx + bend * (1 - z) * (1 - z) , half = z => 5 + z * W * .42;
          for (let y = hz; y < H; y++) { const z = (y - hz) / (H - hz), k = 1 / (z + .06), band = (k * 2.4 + S.z) % 2 < 1, m = mid(z), w = half(z); R(0, y, W, 1, band ? '#1B0A2E' : '#210D38'); R(m - w * 1.12, y, w * 2.24, 1, band ? '#FF3C78' : '#F5F0EA'); R(m - w, y, w * 2, 1, band ? '#34303F' : '#393446'); if (band) R(m - Math.max(1, w * .025), y, Math.max(1, w * .05), 1, '#FFD65A'); }
          if ((S.e -= dt) < 0) { S.e = 1.15; S.foe.push([[-.55, 0, .55][Math.random() * 3 | 0], 0]); }
          const near = S.foe.find(f => f[1] > .25 && f[1] < .95); const bot = near && Math.abs(cx + near[0] * W * .36 - S.x) < 34 ? cx + (near[0] > .1 ? -.2 : near[0] < -.1 ? .2 : .55) * W * .42 : S.x;
          S.x = steer(S.x, W * .12, t, dt * .6, bot);
          S.foe = S.foe.filter(f => { f[1] += dt * (.12 + f[1] * .75); const z = f[1], s = Math.max(.12, z * 1.25), x = mid(z) + f[0] * half(z) * .85, y = hz + z * (H - hz), k = 2.6 * s; if (z > .8 && z < .95 && Math.abs(x - S.x) < 26) { glitch = Math.max(glitch, .35); for (let i = 0; i < 22; i++) S.ps.push([x, y - 8, rnd(-90, 90), rnd(-90, 0), t, ['#FFD65A', '#FFA648', '#fff'][i % 3]]); return false; } R(x - 6 * k, y - 8 * k, 12 * k, 6 * k, '#3CDCFF'); R(x - 4 * k, y - 10 * k, 8 * k, 3 * k, '#1B0A2A'); R(x - 6 * k, y - 5 * k, 2.4 * k, 1.6 * k, '#FF3C78'); R(x + 3.6 * k, y - 5 * k, 2.4 * k, 1.6 * k, '#FF3C78'); R(x - 5 * k, y - 2 * k, 3 * k, 2 * k, '#0C0614'); R(x + 2 * k, y - 2 * k, 3 * k, 2 * k, '#0C0614'); return z < 1.1; });
          g.save(); g.translate(S.x | 0, H - 36 + ((t * 14 | 0) % 2)); g.scale(3, 3); spr(CAR, CP, -6, 0); g.restore();
        } }
    ];
    const jump = n => { want = n; glitch = 1; };
    const btn = $('.glitch', pane); btn.addEventListener('click', () => { jump((mode + 2) % 4 - 1); until = Infinity; });
    const mv = e => { const r = cart.getBoundingClientRect(); aim = (e.clientX - r.left) / r.width; aimT = performance.now() / 1000; if (mode >= 0) until = Math.max(until, aimT + 9); };
    cart.addEventListener('pointermove', mv); cart.addEventListener('pointerdown', mv);
    const cover = () => { if (!label.naturalWidth) return; g.imageSmoothingEnabled = false; const s = Math.max(W / label.width, H / label.height), w = label.width * s, h = label.height * s; g.drawImage(label, (W - w) / 2, (H - h) * .25, w, h); };
    const paint = (t, dt) => {
      const r = cart.getBoundingClientRect(), px = Math.max(2, Math.round(Math.min(r.width, r.height) / 210)), w = Math.ceil(r.width / px), h = Math.ceil(r.height / px);
      if (cart.width !== w || cart.height !== h) { cart.width = W = w; cart.height = H = h; if (mode >= 0) GAMES[mode].init(); }
      if (!until) until = t + 3.2;
      if (t > until && !glitch) jump(mode < 2 ? mode + 1 : -1);
      if (glitch) { glitch = Math.max(0, glitch - dt * 2.2); if (glitch < .55 && want !== null) { if (mode !== want) { mode = want; if (mode >= 0) GAMES[mode].init(); if (until !== Infinity || mode < 0) until = t + (mode < 0 ? 4 : 11); } want = null; } }
      if (mode < 0) cover(); else {
        GAMES[mode].run(t, dt);
        S.ps = S.ps.filter(p => { p[0] += p[2] * dt; p[1] += p[3] * dt; p[3] += 150 * dt; R(p[0], p[1], 2, 2, p[5]); return t - p[4] < .7; });
        num(S.score | 0, 8, 7, '#F5F0EA'); spr(BUG, BP, 54, 6);
      }
      if (glitch) tear(g, cart, glitch); else if (mode < 0 && Math.sin(t * 2.3) > .985) tear(g, cart, .25);
    };
    want = null;
    if (reduce) { label.onload = () => { until = Infinity; paint(0, 0); }; if (label.complete) label.onload(); btn.hidden = true; } else scene(cart, paint);
  }

  /* ---------- Dead Man's Radio: scrolling walks you up to it ---------- */
  const walk = $('.walk');
  if (walk && !reduce) {
    const cv = $('canvas', walk), g = cv.getContext('2d'), N = +walk.dataset.n, foc = JSON.parse(walk.dataset.foc), im = []; let cur = 0, shown = '';
    const size = innerWidth < 900 ? 's' : 'l';
    if (size === 's') foc.forEach((f, i) => { foc[i] = (f * 1600 - clamp(f * 1600 - 450, 0, 700)) / 900; }); /* phone frames are cropped around the radio */
    new IntersectionObserver((l, o) => { if (!l[0].isIntersecting) return; o.disconnect();
      /* coarse frames first, so scrolling works before everything has arrived */
      for (const s of [8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!im[i]) { im[i] = new Image(); im[i].src = `${walk.dataset.src}${size}/${String(i).padStart(2, '0')}.jpg`; }
    }, { rootMargin: '1400px' }).observe(walk);
    const ok = i => im[i] && im[i].complete && im[i].naturalWidth;
    scene(walk, (t, dt) => {
      const r = walk.getBoundingClientRect(), k = clamp(-r.top / (r.height - innerHeight)); cur += (k - cur) * Math.min(1, dt * 9 + .02);
      walk.style.setProperty('--k', cur.toFixed(3)); walk.classList.toggle('near', cur > .55);
      let i = Math.round(cur * (N - 1)), j = 0; while (j < N && !ok(i - j) && !ok(i + j)) j++;
      if (j >= N) return; i = ok(i - j) ? i - j : i + j;
      fit(cv, 1.5); const key = i + '|' + cv.width + '|' + cv.height; if (key === shown) return; shown = key;
      const p = im[i], s = Math.max(cv.width / p.width, cv.height / p.height), w = p.width * s, h = p.height * s;
      g.imageSmoothingQuality = 'high'; g.drawImage(p, clamp(cv.width / 2 - foc[i] * w * (cv.width < cv.height ? 1 : 0) - (cv.width < cv.height ? 0 : w / 2), cv.width - w, 0), (cv.height - h) / 2, w, h); cv.classList.add('ok');
      if (radio) radio.tune(cur);
    });
    /* sound: only after a click */
    let radio = null; const lb = $('.listen', walk);
    lb.addEventListener('click', () => {
      if (radio) { radio.off(); radio = null; } else {
        const A = window.AudioContext || window.webkitAudioContext, a = new A(), out = a.createGain(), buf = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .0006 ? 1 : .32);
        const n = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain(), o = a.createOscillator(), o2 = a.createOscillator(), og = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
        n.buffer = buf; n.loop = true; bp.type = 'bandpass'; bp.Q.value = .8; n.connect(bp).connect(ng).connect(out); o.type = o2.type = 'sine'; lfo.frequency.value = 5.2; lg.gain.value = 7; lfo.connect(lg).connect(o.frequency); o.connect(og); o2.connect(og); og.connect(out); out.connect(a.destination);
        out.gain.value = 0; out.gain.linearRampToValueAtTime(.32, a.currentTime + .8); [n, o, o2, lfo].forEach(x => x.start());
        radio = { tune(k) { const T = a.currentTime; bp.frequency.setTargetAtTime(700 + 2600 * Math.abs(Math.sin(k * 9)), T, .1); ng.gain.setTargetAtTime(1 - k * .55, T, .1); o.frequency.setTargetAtTime(1500 - k * 1280 + Math.sin(k * 40) * 160 * (1 - k), T, .08); o2.frequency.setTargetAtTime(221 - k * 110, T, .2); og.gain.setTargetAtTime(.05 + k * .16, T, .15); }, off() { out.gain.setTargetAtTime(0, a.currentTime, .1); setTimeout(() => a.close(), 700); } };
        radio.tune(cur);
      }
      lb.setAttribute('aria-pressed', !!radio); $('span', lb).textContent = radio ? lb.dataset.off : lb.dataset.on;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && radio) lb.click(); });
    new IntersectionObserver(l => { if (!l[0].isIntersecting && radio) lb.click(); }).observe(walk);
  }
  if (!reduce) requestAnimationFrame(loop);
})();
