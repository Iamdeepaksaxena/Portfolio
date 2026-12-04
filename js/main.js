/* Deepak Kumar — portfolio. Three.js scene + UI interactions. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Loader ---------- */
  const loader = $('#loader');
  const hideLoader = () => loader.classList.add('done');
  window.addEventListener('load', () => setTimeout(hideLoader, 450));
  setTimeout(hideLoader, 3500); // never trap the user

  /* ---------- Typed role text ---------- */
  (function typed() {
    const el = $('#typed');
    const lines = [
      'AI/ML Engineer',
      'LLM fine-tuning · LoRA · DPO',
      'Agentic AI & RAG systems',
      'Optimisation · OR-Tools VRP',
      'MLOps · FastAPI · Docker · CI/CD'
    ];
    if (reduceMotion) { el.textContent = lines[0]; return; }
    let li = 0, ci = 0, del = false;
    (function tick() {
      const full = lines[li];
      ci += del ? -1 : 1;
      el.textContent = full.slice(0, ci);
      let wait = del ? 28 : 65;
      if (!del && ci === full.length) { del = true; wait = 1700; }
      else if (del && ci === 0) { del = false; li = (li + 1) % lines.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  })();

  /* ---------- Reveal on scroll + counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const fmt = v => pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduceMotion) { el.textContent = fmt(target); return; }
    const t0 = performance.now(), dur = 1800;
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(animateCount);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Nav active state ---------- */
  const navLinks = $$('[data-nav]');
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'experience', 'projects', 'skills', 'contact'].forEach(id => navIO.observe($('#' + id)));

  /* ---------- Card tilt ---------- */
  if (finePointer && !reduceMotion) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.classList.add('tilting');
        card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Hero "Ask AI" box -> opens the chat page */
  const heroAsk = $('#hero-ask');
  if (heroAsk) heroAsk.addEventListener('submit', e => {
    e.preventDefault();
    const q = heroAsk.querySelector('input').value.trim();
    window.location.href = 'chat.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  });

  /* ---------- Mouse state ---------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const glow = $('#cursor-glow');
  window.addEventListener('pointermove', e => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    if (finePointer) {
      glow.style.opacity = 1;
      glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    }
  }, { passive: true });

  /* ---------- Scroll progress ---------- */
  const bar = $('#progress');
  let scrollY = window.scrollY, scrollVel = 0, lastScroll = scrollY;
  function onScroll() {
    scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Skill word sphere (2D canvas, 3D math) ---------- */
  (function wordSphere() {
    const canvas = $('#wordsphere');
    const ctx = canvas.getContext('2d');
    const words = ['Python', 'SQL', 'Pandas', 'NumPy', 'PostgreSQL', 'Scikit-learn', 'TensorFlow', 'LightGBM', 'NLP',
      'Transformers', 'CNN', 'RNN', 'LSTM', 'Claude Agent SDK', 'Hugging Face', 'LangChain', 'LangGraph', 'RAG',
      'Multi-Agent', 'Prompt Eng.', 'Tool Calling', 'LoRA', 'DPO', 'PEFT', 'OR-Tools', 'OSRM', 'FastAPI', 'Flask',
      'MongoDB', 'REST APIs', 'AWS', 'Bedrock', 'SageMaker', 'Docker', 'MLflow', 'DVC', 'Git', 'Linux',
      'GitHub Actions', 'Jenkins', 'SonarQube', 'CI/CD', 'DSA', 'XGBoost'];
    const n = words.length, golden = Math.PI * (3 - Math.sqrt(5));
    const pts = words.map((w, i) => {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      return { w, x: Math.cos(th) * r, y, z: Math.sin(th) * r };
    });
    let W = 0, H = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    let vx = 0.004, vy = 0.002, dragging = false, lx = 0, ly = 0, hover = null, px = -999, py = -999, visible = true;
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);
    canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (dragging) {
        vy = (e.clientX - lx) * 0.0035; vx = -(e.clientY - ly) * 0.0035;
        lx = e.clientX; ly = e.clientY;
      }
    });
    canvas.addEventListener('pointerleave', () => { px = py = -999; });

    function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      if (!dragging) { // ease back to a gentle auto-spin
        vx += (0.0015 - vx) * 0.03;
        vy += (0.004 - vy) * 0.03;
        if (reduceMotion) vx = vy = 0;
      }
      const cx = Math.cos(vx), sx = Math.sin(vx), cy = Math.cos(vy), sy = Math.sin(vy);
      pts.forEach(p => { // rotate around X then Y
        let y = p.y * cx - p.z * sx, z = p.y * sx + p.z * cx;
        let x = p.x * cy + z * sy; z = -p.x * sy + z * cy;
        p.x = x; p.y = y; p.z = z;
      });
      ctx.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * 0.38, c = W / 2;
      const proj = pts.map(p => {
        const s = 1 / (1.9 - p.z * 0.8);
        return { p, sx: c + p.x * R * s * 1.9, sy: H / 2 + p.y * R * s * 1.9, d: (p.z + 1) / 2 };
      }).sort((a, b) => a.p.z - b.p.z);
      hover = null; let best = 28;
      proj.forEach(o => { const d = Math.hypot(o.sx - px, o.sy - py); if (d < best && o.d > 0.35) { best = d; hover = o; } });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      proj.forEach(o => {
        const size = 10 + o.d * 8 + (o === hover ? 3 : 0);
        ctx.font = `${o === hover ? 600 : 500} ${size}px "Space Grotesk",sans-serif`;
        const a = 0.18 + o.d * 0.82;
        const lightMode = document.documentElement.dataset.theme === 'light';
        if (lightMode) {
          ctx.shadowBlur = 0; const t = o.d;
          ctx.fillStyle = o === hover ? '#0f172a' : `rgba(${Math.round(91 + (14 - 91) * t)},${Math.round(33 + (116 - 33) * t)},${Math.round(182 + (144 - 182) * t)},${Math.min(1, 0.35 + o.d * 0.65)})`;
        } else if (o === hover) { ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 16; }
        else {
          ctx.shadowBlur = 0;
          // back = violet, front = cyan
          const t = o.d;
          ctx.fillStyle = `rgba(${Math.round(139 + (34 - 139) * t)},${Math.round(92 + (211 - 92) * t)},${Math.round(246 + (238 - 246) * t)},${a})`;
        }
        ctx.fillText(o.p.w, o.sx, o.sy);
      });
      ctx.shadowBlur = 0;
    }
    frame();
  })();

  /* ====================================================================
     THREE.js background scene
     ==================================================================== */
  const canvas = $('#scene');
  if (typeof THREE === 'undefined') return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { console.warn('WebGL unavailable, falling back to CSS background.', err); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 10;

  const COL = { cyan: 0x22d3ee, violet: 0x8b5cf6, pink: 0xf472b6, white: 0xffffff };

  // round soft sprite for points
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.9)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();

  const mat = {
    line: (color, op) => new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }),
    wire: (color, op) => new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }),
    solid: (color, op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }),
    pts: (color, size, op) => new THREE.PointsMaterial({ color, size, map: dotTex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true })
  };

  /* --- Starfield --- */
  const starCount = 1400;
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    sp[i * 3] = (Math.random() - 0.5) * 60;
    sp[i * 3 + 1] = (Math.random() - 0.5) * 40;
    sp[i * 3 + 2] = -Math.random() * 40 - 2;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, mat.pts(0xaab4ff, 0.09, 0.7));
  scene.add(stars);

  /* --- World objects (each pinned to a page section) --- */

  // 0 — neural globe (hero)
  function makeGlobe() {
    const g = new THREE.Group();
    const N = 150, R = 2.3, golden = Math.PI * (3 - Math.sqrt(5)), P = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      const j = 1 + (Math.random() - 0.5) * 0.12; // slight organic jitter
      P.push(new THREE.Vector3(Math.cos(th) * r * R * j, y * R * j, Math.sin(th) * r * R * j));
    }
    const edges = [], seg = [];
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      if (P[i].distanceTo(P[j]) < 1.05) { edges.push([i, j]); seg.push(P[i].x, P[i].y, P[i].z, P[j].x, P[j].y, P[j].z); }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    g.add(new THREE.LineSegments(lg, mat.line(COL.violet, 0.45)));
    const pg = new THREE.BufferGeometry().setFromPoints(P);
    g.add(new THREE.Points(pg, mat.pts(COL.cyan, 0.13, 1)));
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), mat.wire(COL.cyan, 0.16)));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 24), mat.solid(COL.violet, 0.5)));

    // signal pulses travelling along edges
    const PC = 26, pulses = [];
    for (let i = 0; i < PC; i++) pulses.push({ e: edges[(Math.random() * edges.length) | 0], t: Math.random(), s: 0.4 + Math.random() * 0.8 });
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PC * 3), 3));
    g.add(new THREE.Points(pulseGeo, mat.pts(COL.white, 0.2, 1)));
    g.userData.update = (dt, t) => {
      const arr = pulseGeo.attributes.position.array;
      pulses.forEach((p, i) => {
        p.t += dt * p.s;
        if (p.t >= 1) { p.t = 0; // hop to a connected edge for a "firing" feel
          const cur = p.e[1]; const next = edges.filter(e => e[0] === cur || e[1] === cur);
          const pick = next.length ? next[(Math.random() * next.length) | 0] : edges[(Math.random() * edges.length) | 0];
          p.e = pick[0] === cur ? pick : [pick[1], pick[0]];
        }
        const a = P[p.e[0]], b = P[p.e[1]];
        arr[i * 3] = a.x + (b.x - a.x) * p.t; arr[i * 3 + 1] = a.y + (b.y - a.y) * p.t; arr[i * 3 + 2] = a.z + (b.z - a.z) * p.t;
      });
      pulseGeo.attributes.position.needsUpdate = true;
      const s = 1 + Math.sin(t * 2) * 0.04; g.children[3].scale.setScalar(s);
    };
    return g;
  }

  // 1 — torus knot (about)
  function makeKnot() {
    const g = new THREE.Group();
    const geo = new THREE.TorusKnotGeometry(1.5, 0.42, 180, 14, 2, 3);
    g.add(new THREE.Mesh(geo, mat.wire(COL.violet, 0.3)));
    g.add(new THREE.Points(geo, mat.pts(COL.cyan, 0.06, 0.9)));
    return g;
  }

  // 2 — gyroscope rings (experience)
  function makeGyro() {
    const g = new THREE.Group();
    const cols = [COL.cyan, COL.violet, COL.pink], rings = [];
    cols.forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1.2 + i * 0.5, 0.022, 8, 120), mat.solid(c, 0.85));
      m.rotation.set(i * 1.0, i * 0.6, 0); rings.push(m); g.add(m);
    });
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), mat.wire(COL.white, 0.5)));
    g.userData.update = (dt) => rings.forEach((r, i) => { r.rotation.x += dt * (0.5 + i * 0.25); r.rotation.y += dt * (0.3 + i * 0.15); });
    return g;
  }

  // 3 — crystal (projects)
  function makeCrystal() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), mat.wire(COL.pink, 0.55)));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.3, 0)), mat.line(COL.violet, 0.5)));
    g.add(new THREE.Points(new THREE.IcosahedronGeometry(2.3, 0), mat.pts(COL.cyan, 0.16, 1)));
    return g;
  }

  // 4 — skills: intentionally none (DOM word sphere lives there)

  // 5 — pulsing node cloud (contact)
  function makeCloud() {
    const g = new THREE.Group();
    const geo = new THREE.SphereGeometry(2.2, 28, 18);
    const pts = new THREE.Points(geo, mat.pts(COL.cyan, 0.07, 0.9));
    g.add(pts);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), mat.wire(COL.violet, 0.12)));
    g.userData.update = (dt, t) => { const s = 1 + Math.sin(t * 1.4) * 0.05; g.scale.setScalar(s * (g.userData.baseScale || 1)); };
    return g;
  }

  /* ===== Software / AI-ML / computer themed objects ===== */
  const glyphTex = (txt) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const g = c.getContext('2d'); g.font = '700 38px JetBrains Mono, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#22d3ee'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.fillText(txt, 64, 34);
    const t = new THREE.CanvasTexture(c); return t;
  };
  function glyphs(list, radius, color) {
    const g = new THREE.Group();
    list.forEach((txt, i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyphTex(txt), color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.scale.set(0.75, 0.375, 1); sp.userData.a = (i / list.length) * Math.PI * 2; sp.userData.y = (Math.random() - 0.5) * 2.4; sp.userData.r = radius * (0.9 + Math.random() * 0.2);
      g.add(sp);
    });
    g.userData.tick = (t) => g.children.forEach(s => { const a = s.userData.a + t * 0.25; s.position.set(Math.cos(a) * s.userData.r, s.userData.y + Math.sin(t + s.userData.a) * 0.15, Math.sin(a) * s.userData.r); });
    return g;
  }
  // moving data packets along a list of segments [[Vector3,Vector3],...]
  function packets(segs, n, color, size) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const pts = new THREE.Points(geo, mat.pts(color, size, 1));
    const st = Array.from({ length: n }, () => ({ s: segs[(Math.random() * segs.length) | 0], t: Math.random(), v: 0.4 + Math.random() * 0.7 }));
    pts.userData.tick = (dt) => {
      const a = geo.attributes.position.array;
      st.forEach((p, i) => {
        p.t += dt * p.v; if (p.t >= 1) { p.t = 0; p.s = segs[(Math.random() * segs.length) | 0]; }
        a[i * 3] = p.s[0].x + (p.s[1].x - p.s[0].x) * p.t; a[i * 3 + 1] = p.s[0].y + (p.s[1].y - p.s[0].y) * p.t; a[i * 3 + 2] = p.s[0].z + (p.s[1].z - p.s[0].z) * p.t;
      });
      geo.attributes.position.needsUpdate = true;
    };
    return pts;
  }
  const segGeo = (segs) => { const a = []; segs.forEach(s => a.push(s[0].x, s[0].y, s[0].z, s[1].x, s[1].y, s[1].z)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return g; };

  /* ===== Software-engineering / AI-ML demonstrations =====
     hero: laptop typing code · about: SDLC loop · experience: Agile sprint board
     projects: gradient descent on a loss surface · contact: git branch graph */
  const mkLabel = (txt, color, w, glow) => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 80;
    const g = c.getContext('2d'); let fs = 40; g.font = '700 40px JetBrains Mono, Consolas, monospace'; while (g.measureText(txt).width > 290 && fs > 12) { fs -= 2; g.font = '700 ' + fs + 'px JetBrains Mono, Consolas, monospace'; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = glow || '#22d3ee'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.fillText(txt, 160, 42);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(w, w / 4, 1); return sp;
  };
  const edgeBox = (w, h, d, color, op) => new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), mat.line(color, op));
  const tint = (m, hex, f) => { m.material.color.setHex(hex).multiplyScalar(f); };
  const ease = x => x * x * (3 - 2 * x);

  /* 1 — HERO: a laptop that types real code, with tech labels orbiting it */
  function makeLaptop() {
    const outer = new THREE.Group(), g = new THREE.Group(); outer.add(g); g.rotation.x = 0.5; g.position.y = -0.5;
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.4, 0.14, 2.3)), mat.line(COL.cyan, 0.95)));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.3), mat.solid(COL.violet, 0.1)));
    const keys = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) keys.push(new THREE.Vector3(-1.45 + c * 0.242, 0.09, -0.2 + r * 0.22));
    g.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(keys), mat.pts(COL.white, 0.1, 0.9)));
    const pad = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, 0.02, 0.5)), mat.line(COL.violet, 0.7)); pad.position.set(0, 0.09, 0.93); g.add(pad);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.07, -1.15); hinge.rotation.x = -0.22; g.add(hinge);
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 400; const cx = cv.getContext('2d');
    const tex = new THREE.CanvasTexture(cv);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.12), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    scr.position.y = 1.1; hinge.add(scr);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.4, 2.12)), mat.line(COL.cyan, 0.95)); frame.position.y = 1.1; hinge.add(frame);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.12), mat.solid(COL.violet, 0.08)); bg.position.y = 1.1; hinge.add(bg);
    const CODE = ['# train.py', 'def train(model, data):', '    for x, y in data:', '        loss = model(x).loss(y)', '        loss.backward()', '        opt.step()', '', '@app.post("/predict")', 'async def predict(req):', '    return model.run(req.text)', '', '$ git commit -m "ship it"', '$ docker compose up -d', 'CI: build OK  test OK  deploy OK'];
    const FULL = CODE.join('\n'); let typed = 0, acc = 0, hold = 0;
    function paint() {
      cx.clearRect(0, 0, 640, 400); cx.font = '600 31px JetBrains Mono, Consolas, monospace'; cx.textBaseline = 'top';
      const lines = FULL.slice(0, typed).split('\n'), first = Math.max(0, lines.length - 10);
      lines.slice(first).forEach((ln, i) => {
        const t = ln.trim(); cx.fillStyle = t.startsWith('#') ? '#8b93c9' : /^(def|async|for|return)/.test(t) ? '#c4a8ff' : t.startsWith('@') ? '#f472b6' : t.startsWith('$') ? '#9ff0a8' : t.startsWith('CI') ? '#34d399' : '#7be8fb';
        cx.fillText(ln, 22, 18 + i * 38);
      });
      if (((performance.now() / 450) | 0) % 2 === 0) { const l = lines[lines.length - 1], y = 18 + (Math.min(lines.length, 10) - 1) * 38; cx.fillStyle = '#fff'; cx.fillRect(22 + cx.measureText(l).width + 3, y + 2, 16, 30); }
      tex.needsUpdate = true;
    }
    paint();
    const gl = glyphs(['</>', '{ }', 'git', 'AI', 'API', 'λ', 'SQL', 'CI/CD'], 3.1, COL.cyan); outer.add(gl);
    outer.userData.update = (dt, t) => {
      if (typed >= FULL.length) { hold += dt; if (hold > 2.5) { typed = 0; hold = 0; } } else acc += dt * 26;
      if (acc >= 1) { typed = Math.min(FULL.length, typed + (acc | 0)); acc -= (acc | 0); }
      paint(); gl.userData.tick(t);
      g.position.y = -0.5 + Math.sin(t * 1.2) * 0.06;
    };
    return outer;
  }

  /* 3 — EXPERIENCE: Agile sprint board. User-story cards move To Do → Doing → Done */
  function makeAgile() {
    const g = new THREE.Group(), cols = ['TO DO', 'DOING', 'DONE'], X = [-1.5, 0, 1.5], cards = [];
    cols.forEach((n, i) => {
      const col = [COL.violet, COL.cyan, COL.pink][i];
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.34, 3.4, 0.06), mat.solid(col, 0.07)); b.position.x = X[i]; g.add(b);
      const e = edgeBox(1.34, 3.4, 0.06, col, 0.9); e.position.x = X[i]; g.add(e);
      const l = mkLabel(n, col, 1.2); l.position.set(X[i], 2.05, 0); g.add(l);
    });
    const title = mkLabel('Sprint 12', COL.white, 1.6); title.position.set(0, 2.6, 0); g.add(title);
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.34, 0.1), mat.solid(COL.cyan, 0.4)), edge = edgeBox(1.08, 0.34, 0.1, COL.cyan, 1);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.15, 0.05, 0.02), mat.solid(COL.white, 0.7)); bar.position.set(-0.15, 0, 0.07);
      c.add(body, edge, bar); c.userData = { body, edge, ph: i / 6, y: 1.2 - i * 0.42 }; g.add(c); cards.push(c);
    }
    g.userData.update = (dt, t) => cards.forEach(c => {
      const u = (t * 0.07 + c.userData.ph) % 1; let x, s = 1, st = 0;
      if (u < 0.3) x = X[0]; else if (u < 0.4) { x = X[0] + (X[1] - X[0]) * ease((u - 0.3) / 0.1); st = 1; }
      else if (u < 0.65) { x = X[1]; st = 1; } else if (u < 0.75) { x = X[1] + (X[2] - X[1]) * ease((u - 0.65) / 0.1); st = 1; }
      else { x = X[2]; st = 2; }
      if (u < 0.04) s = ease(u / 0.04); else if (u > 0.95) s = ease((1 - u) / 0.05);
      c.position.set(x, c.userData.y, 0.1); c.scale.setScalar(Math.max(0.001, s));
      const hex = st === 2 ? COL.pink : st === 1 ? COL.cyan : COL.violet; c.userData.body.material.color.setHex(hex); c.userData.edge.material.color.setHex(hex);
    });
    return g;
  }

  /* 4 — PROJECTS: gradient descent. A model's loss "ball" rolls down the loss surface to the minimum, again and again */
  function makeGradDescent() {
    const outer = new THREE.Group(), g = new THREE.Group(); outer.add(g); g.rotation.x = 0.55; g.position.y = -0.4;
    const f = (x, z) => 0.17 * (x * x + z * z) + 0.28 * Math.sin(1.7 * x) * Math.cos(1.7 * z) - 0.2;
    const geo = new THREE.PlaneGeometry(4.4, 4.4, 30, 30); geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, f(pa.getX(i), pa.getZ(i)));
    g.add(new THREE.Mesh(geo, mat.wire(COL.violet, 0.42)));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), mat.solid(COL.white, 1)); g.add(ball);
    const TN = 240, tp = new Float32Array(TN * 3), tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setDrawRange(0, 0);
    g.add(new THREE.Line(tg, mat.line(COL.cyan, 1)));
    const lo = mkLabel('loss', COL.pink, 0.9); lo.position.set(1.9, 1.7, -1.9); g.add(lo);
    const mn = mkLabel('minimum', COL.cyan, 1.5); mn.position.set(0, -0.65, 0); g.add(mn);
    const gd = mkLabel('gradient descent', COL.white, 2.6); gd.position.set(0, 2.1, 0); outer.add(gd);
    let x, z, n, wait, acc;
    const reset = () => { const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 0.5; x = Math.cos(a) * r; z = Math.sin(a) * r; n = 0; wait = 0; acc = 0; tg.setDrawRange(0, 0); };
    reset();
    outer.userData.update = (dt) => {
      acc += dt;
      while (acc > 0.045) {
        acc -= 0.045;
        if (n < TN - 1) {
          const e = 0.01, gx = (f(x + e, z) - f(x - e, z)) / (2 * e), gz = (f(x, z + e) - f(x, z - e)) / (2 * e);
          if (Math.hypot(gx, gz) > 0.04) { x -= 0.16 * gx; z -= 0.16 * gz; tp[n * 3] = x; tp[n * 3 + 1] = f(x, z) + 0.1; tp[n * 3 + 2] = z; n++; tg.attributes.position.needsUpdate = true; tg.setDrawRange(0, n); }
          else { wait += 0.045; if (wait > 1.8) reset(); }
        } else reset();
      }
      ball.position.set(x, f(x, z) + 0.13, z);
    };
    return outer;
  }

  /* 5 — CONTACT: a git history that grows. Feature branches fork off main and merge back */
  function makeGitGraph() {
    const g = new THREE.Group(), S = 0.95;
    const N = [ // [x, y, kind]
      [-2.4, 0, 'm'], [-1.6, 0, 'm'], [-0.8, 0.9, 'f'], [-0.8, 0, 'm'], [0, 0.9, 'f'], [0, 0, 'm'], [0.8, 0.9, 'f'], [0.8, -0.9, 'h'], [1.2, 0, 'M'], [1.6, -0.9, 'h'], [1.6, 0, 'm'], [2.4, 0, 'M']];
    const E = [[0, 1], [1, 3], [3, 5], [5, 8], [8, 10], [10, 11], [1, 2], [2, 4], [4, 6], [6, 8], [5, 7], [7, 9], [9, 11]];
    const colOf = { m: COL.cyan, f: COL.violet, h: COL.pink, M: COL.white };
    const ord = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], STEP = 0.55, CYC = ord.length * STEP + 2.6;
    const nodes = N.map((n, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(n[2] === 'M' ? 0.17 : 0.12, 16, 16), mat.solid(colOf[n[2]], 1)); m.position.set(n[0] * S, n[1] * S, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(n[2] === 'M' ? 0.27 : 0.2, 0.012, 6, 28), mat.solid(colOf[n[2]], 0.8)); ring.position.copy(m.position);
      g.add(m, ring); return { m, ring };
    });
    const edges = E.map(([a, b]) => {
      const A = nodes[a].m.position, B = nodes[b].m.position, mid = new THREE.Vector3((A.x + B.x) / 2, (A.y + B.y) / 2, 0);
      const cur = new THREE.QuadraticBezierCurve3(A.clone(), new THREE.Vector3(A.x + (B.x - A.x) * 0.5, A.y, 0).lerp(new THREE.Vector3(A.x + (B.x - A.x) * 0.5, B.y, 0), 0.5), B.clone());
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cur.getPoints(14)), mat.line(colOf[N[b][2]] || COL.cyan, 0.95)); g.add(l); return { l, a, b };
    });
    const lm = mkLabel('main', COL.cyan, 0.9); lm.position.set(-2.4 * S, -0.42, 0);
    const lf = mkLabel('feature/login', COL.violet, 1.9); lf.position.set(-0.2 * S, 1.45, 0);
    const lh = mkLabel('hotfix', COL.pink, 1.1); lh.position.set(1.2 * S, -1.45, 0);
    const lg = mkLabel('PR #42 merged', COL.white, 2.0); lg.position.set(1.2 * S, 0.5, 0);
    g.add(lm, lf, lh, lg);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 32), mat.solid(COL.white, 1)); g.add(head);
    g.userData.update = (dt, t) => {
      const u = t % CYC, shown = nodes.map((n, i) => Math.min(1, Math.max(0, (u - i * STEP) / 0.3))), fade = u > CYC - 0.5 ? (CYC - u) / 0.5 : 1;
      nodes.forEach((n, i) => { const s = Math.max(0.0001, ease(shown[i]) * fade); n.m.scale.setScalar(s); n.ring.scale.setScalar(s); });
      edges.forEach(e => { e.l.visible = shown[e.a] >= 1 && shown[e.b] > 0.2 && fade > 0.05; });
      let last = 0; shown.forEach((s, i) => { if (s > 0) last = i; });
      head.position.copy(nodes[last].m.position); head.scale.setScalar((1 + Math.sin(t * 6) * 0.12) * Math.max(0.0001, fade)); head.rotation.z = t * 2;
      lm.visible = lf.visible = lh.visible = lg.visible = fade > 0.9 && shown[11] > 0.5 || u > 2;
    };
    return g;
  }

  // x = fraction of half-viewport-width (desktop), mobile positions used under 900px
  const defs = [
    { sel: '#experience', make: makeAgile,       x: 0.66,  mx: 0.9,  s: 0.85, mobileS: 0.5,  yaw: -0.3, sway: 0.4,  op: 1.0,  mop: 0.2 },
    { sel: '#projects',   make: makeGitGraph,    x: 0.56,  mx: -0.9, s: 0.78, mobileS: 0.5,  yaw: -0.15, sway: 0.3, op: 1.0,  mop: 0.2, off: 200 },
    { sel: '#contact',    make: makeGradDescent, x: 0.0,   mx: 0.0,  s: 0.8, mobileS: 0.6,  yaw: -0.15, sway: 0.4, op: 0.7,  mop: 0.3, off: 800 }
  ].map(d => {
    const group = d.make();
    group.traverse(o => { if (o.material) o.material.userData.base = o.material.opacity; });
    scene.add(group);
    return Object.assign(d, { group, el: $(d.sel) });
  });

  /* --- Sizing --- */
  let visH = 1, visW = 1, mobile = false;
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    visW = visH * camera.aspect;
    mobile = w < 900;
  }
  resize();
  window.addEventListener('resize', resize);

  /* --- Animation loop --- */
  const clock = new THREE.Clock();
  let elapsed = 0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // smoothed scroll velocity → spins objects faster while scrolling
    scrollVel += ((scrollY - lastScroll) - scrollVel) * 0.12;
    lastScroll = scrollY;
    const boost = Math.min(Math.abs(scrollVel) * 0.012, 2.5);

    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;

    camera.position.x = mouse.sx * 0.5;
    camera.position.y = -mouse.sy * 0.3;
    camera.lookAt(0, 0, 0);

    const worldPerPx = visH / innerHeight;
    defs.forEach(d => {
      const r = d.el.getBoundingClientRect();
      const dy = (d.off != null ? r.top + d.off : r.top + r.height / 2) - innerHeight / 2;           // px from viewport centre
      const vis = 1 - Math.min(1, Math.abs(dy) / (innerHeight * 0.5 + (d.off != null ? 220 : r.height * 0.5)));
      const g = d.group;
      g.visible = vis > 0.01;
      if (!g.visible) return;

      const xf = mobile ? d.mx : d.x;
      g.position.set(xf * visW / 2, -dy * worldPerPx * 0.85, 0);
      const base = mobile ? d.mobileS : d.s;
      g.scale.setScalar(base);

      g.rotation.y = d.yaw + (d.spin ? elapsed * d.spin : Math.sin(elapsed * 0.35) * d.sway) + mouse.sx * 0.35 + Math.min(scrollVel * 0.004, 0.6);
      g.rotation.x = mouse.sy * 0.15 + (d.spin ? 0.18 : 0);
      g.rotation.z = 0;

      const k = (mobile ? d.mop : d.op) * Math.pow(vis, 0.7);
      g.traverse(o => { if (o.material) o.material.opacity = o.material.userData.base * k; });
      if (g.userData.update) g.userData.update(dt, elapsed);
    });

    stars.rotation.y = elapsed * 0.012 + mouse.sx * 0.05;
    stars.position.y = scrollY * 0.0012;      // slow parallax drift
    stars.rotation.x = mouse.sy * 0.03;

    renderer.render(scene, camera);
  }
  animate();
})();
