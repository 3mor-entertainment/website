/* 3MOR Entertainment: home page motion. Everything here is optional: without it the page still reads. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  document.documentElement.classList.add('js');

  /* ---------- menu ---------- */
  const menu = $('.menu');
  if (menu) {
    $('.top .burger').addEventListener('click', () => menu.showModal());
    menu.addEventListener('click', e => { if (e.target.closest('a,[data-close]')) menu.close(); });
  }
  const hero = $('.hero');
  if (!hero) return;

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

  /* ---------- game clips play only while they are on screen ---------- */
  if (!reduce) {
    const clips = new IntersectionObserver(l => l.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .2 });
    $$('.scene video').forEach(v => clips.observe(v));
  }
})();
