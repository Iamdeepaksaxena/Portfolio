/* Machine-learning lifecycle (the ML "SDLC") as a cel-shaded 3D loop.
   Six stations on a conveyor ring: Data -> Prepare -> Train -> Evaluate -> Deploy -> Monitor, and back to Data.
   A glowing token walks the ring, each station animates when the token arrives, and the caption below names the real tools
   Deepak used at that stage (all taken from his resume / project READMEs). */
(function () {
  'use strict';
  var host = document.getElementById('sdlc');
  if (!host || !window.THREE) return;
  var T = THREE, TAU = Math.PI * 2, cv = host.querySelector('canvas');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { host.classList.add('nogl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 100);
  scene.add(new T.AmbientLight(0xffffff, 1.35));
  var dl = new T.DirectionalLight(0xffffff, 2.3); dl.position.set(5, 11, 7); scene.add(dl);
  var dl2 = new T.DirectionalLight(0xbcd0ff, 0.7); dl2.position.set(-7, 3, -4); scene.add(dl2);

  /* ------------------------------------------------ toon + outline helpers (same look as the project cards) */
  var grad = (function () { var d = new Uint8Array([95, 170, 255]), t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  var mcache = {};
  function M(c) { return mcache[c] || (mcache[c] = new T.MeshToonMaterial({ color: c, gradientMap: grad })); }
  var INKB = new T.MeshBasicMaterial({ color: 0x07070d, side: T.BackSide });
  var hcache = {};
  function hullMat(t) {
    var k = String(t); if (hcache[k]) return hcache[k];
    return (hcache[k] = new T.ShaderMaterial({ side: T.BackSide, uniforms: { th: { value: t } },
      vertexShader: 'uniform float th; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * th, 1.0); }',
      fragmentShader: 'void main(){ gl_FragColor = vec4(0.027,0.027,0.05,1.0); }' }));
  }
  function smoothCopy(geo) {
    var g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, n = new Float32Array(p.count * 3), acc = {}, k, i;
    g.computeVertexNormals(); var nn = g.attributes.normal;
    for (i = 0; i < p.count; i++) { k = Math.round(p.getX(i) * 400) + '_' + Math.round(p.getY(i) * 400) + '_' + Math.round(p.getZ(i) * 400); var a = acc[k] || (acc[k] = [0, 0, 0]); a[0] += nn.getX(i); a[1] += nn.getY(i); a[2] += nn.getZ(i); }
    for (i = 0; i < p.count; i++) { k = Math.round(p.getX(i) * 400) + '_' + Math.round(p.getY(i) * 400) + '_' + Math.round(p.getZ(i) * 400); var v = acc[k], l = Math.hypot(v[0], v[1], v[2]) || 1; n[i * 3] = v[0] / l; n[i * 3 + 1] = v[1] / l; n[i * 3 + 2] = v[2] / l; }
    g.setAttribute('normal', new T.BufferAttribute(n, 3)); return g;
  }
  function part(geo, color, t) {
    t = t == null ? 0.04 : t; var g = new T.Group(), m = new T.Mesh(geo, M(color)); g.add(m);
    geo.computeBoundingBox(); var s = new T.Vector3(); geo.boundingBox.getSize(s);
    var h = new T.Mesh(geo, INKB); h.scale.set(1 + 2 * t / Math.max(s.x, 0.06), 1 + 2 * t / Math.max(s.y, 0.06), 1 + 2 * t / Math.max(s.z, 0.06)); g.add(h); g.userData.m = m; return g;
  }
  function soft(geo, color, t) { t = t == null ? 0.04 : t; var g = new T.Group(), m = new T.Mesh(geo, M(color)); g.add(m); g.add(new T.Mesh(smoothCopy(geo), hullMat(t))); g.userData.m = m; return g; }
  function B(w, h, d, c, t) { return part(new T.BoxGeometry(w, h, d), c, t); }
  function Cy(rt, rb, h, c, t) { return part(new T.CylinderGeometry(rt, rb, h, 28), c, t); }
  function S(r, c, t) { return soft(new T.SphereGeometry(r, 24, 18), c, t); }
  function Co(r, h, c, t) { return part(new T.ConeGeometry(r, h, 24), c, t); }
  function Cap(r, len, c, t) { return soft(new T.CapsuleGeometry(r, len, 6, 16), c, t); }
  function rrShape(w, h, r) {
    var s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function RB(w, h, d, r, c, t) {
    var b = Math.min(r * 0.7, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002), g = new T.ExtrudeGeometry(rrShape(w - 2 * b, h - 2 * b, Math.max(0.002, r - b)), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * b) / 2); return soft(g, c, t);
  }
  function at(o, x, y, z) { o.position.set(x, y, z); return o; }
  function add(p) { for (var i = 1; i < arguments.length; i++) p.add(arguments[i]); return p; }
  function recolor(g, c) { g.userData.m.material = M(c); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function limb(m, a, b) { var d = new T.Vector3().subVectors(b, a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.anisotropy = 4; draw(x, w, h, 0); tex.needsUpdate = true;
    return { tex: tex, redraw: function (t) { x.clearRect(0, 0, w, h); draw(x, w, h, t); tex.needsUpdate = true; } };
  }
  var LBL = [];
  function label(txt, col, bg, w, h) {
    var ct = canvasTex(400, 128, function (x, W, H) {
      x.fillStyle = bg; x.beginPath(); if (x.roundRect) x.roundRect(6, 6, W - 12, H - 12, 34); else x.rect(6, 6, W - 12, H - 12); x.fill(); x.lineWidth = 8; x.strokeStyle = '#07070d'; x.stroke();
      x.fillStyle = col; var f = 66; do { x.font = '800 ' + f + 'px "Space Grotesk","Inter",sans-serif'; f -= 2; } while (x.measureText(txt).width > W - 40 && f > 14);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 3); x.lineWidth = 2.5; x.strokeStyle = col; x.strokeText(txt, W / 2, H / 2 + 3);
    });
    LBL.push(ct);
    var s = new T.Sprite(new T.SpriteMaterial({ map: ct.tex, transparent: true, depthTest: false })); s.scale.set(w, h, 1); s.renderOrder = 10; return s;
  }
  var W = 0xffffff, K = 0x0b0b12, GR = 0xaebfc7, LIME = 0xc6f000, RED = 0xff2d55, ORG = 0xff7a45, AMB = 0xffb020, GRN = 0x34d399, SKY = 0x38bdf8, VIO = 0x8b87f5, PINK = 0xff9bb0;

  /* ------------------------------------------------ the ring */
  var TOP = 7.7, BOT = -7.7, RR = 1.3, SIDE = TOP - BOT, ARC = Math.PI * RR, TOTAL = 2 * ARC + SIDE;
  /* one straight vertical line carries the six steps (u = 0..5); after the last step the wire rounds off and comes back up to the start */
  function ringPos(p) {
    var u = ((p % 1) + 1) % 1 * 6;
    if (u <= 5) return new T.Vector3(0, TOP - u / 5 * SIDE, 0);
    var s = (u - 5) * TOTAL, f;
    if (s < ARC) { f = Math.PI + s / RR; return new T.Vector3(RR + RR * Math.cos(f), BOT + RR * Math.sin(f), 0); }
    s -= ARC; if (s < SIDE) return new T.Vector3(2 * RR, BOT + s, 0);
    f = (s - SIDE) / RR; return new T.Vector3(RR + RR * Math.cos(f), TOP + RR * Math.sin(f), 0);
  }
  var Y0 = 0.34;
  var STATE = [GR, LIME, VIO, AMB, GRN, PINK];   // colour of the data AFTER each station (raw -> clean -> model -> scored -> live -> feedback)

  var floorTex = canvasTex(512, 512, function (x, w, h) {
    x.clearRect(0, 0, w, h); var g = x.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, 'rgba(127,127,140,.26)'); g.addColorStop(1, 'rgba(127,127,140,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(127,127,140,.30)'; x.lineWidth = 1.5; for (var i = 0; i <= 16; i++) { var p = i * 32; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, h); x.stroke(); x.beginPath(); x.moveTo(0, p); x.lineTo(w, p); x.stroke(); }
    x.globalCompositeOperation = 'destination-in'; var m = x.createRadialGradient(256, 256, 40, 256, 256, 252); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  });
  var floor = new T.Mesh(new T.PlaneGeometry(16, 26), new T.MeshBasicMaterial({ map: floorTex.tex, transparent: true, depthWrite: false }));
  floor.position.set(1.3, 0, -2.6); scene.add(floor);

  var pts = []; for (var q = 0; q < 240; q++) pts.push(ringPos(q / 240));
  var curve = new T.CatmullRomCurve3(pts, true);
  var track = soft(new T.TubeGeometry(curve, 260, 0.1, 10, true), 0xe3e6f0, 0.035); scene.add(track);
  var track2 = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (v) { return new T.Vector3(v.x, v.y - 0.3, -0.45); }), true), 260, 0.05, 6, true), new T.MeshBasicMaterial({ color: 0x808494, transparent: true, opacity: 0.35 })); scene.add(track2);

  /* direction chevrons riding the ring */
  var chev = []; for (var c0 = 0; c0 < 30; c0++) { var ch = part(new T.ConeGeometry(0.1, 0.24, 3), c0 % 2 ? RED : W, 0.02); ch.userData.p = c0 / 30; scene.add(ch); chev.push(ch); }
  /* little data packets that change colour as they pass each station */
  var pk = []; for (var c1 = 0; c1 < 14; c1++) { var pb = B(0.2, 0.2, 0.2, GR, 0.03); pb.userData.p = c1 / 14; pb.userData.st = -1; scene.add(pb); pk.push(pb); }
  /* the hero token */
  var token = new T.Group(), tcore = S(0.3, LIME, 0.05), tring = new T.Mesh(new T.TorusGeometry(0.5, 0.035, 8, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); tring.rotation.x = Math.PI / 2;
  token.add(tcore, tring); scene.add(token);
  var trail = []; for (var c2 = 0; c2 < 9; c2++) { var tr = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), new T.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.5 - c2 * 0.05 })); scene.add(tr); trail.push(tr); }

  /* ------------------------------------------------ stations */
  var STN = [
    { n: '01', t: 'DATA', col: SKY },
    { n: '02', t: 'PREPARE', col: LIME },
    { n: '03', t: 'TRAIN', col: VIO },
    { n: '04', t: 'EVALUATE', col: AMB },
    { n: '05', t: 'DEPLOY', col: ORG },
    { n: '06', t: 'MONITOR', col: RED }
  ];

  var GOLD = 0xffc933, MODEL_COL = [SKY, VIO, PINK, AMB, GRN, ORG], AUC = [83.55, 81.93, 86.79, 85.64, 93.34, 94.08];
  function person(c) {
    var g = new T.Group(), b = Cap(0.1, 0.16, c, 0.025), h = S(0.11, 0xffe0c2, 0.025);
    b.position.y = 0.2; h.position.y = 0.52; g.add(b, h); return g;
  }
  /* 01 DATA: customers (green = stays, red = churns) spiral into the customer database */
  function sData() {
    var g = new T.Group(), figs = [], i, N = 10, lid, led = [];
    for (i = 0; i < 3; i++) { var c = Cy(0.58, 0.58, 0.34, i === 1 ? W : SKY, 0.04); c.position.y = 0.2 + i * 0.38; g.add(c); var d = S(0.05, i === 1 ? SKY : K, 0.01); d.position.set(0.5, 0.2 + i * 0.38, 0.22); g.add(d); led.push(d); }
    lid = Cy(0.62, 0.62, 0.08, SKY, 0.04); lid.position.y = 1.18; g.add(lid);
    var chip = B(0.5, 0.05, 0.34, GRN, 0.02); chip.position.set(0, 1.26, 0); g.add(chip);
    for (i = 0; i < N; i++) { var p = person(i % 3 === 0 ? RED : GRN); g.add(p); figs.push(p); }
    return { g: g, up: function (t, a) {
      figs.forEach(function (p, i) {
        var u = (t * (0.2 + 0.18 * a) + i / N) % 1, ang = i * 1.9 + t * 1.1, r = 1.45 * (1 - u) + 0.1;
        p.position.set(Math.cos(ang) * r, 2.3 - u * 1.2, Math.sin(ang) * r); p.rotation.y = -ang; p.scale.setScalar(1 - 0.6 * u * u); p.visible = u < 0.97;
      });
      lid.position.y = 1.18 + 0.05 * a * Math.abs(Math.sin(t * 5)); chip.rotation.y = t * 1.5;
      led.forEach(function (d, i) { d.scale.setScalar(1 + 0.5 * a * Math.max(0, Math.sin(t * 6 - i))); });
    } };
  }
  /* 02 PREPARE: ingest, validate, preprocess, engineer features: a record rides the belt through four gates */
  function sPrep() {
    var g = new T.Group(), rings = [], cards = [], i, XR = [-0.95, -0.32, 0.32, 0.95], RC = [SKY, GRN, LIME, VIO];
    var belt = B(3.0, 0.12, 0.8, K, 0.035); belt.position.y = 0.42; g.add(belt);
    for (i = 0; i < 4; i++) { var r = soft(new T.TorusGeometry(0.54, 0.09, 10, 28), RC[i], 0.03); r.rotation.y = Math.PI / 2; r.position.set(XR[i], 1.0, 0); g.add(r); rings.push(r); }
    for (i = 0; i < 5; i++) { var c = new T.Group(), cb = B(0.34, 0.05, 0.24, GR, 0.02), chip = B(0.1, 0.18, 0.1, VIO, 0.02); chip.position.set(0.05, 0.12, 0); c.add(cb, chip); c.userData.cb = cb; c.userData.chip = chip; g.add(c); cards.push(c); }
    var gear = new T.Group(), gi; gear.add(Cy(0.36, 0.36, 0.14, AMB, 0.035));
    for (gi = 0; gi < 8; gi++) { var ga = gi / 8 * TAU, tb = B(0.15, 0.15, 0.13, AMB, 0.03); tb.position.set(Math.cos(ga) * 0.41, 0, Math.sin(ga) * 0.41); tb.rotation.y = -ga; gear.add(tb); }
    gear.add(Cy(0.13, 0.13, 0.18, K, 0.02)); gear.rotation.x = Math.PI / 2; gear.position.set(0, 1.95, 0); g.add(gear);
    return { g: g, up: function (t, a) {
      gear.rotation.y = t * (0.8 + 2.4 * a);
      cards.forEach(function (c, i) {
        var u = (t * (0.16 + 0.2 * a) + i / 5) % 1, x = -1.5 + u * 3.0;
        c.position.set(x, 0.55 + 0.04 * Math.sin(t * 8 + i), 0); c.rotation.y = Math.sin(t * 2 + i) * 0.1;
        recolor(c.userData.cb, x < -0.95 ? GR : x < -0.32 ? SKY : x < 0.32 ? GRN : LIME); c.userData.chip.visible = x > 0.32; c.visible = u < 0.98;
      });
      rings.forEach(function (r, i) {
        var near = 0; cards.forEach(function (c) { near = Math.max(near, 1 - Math.min(1, Math.abs(c.position.x - XR[i]) * 3)); });
        r.scale.setScalar(1 + 0.18 * near * (0.4 + a)); r.rotation.x = t * 0.6 * (i % 2 ? 1 : -1);
      });
    } };
  }
  /* 03 TRAIN: six models train side by side (KNN, SVC, Logistic Regression, Decision Tree, Random Forest, XGBoost) */
  function sTrain() {
    var g = new T.Group(), bots = [], bars = [], i, X = [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15];
    var pad = B(2.8, 0.06, 0.62, K, 0.03); pad.position.y = 0.03; g.add(pad);
    for (i = 0; i < 6; i++) {
      var rb = new T.Group(), body = RB(0.34, 0.36, 0.28, 0.07, MODEL_COL[i], 0.03), head = S(0.18, W, 0.03), e1 = S(0.034, K, 0.01), e2 = S(0.034, K, 0.01), ant = Cy(0.012, 0.012, 0.2, K, 0.01), tip = S(0.05, GOLD, 0.015);
      body.position.y = 0.26; head.position.y = 0.66; e1.position.set(-0.07, 0.68, 0.16); e2.position.set(0.07, 0.68, 0.16); ant.position.y = 0.9; tip.position.y = 1.03;
      rb.add(body, head, e1, e2, ant, tip); rb.position.set(X[i], 0.06, 0); if (i === 5) rb.scale.setScalar(1.18); g.add(rb); bots.push({ g: rb, tip: tip });
      var tr = B(0.36, 0.07, 0.07, 0x666a80, 0.015), fl = B(0.36, 0.07, 0.08, MODEL_COL[i], 0.015); tr.position.set(X[i], 1.5, 0.05); fl.position.set(X[i], 1.5, 0.05); g.add(tr, fl); bars.push(fl);
    }
    var ring = new T.Mesh(new T.TorusGeometry(1.5, 0.03, 8, 60), new T.MeshBasicMaterial({ color: AMB })); ring.rotation.x = Math.PI / 2; ring.position.y = 2.15; g.add(ring);
    var ball = S(0.09, AMB, 0.02); g.add(ball);
    return { g: g, up: function (t, a) {
      var cyc = (t * (0.22 + 0.2 * a)) % 1;
      bots.forEach(function (b, i) {
        var p = Math.max(0, Math.min(1, cyc * 1.5 - i * 0.1));
        b.g.position.y = 0.06 + Math.abs(Math.sin(t * 5 + i)) * 0.1 * (0.3 + a); b.g.rotation.y = Math.sin(t * 2 + i) * 0.25 * (0.4 + a);
        b.tip.scale.setScalar(1 + 0.6 * Math.max(0, Math.sin(t * 8 + i * 1.3)));
        bars[i].scale.x = Math.max(0.02, p); bars[i].position.x = X[i] - 0.18 * (1 - p);
      });
      ring.rotation.z = t * 0.7; ball.position.set(Math.cos(t * 1.6) * 1.5, 2.15, Math.sin(t * 1.6) * 1.5);
    } };
  }
  /* 04 EVALUATE: the real ROC-AUC of every model; XGBoost takes the crown */
  function sEval() {
    var g = new T.Group(), bars = [], i, X = [-0.9, -0.54, -0.18, 0.18, 0.54, 0.9];
    var base = B(2.3, 0.08, 0.6, K, 0.03); base.position.y = 0.04; g.add(base);
    for (i = 0; i < 6; i++) { var b = B(0.24, 1, 0.24, i === 5 ? GOLD : MODEL_COL[i], 0.03); b.position.x = X[i]; g.add(b); bars.push(b); }
    var crown = part(new T.ConeGeometry(0.2, 0.28, 5), GOLD, 0.025); g.add(crown);
    var spark = S(0.07, W, 0.015); g.add(spark);
    var badge = label('94.08% AUC', '#07070d', '#ffc933', 2.2, 0.74); badge.position.set(0, 3.0, 0); g.add(badge);
    return { g: g, up: function (t, a) {
      var hs = 0;
      bars.forEach(function (b, i) {
        var h = Math.max(0.1, (0.25 + (AUC[i] - 80) / 14 * 1.9) * ease(a * 1.7 - i * 0.12) + 0.03 * Math.sin(t * 2.4 + i)); b.scale.y = h; b.position.y = 0.08 + h / 2; if (i === 5) hs = h;
      });
      var w = ease(a * 1.4 - 0.5);
      crown.position.set(X[5], 0.08 + hs + 0.32 + 0.05 * Math.sin(t * 3), 0); crown.rotation.y = t * 1.6; crown.scale.setScalar(0.4 + 0.6 * w);
      spark.position.set(X[5] + Math.cos(t * 3) * 0.3, 0.08 + hs + 0.4 + Math.sin(t * 3) * 0.2, Math.sin(t * 3) * 0.3); spark.scale.setScalar(w);
      var s = 0.6 + 0.4 * a; badge.scale.set(2.2 * s, 0.74 * s, 1); badge.position.y = 2.35 + 0.15 * a + 0.04 * Math.sin(t * 3);
    } };
  }
  /* 05 DEPLOY: Docker image on a Flask API server answers with a churn-risk gauge */
  function sDeploy() {
    var g = new T.Group(), i, leds = [], pk = [];
    var rack = RB(0.9, 1.5, 0.6, 0.08, K, 0.04); rack.position.set(-0.75, 0.8, 0); g.add(rack);
    for (i = 0; i < 5; i++) { var l = B(0.5, 0.06, 0.02, GRN, 0.01); l.position.set(-0.75, 0.3 + i * 0.26, 0.31); g.add(l); leds.push(l); }
    for (i = 0; i < 2; i++) { var ct = RB(0.86, 0.24, 0.56, 0.05, i ? SKY : ORG, 0.03); ct.position.set(-0.75, 1.68 + i * 0.28, 0); g.add(ct); for (var k = 0; k < 4; k++) { var rb = B(0.04, 0.2, 0.58, 0x000000, 0.01); rb.position.set(-1.0 + k * 0.17, 1.68 + i * 0.28, 0); rb.visible = false; } }
    var gt = canvasTex(320, 260, function (x, w, h, t) {
      x.fillStyle = '#0d0f17'; x.fillRect(0, 0, w, h);
      var cx = w / 2, cy = h * 0.68, R = 108, i2;
      for (i2 = 0; i2 < 3; i2++) { x.lineWidth = 26; x.strokeStyle = ['#34d399', '#ffb020', '#ff2d55'][i2]; x.beginPath(); x.arc(cx, cy, R, Math.PI + i2 * Math.PI / 3, Math.PI + (i2 + 1) * Math.PI / 3 - 0.03); x.stroke(); }
      var ph = (t * 0.35) % 1, sw = ph < 0.5 ? ease(ph / 0.5) : 1 - ease((ph - 0.5) / 0.5), ang = Math.PI + sw * Math.PI;
      x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang) * (R - 10), cy + Math.sin(ang) * (R - 10)); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, 12, 0, TAU); x.fill();
      x.fillStyle = '#e8e8ee'; x.font = '800 24px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.fillText('CHURN RISK', cx, 34);
      x.fillStyle = sw > 0.66 ? '#ff2d55' : sw > 0.33 ? '#ffb020' : '#34d399'; x.font = '800 30px "JetBrains Mono",monospace'; x.fillText(sw > 0.66 ? 'HIGH' : sw > 0.33 ? 'MEDIUM' : 'LOW', cx, h - 16);
    });
    var board = RB(1.35, 1.1, 0.1, 0.08, K, 0.04); board.position.set(0.8, 1.15, 0); g.add(board);
    var face = new T.Mesh(new T.PlaneGeometry(1.2, 0.97), new T.MeshBasicMaterial({ map: gt.tex })); face.position.set(0.8, 1.15, 0.07); g.add(face);
    for (i = 0; i < 5; i++) { var p = B(0.1, 0.1, 0.1, LIME, 0.02); g.add(p); pk.push(p); }
    var last = 0;
    return { g: g, up: function (t, a) {
      leds.forEach(function (l, i) { recolor(l, Math.sin(t * (4 + a * 6) + i * 1.7) > 0 ? GRN : AMB); });
      pk.forEach(function (p, i) { var u = (t * (0.4 + 0.5 * a) + i / 5) % 1; p.position.set(-0.3 + u * 0.8, 1.2 + Math.sin(u * Math.PI) * 0.45, 0.2); p.rotation.y = t * 3 + i; p.scale.setScalar(Math.sin(u * Math.PI) * 0.9 + 0.1); });
      if (t - last > 0.045) { last = t; gt.redraw(t); }
    } };
  }
  /* 06 MONITOR: MLflow tracks every run; the pipeline was retrained after 10 months to prove the loop works */
  function sMonitor() {
    var g = new T.Group();
    var stand = Cy(0.12, 0.26, 0.5, K, 0.03); stand.position.y = 0.25; g.add(stand);
    var foot = Cy(0.45, 0.5, 0.08, K, 0.03); foot.position.y = 0.04; g.add(foot);
    var scr = RB(2.1, 1.4, 0.16, 0.12, K, 0.045); scr.position.y = 1.3; g.add(scr);
    var ct = canvasTex(420, 270, function (x, w, h, t) {
      x.fillStyle = '#0d0f17'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#e8e8ee'; x.font = '700 20px "JetBrains Mono",monospace'; x.textAlign = 'left'; x.fillText('MLflow · experiment runs', 14, 28);
      x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1; for (var i = 1; i < 5; i++) { x.beginPath(); x.moveTo(14, 50 + i * 36); x.lineTo(w - 14, 50 + i * 36); x.stroke(); }
      var ph = (t % 7) / 7, grow = Math.min(1, ph / 0.55), n = AUC.length, pts = AUC.map(function (v, i) { return [30 + i * (w - 60) / (n - 1) * 0.74, 210 - (v - 80) / 14 * 140]; });
      x.lineWidth = 4; x.strokeStyle = '#38bdf8'; x.beginPath();
      var shown = grow * (n - 1);
      for (i = 0; i < n; i++) { if (i > shown + 1e-6) break; var p = pts[i]; i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }
      if (shown < n - 1) { var k = Math.floor(shown), f = shown - k, a2 = pts[k], b2 = pts[k + 1]; x.lineTo(a2[0] + (b2[0] - a2[0]) * f, a2[1] + (b2[1] - a2[1]) * f); }
      x.stroke();
      for (i = 0; i < n; i++) if (i <= shown + 1e-6) { x.fillStyle = i === n - 1 ? '#ffc933' : '#38bdf8'; x.beginPath(); x.arc(pts[i][0], pts[i][1], i === n - 1 ? 9 : 6, 0, TAU); x.fill(); }
      if (ph > 0.6) {
        var q = Math.min(1, (ph - 0.6) / 0.15), px = w - 100;
        x.strokeStyle = '#8b87f5'; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(px, 56); x.lineTo(px, 232); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#8b87f5'; x.font = '700 16px "JetBrains Mono",monospace'; x.fillText('+10 months', px - 40, 50);
        x.save(); x.translate(px + 40, 140); x.rotate(t * 5 * (1 - q * 0.6)); x.strokeStyle = '#34d399'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 24, 0.5, 5.2); x.stroke(); x.restore();
        if (ph > 0.78) { x.fillStyle = '#34d399'; x.font = '800 20px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.fillText('retrained · pipeline OK', px + 10, 232); }
      }
    });
    var face = new T.Mesh(new T.PlaneGeometry(1.9, 1.22), new T.MeshBasicMaterial({ map: ct.tex })); face.position.set(0, 1.3, 0.1); g.add(face);
    var arc = new T.Mesh(new T.TorusGeometry(0.28, 0.05, 8, 24, 4.6), new T.MeshBasicMaterial({ color: GRN })); arc.position.set(0.95, 2.18, 0.1); g.add(arc);
    var dot = S(0.1, RED, 0.03); dot.position.set(-0.9, 2.1, 0); g.add(dot);
    return { g: g, up: function (t, a) { ct.redraw(t); arc.rotation.z = -t * 2.4; dot.scale.setScalar(1 + 0.35 * Math.sin(t * 6) * (0.4 + a)); } };
  }
  var BUILD = [sData, sPrep, sTrain, sEval, sDeploy, sMonitor], st = [];
  BUILD.forEach(function (fn, i) {
    var p = i / 6, pos = ringPos(p), o = fn(), root = new T.Group(), col = STN[i].col;
    var plat = Cy(1.35, 1.45, 0.24, col, 0.045); plat.position.y = 0.12; root.add(plat);
    var cap = Cy(1.12, 1.12, 0.04, 0xffffff, 0.02); cap.position.y = 0.255; root.add(cap);
    o.g.position.y = 0.26; root.add(o.g);
    var halo = new T.Mesh(new T.TorusGeometry(1.52, 0.05, 8, 60), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 })); halo.rotation.x = Math.PI / 2; halo.position.y = 0.3; root.add(halo);
    var lb = label(STN[i].n + ' ' + STN[i].t, '#07070d', '#' + col.toString(16).padStart(6, '0'), 3.6, 1.15); lb.position.set(-3.1, 1.3, 0); root.add(lb);
    root.position.set(pos.x, pos.y - 0.16, 0); root.scale.setScalar(0.8); scene.add(root);
    st.push({ root: root, up: o.up, halo: halo, plat: plat, lb: lb, a: 0 });
  });
  var loopLb = label('retrain loop', '#07070d', '#b4b0ff', 2.7, 0.86); (function () { var p = null; loopLb.position.set(2 * RR, 0, 0.4); scene.add(loopLb); })();

  /* ------------------------------------------------ captions: every item comes from his resume / READMEs */
  var CAP = [
    ['Customer data comes in', 'Telcom Data.csv · data ingestion and validation', 'Goal: predict which customers are likely to churn'],
    ['Clean it and engineer features', 'Preprocessing · feature engineering · DVC pipeline', 'One command (dvc repro) rebuilds every stage'],
    ['Train six models', 'KNN · SVC · Logistic Regression · Decision Tree · Random Forest · XGBoost', '6 tuned, cross-validated models'],
    ['Compare and pick the winner', 'Accuracy · precision · recall · ROC-AUC', 'XGBoost: 94.08% ROC-AUC · 89.47% precision · 82.13% recall'],
    ['Ship it', 'Flask API · Docker · GitHub Actions CI/CD', 'A Dockerised API answers with a churn prediction'],
    ['Track it, then loop back', 'MLflow experiment tracking · DVC', 'Retrained after 10 months to prove the loop works']
  ];

  var el = { n: host.querySelector('.sd-n'), t: host.querySelector('.sd-t'), s: host.querySelector('.sd-s'), tools: host.querySelector('.sd-tools'), r: host.querySelector('.sd-r'), nav: host.querySelectorAll('.sd-nav button') };
  var shown = -1;
  function caption(i) {
    if (i === shown) return; shown = i;
    el.n.textContent = STN[i].n; el.t.textContent = STN[i].t[0] + STN[i].t.slice(1).toLowerCase() + ' · ' + CAP[i][0];
    el.tools.textContent = CAP[i][1]; el.r.textContent = CAP[i][2];
    el.n.style.background = '#' + STN[i].col.toString(16).padStart(6, '0');
    el.nav.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  }

  /* ------------------------------------------------ timing: the token dwells at each station, then glides to the next */
  var D = 3.6, DW = 0.62, sT = 0, pDisp = 0, pause = 0, vis = true, mx = 0, my = 0, smx = 0, smy = 0, clock = new T.Clock(), elapsed = 0;
  function target(sT) { var k = Math.floor(sT / D), f = (sT / D) - k; return (k + (f < DW ? 0 : ease((f - DW) / (1 - DW)))) / 6; }
  function activeOf(sT) { var k = Math.floor(sT / D), f = (sT / D) - k; return ((f < 0.84 ? k : k + 1) % 6 + 6) % 6; }
  function jump(i) { sT = (i + 0.2) * D; pause = 9; if (reduce) frame(0.016); }
  el.nav.forEach(function (b, i) { b.addEventListener('click', function () { jump(i); }); });
  host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });

  function size() {
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  var ready = false;
  function onResize() { size(); if (ready) frame(0.0001); }
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(cv); else window.addEventListener('resize', onResize);
  size();

  var tmp = new T.Vector3(), look = new T.Vector3(1.3, 0, 0);
  function frame(dt) {
    elapsed += dt;
    if (pause > 0) pause -= dt; else sT += dt;
    var tp = target(sT), dd = tp - pDisp; dd -= Math.round(dd); pDisp = (pDisp + dd * Math.min(1, dt * 5) + 1) % 1;
    var act = activeOf(sT);
    caption(act);
    /* stations */
    st.forEach(function (s, i) {
      s.a += ((i === act ? 1 : 0) - s.a) * Math.min(1, dt * 5);
      s.up(elapsed, s.a);
      s.halo.material.opacity = 0.9 * s.a; s.halo.scale.setScalar(1 + 0.05 * Math.sin(elapsed * 5) * s.a);
      s.plat.position.y = 0.12 + 0.06 * s.a; s.lb.position.y = 1.3 + 0.12 * s.a + 0.05 * Math.sin(elapsed * 2 + i); s.lb.scale.set(3.6 * (1 + 0.08 * s.a), 1.15 * (1 + 0.08 * s.a), 1);
    });
    /* chevrons + packets */
    chev.forEach(function (c, i) {
      var p = (c.userData.p + elapsed * 0.012) % 1, a = ringPos(p), b = ringPos((p + 0.003) % 1);
      c.position.set(a.x, a.y + 0.16, 0); c.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2);
    });
    pk.forEach(function (b, i) {
      var p = (b.userData.p + elapsed * 0.02) % 1, pos = ringPos(p), z = Math.floor(p * 6) % 6;
      if (z !== b.userData.st) { b.userData.st = z; recolor(b, STATE[(z + 5) % 6 === 5 && false ? 5 : z]); }
      b.position.set(pos.x, pos.y + 0.22 + 0.05 * Math.sin(elapsed * 3 + i), 0.05); b.rotation.y = elapsed + i;
    });
    /* hero token + trail */
    var tz = Math.floor(pDisp * 6 + 0.0001) % 6; recolor(tcore, STATE[tz]);
    var tpos = ringPos(pDisp); token.position.set(tpos.x, tpos.y + 0.45 + 0.08 * Math.sin(elapsed * 4), 0.2); tring.rotation.z = elapsed * 2.4; tcore.scale.setScalar(1 + 0.12 * Math.sin(elapsed * 6));
    tring.material.color.setHex(STATE[tz]);
    trail.forEach(function (t, i) { var q = ringPos(((pDisp - (i + 1) * 0.011) % 1 + 1) % 1); t.position.set(q.x, q.y + 0.45 + 0.04 * Math.sin(elapsed * 4 - i), 0.2); t.material.color.setHex(STATE[tz]); t.scale.setScalar(1 - i * 0.08); });
    /* camera: slow orbit + pointer parallax + a gentle drift toward the active station */
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    var asp = cam.aspect, dist = Math.max(34, 17 / asp), sway = Math.sin(elapsed * 0.2) * 0.28 + smx * 0.45;
    cam.position.set(1.3 + Math.sin(sway) * dist, 2.5 - smy * 1.4, Math.cos(sway) * dist);
    var ap = ringPos(act / 6); tmp.set(1.3, ap.y * 0.08, 0); look.lerp(tmp, 0.04); cam.lookAt(look);
    renderer.render(scene, cam);
  }

  window.__sdlc = { jump: jump, at: function (i, t) { st.forEach(function (s, k) { s.a = k === i ? 1 : 0; }); sT = (i + 0.3) * D; pause = 1e6; pDisp = i / 6; elapsed = t || 2; frame(0.016); } };
  ready = true;
  caption(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { LBL.forEach(function (c) { c.redraw(0); }); });
  if (reduce) { sT = 2.2 * D; frame(0.016); return; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) clock.getDelta(); }, { threshold: 0.05 }).observe(host);
  (function loop() { requestAnimationFrame(loop); if (!vis) return; frame(Math.min(clock.getDelta(), 0.05)); })();
})();
