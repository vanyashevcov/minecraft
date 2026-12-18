/* 3D-ілюстрації в стилі вікна Blender: малюються кодом на <canvas data-scene="...">.
   Сцени: hero, donut, cube, duck, sphere. Також таймлайн з ключовими кадрами (.timeline). */
(function () {
  'use strict';
  const H = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── матриці 3×4 ── */
  const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const mul = (A, B) => {
    const r = new Array(12);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) r[i * 4 + j] = A[i * 4] * B[j] + A[i * 4 + 1] * B[4 + j] + A[i * 4 + 2] * B[8 + j];
      r[i * 4 + 3] = A[i * 4] * B[3] + A[i * 4 + 1] * B[7] + A[i * 4 + 2] * B[11] + A[i * 4 + 3];
    }
    return r;
  };
  const S = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
  const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
  const RX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
  const RY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
  const RZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
  const chain = (...ms) => ms.reduce((a, b) => mul(a, b), I());
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  /* ── сітки (mesh) ── out(центр грані) → точка «всередині», щоб правильно направити нормаль */
  const MESH = {};
  MESH.cube = (() => {
    const v = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
    return { v, f: [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], out: () => [0, 0, 0] };
  })();
  function sphere(seg, rings) {
    const v = [], f = [];
    for (let i = 0; i <= rings; i++) { const t = Math.PI * i / rings; for (let j = 0; j < seg; j++) { const p = 2 * Math.PI * j / seg; v.push([Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; f.push([a, b, b + seg, a + seg]); }
    return { v, f, out: () => [0, 0, 0] };
  }
  MESH.sphere = sphere(16, 10);
  MESH.ball = sphere(10, 6);
  MESH.torus = (() => {
    const R = 1, r = .42, seg = 28, sides = 14, v = [], f = [];
    for (let i = 0; i < seg; i++) { const u = 2 * Math.PI * i / seg; for (let j = 0; j < sides; j++) { const w = 2 * Math.PI * j / sides; v.push([(R + r * Math.cos(w)) * Math.cos(u), r * Math.sin(w), (R + r * Math.cos(w)) * Math.sin(u)]); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides, c = ((i + 1) % seg) * sides + (j + 1) % sides, d = ((i + 1) % seg) * sides + j; f.push([a, b, c, d]); }
    return { v, f, out: c => { const l = Math.hypot(c[0], c[2]) || 1; return [c[0] / l, 0, c[2] / l]; } };
  })();
  MESH.cone = (() => {
    const seg = 12, v = [[0, 1, 0]], f = [];
    for (let j = 0; j < seg; j++) { const p = 2 * Math.PI * j / seg; v.push([Math.cos(p), -1, Math.sin(p)]); }
    for (let j = 0; j < seg; j++) f.push([0, 1 + (j + 1) % seg, 1 + j]);
    f.push(Array.from({ length: seg }, (_, j) => 1 + j));
    return { v, f, out: () => [0, -.3, 0] };
  })();

  /* ── кольори ── */
  const rgb = h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16));
  const col = (h, k) => { const c = rgb(h); return `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`; };
  const SPR = ['#ffc700', '#ffffff', '#5fd0ff', '#8be04e', '#ff7ab6'];
  const PAINT = {
    grey: () => '#a4a4a8',
    yellow: () => '#ffc700',
    yellow2: () => '#f2b400',
    orange: () => '#ff8a1f',
    dark: () => '#2a1030',
    magenta: () => '#b82998',
    donut: (n, i) => n[1] > .12 ? (H(i, 7) < .16 ? SPR[(H(i, 3) * SPR.length) | 0] : '#d94fae') : '#dca266'
  };

  /* ── об’єкти сцен ── */
  const ob = (mesh, paint, M, extra) => Object.assign({ mesh, paint, M }, extra || {});
  function duck(G) {
    return [
      ob('sphere', 'yellow', chain(G, T(0, .78, 0), S(1.25, .82, .95))),
      ob('sphere', 'yellow2', chain(G, T(-.05, .78, .8), S(.75, .4, .2))),
      ob('sphere', 'yellow2', chain(G, T(-.05, .78, -.8), S(.75, .4, .2))),
      ob('cone', 'yellow', chain(G, T(-1.25, 1.12, 0), RZ(.9), S(.32, .45, .32))),
      ob('sphere', 'yellow', chain(G, T(.82, 1.7, 0), S(.58, .58, .58))),
      ob('cone', 'orange', chain(G, T(1.5, 1.62, 0), RZ(-Math.PI / 2), S(.2, .32, .26))),
      ob('ball', 'dark', chain(G, T(1.13, 1.86, .33), S(.1, .1, .1))),
      ob('ball', 'dark', chain(G, T(1.13, 1.86, -.33), S(.1, .1, .1)))
    ];
  }
  const SCENES = {
    hero: {
      cam: { dist: 11, pitch: .5, target: [0, .7, 0], fov: 1.05 }, grid: 7, gizmo: true, spin: true,
      objs: () => [
        ob('torus', 'donut', chain(T(-.9, .42, .6))),
        ob('cube', 'grey', chain(T(1.9, .75, -1.7), RY(.55), S(.75, .75, .75)), { sel: true }),
        ob('sphere', 'magenta', chain(T(-2.6, .6, -2), S(.6, .6, .6))),
        ...duck(chain(T(2, 0, 1.4), RY(-.5), S(.62, .62, .62)))
      ]
    },
    donut: { cam: { dist: 5.2, pitch: .62, target: [0, .2, 0], fov: 1.1, yaw: .5 }, grid: 3, bg: true, objs: () => [ob('torus', 'donut', I())] },
    cube: { cam: { dist: 6, pitch: .5, target: [0, .6, 0], fov: 1.1, yaw: .7 }, grid: 3, bg: true, objs: () => [ob('cube', 'grey', chain(T(0, .8, 0), S(.8, .8, .8)), { sel: true })] },
    duck: { cam: { dist: 6.4, pitch: .4, target: [.1, 1, 0], fov: 1.15, yaw: .9 }, grid: 3, bg: true, objs: () => duck(RY(-.3)) },
    sphere: { cam: { dist: 6, pitch: .45, target: [0, .7, 0], fov: 1.1, yaw: .6 }, grid: 3, bg: true, objs: () => [ob('sphere', 'magenta', chain(T(0, .8, 0), S(.8, .8, .8)))] }
  };
  const LIGHT = norm([-.35, 1, .55]);

  function draw(cv, yawOverride) {
    const sc = SCENES[cv.dataset.scene]; if (!sc) return;
    const W = cv.clientWidth, Hh = cv.clientHeight; if (!W || !Hh) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
    const cam = sc.cam, yaw = yawOverride ?? cam.yaw ?? .8;
    const V = chain(RX(cam.pitch), RY(-yaw), T(-cam.target[0], -cam.target[1], -cam.target[2]));
    const f = Math.min(W, Hh * 1.25) * cam.fov, cx = W / 2, cy = Hh / 2 + (sc.bg ? Hh * .06 : 0);
    const P = p => { const q = ap(V, p), d = cam.dist - q[2]; return [cx + q[0] * f / d, cy - q[1] * f / d, d]; };

    if (sc.bg) {
      const g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#4a4a4f'); g.addColorStop(1, '#2c2c30');
      c.fillStyle = g; const r = 18; c.beginPath(); c.roundRect ? c.roundRect(0, 0, W, Hh, r) : c.rect(0, 0, W, Hh); c.fill();
    }
    // сітка підлоги й осі
    const N = sc.grid;
    c.lineWidth = 1;
    for (let i = -N; i <= N; i++) {
      for (const dir of [0, 1]) {
        const a = dir ? [i, 0, -N] : [-N, 0, i], b = dir ? [i, 0, N] : [N, 0, i];
        const pa = P(a), pb = P(b);
        const axis = i === 0;
        c.strokeStyle = axis ? (dir ? 'rgba(139,220,0,.75)' : 'rgba(255,72,96,.8)') : 'rgba(255,255,255,.08)';
        c.lineWidth = axis ? 1.6 : 1;
        c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke();
      }
    }
    // грані
    const faces = [];
    for (const o of sc.objs()) {
      const m = MESH[o.mesh], wv = m.v.map(p => ap(o.M, p)), sv = wv.map(P), inner = m.out;
      m.f.forEach((fc, i) => {
        const pts = fc.map(k => wv[k]);
        let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
        const lc = fc.reduce((s, k) => [s[0] + m.v[k][0], s[1] + m.v[k][1], s[2] + m.v[k][2]], [0, 0, 0]).map(x => x / fc.length);
        const wc = ap(o.M, lc), wi = ap(o.M, inner(lc));
        if (dot(n, sub(wc, wi)) < 0) n = n.map(x => -x);
        const nv = norm(sub(ap(V, [n[0] + wc[0], n[1] + wc[1], n[2] + wc[2]]), ap(V, wc)));
        const depth = fc.reduce((s, k) => s + sv[k][2], 0) / fc.length;
        const k = .34 + .58 * Math.max(0, dot(n, LIGHT)) + .22 * Math.max(0, nv[2]);
        faces.push({ s: fc.map(k2 => sv[k2]), d: depth, color: col(PAINT[o.paint](n, i), k), sel: o.sel, front: nv[2] > 0 });
      });
    }
    faces.sort((a, b) => b.d - a.d);
    c.lineJoin = 'round';
    for (const F of faces) {
      c.beginPath(); F.s.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      c.fillStyle = F.color; c.strokeStyle = F.color; c.lineWidth = .8; c.fill(); c.stroke();
      if (F.sel && F.front) { c.strokeStyle = '#ffa31a'; c.lineWidth = 2.2; c.stroke(); }
    }
    // гізмо осей
    if (sc.gizmo) {
      const gx = W - 46, gy = 46, R = 28, Rv = chain(RX(cam.pitch), RY(-yaw));
      const ax = [[[1, 0, 0], '#ff3352', 'X'], [[0, 0, -1], '#8bdc00', 'Y'], [[0, 1, 0], '#2890ff', 'Z']]
        .map(([v, cl, t]) => { const q = ap(Rv, v); return { x: gx + q[0] * R, y: gy - q[1] * R, z: q[2], cl, t, nx: gx - q[0] * R, ny: gy + q[1] * R }; });
      c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.arc(gx, gy, R + 14, 0, 7); c.fill();
      for (const a of ax) { c.fillStyle = a.cl + '55'; c.beginPath(); c.arc(a.nx, a.ny, 6, 0, 7); c.fill(); }
      for (const a of [...ax].sort((p, q) => p.z - q.z)) {
        c.strokeStyle = a.cl; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, gy); c.lineTo(a.x, a.y); c.stroke();
        c.fillStyle = a.cl; c.beginPath(); c.arc(a.x, a.y, 8, 0, 7); c.fill();
        c.fillStyle = '#111'; c.font = '700 10px Onest, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.t, a.x, a.y + .5);
      }
    }
  }

  /* ── таймлайн з ключовими кадрами ── */
  function timeline(el) {
    const w = el.clientWidth; if (!w) return;
    const step = 64, n = Math.ceil(w / step) + 1, keys = [3, 7, 8, 12, 16, 21, 22, 27];
    let h = '';
    for (let i = 0; i < n; i++) h += `<span class="tk" style="left:${i * step}px">${i * 10}</span>`;
    keys.forEach(k => { if (k * step / 2 < w) h += `<i class="kf" style="left:${k * step / 2}px"></i>`; });
    h += `<b class="ph" style="left:${step * 4.8}px"><em>48</em></b>`;
    el.innerHTML = h;
  }

  /* ── монтування ── */
  const live = new Set();
  let ro = null; try { ro = new ResizeObserver(es => es.forEach(e => e.target.classList.contains('timeline') ? timeline(e.target) : draw(e.target))); } catch (e) {}
  let t0 = performance.now();
  function loop(t) {
    for (const cv of live) if (cv.isConnected && cv.offsetParent) draw(cv, .8 + Math.sin((t - t0) / 6500) * .45);
    requestAnimationFrame(loop);
  }
  window.MArt = {
    mount(root) {
      (root || document).querySelectorAll('canvas[data-scene], .timeline').forEach(el => {
        if (el.dataset.on) return; el.dataset.on = '1';
        if (ro) ro.observe(el); else (el.classList.contains('timeline') ? timeline(el) : draw(el));
        if (!reduce && el.tagName === 'CANVAS' && SCENES[el.dataset.scene]?.spin) live.add(el);
      });
    }
  };
  if (!reduce) requestAnimationFrame(loop);
})();
