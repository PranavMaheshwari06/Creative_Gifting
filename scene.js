/* The 3D layer: a gift box and one set of flowers.
   The same flowers move from place to place as the page scrolls: out of the box, into a garland for the
   chosen occasion, around the gift you plan, and into a flower bed at the end.
   Everything on the page works without this file; app.js loads it last. */
import * as T from './vendor/three.min.js';

const { sin, cos, PI, sqrt, min, max, abs, exp, round, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); }; // the same "random" number every time
const GOLDEN = 2.39996;
const PX = 100; // 100 screen pixels are 1 unit in the 3D world

/* ---------- colours ---------- */
const rgb = hex => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
const C = {
  rani: rgb('#e0357f'), pink: rgb('#f48fb4'), blush: rgb('#ffdbe4'), cream: rgb('#fffaf0'), wine: rgb('#a3123f'),
  marigold: rgb('#ffa31a'), yellow: rgb('#ffd04a'), sky: rgb('#a9d2f5'), lilac: rgb('#d3b8f0'), butter: rgb('#ffe9a3'),
  leaf: rgb('#5d9c4c'), leafDark: rgb('#3c7d45'), sage: rgb('#a9c9a0'), white: rgb('#fffaf5'), pearl: rgb('#fff6ec'), gold: rgb('#e5b45c')
};

/* ---------- flower shapes, built from curved petals. All of them look towards +z and are about 1 unit wide. ---------- */
function builder() {
  const pos = [], col = [], idx = [];
  return {
    // fn(u, v) gives [x, y, z, brightness]; u runs across the petal (-1..1), v from its base to its tip (0..1)
    petal(nu, nv, fn) {
      const start = pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const [x, y, z, r, g = r, b = r] = fn((i / nu) * 2 - 1, j / nv);
        pos.push(x, y, z);
        col.push(r, g, b);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = start + j * (nu + 1) + i, c = a + nu + 1;
        idx.push(a, a + 1, c, a + 1, c + 1, c);
      }
    },
    done() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
  };
}

function rose(detail) {
  const b = builder(), n = 24;
  for (let k = 0; k < n; k++) {
    const f = k / (n - 1), around = k * GOLDEN;
    const open = mix(0.02, 1.25, f ** 1.25), curl = mix(0.1, 1.15, f), len = mix(0.3, 0.44, f), wide = mix(1.7, 0.74, f ** 0.6), r0 = mix(0.015, 0.1, f);
    b.petal(detail, detail, (u, v) => {
      const w = v * (1 - 0.24 * abs(u) ** 2.6), a = open + curl * w * w;
      const r = r0 + len * w * sin(open + (curl * w * w) / 3), z = mix(0.12, -0.12, f) + len * w * cos((open + a) / 2);
      const side = around + u * wide * (0.62 + 0.38 * sin(PI * min(1, w * 0.95))), ruffle = 1 + 0.035 * sin(u * 5 + k) * v;
      const light = mix(0.58, 1.06, w ** 0.7) * mix(0.86, 1, f);
      return [r * ruffle * cos(side), r * ruffle * sin(side), z - f * 0.04 * u * u, light, light * mix(0.86, 1, w), light * mix(0.9, 1, w)];
    });
  }
  return b.done();
}

function marigold() { // rings of small frilly petals: the inner ones stand up, the outer ones lie open
  const b = builder();
  [[0.12, 0.01, 0.19, 5], [0.34, 0.07, 0.16, 8], [0.6, 0.13, 0.11, 11], [0.86, 0.19, 0.05, 14], [1.14, 0.24, -0.02, 16], [1.45, 0.28, -0.09, 17]].forEach(([open, r0, z0, n], ring) => {
    for (let k = 0; k < n; k++) {
      const around = ((k + (ring % 2) * 0.5) / n) * PI * 2 + hash(ring * 40 + k) * 0.25, tilt = open + (hash(ring * 31 + k) - 0.5) * 0.22, len = 0.21;
      b.petal(4, 1, (u, v) => {
        const r = r0 + v * len * sin(tilt), wide = (PI / n) * mix(0.8, 1.45, v), light = mix(0.45, 1.05, v) * mix(0.72, 1, ring / 5);
        const z = z0 + v * (len * cos(tilt) + 0.028 * cos(u * PI * 2) - 0.03 * u * u);
        return [r * cos(around + u * wide), r * sin(around + u * wide), z, light, light * mix(0.7, 1, v), light * mix(0.5, 1, v)];
      });
    }
  });
  return b.done();
}

function jasmine() {
  const b = builder();
  for (let k = 0; k < 6; k++) {
    const th = (k / 6) * PI * 2;
    b.petal(2, 3, (u, v) => {
      const r = 0.05 + 0.45 * v, w = u * 0.17 * sin(PI * (0.12 + 0.8 * v)), z = 0.16 * sin(v * 2.2) - 0.05 * u * u, l = mix(0.8, 1, v);
      return [r * cos(th) - w * sin(th), r * sin(th) + w * cos(th), z, l, l, mix(0.45, 1, min(1, v * 1.8))];
    });
  }
  return b.done();
}

function leaf() { // starts at 0,0,0 and grows along +y
  const b = builder();
  b.petal(2, 5, (u, v) => {
    const w = u * 0.23 * sin(PI * v ** 0.85), l = mix(0.75, 1.05, v) * (u ? 1 : 0.8);
    return [w, v, 0.14 * sin(v * PI) + abs(w) * 0.45 - 0.1 * v * v, l];
  });
  return b.done();
}

/* a ribbon: a strip that follows the points, with its width along z */
function ribbon(points, width) {
  const b = builder();
  b.petal(1, points.length - 1, (u, v) => {
    const [x, y] = points[round(v * (points.length - 1))];
    return [x, y, u * width / 2, 1];
  });
  return b.done();
}

/* ---------- the stage ---------- */
export function createStage(canvas, { still, photos, places, onReady }) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = false; // asking for error logs makes slow phones wait; set to true when changing materials
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, 1, 120);

  /* soft daylight: a few glowing panels baked into one reflection map, so pearls and satin have something to reflect */
  {
    const room = new T.Scene(), add = (color, power, x, y, z, w, h) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    room.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#e9d3d6', side: T.BackSide })));
    add('#ffffff', 5, -4, 7, 4, 6, 6);
    add('#fff0dc', 3, 7, 2, 4, 3, 8);
    add('#ffffff', 2, 0, 1, 9, 8, 3);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, 0.03).texture;
    pm.dispose();
  }
  scene.environmentIntensity = 0.62;
  const sun = new T.DirectionalLight('#fff4e6', 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target, new T.HemisphereLight('#ffffff', '#ffdcd6', 0.85));

  /* ---------- the flowers: one mesh per kind, many copies ---------- */
  const petalPaint = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 });
  const pearlShape = new T.SphereGeometry(0.5, 14, 10);
  const KINDS = {
    rose: { n: 44, g: rose(innerWidth < 700 ? 4 : 5), m: petalPaint },
    marigold: { n: 90, g: marigold(), m: petalPaint },
    jasmine: { n: 60, g: jasmine(), m: petalPaint },
    leaf: { n: 90, g: leaf(), m: new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55 }) },
    pearl: { n: 90, g: pearlShape, m: new T.MeshStandardMaterial({ roughness: 0.18, metalness: 0.05 }) }
  };
  let N = 0;
  for (const kind of Object.values(KINDS)) {
    kind.from = N;
    N += kind.n;
    kind.mesh = new T.InstancedMesh(kind.g, kind.m, kind.n);
    kind.mesh.frustumCulled = false;
    kind.mesh.castShadow = kind.mesh.receiveShadow = true;
    kind.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    kind.mesh.setColorAt(0, new T.Color(1, 1, 1)); // creates the colour list
    scene.add(kind.mesh);
  }

  /* ---------- layouts: where every flower stands. put(kind, x, y, z, size, colour, direction, turn) ---------- */
  const Z = new T.Vector3(0, 0, 1), dir = new T.Vector3(), turn = new T.Quaternion(), quat = new T.Quaternion();
  const blank = () => ({ P: new Float32Array(N * 3), Q: new Float32Array(N * 4), S: new Float32Array(N), C: new Float32Array(N * 3).fill(1) });
  function layout(fill) {
    const L = blank(), used = {};
    for (let i = 0; i < N; i++) { // whatever a layout does not use shrinks away
      L.P.set([(hash(i) - 0.5) * 3, (hash(i + 7) - 0.5) * 2, -0.5], i * 3);
      L.Q.set([0, 0, 0, 1], i * 4);
    }
    fill((kind, x, y, z, size, colour, d = [0, 0, 1], roll = 0) => {
      const k = KINDS[kind], j = (used[kind] = (used[kind] ?? -1) + 1);
      if (j >= k.n) return;
      const i = k.from + j;
      quat.setFromUnitVectors(Z, dir.set(...d).normalize()).multiply(turn.setFromAxisAngle(Z, roll));
      L.P.set([x, y, z], i * 3);
      L.Q.set(quat.toArray(), i * 4);
      L.S[i] = size;
      L.C.set(colour, i * 3);
    });
    return L;
  }
  const outward = a => -(a + PI / 2); // turns a leaf that lies flat so that it points away from the middle
  const pick = (list, i) => list[floor(hash(i * 3.7 + 2) * list.length)];

  /* a bunch of flowers that looks towards the viewer */
  function bunch(put, x, y, r, seed, roses, colours, leaves = 5, small = 5) {
    for (let i = 0; i < leaves; i++) {
      const a = (i / leaves) * PI * 2 + hash(seed + i) * 0.8;
      put('leaf', x + cos(a) * r * 0.45, y + sin(a) * r * 0.45, -0.16, r * mix(0.8, 1.15, hash(seed + i * 3)), pick([C.leaf, C.leafDark], seed + i), [cos(a) * 0.35, sin(a) * 0.35, 1], a - PI / 2);
    }
    for (let i = 0; i < roses; i++) {
      const a = i * GOLDEN + seed, d = r * 0.52 * sqrt((i + 0.35) / roses);
      put('rose', x + cos(a) * d, y + sin(a) * d, 0.14 - d * 0.25, r * mix(0.78, 0.96, hash(seed + i)), pick(colours, seed + i), [cos(a) * d / r * 0.9, sin(a) * d / r * 0.9, 1], a);
    }
    for (let i = 0; i < small; i++) {
      const a = (i / small) * PI * 2 + 0.6 + seed, d = r * mix(0.66, 0.86, hash(seed + i * 5));
      put('jasmine', x + cos(a) * d, y + sin(a) * d, 0.02, r * 0.36, C.white, [cos(a) * 0.5, sin(a) * 0.5, 1], a);
    }
  }
  /* pearls on a string that hangs between two points */
  function string(put, x1, y1, x2, y2, sag, count, size) {
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      put('pearl', mix(x1, x2, f), mix(y1, y2, f) - sag * 4 * f * (1 - f), 0.12, size, C.pearl);
    }
  }

  const LAYOUTS = {
    /* out of the open box. 0,0,0 is the middle of the opening. */
    bouquet: () => layout(put => {
      const dome = (i, n, top, low, start) => { const y = mix(top, low, i / n), r = sqrt(max(0, 1 - y * y)), a = i * GOLDEN + start; return [cos(a) * r, y, sin(a) * r, a]; };
      for (let i = 0; i < 30; i++) {
        const [x, y, z, a] = dome(i, 30, 1, -0.02, 0);
        put('rose', x * 1.08, y * 0.92 + 0.12, z * 0.76, mix(0.56, 0.7, hash(i)), pick([C.rani, C.pink, C.pink, C.blush, C.cream, C.wine], i), [x * 0.8, y * 0.55, z * 0.6 + 0.6], a);
      }
      for (let i = 0; i < 18; i++) {
        const [x, y, z, a] = dome(i, 18, 0.94, 0.04, 1.1);
        put('marigold', x * 1.2, y * 1.0 + 0.14, z * 0.84, mix(0.36, 0.46, hash(i + 4)), pick([C.marigold, C.yellow], i), [x * 0.8, y * 0.55, z * 0.6 + 0.6], a);
      }
      for (let i = 0; i < 40; i++) {
        const [x, y, z, a] = dome(i, 40, 0.98, 0, 2.3);
        put('jasmine', x * 1.36, y * 1.14 + 0.15, z * 0.96, 0.22, C.white, [x * 0.8, y * 0.6, z * 0.6 + 0.6], a);
      }
      for (let i = 0; i < 46; i++) {
        const [x, y, z, a] = dome(i, 46, 0.6, 0, 0.5);
        put('leaf', x * 1.02, y * 0.8 + 0.1, z * 0.7, mix(0.5, 0.72, hash(i + 9)), pick([C.leaf, C.leafDark, C.sage], i), [x * 0.7, 0.8, z * 0.7], outward(a));
      }
      for (let i = 0; i < 26; i++) {
        const [x, y, z] = dome(i, 26, 0.95, 0.25, 0.9);
        put('pearl', x * 1.5, y * 1.32 + 0.08, z, 0.085, C.pearl);
      }
    }),

    /* the garlands for each occasion. W and H are the size of the picture area. */
    bride: (W, H) => layout(put => { // rose swags
      const swags = max(2, round(W / 2.6)), top = H / 2 - 0.34, step = (W + 0.3) / swags, x0 = -(W + 0.3) / 2, per = min(9, floor(28 / swags));
      for (let s = 0; s < swags; s++) for (let i = 1; i < per; i++) {
        const f = i / per, x = x0 + (s + f) * step, y = top - 0.42 * 4 * f * (1 - f);
        put('rose', x, y, 0, 0.36, pick([C.rani, C.pink, C.blush, C.cream], s * 9 + i), [(f - 0.5) * 0.5, -0.15, 1], i);
        put('leaf', x, y, -0.12, 0.42, C.leaf, [0, 0.2, 1], hash(i + s) * 6.3);
      }
      for (let s = 0; s <= swags; s++) bunch(put, x0 + s * step, top + 0.04, 0.42, s * 7 + 1, 2, [C.rani, C.wine], 4, 5);
      for (let s = 0; s < swags; s++) string(put, x0 + s * step, top - 0.1, x0 + (s + 1) * step, top - 0.1, 0.72, floor(80 / swags), 0.07);
      for (const side of [-1, 1]) bunch(put, side * (W / 2 - 0.15), -H / 2 + 0.75, 0.62, side * 5 + 9, 4, [C.rani, C.pink, C.cream], 7, 6);
    }),
    groom: (W, H) => layout(put => { // two bunches and a string of pearls across, as on her frames
      const x = min(W / 2 - 0.3, 5), y = H / 2 - 0.85, r = min(0.95, W * 0.2), mixed = [C.wine, C.cream, C.cream, C.blush];
      bunch(put, -x, y, r, 3, 9, mixed, 14, 10);
      bunch(put, x, -y + 0.45, r, 8, 9, mixed, 14, 10);
      bunch(put, x + 0.1, y + 0.1, 0.55, 14, 3, mixed, 8, 6);
      bunch(put, -x - 0.1, -y, 0.5, 19, 3, mixed, 8, 6);
      string(put, -x, y, x, y, 0.36, 44, 0.09);
      string(put, -x, y, x, -y + 0.45, 1.1, 46, 0.09);
    }),
    shagun: (W, H) => layout(put => { // a ring of flowers, like the ring ceremony thali
      const rx = min(W / 2 - 0.28, H * 0.62), ry = (H - 2.5) / 2, cy = H / 2 - 0.42 - ry, at = (a, out = 0) => [cos(a) * (rx + out), cy + sin(a) * (ry + out)]; // ends above the names
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * PI * 2, [x, y] = at(a);
        put('rose', x, y, 0.02, 0.46 + 0.08 * hash(i), pick([C.pink, C.cream, C.rani, C.cream], i), [cos(a) * 0.4, sin(a) * 0.4, 1], i);
      }
      for (let i = 0; i < 52; i++) {
        const a = (i / 52) * PI * 2 + 0.06, o = i % 2 ? 0.26 : -0.26, [x, y] = at(a), [jx, jy] = at(a, o);
        put('leaf', x, y, -0.14, 0.5, pick([C.leaf, C.leafDark], i), [cos(a) * 0.3, sin(a) * 0.3, 1], a - PI / 2 + (o > 0 ? 0.6 : PI - 0.6));
        put('jasmine', jx, jy, 0.05, 0.2, C.white, [cos(a) * 0.4, sin(a) * 0.4, 1], i);
      }
      for (let i = 0; i < 60; i++) {
        put('pearl', ...at((i / 60) * PI * 2, 0.36), 0, 0.08, C.gold);
      }
    }),
    baby: (W, H) => layout(put => { // a rainbow of soft flowers
      const rx = min(W / 2 - 0.1, H * 0.78), cy = -H / 2 + 0.2, ry = H - 0.5;
      [[0, 34, 0.36, C.pink], [0.31, 32, 0.34, C.butter], [0.6, 24, 0.32, C.sky]].forEach(([inset, n, size, colour], ring) => {
        for (let i = 0; i < n; i++) {
          const a = PI * (i + 0.5) / n;
          put('marigold', cos(a) * (rx - inset), cy + sin(a) * (ry - inset), 0.05 * hash(i + ring), size, colour, [cos(a) * 0.4, sin(a) * 0.4, 1], i);
        }
      });
      for (const side of [-1, 1]) bunch(put, side * (rx - 0.3), cy + 0.25, 0.62, side + 5, 5, [C.lilac, C.blush, C.cream], 8, 8);
      for (let i = 0; i < 30; i++) put('jasmine', (hash(i) - 0.5) * W, H * (0.5 - hash(i + 50) * 0.35), -0.5, 0.16, C.white, [0, 0, 1], i);
    }),
    festive: (W, H) => layout(put => { // hanging marigold strings with mango leaves
      const cols = max(7, round(W / 0.62)) | 1, top = H / 2 - 0.12, mid = (cols - 1) / 2, weight = [];
      for (let c = 0; c < cols; c++) weight.push(0.5 + 1.6 * (abs(c - mid) / mid) ** 2 + (c % 2 ? 0.35 : 0));
      const sum = weight.reduce((a, b) => a + b);
      for (let c = 0; c < cols; c++) {
        const x = (c - mid) * (W + 0.1) / (cols - 1), n = max(2, floor(86 * weight[c] / sum));
        for (let i = 0; i < n; i++) put('marigold', x, top - 0.16 - i * 0.24, 0, 0.36, (i + c) % 4 === 3 ? C.cream : c % 2 ? C.yellow : C.marigold, [hash(i + c) * 0.5 - 0.25, 0.1, 1], i * 2);
        put('rose', x, top - 0.2 - n * 0.24, 0.02, 0.3, C.rani, [0, -0.4, 1], c);
      }
      const leaves = min(88, round(W * 9));
      for (let i = 0; i < leaves; i++) put('leaf', ((i + 0.5) / leaves - 0.5) * (W + 0.3), top + 0.12, 0.08 + (i % 2) * 0.05, 0.42 + 0.1 * (i % 2), pick([C.leaf, C.leafDark], i), [0, 0, 1], PI + (hash(i) - 0.5) * 0.5);
    }),

    /* on the closed box; the top of the lid is at y = 0.15 */
    gift: theme => layout(put => {
      const light = theme.map(v => mix(v, 1, 0.45));
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * PI * 2, outer = i % 2, r = outer ? 0.98 : 0.7, d = [cos(a) * 0.7, 0.9, sin(a) * 0.7 + 0.35];
        put('rose', cos(a) * r, outer ? 0.27 : 0.35, sin(a) * r * 0.72, outer ? 0.4 : 0.44, [theme, light, C.cream][i % 3], d, i);
      }
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * PI * 2, d = [cos(a), 0.45, sin(a) + 0.2];
        put('leaf', cos(a) * 0.9, 0.2, sin(a) * 0.64, 0.42, pick([C.leaf, C.leafDark, C.sage], i), [cos(a) * 0.3, 1, sin(a) * 0.3], outward(a));
        put('jasmine', cos(a + 0.1) * 1.13, 0.27, sin(a + 0.1) * 0.8, 0.2, C.white, d, i);
      }
      for (const side of [-1, 1]) { // flowers at the foot of the box
        for (let i = 0; i < 7; i++) put('rose', side * (1.32 + hash(i) * 0.5), -1.02 + (i % 3) * 0.13, 0.55 - i * 0.12, 0.4, [light, theme, C.cream][i % 3], [side * 0.4, 0.7, 0.8], i);
        for (let i = 0; i < 9; i++) put('leaf', side * (1.35 + hash(i + 3) * 0.4), -1.1, 0.6 - i * 0.12, 0.55, C.leaf, [side * 0.2, 0.7, 0.8], -side * (0.5 + hash(i)));
      }
    }),

    /* a flower bed along the bottom */
    bed: (W, H) => layout(put => {
      const base = -H / 2 - 0.02, spread = (i, n) => ((i + 0.5) / n - 0.5) * (W + 0.5), hill = x => 0.28 + 0.75 * (abs(x) / (W / 2)) ** 2;
      const rows = (kind, n, size, colours, rise, z) => {
        for (let i = 0; i < n; i++) {
          const x = spread((i * 7) % n, n) + (hash(i) - 0.5) * 0.2;
          put(kind, x, base + hill(x) * mix(0.15, rise, hash(i + n)), z + hash(i + 3) * 0.4, size * mix(0.85, 1.15, hash(i + 8)), pick(colours, i), [(hash(i) - 0.5) * 0.6, 0.45, 1], i);
        }
      };
      rows('rose', 44, 0.52, [C.rani, C.pink, C.blush, C.cream], 1, 0);
      rows('marigold', 60, 0.42, [C.marigold, C.yellow], 0.95, -0.2);
      rows('jasmine', 60, 0.24, [C.white], 1.35, 0.1);
      for (let i = 0; i < 90; i++) { const x = spread(i, 90); put('leaf', x, base - 0.1 + hill(x) * 0.5, -0.4, mix(0.55, 0.95, hash(i)), pick([C.leaf, C.leafDark, C.sage], i), [0, 0.2, 1], (hash(i + 2) - 0.5) * 1.3); }
    })
  };

  /* ---------- the gift box ---------- */
  const loader = new T.TextureLoader();
  const texture = url => {
    const t = loader.load(url, () => wake());
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const paper = texture('images/paper.webp');
  paper.wrapS = paper.wrapT = T.RepeatWrapping;
  const mat = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...more });
  const paperPaint = mat('#ffffff', { map: paper, roughness: 0.75 }), inside = mat('#fbe3e6'), lidPaint = mat('#c9266f', { roughness: 0.42 });
  const satin = mat('#fff0d2', { roughness: 0.32, side: T.DoubleSide }), wood = mat('#ecd3a8', { roughness: 0.7 });
  const block = (parent, paint, w, h, d, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), paint);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const gift = new T.Group(), body = new T.Group(), lid = new T.Group();
  gift.add(body, lid);
  const BW = 2.3, BH = 1.15, BD = 1.65;
  body.position.y = -BH / 2;
  for (const s of [-1, 1]) {
    block(body, paperPaint, BW, BH, 0.05, 0, 0, s * BD / 2);
    block(body, paperPaint, 0.05, BH, BD, s * BW / 2, 0, 0);
    block(body, satin, 0.26, BH + 0.004, 0.056, 0, 0, s * (BD / 2 + 0.003));
    block(body, satin, 0.056, BH + 0.004, 0.26, s * (BW / 2 + 0.003), 0, 0);
  }
  block(body, inside, BW - 0.06, 0.04, BD - 0.06, 0, -BH / 2 + 0.02);
  const LW = BW + 0.14, LD = BD + 0.14;
  block(lid, lidPaint, LW, 0.3, LD, 0, -0.1);
  block(lid, satin, 0.26, 0.306, LD + 0.012, 0, -0.1);
  block(lid, satin, LW + 0.012, 0.306, 0.26, 0, -0.1);
  { // a full bow: loops around a middle
    const bow = new T.Group();
    bow.position.y = 0.05;
    for (const [n, size, lift, off] of [[8, 0.62, 0.1, 0], [6, 0.5, 0.32, 0.3], [4, 0.32, 0.48, 0.1]]) {
      const pts = [];
      for (let i = 0; i <= 22; i++) { const a = (i / 22) * PI * 2, r = sin(a / 2); pts.push([size * r * r * 1.05, lift * r - size * 0.42 * sin(a) * r + 0.02]); }
      const loop = ribbon(pts, 0.24);
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(loop, satin);
        m.rotation.y = (i / n) * PI * 2 + off;
        m.castShadow = m.receiveShadow = true;
        bow.add(m);
      }
    }
    const knot = new T.Mesh(pearlShape, KINDS.pearl.m);
    knot.scale.setScalar(0.17);
    knot.position.y = 0.55;
    bow.add(knot);
    lid.add(bow);
  }
  const ground = new T.Mesh(new T.PlaneGeometry(9, 6), new T.ShadowMaterial({ color: '#8a2a4c', opacity: 0.13 }));
  ground.rotation.x = -PI / 2;
  ground.position.y = -BH - 0.01;
  ground.receiveShadow = true;
  gift.add(ground);
  scene.add(gift);

  /* her photos, framed in light wood like her trays, standing behind the flowers */
  const trays = photos.map(({ src, ratio }, i) => {
    const g = new T.Group(), h = 1.95, w = h * ratio, f = 0.07;
    const photo = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texture(src), toneMapped: false }));
    photo.position.z = 0.03;
    g.add(photo);
    block(g, wood, w + f * 2, h + f * 2, 0.1, 0, 0, -0.04);
    for (const s of [-1, 1]) {
      block(g, wood, f, h + f * 2, 0.24, s * (w / 2 + f / 2), 0, 0.02);
      block(g, wood, w, f, 0.24, 0, s * (h / 2 + f / 2), 0.02);
    }
    g.traverse(m => { m.castShadow = false; });
    gift.add(g);
    return { g, to: [[-1.42, 1.72, -0.7, 0.16, 0.2], [0, 2.12, -1.3, 0, 0], [1.42, 1.72, -0.7, -0.16, -0.2]][i] }; // x, y, z, lean, turn
  });

  /* ---------- places on the page: each has a box on the screen and a layout ---------- */
  let vw = 1, vh = 1, theme = C.rani, occasion = 'bride', lidColour = new T.Color('#c9266f');
  const stops = places.map(({ el, name }) => ({ el, name, cur: null, to: null, x: 0, y: 0, w: 1, h: 1, s: 1, q: new T.Quaternion(), yaw: 0, spin: 0 }));
  const stop = name => stops.find(s => s.name === name);
  function build(s) {
    const W = s.w / PX, H = s.h / PX;
    if (s.name === 'hero') { s.s = min(W / 4.55, H / 4.8); s.to = LAYOUTS.bouquet(); }
    if (s.name === 'events') s.to = LAYOUTS[occasion](W, H);
    if (s.name === 'plan') { s.s = min(W / 3.9, H / 2.75); s.to = LAYOUTS.gift(theme); }
    if (s.name === 'end') s.to = LAYOUTS.bed(W, H);
    if (s.cur) return;
    s.cur = blank();
    for (const k of 'PQSC') s.cur[k].set(s.to[k]);
    if (s.name !== 'hero' || still) return;
    s.cur.S.fill(0); // the bouquet starts small, inside the closed box
    for (let i = 0; i < N; i++) { s.cur.P[i * 3] *= 0.3; s.cur.P[i * 3 + 1] = -0.7; s.cur.P[i * 3 + 2] *= 0.3; }
  }
  function resize() {
    vw = document.documentElement.clientWidth;
    vh = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(quality ? 1 : min(devicePixelRatio || 1, vw < 700 ? 2 : 1.75));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.position.set(0, 0, vh / PX / 2 / Math.tan((camera.fov / 2) * PI / 180));
    camera.updateProjectionMatrix();
    const cam = sun.shadow.camera, sw = vw / PX / 2 + 0.5, sh = vh / PX / 2 + 0.5;
    Object.assign(cam, { left: -sw, right: sw, top: sh, bottom: -sh, near: 1, far: 40 });
    cam.updateProjectionMatrix();
    sun.position.set(-4, 13, 11);
    for (const s of stops) {
      const b = s.el.getBoundingClientRect(), changed = abs(s.w - b.width) > 2 || abs(s.h - b.height) > 2;
      Object.assign(s, { x: b.left + b.width / 2 - vw / 2, y: b.top + scrollY + b.height / 2, w: b.width, h: b.height });
      if (changed || !s.to) build(s);
    }
    wake();
  }

  /* ---------- every frame ---------- */
  const a = new T.Vector3(), b = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), m4 = new T.Matrix4(), sc = new T.Vector3(), e = new T.Euler();
  const A3 = new T.Vector3(), B3 = new T.Vector3();
  const TILT = { hero: 0.24, plan: 0.34 }, FOOT = { hero: 0.86, plan: -0.26 }; // looked at from above; how far the opening sits below the middle
  const anchor = (s, out) => out.set(s.x / PX, (vh / 2 - (s.y - scrollY)) / PX - (FOOT[s.name] || 0) * s.s, 0);
  let open = still ? 1 : 0, time = 0, last = 0, raf = 0, quality = 0, slow = 0, frames = 0, awakeUntil = 0, compiled = false, ready = false;

  function frame(now) {
    raf = 0;
    const wall = now - last, dt = clamp(wall / 1000, 0.001, 0.05);
    last = now;
    time += dt;

    /* a phone that cannot keep up first gets fewer pixels, then a picture that only moves when it is touched */
    if (ready && open === 1 && !still && quality < 2 && wall < 500) {
      frames++;
      slow += wall;
      if (frames === 45) {
        if (slow / frames > 40) { quality++; resize(); }
        frames = slow = 0;
      }
    }

    /* which two places are we between? */
    const mid = scrollY + vh / 2;
    let i = 0;
    while (i < stops.length - 2 && stops[i + 1].y < mid) i++;
    const sA = stops[i], sB = stops[i + 1], t = clamp((mid - sA.y) / (sB.y - sA.y));

    let moving = open < 1;
    for (const s of stops) {
      const tilt = TILT[s.name];
      if (!tilt) continue;
      s.spin *= exp(-dt * 3);
      s.yaw += s.held ? 0 : s.spin * dt;
      if (!s.held) s.yaw *= exp(-dt * 0.5);
      if (abs(s.yaw) > 0.01) moving = true;
      s.q.setFromEuler(e.set(tilt, s.yaw + (still ? 0 : sin(time * 0.5) * 0.16) - (s.name === 'plan' ? 0.45 : 0), 0));
    }

    /* there is one box: it belongs to the start or to the planner, whichever is closer, and changes over out of sight */
    const h = stop('hero'), p = stop('plan'), half = (p.y - h.y) / 2, home = mid - h.y < half ? h : p, first = home === h;
    anchor(home, gift.position);
    gift.quaternion.copy(home.q);
    gift.scale.setScalar(max(1e-3, home.s * smooth(half, half * 0.75, abs(mid - home.y))));
    open = still ? 1 : min(1, open + min(0.12, wall / 1000) / 1.9);
    const o = first ? smooth(0, 0.45, open) : 0;
    lid.position.set(o * 1.52, mix(0.1, 0.04, o) + sin(PI * o) * 1.1, o * 0.42);
    lid.rotation.set(0, -o * 0.75, -o * 1.2);
    trays.forEach(({ g, to }, k) => {
      const r = smooth(0.25 + k * 0.12, 0.72 + k * 0.14, open);
      g.visible = first && r > 0.01;
      g.position.set(to[0] * r, mix(-0.2, to[1], r) + (still ? 0 : sin(time * 0.8 + k * 2) * 0.025), to[2]);
      g.rotation.set(-0.12, to[4], to[3] * r);
      g.scale.setScalar(mix(0.35, 1, r));
    });
    lidPaint.color.lerp(lidColour, still ? 1 : 1 - exp(-dt * 4));

    /* the flowers: each eases towards its spot in both places, then we mix the two */
    anchor(sA, A3);
    anchor(sB, B3);
    const bloom = sA === h ? smooth(0.12, 0.4, open) : 1, near = t < 0.02 ? [sA] : t > 0.98 ? [sB] : [sA, sB];
    for (const kind of Object.values(KINDS)) {
      const M = kind.mesh, colour = M.instanceColor.array;
      for (let j = 0; j < kind.n; j++) {
        const n = kind.from + j, n3 = n * 3, r = hash(n), k = still ? 1 : (1 - exp(-dt * mix(2.4, 5.5, r))) * bloom;
        for (const { cur, to } of near) {
          for (let q = n3; q < n3 + 3; q++) {
            const d = to.P[q] - cur.P[q];
            if (abs(d) > 0.004) moving = true;
            cur.P[q] += d * k;
            cur.C[q] += (to.C[q] - cur.C[q]) * k;
          }
          cur.S[n] += (to.S[n] - cur.S[n]) * k;
          qa.fromArray(cur.Q, n * 4).slerp(qb.fromArray(to.Q, n * 4), k).toArray(cur.Q, n * 4);
        }
        const f = still ? round(t) : smooth(0, 1, clamp(t * 2.5 - 0.2 - r * 0.45)), ca = sA.cur, cb = sB.cur, lift = sin(PI * f);
        a.fromArray(ca.P, n3).multiplyScalar(sA.s).applyQuaternion(sA.q).add(A3);
        b.fromArray(cb.P, n3).multiplyScalar(sB.s).applyQuaternion(sB.q).add(B3);
        a.lerp(b, f);
        a.x += lift * (hash(n + 5) - 0.5) * 2.4;
        a.z += lift * hash(n + 9) * 0.9;
        if (!still) { a.x += sin(time * 0.9 + a.y * 0.9 + r) * 0.018; a.y += sin(time * 1.2 + r * 6.3) * 0.012; }
        qa.fromArray(ca.Q, n * 4).premultiply(sA.q);
        qb.fromArray(cb.Q, n * 4).premultiply(sB.q);
        qa.slerp(qb, f);
        if (lift > 0.01) qa.multiply(turn.setFromAxisAngle(Z, lift * (r - 0.5) * 3));
        m4.compose(a, qa, sc.setScalar(max(1e-4, mix(ca.S[n] * sA.s, cb.S[n] * sB.s, f)))).toArray(M.instanceMatrix.array, j * 16);
        for (let q = 0; q < 3; q++) colour[j * 3 + q] = mix(ca.C[n3 + q], cb.C[n3 + q], f);
      }
      M.instanceMatrix.needsUpdate = M.instanceColor.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (!ready) { ready = true; onReady?.(); }
    if (moving) awakeUntil = now + 400;
    if (!document.hidden && ((!still && quality < 2) || now < awakeUntil)) raf = requestAnimationFrame(frame);
  }
  function wake() {
    awakeUntil = performance.now() + 600;
    if (raf || !compiled) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* hold and turn the gift with a finger; swiping up and down still scrolls the page */
  for (const s of stops.filter(s => TILT[s.name])) {
    let x = 0;
    s.el.addEventListener('pointerdown', ev => { s.held = true; x = ev.clientX; s.el.setPointerCapture(ev.pointerId); });
    s.el.addEventListener('pointermove', ev => { if (!s.held) return; const d = (ev.clientX - x) * 0.011; x = ev.clientX; s.yaw += d; s.spin = clamp(d * 40, -5, 5); wake(); });
    for (const n of ['pointerup', 'pointercancel']) s.el.addEventListener(n, () => { s.held = false; });
  }
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
  new ResizeObserver(resize).observe(document.body);
  addEventListener('resize', resize);

  /* the graphics chip prepares the paints in the background, so a slow phone can scroll and tap while it waits */
  const begin = () => { compiled = true; wake(); };
  renderer.compileAsync(scene, camera).then(begin, begin);

  return {
    occasion(name) { occasion = LAYOUTS[name] ? name : 'bride'; const s = stop('events'); if (s.to) { build(s); wake(); } },
    colour(hex) { theme = rgb(hex); lidColour = new T.Color(hex); const s = stop('plan'); if (s.to) { build(s); wake(); } }
  };
}
