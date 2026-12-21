/* =========================================================
   AURÈLE · site motion and page changes
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => r ? [...r.querySelectorAll(s)] : [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGES = $$('main[data-page]').map(m => m.dataset.page);
  const TITLES = {
    home: 'IC Med Spa — Upper East Side Med Spa', house: 'The House — IC Med Spa', menu: 'The Menu — IC Med Spa',
    colour: 'Injectables — IC Med Spa', extensions: 'Liquid BBL — IC Med Spa', texture: 'Skin & Laser — IC Med Spa',
    bridal: 'Head Spa — IC Med Spa', blowout: 'The Glow Ritual — IC Med Spa', looks: 'The Treatments — IC Med Spa',
    journal: 'The Journal — IC Med Spa', 'journal-copper': 'The Glow Edit — IC Med Spa Journal', book: 'Reserve — IC Med Spa',
    contact: 'Visit the House — IC Med Spa', faq: 'Questions — IC Med Spa', privacy: 'Privacy — IC Med Spa',
    'coming-soon': 'Coming Soon — IC Med Spa', '404': 'Page not found — IC Med Spa'
  };

  /* ---------- split headings into masked lines / words ---------- */
  $$('[data-rv="lines"]').forEach(el => {
    if (el.dataset.split) return; el.dataset.split = 1;
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(l => `<span class="ln"><span>${l}</span></span>`).join('');
  });
  $$('[data-rv="words"]').forEach(el => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.append(s); } });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !c.classList.contains('w')) walk(c);
    });
    walk(el);
  });

  /* ---------- reveal on scroll ---------- */
  // clipped reveals are watched through their parent, because a fully clipped element never counts as "on screen"
  const proxy = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target.matches('[data-rv], .ft-big')) e.target.classList.add('in');
    (proxy.get(e.target) || []).forEach(el => el.classList.add('in'));
    proxy.delete(e.target); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  const watch = root => $$('[data-rv]:not(.in), .ft-big:not(.in)', root).forEach(el => {
    if (/^(clip|side)$/.test(el.dataset.rv) && el.parentElement) {
      const p = el.parentElement; if (!proxy.has(p)) { proxy.set(p, []); io.observe(p); } if (!proxy.get(p).includes(el)) proxy.get(p).push(el);
    } else io.observe(el);
  });

  /* ---------- brand introduction ---------- */
  const intro = $('#intro');
  const startCover = () => { const c = $('.cover'); if (c) requestAnimationFrame(() => c.classList.add('go')); };
  const seen = (() => { try { return sessionStorage.getItem('ic-intro'); } catch (e) { return null; } })();
  if (!intro || reduce || seen) { if (intro) intro.classList.add('gone'); document.body.classList.remove('locked'); startCover(); }
  else {
    const pct = $('.in-pct', intro);
    requestAnimationFrame(() => intro.classList.add('go'));
    let p = 0; const t0 = performance.now();
    const tick = now => { p = Math.min(100, Math.round((now - t0) / 24)); if (pct) pct.textContent = String(p).padStart(3, '0'); if (p < 100) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setTimeout(() => { intro.classList.add('out'); document.body.classList.remove('locked'); startCover(); try { sessionStorage.setItem('ic-intro', 1); } catch (e) {} }, 2700);
    setTimeout(() => intro.classList.add('gone'), 4000);
  }

  /* ---------- router (every page lives in this one file) ---------- */
  const curtain = $('#curtain');
  let current = null;
  const pageFromHash = () => { const h = decodeURIComponent(location.hash.replace('#', '')); if (!h) return 'home'; return PAGES.includes(h) ? h : (document.getElementById(h) ? null : 'home'); };
  const show = (id, instant) => {
    const swap = () => {
      $$('main[data-page]').forEach(m => m.classList.toggle('on', m.dataset.page === id));
      document.title = TITLES[id] || TITLES.home;
      const solo = id === 'coming-soon';
      $('.ft-wrap')&&($('.ft-wrap').style.display = solo ? 'none' : '');
      $('.hd').style.display = solo ? 'none' : '';
      $('.seal').classList.toggle('off', solo || id === 'book' || id === '404');
      $$('.hd nav a, .mn-links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
      window.scrollTo(0, 0);
      current = id;
      const pg = $(`main[data-page="${id}"]`);
      watch(pg); watch(document);
      if (id === 'home') startCover();
      measure(); onScroll();
    };
    if (instant || reduce || !curtain) return swap();
    curtain.className = 'cover';
    setTimeout(() => { swap(); curtain.className = 'leave'; setTimeout(() => curtain.className = '', 800); }, 760);
  };
  window.addEventListener('hashchange', () => {
    const id = pageFromHash();
    if (id === null) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
    if (id !== current) { closeMenu(); show(id); }
  });
  // a link to the page you're already on glides back to the top
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.getAttribute('href') === '#' + current) { e.preventDefault(); closeMenu(); scrollTo({ top: 0, behavior: 'smooth' }); }
  });

  /* ---------- menu ---------- */
  const menu = $('#menu');
  const openMenu = () => { menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); $$('.mn-links a', menu).forEach((a, i) => a.style.transitionDelay = (0.25 + i * 0.05) + 's'); };
  function closeMenu() { if (!menu) return; menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); $$('.mn-links a', menu).forEach(a => a.style.transitionDelay = '0s'); }
  $('.burger')?.addEventListener('click', openMenu);
  $('.mn-close')?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  $$('.mn-links a').forEach((a, k) => a.addEventListener('mouseenter', () => {
    const n = $('.mn-n'), t = $('.mn-t'); if (!n) return;
    n.textContent = String(k + 1).padStart(2, '0'); t.textContent = a.dataset.cap.replace(/&amp;/g, '&');
  }));
  $$('.mn-links a').forEach(a => a.addEventListener('click', closeMenu));

  /* ---------- cursor + magnetic buttons ---------- */
  const cur = $('#cursor'); let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  if (cur && matchMedia('(hover:hover)').matches) {
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    document.addEventListener('mouseover', e => {
      const v = e.target.closest('[data-view]'); const l = e.target.closest('a,button,label');
      cur.classList.toggle('big', !!v); cur.classList.toggle('link', !v && !!l);
      if (v) $('span', cur).textContent = v.dataset.view || 'View';
    });
  }
  $$('.mag').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });

  /* ---------- the carte: photograph changes with each course ---------- */
  const stickImgs = $$('.carte-stick img');
  if (stickImgs.length) {
    const io2 = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const src = e.target.dataset.img; stickImgs.forEach(i => i.classList.toggle('on', i.getAttribute('src') === src));
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.course').forEach(c => io2.observe(c));
  }
  $$('.ch-nav a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); }));

  /* ---------- booking system ---------- */
  const bk = $('.bk-form');
  if (bk) {
    const st = { service: '', price: '', artist: '', date: '', time: '' }; let step = 1, offset = 0;
    const steps = $$('.bk-step', bk), labels = $$('.bk-steps span'), go = $('.bk-go', bk), back = $('.bk-back', bk);
    const sum = k => $(`.bk-sum [data-s="${k}"]`);
    const sync = () => {
      Object.keys(st).forEach(k => { bk.elements[k].value = st[k]; if (sum(k)) sum(k).textContent = st[k] || (k === 'service' ? 'Not chosen yet' : '—'); });
      const ok = { 1: st.service, 2: st.artist, 3: st.date && st.time, 4: true }[step];
      go.setAttribute('aria-disabled', ok ? 'false' : 'true');
    };
    const show = n => {
      step = n; bk.dataset.at = n;
      steps.forEach(f => f.classList.toggle('on', +f.dataset.step === n));
      labels.forEach((l, i) => { l.classList.toggle('on', i + 1 === n); l.classList.toggle('done', i + 1 < n); });
      sync(); const top = $('#booker').getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
    };
    // 1 · service
    const tabs = $$('.bk-tabs button', bk), svcs = $$('.bk-svc', bk);
    const filter = c => { tabs.forEach(t => t.classList.toggle('on', t.dataset.cat === c)); svcs.forEach(s => s.hidden = s.dataset.cat !== c); };
    tabs.forEach(t => t.addEventListener('click', () => filter(t.dataset.cat))); filter(tabs[0].dataset.cat);
    svcs.forEach(s => s.addEventListener('click', () => { svcs.forEach(x => x.classList.toggle('on', x === s)); st.service = s.dataset.name.replace(/&amp;/g, '&'); st.price = s.dataset.price; sync(); }));
    // 2 · artist
    $$('.bk-art', bk).forEach(a => a.addEventListener('click', () => { $$('.bk-art', bk).forEach(x => x.classList.toggle('on', x === a)); st.artist = a.dataset.name.trim(); sync(); }));
    // 3 · date & time (sample availability: closed Sunday & Monday)
    const days = $('.bk-days', bk), times = $('.bk-times', bk), month = $('.bk-month', bk);
    const fmt = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const SLOTS = ['9:00', '10:00', '11:00', '12:30', '1:30', '2:30', '3:30', '4:30', '5:30'];
    const drawTimes = d => {
      times.innerHTML = '';
      if (!d) { times.innerHTML = '<span class="empty">Choose a date to see available times.</span>'; return; }
      const seed = d.getDate() * 7 + d.getMonth();
      SLOTS.forEach((t, i) => {
        if (d.getDay() === 6 && i > 6) return;
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t + (i < 3 ? ' am' : ' pm');
        b.disabled = (seed + i * 3) % 5 === 0; if (b.textContent === st.time) b.classList.add('on');
        b.addEventListener('click', () => { $$('button', times).forEach(x => x.classList.toggle('on', x === b)); st.time = b.textContent; sync(); });
        times.appendChild(b);
      });
    };
    const drawDays = () => {
      days.innerHTML = ''; const base = new Date(); base.setHours(0, 0, 0, 0); base.setDate(base.getDate() + 1 + offset * 14);
      month.textContent = base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      for (let i = 0; i < 14; i++) {
        const d = new Date(base); d.setDate(base.getDate() + i);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'bk-day';
        b.innerHTML = `<small>${d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${d.getDate()}</b>`;
        b.disabled = d.getDay() === 0 || d.getDay() === 1; b.setAttribute('aria-label', fmt(d));
        if (st.date === fmt(d)) b.classList.add('on');
        b.addEventListener('click', () => { $$('.bk-day', days).forEach(x => x.classList.toggle('on', x === b)); st.date = fmt(d); st.time = ''; drawTimes(d); sync(); });
        days.appendChild(b);
      }
    };
    $('.bk-prev', bk).addEventListener('click', () => { if (offset > 0) { offset--; drawDays(); } });
    $('.bk-next', bk).addEventListener('click', () => { if (offset < 5) { offset++; drawDays(); } });
    drawDays(); drawTimes(null);
    go.addEventListener('click', () => { if (go.getAttribute('aria-disabled') !== 'true' && step < 4) show(step + 1); });
    back.addEventListener('click', () => { if (step > 1) show(step - 1); });
    show(1);
  }

  /* ---------- reviews ---------- */
  $$('.reviews').forEach(box => {
    const items = $$('.rv', box), dots = $$('.rv-dots button', box); let i = 0, t;
    const go = n => { i = (n + items.length) % items.length; items.forEach((x, k) => x.classList.toggle('on', k === i)); dots.forEach((x, k) => x.classList.toggle('on', k === i)); };
    const auto = () => { clearInterval(t); t = setInterval(() => go(i + 1), 6500); };
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); auto(); }));
    go(0); auto();
  });

  /* ---------- FAQ ---------- */
  $$('.qa button').forEach(b => b.addEventListener('click', () => { const q = b.parentElement; const o = q.classList.toggle('open'); b.setAttribute('aria-expanded', o); }));

  /* ---------- forms: Netlify Forms when live, a thank-you in preview ---------- */
  const live = /netlify\.app$/.test(location.hostname) || (location.protocol.startsWith('http') && !/^(localhost|127\.)/.test(location.hostname) && !/claude|usercontent/.test(location.hostname));
  $$('form[data-netlify]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const done = () => { const s = f.parentElement.querySelector('.sent') || f.querySelector('.sent'); if (s) { s.classList.add('on'); s.scrollIntoView({ behavior: 'smooth', block: 'center' }); } f.reset(); };
    if (!live) return done();
    try { await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() }); } catch (err) {}
    done();
  }));

  /* ---------- coming soon countdown ---------- */
  const cd = $('.count');
  if (cd) {
    const end = new Date(cd.dataset.date).getTime();
    const draw = () => { let s = Math.max(0, Math.floor((end - Date.now()) / 1000)); const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
      [d, h, m, s].forEach((v, k) => { const b = $$('b', cd)[k]; if (b) b.textContent = String(v).padStart(2, '0'); }); };
    draw(); setInterval(draw, 1000);
  }

  /* ---------- scroll engine: parallax, pinned gallery, cut-out card, header ---------- */
  let pinned = [], para = [], cuts = [], words = [];
  function measure() {
    const pg = $(`main[data-page="${current}"]`) || document;
    para = $$('[data-speed]', pg).concat($$('[data-speed]', $('.ft-wrap'))).map(el => ({ el, s: parseFloat(el.dataset.speed) }));
    pinned = $$('.looks', pg).map(sec => { const track = $('.looks-track', sec); const extra = Math.max(0, track.scrollWidth - innerWidth + 40); sec.style.height = (innerHeight + extra) + 'px'; return { sec, track, extra, bar: $('.looks-bar i', sec) }; });
    cuts = $$('.cut', pg).map(sec => ({ sec, card: $('.cut-card', sec), bg: $('.cut-bg', sec) }));
    words = $$('[data-rv="words"]', pg).map(el => ({ el, w: $$('.w', el) }));
  }
  const hd = $('.hd'); let lastY = 0;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    if (hd) { const dark = current === 'home' || $(`main[data-page="${current}"] .ph-hero:not(.light), main[data-page="${current}"] .nf`); hd.classList.toggle('solid', y > vh * .7 || !dark); hd.classList.toggle('hide', y > lastY && y > vh * 1.2); }
    lastY = y;
    if (reduce) return;
    para.forEach(({ el, s }) => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return; const c = r.top + r.height / 2 - vh / 2; el.style.transform = `translate3d(0,${c * s}px,0)`; });
    pinned.forEach(({ sec, track, extra, bar }) => { const r = sec.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, sec.offsetHeight - vh))); track.style.transform = `translate3d(${-p * extra}px,0,0)`; if (bar) bar.style.width = (p * 100) + '%'; });
    cuts.forEach(({ sec, card, bg }) => { const r = sec.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))); card.style.transform = `scale(${0.82 + Math.sin(p * Math.PI) * 0.22}) rotate(${(p - .5) * -6}deg)`; if (bg) bg.style.transform = `translate3d(0,${(p - .5) * -120}px,0) scale(1.08)`; });
    words.forEach(({ el, w }) => { const r = el.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(p * w.length); w.forEach((s, k) => s.style.opacity = k < n ? 1 : .12); });
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });

  /* cover: the portrait and letters drift with the mouse */
  const cover = $('.cover');
  if (cover && !reduce) cover.addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
    $('.cv-photo', cover).style.translate = `${x * -18}px ${y * -12}px`;
    $$('.cv-name', cover).forEach((n, k) => n.style.translate = `${x * (k ? 30 : 16)}px ${y * 10}px`);
  });

  /* cursor loop */
  (function loop() { if (cur) { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; } requestAnimationFrame(loop); })();

  /* back to top */
  $$('.totop').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' })));
  $$('.yr').forEach(s => s.textContent = new Date().getFullYear());

  /* first page */
  const first = pageFromHash() || 'home';
  show(first, true);
  if (document.fonts) document.fonts.ready.then(() => { measure(); onScroll(); });
})();
(function(){var sec=document.querySelector('.looks'),tr=document.querySelector('.looks-track');if(!sec||!tr)return;function f(){if(innerWidth>820){tr.style.transform='';return}var r=sec.getBoundingClientRect(),total=sec.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/total)),max=tr.scrollWidth-innerWidth+40;tr.style.transform='translateX('+(-p*max)+'px)'}addEventListener('scroll',f,{passive:true});f()})();
