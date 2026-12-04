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
        if (o === hover) { ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 16; }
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

  // x = fraction of half-viewport-width (desktop), mobile positions used under 900px
  const defs = [
    { sel: '#hero',       make: makeGlobe,   x: 0.6, mx: 0.0,  s: 0.85,  mobileS: 0.8,  spin: 0.12, op: 1.0, mop: 0.45 },
    { sel: '#about',      make: makeKnot,    x: -0.72, mx: 0.55, s: 0.8, mobileS: 0.6,  spin: 0.18, op: 1.0, mop: 0.25 },
    { sel: '#experience', make: makeGyro,    x: 0.95, mx: 0.9,  s: 0.95, mobileS: 0.5,  spin: 0.1,  op: 0.8, mop: 0.2 },
    { sel: '#projects',   make: makeCrystal, x: -0.98, mx: -0.9, s: 0.9, mobileS: 0.5,  spin: 0.2,  op: 0.8, mop: 0.2 },
    { sel: '#contact',    make: makeCloud,   x: 0.0,  mx: 0.0,  s: 1.0,  mobileS: 0.8,  spin: 0.08, op: 0.55, mop: 0.35 }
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
      const dy = (r.top + r.height / 2) - innerHeight / 2;           // px from viewport centre
      const vis = 1 - Math.min(1, Math.abs(dy) / (innerHeight * 0.5 + r.height * 0.5));
      const g = d.group;
      g.visible = vis > 0.01;
      if (!g.visible) return;

      const xf = mobile ? d.mx : d.x;
      g.position.set(xf * visW / 2, -dy * worldPerPx * 0.85, 0);
      const base = mobile ? d.mobileS : d.s;
      if (g.userData.update && d.sel === '#contact') g.userData.baseScale = base; else g.scale.setScalar(base);

      g.rotation.y += dt * (d.spin + boost);
      g.rotation.x =mouse.sy * 0.3 + Math.sin(elapsed * 0.4) * 0.08;
      g.rotation.z = mouse.sx * 0.12;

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
