/* Cel-shaded isometric 3D dioramas for the project cards (Three.js).
   Rounded toon models with thick black outlines, looping animation, each scene built around
   what the project actually does. One shared WebGL renderer draws every visible card and
   copies the frame into that card's canvas. */
(function () {
  'use strict';
  if (!window.THREE) return;
  var T = THREE, TAU = Math.PI * 2;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- materials / outline */
  var grad = (function () { var d = new Uint8Array([95, 170, 255]), t = new T.DataTexture(d, 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  var cache = {};
  function M(c) { return cache[c] || (cache[c] = new T.MeshToonMaterial({ color: c, gradientMap: grad })); }
  function MT(tex) { return new T.MeshToonMaterial({ color: 0xffffff, map: tex, gradientMap: grad }); }
  var INKB = new T.MeshBasicMaterial({ color: 0x07070d, side: T.BackSide });
  var hullCache = {};
  function hullMat(t) {
    var k = String(t); if (hullCache[k]) return hullCache[k];
    return (hullCache[k] = new T.ShaderMaterial({ side: T.BackSide, uniforms: { th: { value: t } },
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
  /* primitive parts use a scaled hull; rounded / organic parts use a normal-pushed hull */
  function part(geo, color, t) {
    t = t == null ? 0.05 : t; var g = new T.Group(), m = new T.Mesh(geo, M(color)); g.add(m);
    geo.computeBoundingBox(); var s = new T.Vector3(); geo.boundingBox.getSize(s);
    var h = new T.Mesh(geo, INKB); h.scale.set(1 + 2 * t / Math.max(s.x, 0.06), 1 + 2 * t / Math.max(s.y, 0.06), 1 + 2 * t / Math.max(s.z, 0.06)); g.add(h); g.userData.m = m; return g;
  }
  function soft(geo, color, t, mat) {
    t = t == null ? 0.045 : t; var g = new T.Group(), m = new T.Mesh(geo, mat || M(color)); g.add(m); g.add(new T.Mesh(smoothCopy(geo), hullMat(t))); g.userData.m = m; return g;
  }
  function B(w, h, d, c, t) { return part(new T.BoxGeometry(w, h, d), c, t); }
  function Cy(rt, rb, h, c, t, seg) { return part(new T.CylinderGeometry(rt, rb, h, seg || 28), c, t); }
  function S(r, c, t) { return part(new T.SphereGeometry(r, 28, 20), c, t); }
  function To(R, r, c, t) { return part(new T.TorusGeometry(R, r, 14, 40), c, t); }
  function Co(r, h, c, t) { return part(new T.ConeGeometry(r, h, 24), c, t); }
  function rrShape(w, h, r) {
    var s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function RBg(w, h, d, r) {
    var b = Math.min(r * 0.7, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002); var g = new T.ExtrudeGeometry(rrShape(w - 2 * b, h - 2 * b, Math.max(0.002, r - b)), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * b) / 2); return g;
  }
  function RB(w, h, d, r, c, t) { return soft(RBg(w, h, d, r), c, t); }
  function Cap(r, len, c, t) { return soft(new T.CapsuleGeometry(r, len, 6, 16), c, t); }
  function Lathe(pts, c, t, mat) { return soft(new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 36), c, t, mat); }
  function Tube(curve, r, c, t, seg) { return soft(new T.TubeGeometry(curve, seg || 40, r, 10, false), c, t); }
  function Ext(points, depth, c, t, holes) {
    var s = new T.Shape(points.map(function (p) { return new T.Vector2(p[0], p[1]); }));
    (holes || []).forEach(function (h) { s.holes.push(new T.Path(h.map(function (p) { return new T.Vector2(p[0], p[1]); }))); });
    var g = new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 2 }); g.translate(0, 0, -depth / 2); return soft(g, c, t);
  }
  function at(o, x, y, z) { o.position.set(x, y, z); return o; }
  function add(p) { for (var i = 1; i < arguments.length; i++) p.add(arguments[i]); return p; }
  function recolor(g, c) { g.userData.m.material = M(c); }
  function frac(x) { return x - Math.floor(x); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function hx(n) { return '#' + n.toString(16).padStart(6, '0'); }
  function canvasTex(w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.anisotropy = 4; draw(x, w, h, 0); tex.needsUpdate = true;
    return { tex: tex, redraw: function (t) { x.clearRect(0, 0, w, h); draw(x, w, h, t); tex.needsUpdate = true; } };
  }
  function plane(w, h, tex, mat) { return new T.Mesh(new T.PlaneGeometry(w, h), mat || new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide })); }
  function label(txt, col, bg, w, h, fs) {
    var ct = canvasTex(256, 96, function (x, W, H) {
      x.fillStyle = bg; x.beginPath(); if (x.roundRect) x.roundRect(6, 6, W - 12, H - 12, 24); else x.rect(6, 6, W - 12, H - 12); x.fill(); x.lineWidth = 6; x.strokeStyle = '#07070d'; x.stroke();
      x.fillStyle = col; var f = fs || 40; do { x.font = '800 ' + f + 'px "Space Grotesk","Inter",sans-serif'; f -= 2; } while (x.measureText(txt).width > W - 44 && f > 12);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 3);
    });
    var s = new T.Sprite(new T.SpriteMaterial({ map: ct.tex, transparent: true, depthTest: false })); s.scale.set(w, h, 1); s.renderOrder = 10; s.userData.sx = w; s.userData.sy = h; return s;
  }
  var TOP = 0.4;
  var shadowTex = canvasTex(64, 64, function (x, w, h) { var g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  function shadow(x, z, r) { var m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: shadowTex.tex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, TOP + 0.012, z); return m; }
  function slab(w, d) { var g = new T.Group(); add(g, at(RB(w, 0.22, d, 0.2, 0x0b0b12, 0.05), 0, 0.11, 0), at(RB(w, 0.22, d, 0.2, 0xffffff, 0.05), 0, 0.29, 0)); return g; }
  function gear(r, teeth, th, body) {
    var g = new T.Group(); g.add(Cy(r, r, th, body, 0.04, 32));
    for (var i = 0; i < teeth; i++) { var a = i / teeth * TAU, tb = B(r * 0.42, th, r * 0.34, body, 0.035); tb.position.set(Math.cos(a) * r * 1.08, 0, Math.sin(a) * r * 1.08); tb.rotation.y = -a; g.add(tb); }
    g.add(Cy(r * 0.38, r * 0.38, th + 0.02, 0x07070d, 0.02, 24)); return g;
  }
  function limb(m, a, b) { var d = new T.Vector3().subVectors(b, a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }

  var W = 0xffffff, K = 0x0b0b12, GR = 0xaebfc7, LIME = 0xd8f200, RED = 0xff2d55, ORG = 0xff7a45, AMB = 0xffb020, GRN = 0x34d399, SKY = 0x38bdf8, VIO = 0x8b87f5, LEAF = 0x7ccf3a, SOIL = 0x8a5a3c, CREAM = 0xf3ecd8, PINK = 0xffc2cc;

  /* ---------------------------------------------------------------- 3D block letters */
  var GL = {
    L: { w: 2.2, p: [[0, 0], [2.2, 0], [2.2, 0.85], [0.9, 0.85], [0.9, 3.6], [0, 3.6]] },
    Y: { w: 2.6, p: [[0, 3.6], [1, 3.6], [1.3, 2.55], [1.6, 3.6], [2.6, 3.6], [1.75, 1.85], [1.75, 0], [0.85, 0], [0.85, 1.85]] },
    R: { w: 2.7, p: [[0, 0], [0.9, 0], [0.9, 1.35], [1.25, 1.35], [1.75, 0], [2.75, 0], [2.15, 1.5], [2.5, 1.8], [2.6, 2.6], [2.3, 3.3], [1.7, 3.6], [0, 3.6]], h: [[0.9, 2.3], [1.55, 2.3], [1.7, 2.5], [1.7, 2.75], [1.55, 2.95], [0.9, 2.95]] },
    A: { w: 3.0, p: [[0, 0], [1, 0], [1.2, 0.85], [1.8, 0.85], [2, 0], [3, 0], [1.95, 3.6], [1.05, 3.6]], h: [[1.32, 1.7], [1.68, 1.7], [1.5, 2.6]] }
  };
  function letters(str, scale, depth, colors, outline) {
    var g = new T.Group(), total = 0; str.split('').forEach(function (c) { total += GL[c].w * scale + 0.35 * scale; }); total -= 0.35 * scale; var x = -total / 2;
    str.split('').forEach(function (c, i) {
      var d = GL[c], sc = function (p) { return [p[0] * scale, p[1] * scale]; }, m = Ext(d.p.map(sc), depth, colors[i % colors.length], outline, d.h ? [d.h.map(sc)] : null);
      m.position.set(x, 0, 0); g.add(m); x += d.w * scale + 0.35 * scale;
    }); return g;
  }

  /* ================================================================ 1. LaYRA  (agriculture LLM) */
  function sceneLayra() {
    var root = new T.Group(); root.add(slab(6.4, 4.5));
    var field = new T.Group(); at(field, 1.2, TOP, -1.45); var wheats = [], r, c, e;
    for (r = 0; r < 3; r++) {
      field.add(at(RB(3.1, 0.16, 0.5, 0.07, SOIL, 0.035), 0, 0.08, r * 0.62 - 0.1));
      for (c = 0; c < 6; c++) {
        var w = new T.Group(); w.position.set(-1.2 + c * 0.48, 0.16, r * 0.62 - 0.1); w.add(at(Cy(0.022, 0.03, 0.62, LEAF, 0.025, 8), 0, 0.31, 0));
        for (e = 0; e < 4; e++) { var ear = S(0.075, AMB, 0.022); ear.scale.set(0.8, 1.7, 0.8); ear.position.set((e % 2 ? 1 : -1) * 0.045, 0.7 + e * 0.1, 0); w.add(ear); }
        var lf = S(0.17, LEAF, 0.02); lf.scale.set(1.4, 0.22, 0.5); lf.position.set(0.12, 0.28, 0); lf.rotation.z = 0.5; w.add(lf);
        w.userData.ph = c * 0.7 + r; field.add(w); wheats.push(w);
      }
    }
    root.add(field);
    var tr = new T.Group(), body = new T.Group(); tr.add(body);
    add(body, at(RB(1.5, 0.5, 0.78, 0.18, RED, 0.04), 0, 0.62, 0), at(RB(0.7, 0.42, 0.62, 0.14, 0xe01a43, 0.035), 0.5, 0.58, 0), at(RB(0.72, 0.78, 0.7, 0.14, W, 0.04), -0.32, 1.12, 0), at(Cy(0.05, 0.05, 0.5, K, 0.02, 10), 0.72, 1.0, 0.18));
    var glass = new T.Mesh(new T.PlaneGeometry(0.5, 0.42), new T.MeshBasicMaterial({ color: 0x9be7ff })); glass.position.set(-0.32, 1.17, 0.365); body.add(glass); var glass2 = glass.clone(); glass2.position.z = -0.365; body.add(glass2);
    var wheels = []; [[-0.55, 0.46, 0.5, 0.5], [-0.55, 0.46, -0.5, 0.5], [0.6, 0.3, 0.46, 0.3], [0.6, 0.3, -0.46, 0.3]].forEach(function (q) {
      var wg = new T.Group(), tire = Cy(q[3], q[3], 0.28, 0x15151c, 0.04, 28); tire.rotation.x = Math.PI / 2; var hub = Cy(q[3] * 0.5, q[3] * 0.5, 0.3, AMB, 0.03, 18); hub.rotation.x = Math.PI / 2;
      add(wg, tire, hub); wg.position.set(q[0], q[1], q[2]); body.add(wg); wheels.push(wg);
    });
    root.add(tr); var shT = shadow(0, -0.15, 1.2); root.add(shT);
    var brainTex = canvasTex(512, 256, function (x, w, h) {
      x.fillStyle = '#ff5c7a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 5; x.fillStyle = '#fff'; var seed = 9; function rr() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 16; i++) { var px = rr() * w, py = 30 + rr() * (h - 60), qx = px + (rr() - 0.5) * 120, qy = py + (rr() - 0.5) * 70; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo((px + qx) / 2, py - 30 + rr() * 60, qx, qy); x.stroke(); x.beginPath(); x.arc(px, py, 9, 0, TAU); x.fill(); x.beginPath(); x.arc(qx, qy, 9, 0, TAU); x.fill(); }
    });
    var brain = new T.Group(); at(brain, -1.85, TOP + 1.9, -0.7);
    [-0.34, 0.34].forEach(function (px) { var hs = soft(new T.SphereGeometry(0.62, 32, 24), 0, 0.045, MT(brainTex.tex)); hs.position.set(px, 0, 0); hs.scale.set(1.1, 0.96, 1.3); brain.add(hs); });
    brain.add(at(Cy(0.14, 0.18, 0.35, PINK, 0.035, 14), 0, -0.55, 0.15)); root.add(brain);
    root.add(at(Cy(0.62, 0.82, 0.8, K, 0.04, 30), -1.85, TOP + 0.4, -0.7), shadow(-1.85, -0.7, 1.15));
    var stg = ['DAPT', 'SFT', 'DPO'].map(function (n) { var s = label(n, '#07070d', '#ffffff', 0.95, 0.36, 34); root.add(s); return s; });
    var lt = letters('LYRA', 0.25, 0.5, [LIME, RED, LIME, RED], 0.04); at(lt, -0.9, TOP, 1.55); root.add(lt);
    var gA = gear(0.38, 8, 0.18, GR); at(gA, 2.55, TOP + 0.5, 1.5); gA.rotation.x = Math.PI / 2; root.add(gA);
    return { root: root, update: function (t) {
      wheats.forEach(function (wh) { wh.rotation.z = Math.sin(t * 1.8 + wh.userData.ph) * 0.07; });
      var s = Math.sin(t * 0.55), dir = Math.cos(t * 0.55) >= 0 ? 1 : -1; tr.position.set(1.7 + s * 0.8, TOP, -0.15); tr.rotation.y = dir > 0 ? 0 : Math.PI; body.position.y = Math.sin(t * 14) * 0.012; shT.position.x = tr.position.x;
      wheels.forEach(function (wh) { wh.rotation.z -= 0.06 * dir; });
      brain.position.y = TOP + 1.9 + Math.sin(t * 1.7) * 0.1; brain.rotation.y = t * 0.6; var act = Math.floor(frac(t / 6) * 3);
      stg.forEach(function (sp, i) { var a = t * 0.9 + i * TAU / 3; sp.position.set(-1.85 + Math.cos(a) * 1.3, TOP + 2.25 + Math.sin(t * 2 + i) * 0.06, -0.7 + Math.sin(a) * 1.3); var k = i === act ? 1.25 : 1; sp.scale.set(sp.userData.sx * k, sp.userData.sy * k, 1); });
      gA.rotation.y = t * 0.9;
    } };
  }

  /* ================================================================ 2. TravelMind */
  function sceneTravel() {
    var root = new T.Group(); root.add(slab(6.4, 4.5)); var i, GX = -2.0, GZ = -1.3, GY = TOP + 2.0;
    /* ---- globe with continents on a stand ---- */
    function blob(x, cx, cy, r, sd) { x.beginPath(); for (var k = 0; k <= 12; k++) { var a = k / 12 * TAU, rr = r * (0.72 + 0.38 * Math.sin(sd + k * 2.1) * Math.cos(sd * 1.3 + k)); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr * 0.85); } x.closePath(); x.fill(); }
    var gt = canvasTex(512, 256, function (x, w, h) {
      x.fillStyle = '#1b9be0'; x.fillRect(0, 0, w, h); x.fillStyle = '#34b4f2'; for (var k = 0; k < 6; k++) x.fillRect(0, 20 + k * 40, w, 6);
      x.fillStyle = '#4fae2a'; [[90, 90, 46, 1], [140, 170, 28, 2], [250, 80, 38, 3], [275, 150, 34, 4], [370, 90, 48, 5], [420, 170, 26, 6], [200, 40, 18, 7], [470, 60, 20, 8]].forEach(function (b) { blob(x, b[0], b[1], b[2], b[3]); });
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14);
    });
    var globe = soft(new T.SphereGeometry(1.08, 40, 28), 0, 0.05, MT(gt.tex)); at(globe, GX, GY, GZ); globe.rotation.z = 0.4; root.add(globe);
    add(root, at(Lathe([[0.001, 0], [0.75, 0], [0.75, 0.1], [0.4, 0.2], [0.18, 0.7], [0.001, 0.7]], 0x2b2f3a, 0.04), GX, TOP, GZ), at(Cy(0.09, 0.09, 0.5, K, 0.02, 12), GX, TOP + 0.95, GZ), shadow(GX, GZ, 1.3));
    var orbit = new T.Group(); at(orbit, GX, GY, GZ); orbit.rotation.set(0.2, 0, -0.5); root.add(orbit);
    var rg = To(1.75, 0.025, K, 0.01); rg.rotation.x = Math.PI / 2; orbit.add(rg);
    var plane_ = new T.Group(), pl = new T.Group(); orbit.add(plane_); plane_.add(pl); pl.rotation.y = Math.PI / 2;
    var fus = Cap(0.16, 0.7, W, 0.03); fus.rotation.z = Math.PI / 2; var nose = S(0.15, RED, 0.03); nose.position.x = 0.55; nose.scale.set(1.3, 1, 1);
    var wp = [[0.2, 0], [-0.25, 0.95], [-0.38, 0.95], [-0.14, 0]], wing = Ext(wp, 0.06, GR, 0.025); wing.rotation.x = Math.PI / 2; var wing2 = Ext(wp, 0.06, GR, 0.025); wing2.rotation.x = -Math.PI / 2;
    var tail = Ext([[0, 0], [-0.25, 0.42], [-0.38, 0.42], [-0.25, 0]], 0.05, RED, 0.02); tail.position.set(-0.4, 0.12, 0); var tw1 = B(0.22, 0.04, 0.55, W, 0.02); tw1.position.set(-0.48, 0.12, 0);
    add(pl, fus, nose, wing, wing2, tail, tw1); plane_.scale.setScalar(1.3);
    var trail = []; for (i = 0; i < 12; i++) { var d = S(0.06 * (1 - i / 14), W, 0.012); orbit.add(d); trail.push(d); }
    var pin = new T.Group(), pc = Co(0.2, 0.55, RED, 0.04); pc.rotation.x = Math.PI; pc.position.y = 0.3; var ph = S(0.25, RED, 0.04); ph.position.y = 0.7; var pd = S(0.1, W, 0.02); pd.position.set(0, 0.72, 0.2); add(pin, pc, ph, pd); at(pin, GX, TOP + 3.55, GZ); root.add(pin);
    /* ---- suitcase being packed ---- */
    var CASE = new T.Vector3(1.55, TOP, 1.1), sc = new T.Group(); at(sc, CASE.x, CASE.y, CASE.z); sc.rotation.y = Math.PI / 4;
    add(sc, at(RB(1.5, 0.34, 1.05, 0.12, ORG, 0.045), 0, 0.17, 0), at(RB(1.3, 0.05, 0.85, 0.03, 0x3b2a22, 0.01), 0, 0.34, 0), at(RB(0.12, 0.34, 1.07, 0.04, K, 0.02), -0.42, 0.17, 0), at(RB(0.12, 0.34, 1.07, 0.04, K, 0.02), 0.42, 0.17, 0));
    [[-0.32, 0.4, 0.1, SKY, 0.3], [0.25, 0.4, -0.12, W, 0.2], [0.0, 0.48, 0.14, RED, 0.2], [0.3, 0.48, 0.2, AMB, -0.3]].forEach(function (q) { var cl = RB(0.55, 0.1, 0.4, 0.04, q[3], 0.03); cl.position.set(q[0], q[1], q[2]); cl.rotation.y = q[4]; sc.add(cl); });
    var lid = new T.Group(); lid.position.set(0, 0.34, -0.52); sc.add(lid); lid.add(at(RB(1.5, 0.1, 1.05, 0.1, ORG, 0.045), 0, 0.05, 0.52));
    var stk = canvasTex(128, 128, function (x) { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 52, 0, TAU); x.fill(); x.lineWidth = 7; x.strokeStyle = '#07070d'; x.stroke(); x.fillStyle = '#38bdf8'; x.beginPath(); x.arc(64, 64, 30, 0, TAU); x.fill(); x.fillStyle = '#7ccf3a'; x.fillRect(50, 50, 24, 16); });
    var stp = plane(0.55, 0.55, stk.tex); stp.rotation.x = Math.PI / 2; stp.position.set(0, 0.115, 0.52); lid.add(stp);
    root.add(sc, shadow(CASE.x, CASE.z, 1.4));
    function person(skin, top, bottom, hairC, dress, sh) {
      var g = new T.Group();
      if (dress) { g.add(at(Lathe([[0.001, 0.42], [0.42, 0.48], [0.36, 0.6], [0.2, 1.12], [0.001, 1.12]], top, 0.04), 0, 0, 0)); g.add(at(Cy(0.07, 0.07, 0.45, skin, 0.03, 10), -0.1, 0.22, 0), at(Cy(0.07, 0.07, 0.45, skin, 0.03, 10), 0.1, 0.22, 0)); }
      else { g.add(at(Cy(0.1, 0.1, 0.8, bottom, 0.035, 12), -0.12, 0.4, 0), at(Cy(0.1, 0.1, 0.8, bottom, 0.035, 12), 0.12, 0.4, 0), at(RB(0.56, 0.7, 0.32, 0.15, top, 0.04), 0, 1.15, 0)); }
      g.add(at(S(0.075, K, 0.02), -0.12, 0.04, 0.06), at(S(0.075, K, 0.02), 0.12, 0.04, 0.06));
      var head = new T.Group(); head.position.y = dress ? 1.48 : 1.72; g.add(head); head.add(S(0.22, skin, 0.035));
      var hair = S(0.24, hairC, 0.035); hair.scale.set(1, dress ? 1.15 : 0.8, 1); hair.position.set(0, dress ? 0.0 : 0.08, -0.05); head.add(hair);
      if (dress) { var pt = Cap(0.07, 0.3, hairC, 0.025); pt.position.set(0, -0.2, -0.22); pt.rotation.x = 0.4; head.add(pt); }
      head.add(at(S(0.03, K, 0.01), -0.08, 0.0, 0.2), at(S(0.03, K, 0.01), 0.08, 0.0, 0.2));
      var smile = new T.Mesh(new T.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), M(K)); smile.position.set(0, -0.07, 0.205); smile.rotation.z = Math.PI; head.add(smile);
      var shL = new T.Vector3(-0.32, dress ? 1.3 : 1.42, 0), shR = new T.Vector3(0.32, dress ? 1.3 : 1.42, 0), aL = Cy(0.06, 0.06, 1, dress ? skin : top, 0.03, 10), aR = Cy(0.06, 0.06, 1, dress ? skin : top, 0.03, 10), hL = S(0.085, skin, 0.025), hR = S(0.085, skin, 0.025);
      g.add(aL, aR, hL, hR);
      return { g: g, update: function (t, ph) {
        var k = 0.5 + 0.5 * Math.sin(t * 2.2 + ph), kb = 0.5 + 0.5 * Math.sin(t * 2.2 + ph + 1.6);
        var pL = new T.Vector3(-0.42 + 0.2 * k, 0.95 + 0.4 * k, 0.15 + 0.7 * k), pR = new T.Vector3(0.42 - 0.2 * kb, 0.95 + 0.4 * kb, 0.15 + 0.7 * kb);
        hL.position.copy(pL); hR.position.copy(pR); limb(aL, shL, pL); limb(aR, shR, pR); head.rotation.x = 0.12 + 0.1 * Math.sin(t * 2.2 + ph); head.rotation.y = sh * 0.2 * Math.sin(t * 1.1 + ph);
      } };
    }
    var man = person(0xf2c9a0, SKY, 0x2b3a67, 0x2a1b14, false, 1), woman = person(0xf6d2b0, RED, 0, 0x3a1d12, true, -1);
    var MP = new T.Vector3(CASE.x - 0.78, TOP, CASE.z + 0.78), WP = new T.Vector3(CASE.x + 0.78, TOP, CASE.z - 0.78);
    at(man.g, MP.x, TOP, MP.z); man.g.rotation.y = 3 * Math.PI / 4 - 0.55; at(woman.g, WP.x, TOP, WP.z); woman.g.rotation.y = -Math.PI / 4 + 0.55;
    man.g.scale.setScalar(0.72); woman.g.scale.setScalar(0.72); root.add(man.g, woman.g, shadow(MP.x, MP.z, 0.55), shadow(WP.x, WP.z, 0.55));
    var flyers = [RED, SKY, AMB, GRN].map(function (c, k) { var it = RB(0.42, 0.1, 0.32, 0.05, c, 0.03); root.add(it); return { m: it, src: new T.Vector3(k % 2 ? WP.x : MP.x, TOP + 0.9, k % 2 ? WP.z : MP.z), k: k }; });
    /* ---- hotel, coins, palm, sun ---- */
    var hotel = new T.Group(); at(hotel, -2.65, TOP, 0.95); add(hotel, at(RB(1.0, 1.9, 1.0, 0.1, W, 0.045), 0, 0.95, 0), at(RB(1.12, 0.16, 1.12, 0.06, RED, 0.04), 0, 1.97, 0), at(RB(0.5, 0.12, 0.45, 0.05, RED, 0.03), 0, 0.45, 0.62));
    var wt = canvasTex(128, 256, function (x, w, h, t) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (var r = 0; r < 6; r++) for (var c = 0; c < 3; c++) { x.fillStyle = (r * 3 + c + Math.floor(t * 2)) % 5 === 0 ? '#ffb020' : '#38bdf8'; x.fillRect(14 + c * 38, 14 + r * 38, 26, 26); x.strokeStyle = '#07070d'; x.lineWidth = 3; x.strokeRect(14 + c * 38, 14 + r * 38, 26, 26); } });
    var wp1 = plane(0.92, 1.55, wt.tex); wp1.position.set(0, 1.15, 0.51); var wp2 = plane(0.92, 1.55, wt.tex); wp2.position.set(0.51, 1.15, 0); wp2.rotation.y = Math.PI / 2; add(hotel, wp1, wp2); root.add(hotel, shadow(-2.65, 0.95, 1.3));
    var palm = new T.Group(); at(palm, 2.75, TOP, -0.9); palm.add(Tube(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(0.1, 0.6, 0), new T.Vector3(0.08, 1.2, 0), new T.Vector3(-0.05, 1.7, 0)]), 0.09, SOIL, 0.035));
    var fronds = []; for (i = 0; i < 6; i++) { var fr = S(0.2, LEAF, 0.03), a = i / 6 * TAU; fr.scale.set(2.6, 0.14, 0.8); fr.position.set(-0.05 + Math.cos(a) * 0.5, 1.65, Math.sin(a) * 0.5); fr.rotation.y = -a; fr.rotation.z = -0.35; palm.add(fr); fronds.push(fr); } root.add(palm, shadow(2.7, -0.95, 0.9));
    var sun = new T.Group(); at(sun, 2.4, TOP + 3.0, -1.7); sun.add(S(0.4, AMB, 0.04)); for (i = 0; i < 8; i++) { var ry = B(0.08, 0.22, 0.05, AMB, 0.015), a2 = i / 8 * TAU; ry.position.set(Math.cos(a2) * 0.62, Math.sin(a2) * 0.62, 0); ry.rotation.z = a2 - Math.PI / 2; sun.add(ry); } root.add(sun);
    var coins = new T.Group(); at(coins, -0.7, TOP, 1.75); for (i = 0; i < 4; i++) coins.add(at(Cy(0.34, 0.34, 0.1, AMB, 0.03, 30), i === 3 ? 0.05 : 0, 0.07 + i * 0.12, 0));
    var cd = canvasTex(64, 64, function (x) { x.fillStyle = '#07070d'; x.font = '900 52px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 32, 36); }); var cdp = plane(0.4, 0.4, cd.tex); cdp.rotation.x = -Math.PI / 2; cdp.position.set(0.05, 0.57, 0); coins.add(cdp); root.add(coins, shadow(-0.7, 1.75, 0.6));
    var tags = [label('FLIGHTS', '#07070d', '#ffffff', 1.2, 0.44, 38), label('HOTELS', '#07070d', '#ffffff', 1.1, 0.42, 38), label('WEATHER', '#07070d', '#ffffff', 1.3, 0.44, 36), label('CURRENCY', '#07070d', '#ffffff', 1.4, 0.44, 34)];
    tags[0].position.set(-0.6, TOP + 3.9, -2.0); tags[1].position.set(-2.65, TOP + 2.7, 0.95); tags[2].position.set(2.4, TOP + 4.1, -1.7); tags[3].position.set(-0.7, TOP + 1.4, 1.75); tags.forEach(function (s) { root.add(s); });
    return { root: root, update: function (t) {
      globe.rotation.y = t * 0.4; var a = t * 0.85, R = 1.75; plane_.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); plane_.rotation.y = -a; plane_.rotation.z = 0.18;
      trail.forEach(function (d, k) { var b = a - (k + 1) * 0.13; d.position.set(Math.cos(b) * R, 0, Math.sin(b) * R); });
      pin.position.y = TOP + 3.55 + Math.abs(Math.sin(t * 2.2)) * 0.25; wt.redraw(t); sun.rotation.z = t * 0.6; fronds.forEach(function (f, k) { f.rotation.z = -0.35 + Math.sin(t * 2 + k) * 0.08; });
      lid.rotation.x = -1.8 + Math.sin(t * 1.3) * 0.06; man.update(t, 0); woman.update(t, 1.9);
      flyers.forEach(function (f) { var u = frac(t * 0.3 + f.k * 0.25), e = ease(u), dst = new T.Vector3(CASE.x + (f.k % 2 ? 0.2 : -0.2), TOP + 0.55, CASE.z + (f.k % 2 ? -0.2 : 0.2)); f.m.position.set(f.src.x + (dst.x - f.src.x) * e, f.src.y + (dst.y - f.src.y) * e + Math.sin(u * Math.PI) * 0.9, f.src.z + (dst.z - f.src.z) * e); f.m.rotation.set(u * 4, u * 6, 0); f.m.scale.setScalar(u > 0.9 ? Math.max(0.01, (1 - u) * 10) : 1); });
      var act = Math.floor(t) % 4; tags.forEach(function (s, k) { var q = k === act ? 1.2 : 1; s.scale.set(s.userData.sx * q, s.userData.sy * q, 1); });
    } };
  }

  /* ================================================================ 3. JobFlow  (agent that hunts jobs) */
  function sceneJob() {
    var root = new T.Group(); root.add(slab(6.4, 4.5)); var i;
    var lap = new T.Group(); at(lap, 0.7, TOP, 0.3); lap.add(at(RB(2.5, 0.14, 1.7, 0.08, K, 0.04), 0, 0.07, 0));
    var kb = canvasTex(256, 160, function (x, w, h) { x.fillStyle = '#e8eef2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#07070d'; x.lineWidth = 3; for (var r = 0; r < 4; r++) for (var c = 0; c < 10; c++) x.strokeRect(10 + c * 24, 12 + r * 26, 20, 20); x.fillStyle = '#d8f200'; x.fillRect(80, 118, 96, 16); });
    var kbp = plane(2.1, 1.2, kb.tex); kbp.rotation.x = -Math.PI / 2; kbp.position.set(0, 0.16, 0.15); lap.add(kbp);
    var scr = new T.Group(); scr.position.set(0, 0.14, -0.78); scr.rotation.x = -0.3; lap.add(scr); scr.add(at(RB(2.5, 1.65, 0.1, 0.1, K, 0.04), 0, 0.82, 0));
    var st = canvasTex(320, 200, function (x, w, h, t) {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8f200'; x.fillRect(0, 0, w, 28); x.fillStyle = '#07070d'; x.font = '800 15px "JetBrains Mono",monospace'; x.fillText('/jobhunt', 10, 19);
      var nm = ['LinkedIn', 'Naukri', 'Wellfound', 'Foundit', 'Instahyre'], n = Math.floor(t * 1.2) % 7;
      for (var k = 0; k < 5; k++) { var y = 40 + k * 31, on = k < n; x.fillStyle = on ? '#e9ffb0' : '#f2f4f6'; x.fillRect(12, y, w - 24, 25); x.strokeStyle = '#07070d'; x.lineWidth = 2.5; x.strokeRect(12, y, w - 24, 25); x.fillStyle = '#07070d'; x.font = '700 14px Inter,sans-serif'; x.fillText(nm[k], 22, y + 18); if (on) { x.fillStyle = '#16a34a'; x.font = '900 18px sans-serif'; x.fillText('✓', w - 44, y + 20); } }
    });
    var sp = plane(2.3, 1.48, st.tex); sp.position.set(0, 0.82, 0.06); scr.add(sp); root.add(lap, shadow(0.7, 0.3, 1.7));
    var rb = new T.Group(); at(rb, -1.55, TOP, 0.2); rb.rotation.y = 0.5;
    add(rb, at(RB(1.15, 1.05, 0.8, 0.28, W, 0.045), 0, 0.95, 0), at(RB(0.55, 0.4, 0.06, 0.1, LIME, 0.025), 0, 0.95, 0.4), at(RB(0.32, 0.5, 0.36, 0.12, GR, 0.035), -0.3, 0.3, 0), at(RB(0.32, 0.5, 0.36, 0.12, GR, 0.035), 0.3, 0.3, 0), at(RB(0.4, 0.18, 0.5, 0.08, K, 0.03), -0.3, 0.06, 0.08), at(RB(0.4, 0.18, 0.5, 0.08, K, 0.03), 0.3, 0.06, 0.08));
    var head = new T.Group(); head.position.y = 2.1; add(head, RB(1.3, 0.95, 0.95, 0.3, W, 0.045), at(RB(0.16, 0.45, 0.45, 0.07, GR, 0.03), -0.72, 0, 0), at(RB(0.16, 0.45, 0.45, 0.07, GR, 0.03), 0.72, 0, 0), at(Cy(0.04, 0.04, 0.4, K, 0.02, 10), 0, 0.66, 0), at(S(0.13, RED, 0.03), 0, 0.92, 0));
    var ft = canvasTex(256, 160, function (x, w, h, t) { x.fillStyle = '#07070d'; x.fillRect(0, 0, w, h); var bl = frac(t / 3.2) > 0.94; x.fillStyle = '#d8f200'; if (bl) { x.fillRect(60, 66, 40, 8); x.fillRect(156, 66, 40, 8); } else { x.fillRect(62, 44, 36, 46); x.fillRect(158, 44, 36, 46); } x.fillRect(96, 114, 64, 8); x.fillRect(78, 104, 18, 8); x.fillRect(160, 104, 18, 8); });
    var fp = plane(1.1, 0.7, ft.tex); fp.position.set(0, -0.02, 0.485); head.add(fp); rb.add(head);
    var shL = new T.Vector3(-0.72, 1.2, 0.1), shR = new T.Vector3(0.72, 1.2, 0.1), armL = Cy(0.1, 0.1, 1, W, 0.03, 12), armR = Cy(0.1, 0.1, 1, W, 0.03, 12), hdL = S(0.17, LIME, 0.03), hdR = S(0.17, LIME, 0.03); rb.add(armL, armR, hdL, hdR); root.add(rb, shadow(-1.55, 0.2, 1.1));
    var cards = [], colz = [RED, ORG, AMB, GRN, SKY];
    colz.forEach(function (col) { var c = new T.Group(); var ct = canvasTex(128, 88, function (x, w) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, 88); x.fillStyle = hx(col); x.fillRect(0, 0, w, 22); x.fillStyle = '#aebfc7'; x.fillRect(12, 34, 80, 8); x.fillRect(12, 52, 60, 8); x.fillStyle = '#07070d'; x.fillRect(12, 68, 44, 8); }); var cp = plane(0.76, 0.52, ct.tex); cp.position.z = 0.04; var cp2 = plane(0.76, 0.52, ct.tex); cp2.position.z = -0.04; cp2.rotation.y = Math.PI; add(c, RB(0.8, 0.56, 0.05, 0.08, W, 0.03), cp, cp2); root.add(c); cards.push(c); });
    var tabs = ['LinkedIn', 'Naukri', 'Wellfound', 'Foundit', 'Instahyre'].map(function (s, k) { var l = label(s, '#07070d', '#ffffff', 1.05, 0.38, 32); l.position.set(-2.85, TOP + 0.45 + k * 0.42, -1.95); root.add(l); return l; });
    var sh = new T.Group(); at(sh, 2.25, TOP, 1.2); sh.rotation.y = -0.25; sh.add(at(RB(1.9, 0.14, 1.5, 0.08, GRN, 0.04), 0, 0.07, 0));
    var xt = canvasTex(256, 200, function (x, w, h, t) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#16a34a'; x.fillRect(0, 0, w, 34); x.fillStyle = '#fff'; x.font = '800 20px "JetBrains Mono",monospace'; x.fillText('JobTracker.xlsx', 10, 24); var n = 1 + Math.floor(t * 1.2) % 6; for (var r = 0; r < 6; r++) { x.strokeStyle = '#07070d'; x.lineWidth = 2; x.strokeRect(0, 34 + r * 28, w, 28); if (r < n) { x.fillStyle = '#ff2d55'; x.fillRect(10, 42 + r * 28, 70, 12); x.fillStyle = '#aebfc7'; x.fillRect(100, 42 + r * 28, 110, 12); } } });
    var xp = plane(1.75, 1.35, xt.tex); xp.rotation.x = -Math.PI / 2; xp.position.y = 0.16; sh.add(xp); root.add(sh, shadow(2.25, 1.2, 1.3));
    var env = new T.Group(); at(env, 2.45, TOP + 1.7, -0.2); env.add(RB(0.9, 0.62, 0.1, 0.07, W, 0.03)); var envT = canvasTex(128, 96, function (x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#07070d'; x.lineWidth = 6; x.beginPath(); x.moveTo(6, 8); x.lineTo(64, 56); x.lineTo(122, 8); x.stroke(); x.fillStyle = '#ff2d55'; x.font = '900 42px sans-serif'; x.textAlign = 'center'; x.fillText('@', 64, 84); }); var ep = plane(0.84, 0.56, envT.tex); ep.position.z = 0.07; env.add(ep); root.add(env);
    var tag = label('CLAUDE CODE', '#07070d', '#d8f200', 1.9, 0.5, 34); tag.position.set(-1.55, TOP + 3.75, 0.2); root.add(tag);
    var A0 = new T.Vector3(0.7, TOP + 1.3, 0.3), B0 = new T.Vector3(2.25, TOP + 0.4, 1.2);
    return { root: root, update: function (t) {
      head.rotation.y = Math.sin(t * 0.9) * 0.2; head.position.y = 2.1 + Math.sin(t * 2) * 0.04; ft.redraw(t); st.redraw(t); xt.redraw(t);
      var ty = Math.sin(t * 14) * 0.05, ty2 = Math.sin(t * 14 + 2) * 0.05, kL = new T.Vector3(0.1, 0.5 + ty, 1.05), kR = new T.Vector3(0.62, 0.5 + ty2, 1.15); hdL.position.copy(kL); hdR.position.copy(kR); limb(armL, shL, kL); limb(armR, shR, kR);
      cards.forEach(function (c, k) { var u = frac(t * 0.22 + k * 0.2), a, b, q;
        if (u < 0.5) { q = ease(u / 0.5); a = tabs[k].position; b = A0; c.position.set(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + Math.sin(q * Math.PI) * 0.9, a.z + (b.z - a.z) * q); }
        else { q = ease((u - 0.5) / 0.5); a = A0; b = B0; c.position.set(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + Math.sin(q * Math.PI) * 0.7, a.z + (b.z - a.z) * q); }
        c.rotation.y = u * 5; c.scale.setScalar(u > 0.92 ? Math.max(0.01, (1 - u) * 12) : (u < 0.04 ? Math.max(0.01, u * 25) : 1)); });
      env.rotation.y = t * 1.3; env.position.y = TOP + 1.7 + Math.sin(t * 2) * 0.1;
    } };
  }

  /* ================================================================ 4. Fact-Checking  (truth layer) */
  function sceneFact() {
    var root = new T.Group(); root.add(slab(6.4, 4.5));
    var doc = new T.Group(); at(doc, -1.6, TOP + 1.75, -0.7); doc.rotation.y = 0.15; doc.add(RB(2.5, 3.3, 0.16, 0.14, W, 0.05));
    var dt = canvasTex(320, 420, function (x, w, h, t) {
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#07070d'; x.font = '800 26px "Space Grotesk",sans-serif'; x.fillText('REPORT.PDF', 24, 44); x.fillStyle = '#aebfc7'; x.fillRect(24, 62, 120, 8);
      var sc = frac(t / 6), cols = ['#34d399', '#ffb020', '#ff4d6a'];
      for (var i = 0; i < 10; i++) { var y = 100 + i * 30, claim = i % 3 === 1, seen = (y / h) < sc * 1.1; x.fillStyle = '#d4dde2'; x.fillRect(24, y, 270 - (i % 4) * 34, 10); if (claim) { x.fillStyle = seen ? cols[(i / 3 | 0) % 3] : '#eef1f3'; x.globalAlpha = seen ? 0.6 : 1; x.fillRect(24, y - 6, 272, 22); x.globalAlpha = 1; x.strokeStyle = '#07070d'; x.lineWidth = 2.5; x.strokeRect(24, y - 6, 272, 22); } }
      x.fillStyle = '#d8f200'; x.fillRect(0, sc * 400, w, 5);
    });
    var dp = plane(2.34, 3.08, dt.tex); dp.position.z = 0.09; doc.add(dp); root.add(doc, shadow(-1.6, -0.55, 1.5));
    var mag = new T.Group(), lens = new T.Mesh(new T.CircleGeometry(0.48, 32), new T.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: 0.4 })), hd = Cap(0.09, 0.7, RED, 0.035); hd.position.set(0.55, -0.58, 0); hd.rotation.z = Math.PI / 4; add(mag, To(0.52, 0.1, K, 0.03), lens, hd); root.add(mag);
    var bal = new T.Group(); at(bal, 1.55, TOP, -0.2); add(bal, at(Cy(0.6, 0.75, 0.2, K, 0.04, 28), 0, 0.1, 0), at(Cy(0.09, 0.12, 2.1, GR, 0.035, 14), 0, 1.15, 0), at(S(0.2, AMB, 0.035), 0, 2.2, 0));
    var beam = new T.Group(); beam.position.y = 2.2; beam.add(RB(2.7, 0.14, 0.16, 0.06, W, 0.035)); bal.add(beam);
    var pans = [-1.25, 1.25].map(function (x) { var pn = new T.Group(); pn.position.x = x; add(pn, at(Cy(0.015, 0.015, 0.9, K, 0.0, 6), -0.28, -0.45, 0), at(Cy(0.015, 0.015, 0.9, K, 0.0, 6), 0.28, -0.45, 0), at(Lathe([[0.001, 0], [0.55, 0.0], [0.58, 0.08], [0.4, 0.14], [0.001, 0.14]], W, 0.035), 0, -0.92, 0)); beam.add(pn); return pn; });
    var tokBad = Cy(0.3, 0.3, 0.1, 0xff4d6a, 0.03, 30), tokGood = Cy(0.3, 0.3, 0.1, GRN, 0.03, 30); tokBad.rotation.x = tokGood.rotation.x = Math.PI / 2; tokBad.position.set(0, -0.58, 0); tokGood.position.set(0, -0.58, 0); pans[0].add(tokBad); pans[1].add(tokGood);
    function sym(s) { var ct = canvasTex(64, 64, function (x) { x.fillStyle = '#fff'; x.font = '900 48px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 32, 36); }); var p = plane(0.4, 0.4, ct.tex); p.position.set(0, -0.58, 0.07); return p; }
    pans[0].add(sym('✕')); pans[1].add(sym('✓')); root.add(bal, shadow(1.55, -0.2, 1.3));
    var stamp = new T.Group(); add(stamp, Cy(0.34, 0.34, 0.16, 0xff4d6a, 0.04, 28), at(Cy(0.12, 0.14, 0.5, K, 0.03, 14), 0, 0.33, 0), at(S(0.2, K, 0.03), 0, 0.64, 0)); root.add(stamp);
    var pad = RB(1.5, 0.1, 0.95, 0.06, W, 0.03); at(pad, 0.35, TOP + 0.04, 1.45); pad.rotation.y = 0.25; root.add(pad);
    var mark = canvasTex(256, 128, function (x, w, h) { x.lineWidth = 10; x.strokeStyle = 'rgba(255,77,106,0.95)'; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = 'rgba(255,77,106,0.95)'; x.font = '900 64px "Space Grotesk",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FALSE', w / 2, h / 2 + 4); });
    var mp = plane(1.3, 0.65, mark.tex); mp.rotation.x = -Math.PI / 2; mp.rotation.z = 0.25; mp.position.set(0.35, TOP + 0.11, 1.45); mp.visible = false; root.add(mp);
    var web = new T.Group(); at(web, 0.2, TOP + 3.5, 0.9); web.add(S(0.5, SKY, 0.04)); var r1 = To(0.74, 0.035, K, 0.01); r1.rotation.x = Math.PI / 2; web.add(r1, To(0.74, 0.035, K, 0.01)); root.add(web);
    var tag = label('LIVE WEB CHECK', '#07070d', '#ffffff', 1.9, 0.48, 30); tag.position.set(0.2, TOP + 4.3, 0.9); root.add(tag);
    return { root: root, update: function (t) {
      dt.redraw(t); var sc = frac(t / 6); mag.position.set(doc.position.x + Math.sin(t * 1.7) * 0.7, doc.position.y + 1.2 - sc * 2.4, doc.position.z + 0.7); mag.rotation.z = Math.sin(t * 1.7) * 0.15;
      beam.rotation.z = 0.22 * Math.sin(Math.min(1, sc * 1.4) * Math.PI * 0.5); pans.forEach(function (p) { p.rotation.z = -beam.rotation.z; });
      var c = frac(t / 3), down = c < 0.18 ? ease(c / 0.18) : (c < 0.34 ? 1 : 1 - ease((c - 0.34) / 0.2)); stamp.position.set(0.35, TOP + 0.95 - down * 0.78, 1.45); mp.visible = c > 0.18 && c < 0.9; mp.material.opacity = c > 0.7 ? (0.9 - c) / 0.2 : 1; web.rotation.y = t * 0.8; web.position.y = TOP + 3.5 + Math.sin(t * 1.5) * 0.1;
    } };
  }

  /* ================================================================ 5. Churn  (customers on a conveyor + XGBoost scanner) */
  function sceneChurn() {
    var root = new T.Group(); root.add(slab(6.6, 4.5)); var i;
    var belt = new T.Group(); at(belt, 0, TOP, 0.9); add(belt, at(RB(6.0, 0.3, 1.15, 0.12, 0x23232e, 0.04), 0, 0.2, 0), at(RB(6.0, 0.06, 0.95, 0.03, 0x3a3a48, 0.02), 0, 0.37, 0)); for (i = 0; i < 12; i++) belt.add(at(B(0.05, 0.02, 0.95, 0x55556a, 0.0), -2.8 + i * 0.5, 0.41, 0)); root.add(belt);
    var rollers = [-3.0, 3.0].map(function (x) { var r = Cy(0.2, 0.2, 1.25, GR, 0.04, 20); r.rotation.x = Math.PI / 2; at(r, x, TOP + 0.2, 0.9); root.add(r); return r; });
    var arch = new T.Group(); at(arch, 0.2, TOP, 0.9); add(arch, at(RB(0.3, 1.6, 0.3, 0.1, W, 0.04), 0, 1.0, -0.78), at(RB(0.3, 1.6, 0.3, 0.1, W, 0.04), 0, 1.0, 0.78), at(RB(0.4, 0.4, 1.9, 0.12, RED, 0.04), 0, 1.9, 0)); root.add(arch);
    var beam = new T.Mesh(new T.PlaneGeometry(1.55, 1.7), new T.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false })); beam.rotation.y = Math.PI / 2; at(beam, 0.2, TOP + 1.15, 0.9); root.add(beam);
    var scTag = label('XGBOOST', '#ffffff', '#ff2d55', 1.3, 0.42, 34); scTag.position.set(0.2, TOP + 2.75, 0.9); root.add(scTag);
    var cust = []; for (i = 0; i < 6; i++) { var g = new T.Group(), body = Cap(0.2, 0.34, GR, 0.035); body.position.y = 0.5; var head = S(0.19, 0xffd9a8, 0.035); head.position.y = 1.05; var flag = new T.Group(); var fl = B(0.08, 0.4, 0.04, K, 0.01); fl.position.y = 0.2; var tri = Ext([[0, 0], [0.34, 0.12], [0, 0.26]], 0.03, GR, 0.015); tri.position.set(0, 0.38, 0); add(flag, fl, tri); flag.position.set(0, 1.25, 0); add(g, body, head, flag); g.userData = { body: body, tri: tri, churn: (i * 7 + 2) % 3 === 0 }; root.add(g); cust.push(g); }
    var M6 = [['KNN', 75.94, GR], ['SVC', 81.93, GR], ['LogReg', 78.21, GR], ['Tree', 80.53, GR], ['RF', 85.22, W], ['XGB', 86.23, RED]], bars = [], tags = [];
    M6.forEach(function (m, k) { var h = m[1] * 0.017, g = new T.Group(); at(g, -2.55 + k * 0.62, TOP, -1.95); var b = RB(0.46, h, 0.46, 0.1, m[2], 0.04); b.position.y = h / 2; g.add(b); g.userData.h = h; g.userData.b = b; root.add(g); bars.push(g);
      var vl = label(m[1].toFixed(1), '#07070d', m[2] === RED ? '#ffd0d8' : '#ffffff', 0.62, 0.26, 36); root.add(vl); tags.push(vl); });
    var crown = new T.Group(); crown.add(Co(0.2, 0.34, AMB, 0.03)); root.add(crown);
    var gA = gear(0.62, 10, 0.24, GR), gB = gear(0.42, 8, 0.24, LIME); at(gA, 2.45, TOP + 1.7, -1.6); gA.rotation.x = Math.PI / 2; at(gB, 1.7, TOP + 1.25, -1.6); gB.rotation.x = Math.PI / 2; root.add(gA, gB);
    var dk = new T.Group(); at(dk, 2.35, TOP, -0.15); [0, 1].forEach(function (r) { for (var c = 0; c < 2; c++) dk.add(at(RB(0.78, 0.4, 0.5, 0.08, [SKY, W, W, SKY][r * 2 + c], 0.04), -0.42 + c * 0.84, 0.2 + r * 0.44, 0)); }); root.add(dk, shadow(2.35, -0.15, 1.3));
   
    return { root: root, update: function (t) {
      rollers.forEach(function (r) { r.rotation.y += 0.04; });
      cust.forEach(function (g, k) { var u = frac(t * 0.1 + k / 6), x = -2.9 + u * 5.8; g.position.set(x, TOP + 0.38, 0.9); var passed = x > 0.2, churn = g.userData.churn; g.userData.body.position.y = 0.5 + Math.abs(Math.sin(t * 5 + k)) * 0.04;
        if (passed) { recolor(g.userData.body, churn ? RED : GRN); recolor(g.userData.tri, churn ? RED : GRN); } else { recolor(g.userData.body, GR); recolor(g.userData.tri, GR); }
        if (passed && churn) g.position.z = 0.9 + Math.min(1.4, (x - 0.2) * 0.45); g.rotation.y = 0.3; g.scale.setScalar(passed && churn && x > 2.6 ? Math.max(0.01, 1 - (x - 2.6) * 3) : 1); });
      beam.material.opacity = 0.12 + 0.1 * Math.sin(t * 6); var a = frac(t / 8), grow = ease(a / 0.5);
      bars.forEach(function (g, k) { var q = Math.max(0.02, ease((a / 0.5) * 1.4 - k * 0.12)); g.userData.b.scale.y = q; g.userData.b.position.y = g.userData.h * q / 2; tags[k].position.set(-2.55 + k * 0.62, TOP + g.userData.h * q + 0.28, -1.95); tags[k].visible = q > 0.9; });
      var xb = bars[5]; crown.position.set(xb.position.x, TOP + xb.userData.h * Math.max(0.02, ease((a / 0.5) * 1.4 - 0.6)) + 0.75 + Math.sin(t * 3) * 0.06, xb.position.z); crown.rotation.y = t * 2; crown.visible = grow > 0.95; gA.rotation.y = t * 0.7; gB.rotation.y = -t * 0.88 + 0.3;
    } };
  }

  /* ================================================================ 6. Movie RAG  (recommend + explain) */
  function sceneMovie() {
    var root = new T.Group(); root.add(slab(6.4, 4.5)); var i;
    var bucketTex = canvasTex(256, 128, function (x, w, h) { for (var k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#ff2d55'; x.fillRect(k * 32, 0, 32, h); } });
    root.add(at(Lathe([[0.001, 0], [0.5, 0], [0.74, 1.15], [0.8, 1.2], [0.001, 1.2]], 0, 0.045, MT(bucketTex.tex)), 1.8, TOP, 0.85), shadow(1.8, 0.85, 1.15));
    var pops = []; for (i = 0; i < 14; i++) { var p = S(0.17, i % 3 ? CREAM : AMB, 0.03); p.scale.set(1, 0.85, 1); root.add(p); pops.push({ m: p, a: (i * 2.399) % TAU, r: 0.1 + (i % 5) * 0.09, ph: (i * 0.37) % 3, s: 0.8 + (i % 4) * 0.15 }); }
    var reel = new T.Group(); at(reel, -2.1, TOP + 1.55, -0.4); var spin = new T.Group(); reel.add(spin);
    var disc = Cy(1.3, 1.3, 0.26, K, 0.05, 44); disc.rotation.x = Math.PI / 2; spin.add(disc); var face = Cy(1.1, 1.1, 0.06, W, 0.02, 44); face.rotation.x = Math.PI / 2; face.position.z = 0.15; spin.add(face);
    for (i = 0; i < 6; i++) { var a = i / 6 * TAU, hole = Cy(0.3, 0.3, 0.3, K, 0.03, 24); hole.rotation.x = Math.PI / 2; hole.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.17); spin.add(hole); }
    var hub = Cy(0.2, 0.2, 0.36, RED, 0.04, 20); hub.rotation.x = Math.PI / 2; hub.position.z = 0.18; spin.add(hub); root.add(reel, at(Cy(0.16, 0.2, 1.2, GR, 0.04, 16), -2.1, TOP + 0.6, -0.55), shadow(-2.1, -0.4, 1.3));
    var stripCurve = new T.CatmullRomCurve3([new T.Vector3(-1.1, TOP + 0.4, -0.2), new T.Vector3(-0.4, TOP + 0.45, 0.6), new T.Vector3(0.4, TOP + 0.9, 0.2), new T.Vector3(1.0, TOP + 0.5, -0.5), new T.Vector3(1.7, TOP + 0.35, 0.1)]);
    var N = 60, pos = [], uv = [], idx = []; for (i = 0; i <= N; i++) { var u = i / N, pt = stripCurve.getPoint(u), tg = stripCurve.getTangent(u), side = new T.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(0.36); pos.push(pt.x - side.x, pt.y, pt.z - side.z, pt.x + side.x, pt.y, pt.z + side.z); uv.push(u * 5, 0, u * 5, 1); if (i < N) { var b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(idx);
    var stripT = canvasTex(256, 128, function (x, w, h) { x.fillStyle = '#0b0b12'; x.fillRect(0, 0, w, h); for (var k = 0; k < 4; k++) { x.fillStyle = '#fff'; x.fillRect(k * 64 + 10, 10, 14, 12); x.fillRect(k * 64 + 40, 10, 14, 12); x.fillRect(k * 64 + 10, h - 22, 14, 12); x.fillRect(k * 64 + 40, h - 22, 14, 12); x.fillStyle = ['#ff2d55', '#ffb020', '#38bdf8', '#7ccf3a'][k]; x.fillRect(k * 64 + 6, 34, 52, 60); } }); stripT.tex.wrapS = T.RepeatWrapping;
    root.add(new T.Mesh(sg, new T.MeshBasicMaterial({ map: stripT.tex, side: T.DoubleSide })));
    var clap = new T.Group(); at(clap, 0.15, TOP, 1.45); clap.rotation.y = -0.15; clap.add(at(RB(1.7, 1.1, 0.16, 0.08, K, 0.04), 0, 0.6, 0));
    var cbt = canvasTex(256, 168, function (x) { x.fillStyle = '#07070d'; x.fillRect(0, 0, 256, 168); x.fillStyle = '#fff'; x.font = '800 24px "JetBrains Mono",monospace'; x.fillText('MOVIE RAG', 18, 40); x.fillRect(18, 56, 220, 3); x.fillStyle = '#d8f200'; x.font = '700 18px "JetBrains Mono",monospace'; x.fillText('SCENE', 18, 96); x.fillStyle = '#aebfc7'; x.fillText('TAKE', 18, 130); });
    var cp = plane(1.6, 1.05, cbt.tex); cp.position.set(0, 0.6, 0.09); clap.add(cp); var arm = new T.Group(); arm.position.set(-0.85, 1.2, 0);
    var stT = canvasTex(256, 56, function (x, w, h) { for (var k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#d8f200' : '#07070d'; x.beginPath(); x.moveTo(k * 36, h); x.lineTo(k * 36 + 36, h); x.lineTo(k * 36 + 66, 0); x.lineTo(k * 36 + 30, 0); x.fill(); } });
    var ab = RB(1.7, 0.26, 0.2, 0.06, W, 0.04); ab.position.x = 0.85; arm.add(ab); var ap = plane(1.6, 0.2, stT.tex); ap.position.set(0.85, 0, 0.11); arm.add(ap); clap.add(arm); root.add(clap, shadow(0.15, 1.45, 1.1));
    var core = new T.Group(); at(core, 0, TOP + 2.95, -0.3); root.add(core); var q = S(0.3, W, 0.04); core.add(q); var halo = To(0.5, 0.035, RED, 0.015); core.add(halo);
    var posters = [], pc = [[RED, ORG], [SKY, VIO], [AMB, RED], [GRN, SKY], [VIO, RED], [ORG, AMB]];
    pc.forEach(function (c) {
      var pt = canvasTex(96, 132, function (x, w, h) { var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, hx(c[0])); g.addColorStop(1, hx(c[1])); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.arc(48, 50, 22, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(40, 38); x.lineTo(40, 62); x.lineTo(62, 50); x.fill(); x.fillRect(12, 100, 60, 7); x.fillRect(12, 112, 38, 7); });
      var pg = new T.Group(), pp = plane(0.58, 0.8, pt.tex), pp2 = plane(0.58, 0.8, pt.tex); pp.position.z = 0.04; pp2.position.z = -0.04; pp2.rotation.y = Math.PI; add(pg, RB(0.62, 0.86, 0.05, 0.07, W, 0.03), pp, pp2); root.add(pg); posters.push(pg);
    });
    var tag = label('GPT-4o-mini · Chroma', '#07070d', '#ffffff', 2.2, 0.44, 28); tag.position.set(0, TOP + 4.45, -0.3); root.add(tag);
    return { root: root, update: function (t) {
      spin.rotation.z = -t * 0.9; stripT.tex.offset.x = -t * 0.35; core.rotation.y = t * 0.5; q.scale.setScalar(1 + Math.sin(t * 5) * 0.1); halo.rotation.x = t; halo.rotation.y = t * 0.7;
      var act = Math.floor(frac(t / 6) * 6); posters.forEach(function (p, k) { var a = t * 0.55 + k * TAU / 6, R = 1.55; p.position.set(Math.cos(a) * R, TOP + 2.95 + Math.sin(t * 1.4 + k) * 0.12, -0.3 + Math.sin(a) * R * 0.75); p.rotation.y = Math.PI / 4; p.scale.setScalar(k === act ? 1.25 : 1); });
      var c = frac(t / 3); arm.rotation.z = c < 0.12 ? -0.9 * (1 - ease(c / 0.12)) : (c < 0.3 ? 0 : -0.9 * ease((c - 0.3) / 0.7));
      pops.forEach(function (p) { var u = frac(t * 0.35 * p.s + p.ph), h = Math.sin(u * Math.PI); p.m.position.set(1.8 + Math.cos(p.a + t * 0.4) * p.r * (0.5 + u), TOP + 1.3 + h * 0.9, 0.85 + Math.sin(p.a + t * 0.4) * p.r * (0.5 + u)); p.m.rotation.set(t * 2 * p.s, t * 1.5, 0); });
    } };
  }

  var BUILD = { layra: sceneLayra, travelmind: sceneTravel, jobflow: sceneJob, factcheck: sceneFact, churn: sceneChurn, movie: sceneMovie };

  /* ---------------------------------------------------------------- shared renderer + per-card loop */
  var renderer; try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
  renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0);
  var light = new T.Group(), amb = new T.AmbientLight(0xffffff, 1.35), dl = new T.DirectionalLight(0xffffff, 2.2); dl.position.set(4, 8, 5); var dl2 = new T.DirectionalLight(0xbcd0ff, 0.7); dl2.position.set(-6, 2, -3); light.add(amb, dl, dl2);
  var cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80); cam.position.set(9, 8.2, 9); cam.lookAt(0, 2.1, 0);
  var items = [];
  document.querySelectorAll('canvas.pj-cv').forEach(function (cv) {
    var mk = BUILD[cv.dataset.scene]; if (!mk) return;
    var sc = new T.Scene(); sc.add(light.clone()); var s; try { s = mk(); } catch (err) { console.error('scene ' + cv.dataset.scene, err); return; } sc.add(s.root);
    var it = { cv: cv, ctx: cv.getContext('2d'), sc: sc, s: s, on: false, t0: (items.length * 1.7) % 4, w: 0, h: 0 };
    function size() { var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.75); it.w = Math.max(2, Math.round(r.width * d)); it.h = Math.max(2, Math.round(r.height * d)); cv.width = it.w; cv.height = it.h; draw(it, 5); }
    new ResizeObserver(size).observe(cv); items.push(it); size();
  });
  function draw(it, t) {
    if (it.w < 8) return; var H = 7.5, A = it.w / it.h;
    cam.left = -H * A / 2; cam.right = H * A / 2; cam.top = H / 2; cam.bottom = -H / 2; cam.updateProjectionMatrix();
    renderer.setSize(it.w, it.h, false); it.s.update(t + it.t0); it.s.root.rotation.y = Math.sin((t + it.t0) * 0.35) * 0.2 - 0.05;
    renderer.render(it.sc, cam); it.ctx.clearRect(0, 0, it.w, it.h); it.ctx.drawImage(renderer.domElement, 0, 0, it.w, it.h);
  }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { items.forEach(function (it) { if (it.cv === e.target) { it.on = e.isIntersecting; if (it.on) draw(it, performance.now() / 1000); } }); }); }, { rootMargin: '60px' }); items.forEach(function (it) { io.observe(it.cv); }); } else items.forEach(function (it) { it.on = true; });
  var start = performance.now(), last = 0;
  (function loop(now) { requestAnimationFrame(loop); if (reduce || now - last < 32) return; last = now; var t = (now - start) / 1000; items.forEach(function (it) { if (it.on) draw(it, t); }); })(start);
})();
