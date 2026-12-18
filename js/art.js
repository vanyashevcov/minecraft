/* Ілюстрації в стилі блоків: малюються кодом на <canvas data-scene="...">.
   Сцени: hero, duck, chest, tree, block. Нічого редагувати не потрібно. */
(function () {
  'use strict';
  const H = (a, b, c, d) => {
    let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791) ^ Math.imul(d | 0, 40503);
    h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
  const GRASS = ['#62c23c', '#55b233', '#6fcf47', '#4ea62f', '#5cbb38'];
  const DIRT = ['#8b5a35', '#7b4e2d', '#9b6a40', '#6f4527', '#86573a'];
  const LOG = ['#6b4a2b', '#5d3f24', '#7a5533'];
  const LEAF = ['#3f9a3a', '#348a31', '#4eae45', '#2c7a2b', '#46a340'];
  const DUCK = ['#ffc700', '#ffcd1a', '#ffd43a', '#f7c000'];
  const BEAK = ['#ff9a1f', '#f78c12', '#ffa733'];
  const MAG = ['#b82998', '#a9228b', '#c435a6', '#b02793'];
  const GOLD = ['#ffc700', '#ffd84d', '#f2b800', '#ffe27a'];
  const STONE = ['#a3a0a8', '#9592a0', '#b1aeb6', '#8c8995'];
  const edge = (i, j) => i === 0 || i === 7 || j === 0 || j === 7;

  // матеріали: (грань T/L/R, піксель i,j, випадкове r, воксель v) → колір
  const MAT = {
    grass: (f, i, j, r) => f === 'T' || j < 2 || (j === 2 && r < .45) ? pick(GRASS, r) : pick(DIRT, r),
    dirt: (f, i, j, r) => pick(DIRT, r),
    log: (f, i, j, r) => {
      if (f === 'T') { const d = Math.max(Math.abs(i - 3.5), Math.abs(j - 3.5)); return d > 3 ? pick(LOG, r) : (Math.floor(d) % 2 ? '#b0874f' : '#c9a066'); }
      return i % 3 === 0 ? '#4f3520' : pick(LOG, r);
    },
    leaf: (f, i, j, r) => r < .1 ? '#24662a' : pick(LEAF, r),
    duck: (f, i, j, r) => pick(DUCK, r),
    wing: (f, i, j, r) => f === 'L' && (j === 7 || ((i === 0 || i === 7) && j > 1)) ? '#d99a00' : pick(DUCK, r),
    eye: (f, i, j, r) => f === 'L' && i >= 2 && i <= 4 && j >= 2 && j <= 5 ? (i === 2 && j === 2 ? '#ffffff' : '#2a1030') : pick(DUCK, r),
    beak: (f, i, j, r) => pick(BEAK, r),
    chest: (f, i, j, r) => {
      if (edge(i, j)) return '#6e1659';
      if (f !== 'T' && j === 3) return '#6e1659';
      if (f !== 'T' && i >= 3 && i <= 4 && j >= 2 && j <= 4) return j === 2 ? '#fff1b3' : '#ffc700';
      return pick(MAG, r);
    },
    gold: (f, i, j, r) => edge(i, j) ? '#e0a800' : pick(GOLD, r),
    brand: (f, i, j, r) => edge(i, j) ? '#8a1f72' : pick(MAG, r),
    ore: (f, i, j, r, v) => {
      const q = H(v[0] * 5 + (i >> 1), v[1] * 5 + (j >> 1), v[2] * 3 + f.charCodeAt(0), 7);
      return q < .2 ? (q < .1 ? pick(GOLD, r) : pick(MAG, r)) : pick(STONE, r);
    }
  };
  const LIGHT = { T: 1, L: .88, R: .7 };
  const rgbC = {};
  const shade = (hex, k) => {
    const c = rgbC[hex] || (rgbC[hex] = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16)));
    return `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`;
  };

  // будівник сцени
  function B() {
    const m = new Map();
    return {
      put(x, y, z, t) { m.set(x + ',' + y + ',' + z, [x, y, z, t]); },
      box(x0, x1, y0, y1, z0, z1, t) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.put(x, y, z, t); },
      list() { return [...m.values()]; }
    };
  }
  function duck(b, ox, oy, oz) {
    b.box(ox, ox + 2, oy, oy + 1, oz, oz + 1, 'duck');
    b.put(ox + 1, oy + 1, oz, 'wing'); b.put(ox + 1, oy + 1, oz + 1, 'wing');
    b.put(ox, oy, oz + 2, 'duck'); b.put(ox, oy + 1, oz + 2, 'duck');
    b.box(ox + 2, ox + 3, oy, oy + 1, oz + 2, oz + 3, 'duck');
    b.put(ox + 3, oy + 1, oz + 3, 'eye');
    b.put(ox + 4, oy, oz + 2, 'beak'); b.put(ox + 4, oy + 1, oz + 2, 'beak');
  }
  function tree(b, x, y, z) {
    b.box(x - 1, x + 1, y - 1, y + 1, z + 2, z + 3, 'leaf');
    b.put(x, y, z + 4, 'leaf'); b.put(x - 1, y, z + 4, 'leaf'); b.put(x, y - 1, z + 4, 'leaf');
    b.box(x, x, y, y, z, z + 2, 'log');
  }
  function plate(b, x0, x1, y0, y1) {
    b.box(x0, x1, y0, y1, 0, 0, 'grass');
    b.box(x0, x1, y0, y1, -1, -1, 'dirt');
  }
  const SCENES = {
    hero() {
      const b = B();
      for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
        if ((x === 0 || x === 7) && (y === 0 || y === 7)) continue;
        b.put(x, y, 0, 'grass');
      }
      for (let x = 1; x < 7; x++) for (let y = 1; y < 7; y++) b.put(x, y, -1, H(x, y, 1, 2) < .22 ? 'ore' : 'dirt');
      for (let x = 2; x < 6; x++) for (let y = 2; y < 6; y++) b.put(x, y, -2, H(x, y, 2, 2) < .3 ? 'ore' : 'dirt');
      b.box(3, 4, 3, 4, -3, -3, 'dirt');
      tree(b, 5, 1, 1);
      duck(b, 1, 3, 1);
      b.put(6, 5, 1, 'chest');
      b.put(1, 6, 1, 'brand'); b.put(2, 6, 1, 'gold'); b.put(1, 6, 2, 'gold');
      b.put(9, -1, 3, 'brand'); b.put(-1, 9, 3, 'gold');
      return b.list();
    },
    duck() { const b = B(); plate(b, -1, 4, -1, 2); duck(b, 0, 0, 1); return b.list(); },
    chest() { const b = B(); plate(b, 0, 2, 0, 2); b.put(1, 1, 1, 'chest'); b.put(0, 2, 1, 'gold'); b.put(2, 0, 1, 'brand'); b.put(3, -1, 3, 'gold'); return b.list(); },
    tree() { const b = B(); plate(b, 0, 2, 0, 2); tree(b, 1, 1, 1); b.put(2, 0, 1, 'brand'); return b.list(); },
    block() { return [[0, 0, 0, 'grass']]; },
    chestBlock() { return [[0, 0, 0, 'chest']]; }
  };

  const P = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z];
  const N = 8;
  function render(cv) {
    const scene = SCENES[cv.dataset.scene]; if (!scene) return;
    const W = cv.clientWidth, Hh = cv.clientHeight; if (!W || !Hh) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
    const vox = scene();
    const has = new Set(vox.map(v => v[0] + ',' + v[1] + ',' + v[2]));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const v of vox) for (let a = 0; a < 2; a++) for (let b2 = 0; b2 < 2; b2++) for (let d = 0; d < 2; d++) {
      const p = P(v[0] + a, v[1] + b2, v[2] + d);
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    const pad = Math.min(W, Hh) * .04;
    const s = Math.min((W - pad * 2) / (x1 - x0), (Hh - pad * 2) / (y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (Hh - (y1 - y0) * s) / 2 - y0 * s;
    const S = (x, y, z) => { const p = P(x, y, z); return [p[0] * s + ox, p[1] * s + oy]; };
    vox.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]) || a[2] - b[2]);
    c.lineWidth = .6; c.lineJoin = 'round';
    for (const v of vox) {
      const [x, y, z, t] = v, mat = MAT[t];
      const faces = [];
      if (!has.has(x + ',' + y + ',' + (z + 1))) faces.push(['T', (i, j) => S(x + i / N, y + j / N, z + 1)]);
      if (!has.has((x + 1) + ',' + y + ',' + z)) faces.push(['R', (i, j) => S(x + 1, y + 1 - i / N, z + 1 - j / N)]);
      if (!has.has(x + ',' + (y + 1) + ',' + z)) faces.push(['L', (i, j) => S(x + i / N, y + 1, z + 1 - j / N)]);
      for (const [f, q] of faces) {
        const fc = f.charCodeAt(0);
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const r = H(x * N + i, y * N + j, z * N + fc, 11);
          const col = shade(mat(f, i, j, r, v), LIGHT[f]);
          const a = q(i, j), b2 = q(i + 1, j), d = q(i + 1, j + 1), e = q(i, j + 1);
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
          c.fillStyle = col; c.strokeStyle = col; c.fill(); c.stroke();
        }
        const a = q(0, 0), b2 = q(N, 0), d = q(N, N), e = q(0, N);
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
        c.strokeStyle = 'rgba(40,12,40,.16)'; c.lineWidth = Math.max(.8, s * .018); c.stroke(); c.lineWidth = .6;
      }
    }
  }

  // піксельна смуга трави для фону
  function groundTile() {
    const w = 32, h = 12, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      const r = H(i, j, 3, 9);
      if (j === 0 && r < .35) continue;
      c.fillStyle = j < 3 || (j === 3 && r < .5) || (j === 4 && r < .12) ? pick(GRASS, r) : pick(DIRT, r);
      c.fillRect(i, j, 1, 1);
    }
    return cv.toDataURL();
  }
  try { document.documentElement.style.setProperty('--ground', `url(${groundTile()})`); } catch (e) {}

  let ro = null;
  try { ro = new ResizeObserver(es => es.forEach(e => render(e.target))); } catch (e) {}
  window.MArt = {
    mount(root) {
      (root || document).querySelectorAll('canvas[data-scene]').forEach(cv => {
        if (cv.dataset.on) return; cv.dataset.on = '1';
        if (ro) ro.observe(cv); else render(cv);
      });
    }
  };
})();
