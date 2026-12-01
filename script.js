/* ==========================================================================
   Electrificaciones MTZZ — «La Línea Viva»
   Vanilla JS · sin librerías · todo con respaldo (la página se ve completa sin esto)
   ========================================================================== */

// ÚNICO lugar donde vive el número de WhatsApp (10 dígitos, sin lada país).
const WA_NUMERO = "8110316928";

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const html = document.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wa = (t) => `https://wa.me/52${WA_NUMERO}?text=${encodeURIComponent(t)}`;
  let sy = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;

  /* ---------------- WhatsApp: todos los CTA ---------------- */
  function setupWA() {
    $$('[data-wa]').forEach((a) => {
      if (!WA_NUMERO) { a.hidden = true; return; }
      a.href = wa(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WA_NUMERO) {
      ['#wa-float', '#slide-wrap', '#f-send'].forEach((s) => { const e = $(s); if (e) e.hidden = true; });
    }
  }

  /* ---------------- Cargador ---------------- */
  function loader() {
    const ld = $('#loader');
    const n = $('#ld-n'), bar = $('#ld-bar');
    const ready = () => { html.classList.add('ready'); };
    if (!ld || rm) { ld && ld.remove(); ready(); return; }
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      ld.classList.add('open');
      setTimeout(ready, 280);
      setTimeout(() => ld.remove(), 800);
    };
    const t0 = performance.now(), dur = 1500;
    const tick = (now) => {
      const t = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 2.2);
      n.textContent = Math.round(e * 100) + ' %';
      bar.style.transform = `scaleX(${e})`;
      if (t < 1 && !done) requestAnimationFrame(tick); else finish();
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 2200); // tope absoluto
    setTimeout(ready, 2500);  // respaldo del hero
  }

  /* ---------------- Header, menú móvil ---------------- */
  function header() {
    const burger = $('#burger'), menu = $('#menu');
    const set = (open) => {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('lock', open);
    };
    burger.addEventListener('click', () => set(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); burger.focus(); } });
    addEventListener('resize', () => { if (innerWidth >= 900) set(false); });
    $('#totop').addEventListener('click', () => scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' }));
  }

  /* ---------------- Emblema 3D (logo extruido) ---------------- */
  function emblem() {
    const rot = $('#em-rot'); if (!rot) return;
    const N = 14;
    const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
    const c0 = [138, 93, 0], c1 = [42, 28, 0];
    for (let i = N - 1; i >= 0; i--) {
      const l = document.createElement('div');
      l.className = 'em-l';
      l.style.setProperty('--i', i);
      if (i === 0) {
        l.innerHTML = '<svg viewBox="0 0 100 100"><use href="#logo-mark"/></svg>';
      } else {
        const c = mix(c0, c1, i / (N - 1));
        const col = `rgb(${c[0]},${c[1]},${c[2]})`;
        l.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="${col}" stroke-width="8" stroke-dasharray="10.47 10.47"/><circle cx="50" cy="50" r="31" fill="none" stroke="${col}" stroke-width="7"/><polygon points="64,4 33,54 50,54 36,97 69,43 52,43" fill="${col}"/></svg>`;
      }
      rot.appendChild(l);
    }
  }

  /* ---------------- Hero: canvas de alta tensión + inclinación 3D ---------------- */
  function heroFX() {
    const cv = $('#hero-cv'), hero = $('#inicio'), flash = $('#flash'), tilt = $('#em-tilt');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, vis = true, raf = 0, last = performance.now();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const layers = [
      { sc: .55, sp: .36, base: .58, col: '130,132,148', al: .5, par: 8, lw: 1, spd: .07 },
      { sc: .8, sp: .5, base: .73, col: '190,170,130', al: .6, par: 18, lw: 1.2, spd: .1 },
      { sc: 1.08, sp: .68, base: .95, col: '255,176,0', al: .8, par: 34, lw: 1.6, spd: .14 }
    ];
    let embers = [];
    let arcAt = performance.now() + 3500, arcUntil = 0, frontSpans = [];
    const rnd = (a, b) => a + Math.random() * (b - a);

    function resize() {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 22 : 40;
      embers = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(10, 38), r: rnd(.8, 2.2), ph: rnd(0, 6.28), a: rnd(.3, .9) }));
    }
    const cableP = (x1, y1, x2, y2, u, sag) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + 4 * sag * u * (1 - u)];

    function draw(now) {
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      const skew = Math.min(sy, vh * 1.5);
      frontSpans = [];
      layers.forEach((l, li) => {
        const S = Math.max(W * l.sp, 150 * l.sc + 60);
        const th = H * .62 * l.sc;
        const by = H * l.base + skew * (.02 + li * .04) * 0 + mouse.y * l.par * .4;
        const ox = mouse.x * l.par * 2 - sy * (.02 + li * .03);
        const cnt = Math.ceil(W / S) + 4;
        const x0 = -S * 1.5 + (((ox % S) + S) % S);
        const arms = [{ y: .62, w: .3 }, { y: .78, w: .23 }, { y: .92, w: .16 }];
        ctx.lineWidth = l.lw; ctx.strokeStyle = `rgba(${l.col},${l.al})`;
        // torres
        for (let i = 0; i < cnt; i++) {
          const x = x0 + i * S;
          const bw = th * .13, tw = th * .025, yl = by - th * .8;
          ctx.beginPath();
          ctx.moveTo(x - bw, by); ctx.lineTo(x - tw, yl); ctx.lineTo(x - tw, by - th);
          ctx.moveTo(x + bw, by); ctx.lineTo(x + tw, yl); ctx.lineTo(x + tw, by - th);
          for (let k = 0; k < 6; k++) {
            const f1 = k / 6, f2 = (k + 1) / 6;
            const hw = (f) => lerp(bw, tw, f);
            const ya = by - th * .8 * f1, yb = by - th * .8 * f2;
            ctx.moveTo(x - hw(f1), ya); ctx.lineTo(x + hw(f2), yb);
            ctx.moveTo(x + hw(f1), ya); ctx.lineTo(x - hw(f2), yb);
          }
          arms.forEach((a) => {
            const ay = by - th * a.y, aw = th * a.w;
            ctx.moveTo(x - aw, ay); ctx.lineTo(x + aw, ay);
            ctx.moveTo(x - aw, ay); ctx.lineTo(x, ay - th * .05); ctx.lineTo(x + aw, ay);
          });
          ctx.stroke();
        }
        // cables
        for (let i = 0; i < cnt - 1; i++) {
          const xa = x0 + i * S, xb = x0 + (i + 1) * S;
          arms.forEach((a, j) => {
            const ay = by - th * a.y, aw = th * a.w;
            const sw = 1 + .1 * Math.sin(t * .8 + i * .9 + j + li);
            const sag = S * .075 * sw;
            const x1 = xa + aw, x2 = xb - aw;
            ctx.beginPath();
            for (let k = 0; k <= 22; k++) {
              const p = cableP(x1, ay, x2, ay, k / 22, sag);
              k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
            }
            ctx.stroke();
            if (li === 2 && x1 > 0 && x2 < W) frontSpans.push({ x1, x2, ay, sag, j, i });
            // electrones
            const dir = j % 2 ? -1 : 1;
            const ne = li === 2 ? 2 : 1;
            for (let e = 0; e < ne; e++) {
              const seed = (i * 7 + j * 3 + e * 5 + li * 11) % 13 / 13;
              const u0 = (((t * l.spd * dir + seed + e / ne) % 1) + 1) % 1;
              for (let k = 0; k < 6; k++) {
                const u = clamp(u0 - k * .014 * dir, 0, 1);
                const p = cableP(x1, ay, x2, ay, u, sag);
                const a2 = (1 - k / 6) * (li === 2 ? 1 : .7);
                ctx.fillStyle = `rgba(255,210,90,${a2})`;
                ctx.beginPath(); ctx.arc(p[0], p[1], (li === 2 ? 2.4 : 1.8) * (1 - k / 9), 0, 6.283); ctx.fill();
                if (k === 0) { ctx.fillStyle = `rgba(255,176,0,${.18 * a2})`; ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 6.283); ctx.fill(); }
              }
            }
          });
          ctx.strokeStyle = `rgba(${l.col},${l.al})`;
        }
      });
      // brasas
      embers.forEach((e) => {
        e.y -= e.v * (1 / 60); e.x += Math.sin(t + e.ph) * .25;
        if (e.y < -6) { e.y = H + 6; e.x = rnd(0, W); }
        ctx.fillStyle = `rgba(255,150,20,${e.a * (.5 + .5 * Math.sin(t * 2 + e.ph))})`;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.283); ctx.fill();
      });
      // arco eléctrico
      if (now > arcAt && frontSpans.length) {
        arcUntil = now + 190; arcAt = now + rnd(4000, 7000);
        const s = frontSpans.filter((q) => q.x1 > W * .1 && q.x2 < W * .95);
        arcSpan = (s.length ? s : frontSpans)[Math.floor(Math.random() * (s.length || frontSpans.length))];
        if (flash) { flash.classList.add('on'); setTimeout(() => flash.classList.remove('on'), 80); }
      }
      if (now < arcUntil && arcSpan) {
        const q = arcSpan, p1 = cableP(q.x1, q.ay, q.x2, q.ay, .5, q.sag);
        const q2 = frontSpans.find((z) => z.i === q.i && z.j !== q.j) || q;
        const p2 = cableP(q2.x1, q2.ay, q2.x2, q2.ay, .5, q2.sag);
        const pts = [p1];
        for (let k = 1; k < 9; k++) pts.push([lerp(p1[0], p2[0], k / 9) + rnd(-16, 16), lerp(p1[1], p2[1], k / 9) + rnd(-6, 6)]);
        pts.push(p2);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
        [[9, .18], [3, .55], [1.4, 1]].forEach(([w, a]) => {
          ctx.lineWidth = w; ctx.strokeStyle = `rgba(191,230,255,${a})`;
          ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        });
        ctx.restore();
      }
    }
    let arcSpan = null;

    function loop(now) {
      raf = 0;
      if (!vis || document.hidden) return;
      mouse.x = lerp(mouse.x, mouse.tx, .06); mouse.y = lerp(mouse.y, mouse.ty, .06);
      draw(now);
      if (tilt) tilt.style.transform = `rotateX(${(-mouse.y * 14).toFixed(2)}deg) rotateY(${(mouse.x * 18).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    }
    const start = () => { if (!raf && vis && !document.hidden && !rm) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    resize();
    if (rm) { arcAt = Infinity; draw(1500); return addEventListener('resize', () => { resize(); draw(1500); }); }
    addEventListener('resize', resize);
    if (fine) hero.addEventListener('pointermove', (e) => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) start(); }, { threshold: 0 }).observe(hero);
    document.addEventListener('visibilitychange', start);
    start();
  }

  /* ---------------- Chispas del cursor ---------------- */
  function sparks() {
    const cv = $('#spark'); if (!cv || !fine || rm) { cv && cv.remove(); return; }
    const ctx = cv.getContext('2d'); let w = 0, h = 0, pts = [], sp = [], raf = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const run = () => { if (!raf) raf = requestAnimationFrame(step); };
    function step() {
      raf = 0; ctx.clearRect(0, 0, w, h);
      pts.forEach((p) => { p.l -= .05; ctx.fillStyle = `rgba(255,176,0,${Math.max(0, p.l) * .7})`; ctx.beginPath(); ctx.arc(p.x, p.y, 4 * p.l + .5, 0, 6.283); ctx.fill(); });
      pts = pts.filter((p) => p.l > 0);
      sp.forEach((s) => { s.x += s.vx; s.y += s.vy; s.vy += .12; s.l -= .035; ctx.fillStyle = `rgba(255,210,90,${Math.max(0, s.l)})`; ctx.fillRect(s.x, s.y, 2.5, 2.5); });
      sp = sp.filter((s) => s.l > 0);
      if (pts.length || sp.length) raf = requestAnimationFrame(step);
    }
    addEventListener('pointermove', (e) => { pts.push({ x: e.clientX, y: e.clientY, l: 1 }); if (pts.length > 12) pts.shift(); run(); }, { passive: true });
    addEventListener('click', (e) => {
      if (!e.target.closest('.btn,.wa-float')) return;
      for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 3; sp.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, l: 1 }); }
      run();
    });
  }

  /* ---------------- Revelado con IntersectionObserver + respaldo por geometría ---------------- */
  let pending = [];
  function revealSetup() {
    pending = $$('.rv,.io,.pm');
    if (!('IntersectionObserver' in window)) { pending.forEach((e) => e.classList.add('in')); pending = []; return; }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      pending = pending.filter((p) => !p.classList.contains('in'));
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    pending.forEach((e) => io.observe(e));
    setTimeout(revealGeo, 2000);
  }
  function revealGeo() {
    if (!pending.length) return;
    pending.forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.height >= 0 && r.top < vh * .94 && r.bottom > 0) e.classList.add('in');
    });
    pending = pending.filter((p) => !p.classList.contains('in'));
  }

  /* ---------------- Manifiesto: palabras que se encienden ---------------- */
  let words = [], wOn = -1;
  function manifesto() {
    const p = $('#mani-t'); if (!p) return;
    const frag = document.createDocumentFragment();
    Array.from(p.childNodes).forEach((n) => {
      const isK = n.nodeType === 1 && n.classList.contains('k');
      const txt = n.textContent;
      txt.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span');
        s.className = 'wd' + (isK ? ' k' : '');
        s.textContent = w; frag.appendChild(s);
      });
    });
    p.textContent = ''; p.appendChild(frag);
    words = $$('.wd', p);
    if (rm) words.forEach((w) => w.classList.add('on'));
  }
  function updMani() {
    if (rm || !words.length) return;
    const sec = $('#manifiesto'), r = sec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    const n = Math.round(clamp(p * 1.12 + (r.top < vh * .3 ? .02 : 0)) * words.length);
    if (n === wOn) return; wOn = n;
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  /* ---------------- Tablero de servicios ---------------- */
  const tab = { el: null, pn: [], br: [], idx: -1 };
  function tablero() {
    tab.el = $('#servicios'); tab.pn = $$('.pnl', tab.el); tab.br = $$('.brk', tab.el);
    tab.br.forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, r = tab.el.getBoundingClientRect();
      const top = r.top + scrollY, span = r.height - vh;
      scrollTo({ top: top + ((i + .5) / 7) * span, behavior: rm ? 'auto' : 'smooth' });
    }));
    tab.pn[0].classList.add('act');
    setTab(0);
  }
  const pinnedTab = () => !rm && vw >= 900;
  function setTab(i) {
    if (i === tab.idx) return; tab.idx = i;
    tab.pn.forEach((p, k) => p.classList.toggle('act', k === i));
    tab.br.forEach((b, k) => {
      b.classList.toggle('on', k <= i); b.classList.toggle('cur', k === i);
      b.querySelector('.sw').classList.toggle('on', k <= i);
      k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
  }
  function updTab() {
    if (!pinnedTab()) return;
    const r = tab.el.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh), 0, .9999);
    setTab(Math.min(6, Math.floor(p * 7)));
  }

  /* ---------------- Imagen que se abre (hexágono → pantalla) ---------------- */
  const camp = { el: null, clip: null, img: null, poly: null, beats: [], hud: null, w: 0, h: 0 };
  function campo() {
    camp.el = $('#campo'); camp.clip = $('#hexclip'); camp.img = $('#campo-img'); camp.poly = $('#hexpoly');
    camp.beats = $$('.beat', camp.el); camp.hud = $('#hud');
    if (!rm) updCampo();
  }
  function updCampo() {
    if (rm) return;
    const r = camp.el.getBoundingClientRect();
    const raw = clamp(-r.top / Math.max(1, r.height - vh));
    const W = vw, H = $('#campo-in').clientHeight || vh;
    const p = easeIO(clamp(raw / .6));
    let hw = (W < 700 ? W * .78 : W * .38) / 2, hh = hw * 1.1547;
    if (hh * 2 > H * .72) { hh = H * .36; hw = hh / 1.1547; }
    const cx = W / 2, cy = H / 2;
    const A = [[cx, cy - hh], [cx + hw, cy - hh / 2], [cx + hw, cy + hh / 2], [cx, cy + hh], [cx - hw, cy + hh / 2], [cx - hw, cy - hh / 2]];
    const B = [[cx, 0], [W, 0], [W, H], [cx, H], [0, H], [0, 0]];
    const pts = A.map((a, i) => [lerp(a[0], B[i][0], p), lerp(a[1], B[i][1], p)]);
    camp.clip.style.clipPath = 'polygon(' + pts.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',') + ')';
    camp.poly.setAttribute('points', pts.map((q) => q.join(',')).join(' '));
    camp.poly.style.opacity = clamp(1 - p * 1.8);
    camp.img.style.transform = `scale(${(1.25 - .25 * p).toFixed(3)})`;
    const th = [.6, .7, .8, .9];
    camp.beats.forEach((b, i) => b.classList.toggle('on', raw >= th[i]));
    camp.hud.classList.toggle('on', raw >= .55);
  }
  const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------------- Proceso: conductor que se dibuja ---------------- */
  function updProc() {
    const pl = $('#pl'); if (!pl) return;
    const wrap = $('#steps-wrap').getBoundingClientRect();
    const r = pl.getBoundingClientRect();
    const p = clamp((vh * .62 - wrap.top) / Math.max(1, wrap.height));
    const fill = r.height * p;
    $('#pl-f').style.height = fill + 'px';
    const tip = $('#pl-t'); tip.style.top = fill + 'px'; tip.style.opacity = p > .01 && p < .995 ? 1 : 0;
    $$('.node').forEach((n) => { const nr = n.getBoundingClientRect(); n.classList.toggle('lit', nr.top + nr.height / 2 <= r.top + fill + 2 && p > 0); });
  }

  /* ---------------- Galería: parallax + lightbox FLIP ---------------- */
  function updGal() {
    if (rm) return;
    const g = $('#gal'); if (!g) return;
    const r = g.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const d = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 aprox
    const amp = vw >= 900 ? 70 : 34;
    $$('.gcol', g).forEach((c, i) => { c.style.transform = `translate3d(0,${(d * amp * (i % 2 ? -1 : 1)).toFixed(1)}px,0)`; });
  }
  function lightbox() {
    const items = $$('.g-it'), lb = $('#lb'), img = $('#lb-img'), cap = $('#lb-cap'), bg = $('#lb-bg');
    let cur = -1, opener = null, busy = false;
    const flipFrom = (rect) => {
      const f = img.getBoundingClientRect();
      const dx = rect.left - f.left, dy = rect.top - f.top, s = rect.width / f.width;
      return `translate(${dx}px,${dy}px) scale(${s})`;
    };
    const load = (i) => { const b = items[i], im = $('img', b); img.src = im.currentSrc || im.src; img.alt = im.alt; img.style.objectPosition = im.style.objectPosition || '50% 50%'; cap.textContent = b.dataset.cap + '  ·  ' + (i + 1) + ' / ' + items.length; };
    function open(i) {
      cur = i; opener = items[i]; load(i);
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
      img.style.transition = 'none'; img.style.opacity = 1; img.style.transform = 'none';
      const rect = $('.bev', opener).getBoundingClientRect();
      img.style.transform = rm ? 'none' : flipFrom(rect);
      void img.offsetWidth;
      img.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      img.style.transform = 'none';
      $('#lb-x').focus({ preventScroll: true });
    }
    function close() {
      if (cur < 0 || busy) return; busy = true;
      const rect = $('.bev', opener = items[cur]).getBoundingClientRect();
      const inView = rect.bottom > 0 && rect.top < vh && !rm;
      if (inView) { img.style.transform = flipFrom(rect); } else { img.style.transition = 'opacity .3s'; img.style.opacity = 0; }
      lb.classList.remove('open');
      setTimeout(() => { lb.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); busy = false; cur = -1; opener.focus({ preventScroll: true }); }, 600);
    }
    function go(d) {
      if (cur < 0 || busy) return;
      cur = (cur + d + items.length) % items.length;
      img.style.transition = 'opacity .18s'; img.style.opacity = 0;
      setTimeout(() => { load(cur); img.style.opacity = 1; }, 180);
    }
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    $('#lb-x').addEventListener('click', close);
    bg.addEventListener('click', close);
    $('#lb-p').addEventListener('click', () => go(-1));
    $('#lb-nx').addEventListener('click', () => go(1));
    addEventListener('keydown', (e) => {
      if (cur < 0) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        const f = [$('#lb-x'), $('#lb-p'), $('#lb-nx')], k = f.indexOf(document.activeElement);
        e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => { if (e.target === img || e.target === bg) sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  }

  /* ---------------- Escaneo CFE: parallax inverso ---------------- */
  function updCfe() {
    if (rm) return;
    const m = $('#cfe-media'); if (!m) return;
    const r = m.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return;
    const d = (r.top + r.height / 2 - vh / 2) / vh;
    $('#cfe-ph2').style.transform = `translate3d(0,${(d * -70).toFixed(1)}px,0)`;
  }

  /* ---------------- FAQ animado ---------------- */
  function faq() {
    $$('.faq details').forEach((d) => {
      const s = $('summary', d);
      s.addEventListener('click', (e) => {
        e.preventDefault();
        if (d.classList.contains('open')) {
          d.classList.remove('open');
          setTimeout(() => { if (!d.classList.contains('open')) d.removeAttribute('open'); }, rm ? 0 : 500);
        } else { d.setAttribute('open', ''); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open'))); }
      });
    });
  }

  /* ---------------- Tilt 3D de tarjetas ---------------- */
  function tilt() {
    if (!fine || rm) return;
    $$('.tcard').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.animationPlayState = 'running,paused';
        c.style.transform = `rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg) translateZ(10px)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; c.style.animationPlayState = ''; });
    });
  }

  /* ---------------- Deslizador «Desliza para energizar» ---------------- */
  function slider() {
    const sl = $('#slide'), kn = $('#knob'); if (!sl || !kn) return;
    const MSG = 'Hola, vi la página de Electrificaciones MTZZ y quiero energizar mi proyecto.';
    let drag = false, sx = 0, x = 0, max = 0, moved = false, busy = false;
    const setX = (v) => { x = v; sl.style.setProperty('--x', v + 'px'); };
    const fire = () => {
      if (busy) return; busy = true; moved = true;
      sl.classList.remove('back'); sl.classList.add('done'); setX(max || sl.clientWidth - 68);
      window.open(wa(MSG), '_blank', 'noopener');
      setTimeout(() => { sl.classList.add('back'); sl.classList.remove('done'); setX(0); setTimeout(() => { busy = false; moved = false; }, 500); }, 1800);
    };
    kn.addEventListener('pointerdown', (e) => {
      if (busy) return; drag = true; moved = false; sx = e.clientX - x; max = sl.clientWidth - kn.offsetWidth - 8;
      sl.classList.remove('back'); kn.setPointerCapture(e.pointerId);
    });
    kn.addEventListener('pointermove', (e) => {
      if (!drag) return; const nx = clamp(e.clientX - sx, 0, max);
      if (Math.abs(nx) > 4) moved = true; setX(nx);
    });
    const end = () => {
      if (!drag) return; drag = false;
      if (x >= max * .9 && max > 0) fire(); else { sl.classList.add('back'); setX(0); }
    };
    kn.addEventListener('pointerup', end); kn.addEventListener('pointercancel', end);
    kn.addEventListener('click', () => { if (!moved && !busy) { max = sl.clientWidth - kn.offsetWidth - 8; fire(); } });
  }

  /* ---------------- Formulario → WhatsApp ---------------- */
  function form() {
    const f = $('#form'); if (!f) return;
    const nom = $('#f-nombre'), sv = $('#f-serv');
    const bad = (el, id, msg) => { $('#' + id).textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false'); return !!msg; };
    [nom, sv].forEach((el) => el.addEventListener('input', () => bad(el, el === nom ? 'e-nombre' : 'e-serv', '')));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const e1 = bad(nom, 'e-nombre', nom.value.trim().length < 2 ? 'Escribe tu nombre para saber con quién hablamos.' : '');
      const e2 = bad(sv, 'e-serv', !sv.value ? 'Elige el servicio que necesitas.' : '');
      if (e1 || e2) { (e1 ? nom : sv).focus(); return; }
      const u = $('#f-ubi').value.trim(), m = $('#f-msg').value.trim();
      let t = `Hola, soy ${nom.value.trim()}. Quiero cotizar: ${sv.value}.`;
      if (u) t += ` Ubicación: ${u}.`;
      if (m) t += ` ${m}`;
      window.open(wa(t), '_blank', 'noopener');
    });
  }

  /* ---------------- Tooltip de WhatsApp ---------------- */
  function waTip() {
    const t = $('#wa-tip'); if (!t || !WA_NUMERO) return;
    setTimeout(() => { t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 6000); }, 6000);
  }

  /* ---------------- Riel + progreso + marquee + scroll global ---------------- */
  const rail = { secs: [], links: [], f: null };
  function railBuild() {
    const ol = $('#rail-ol'); rail.secs = $$('[data-nodo]'); rail.f = $('#rail-f');
    rail.secs.forEach((s) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + s.id; a.setAttribute('aria-label', s.dataset.nodo);
      a.innerHTML = `<span>${s.dataset.nodo}</span>`;
      li.appendChild(a); ol.appendChild(li); rail.links.push(a);
    });
  }
  let mAnims = [], mRate = 1, mRun = false, lastSy = sy;
  function marquee() { mAnims = $$('.track').map((t) => (t.getAnimations ? t.getAnimations()[0] : null)).filter(Boolean); }
  function mLoop() {
    mRate += (1 - mRate) * .06;
    if (mRate < 1.02) { mRate = 1; mRun = false; }
    mAnims.forEach((a) => { a.playbackRate = mRate; });
    if (mRun) requestAnimationFrame(mLoop);
  }

  let ticking = false;
  function update() {
    ticking = false;
    sy = scrollY; vh = innerHeight; vw = innerWidth;
    const dh = Math.max(1, document.documentElement.scrollHeight - vh);
    $('#hdr').classList.toggle('sc', sy > 40);
    $('#prog-bar').style.transform = `scaleX(${clamp(sy / dh)})`;
    // riel
    let ai = 0;
    rail.secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= vh * .4) ai = i; });
    const s = rail.secs[ai], sr = s.getBoundingClientRect();
    const frac = clamp((vh * .4 - sr.top) / Math.max(1, sr.height));
    const pos = clamp((ai + frac) / Math.max(1, rail.secs.length - 1));
    rail.f.style.height = (pos * 100).toFixed(2) + '%';
    rail.links.forEach((a, i) => a.classList.toggle('act', i === ai));
    // hero parallax
    if (!rm && sy < vh * 1.3) $('#hero-ph').style.transform = `translate3d(0,${(sy * .14).toFixed(1)}px,0)`;
    // marquee más veloz con el scroll
    const v = Math.abs(sy - lastSy); lastSy = sy;
    if (!rm && mAnims.length && v > 2) { mRate = Math.max(mRate, Math.min(1 + v * .18, 9)); mAnims.forEach((a) => { a.playbackRate = mRate; }); if (!mRun) { mRun = true; requestAnimationFrame(mLoop); } }
    updMani(); updTab(); updCampo(); updProc(); updGal(); updCfe();
    revealGeo();
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  /* ---------------- Arranque ---------------- */
  function init() {
    setupWA(); loader(); header(); emblem(); heroFX(); sparks();
    manifesto(); tablero(); campo(); faq(); tilt(); slider(); form(); waTip();
    lightbox(); railBuild(); marquee(); revealSetup();
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', () => { vh = innerHeight; vw = innerWidth; req(); });
    update();
    setTimeout(revealGeo, 2000);
    addEventListener('load', () => { marquee(); req(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
