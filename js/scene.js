/* The house: one persistent WebGL scene behind every page.
   app.js writes the wanted state into Scene.target; this file eases towards it and draws. */
(function () {
  'use strict';
  const T = window.THREE;
  const D = Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);

  /* Each page is a different hour at the same address. */
  const SKIES = {
    dusk:    { top: '#0d2350', mid: '#43609c', hor: '#ffa67c', cloud: '#e0708a', sun: [-0.75, 0.10, -0.65], sunCol: '#ff9d6e', sunI: 1.6, hemi: 1.1, env: 0.75, lamp: 1.0, stars: 0.35, deep: '#0a1c38', hill: '#33306e', green: '#1b2c30', glow: 1.0 },
    morning: { top: '#2f86d6', mid: '#8cc4ea', hor: '#f2fbff', cloud: '#ffffff', sun: [0.55, 0.62, 0.6], sunCol: '#fff1dc', sunI: 3.0, hemi: 0.7, env: 0.8, lamp: 0.45, stars: 0, deep: '#1b5a7c', hill: '#3579a8', green: '#4a6b45', glow: 0.5 },
    golden:  { top: '#5f8cc9', mid: '#f0bd9c', hor: '#ffd9a0', cloud: '#fff0dc', sun: [0.85, 0.26, 0.42], sunCol: '#ffbf7d', sunI: 4.2, hemi: 0.45, env: 0.7, lamp: 0.6, stars: 0, deep: '#3b5470', hill: '#b98c86', green: '#5f6335', glow: 0.8 },
    mist:    { top: '#a9bcc6', mid: '#ccd8dc', hor: '#eaf0f0', cloud: '#f7fafa', sun: [0.3, 0.8, 0.5], sunCol: '#ffffff', sunI: 1.0, hemi: 0.9, env: 0.9, lamp: 0.75, stars: 0, deep: '#55707a', hill: '#93a8b0', green: '#4a5f58', glow: 0.25 },
    night:   { top: '#030818', mid: '#0a1c42', hor: '#28508a', cloud: '#1c3868', sun: [0.4, 0.55, 0.4], sunCol: '#8fb2ff', sunI: 0.55, hemi: 0.25, env: 0.55, lamp: 1.15, stars: 1, deep: '#040c1e', hill: '#0a1733', green: '#0f1c22', glow: 0.25 }
  };

  const target = {
    sky: 'dusk', az: 26, el: 5, r: 64, tx: 0, ty: 5.6, sx: -0.16, sy: 0.02, py: -0.13,
    explode: 0, build: 5, lines: 0,
    lights: [1, 1, 1, 1, 1], pull: [0, 0, 0, 0, 0], speed: 2
  };

  let renderer, scene, camera, mirrorCam, rt, water, skyMat, skyScene, pmrem, envRT, sun, hemi;
  let floors = [], hills = [], greens = [], canvas, W = 1, H = 1, dpr = 1, clock = 0, ok = false;
  let envAge = 0, skyMoving = 1, frames = 0, spent = 0;
  const cur = JSON.parse(JSON.stringify(target));
  const pal = {};
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 };

  /* ---------- small helpers ---------- */
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = hex => new T.Color(hex);

  function box(w, h, d) {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * s[f][0] / 4, uv.getY(k) * s[f][1] / 4);
    }
    return g;
  }

  function merge(list) {
    let n = 0;
    list = list.map(g => g.index ? g.toNonIndexed() : g);
    list.forEach(g => n += g.attributes.position.count);
    const out = new T.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const a = new Float32Array(n * size);
      let o = 0;
      list.forEach(g => { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; });
      out.setAttribute(name, new T.BufferAttribute(a, size));
    }
    return out;
  }

  function paint(size, draw, repeat = true) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new T.CanvasTexture(c);
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }

  /* ---------- materials ---------- */
  function makeShared() {
    // Board-marked concrete, as cast against timber shuttering.
    const concrete = paint(1024, (x, s) => {
      x.fillStyle = '#d3d2ce'; x.fillRect(0, 0, s, s);
      const n = 12;
      for (let i = 0; i < n; i++) {
        const y = i * s / n, v = 196 + rnd() * 24 | 0;
        x.fillStyle = `rgba(${v},${v},${v - 4},.55)`; x.fillRect(0, y, s, s / n);
        for (let k = 0; k < 70; k++) {
          x.fillStyle = `rgba(${rnd() > .5 ? 255 : 70},${rnd() > .5 ? 250 : 74},${80},${rnd() * .035})`;
          x.fillRect(rnd() * s, y + rnd() * s / n, 60 + rnd() * 420, 1 + rnd() * 2);
        }
        x.fillStyle = 'rgba(40,42,46,.30)'; x.fillRect(0, y, s, 2);
      }
      for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(40,40,44,${rnd() * .10})`; x.fillRect(rnd() * s, rnd() * s, 2, 2); }
      for (const a of [.25, .75]) for (const b of [.29, .79]) {
        x.fillStyle = 'rgba(40,42,46,.55)'; x.beginPath(); x.arc(a * s, b * s, 7, 0, 7); x.fill();
      }
    });
    const timber = paint(512, (x, s) => {
      x.fillStyle = '#a8723f'; x.fillRect(0, 0, s, s);
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = i * s / n;
        x.fillStyle = `rgba(${rnd() > .5 ? 214 : 70},${rnd() > .5 ? 150 : 40},${60},${.10 + rnd() * .18})`; x.fillRect(a, 0, s / n, s);
        for (let k = 0; k < 14; k++) { x.fillStyle = `rgba(60,30,10,${rnd() * .16})`; x.fillRect(a + rnd() * s / n, 0, 1, s); }
        x.fillStyle = 'rgba(30,14,4,.6)'; x.fillRect(a, 0, 2, s);
      }
    });
    return {
      concrete: new T.MeshStandardMaterial({ map: concrete, bumpMap: concrete, bumpScale: 0.6, roughness: .86, color: '#dedcd6' }),
      timber: new T.MeshStandardMaterial({ map: timber, roughness: .62 }),
      steel: new T.MeshStandardMaterial({ color: '#1c2027', roughness: .38, metalness: .8 }),
      glass: new T.MeshStandardMaterial({ color: '#b6cbd8', roughness: .03, metalness: 1, transparent: true, opacity: .2, depthWrite: false }),
      solar: new T.MeshStandardMaterial({ color: '#0e1d3a', roughness: .12, metalness: .7 }),
      soft: new T.MeshStandardMaterial({ color: '#4a5568', roughness: .95 }),
      reed: new T.MeshStandardMaterial({ color: '#7d8a55', roughness: 1 }),
      pool: new T.MeshStandardMaterial({ color: '#1f93a8', roughness: .04, metalness: .3, emissive: '#1aa3bd', emissiveIntensity: .25 })
    };
  }

  const wallGlow = () => paint(256, (x, s) => {
    x.fillStyle = '#3a2415'; x.fillRect(0, 0, s, s);
    const g = x.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#ffe0ae'); g.addColorStop(.45, '#d98f4c'); g.addColorStop(1, '#6d3f20');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) {
      const c = x.createRadialGradient(s * (.125 + i * .25), s * .12, 2, s * (.125 + i * .25), s * .12, s * .34);
      c.addColorStop(0, 'rgba(255,246,220,.95)'); c.addColorStop(1, 'rgba(255,220,160,0)');
      x.fillStyle = c; x.fillRect(0, 0, s, s);
    }
  }, false);

  /* ---------- the house ---------- */
  function makeHouse(shared, glowTex) {
    const house = new T.Group();
    const baseY = [0, 2.3, 5.5, 8.9, 12.0];
    for (let i = 0; i < 5; i++) {
      const parts = {}, edges = [];
      const mats = Object.assign({
        wall: new T.MeshStandardMaterial({ color: '#8d6a4c', roughness: .85, emissive: '#ffffff', emissiveMap: glowTex, emissiveIntensity: 0 }),
        lamp: new T.MeshStandardMaterial({ color: '#fff0d2', emissive: '#ffc476', emissiveIntensity: 0 })
      }, shared);
      const add = (m, g, x, y, z, ry = 0) => {
        if (ry) g.rotateY(ry);
        g.translate(x, y, z); (parts[m] = parts[m] || []).push(g);
      };
      const b = (m, w, h, d, x, y, z, line) => {
        add(m, box(w, h, d), x, y, z);
        if (line) edges.push(new T.EdgesGeometry(new T.BoxGeometry(w, h, d)).translate(x, y, z));
      };
      // Glazed run along x at depth z, or along z at side x
      const glazeX = (x0, x1, y0, y1, z, step = 1.7) => {
        const w = x1 - x0, h = y1 - y0, n = Math.max(1, Math.round(w / step));
        b('glass', w, h, .04, (x0 + x1) / 2, (y0 + y1) / 2, z);
        for (let k = 0; k <= n; k++) b('steel', .07, h, .14, x0 + w * k / n, (y0 + y1) / 2, z);
        b('steel', w, .08, .16, (x0 + x1) / 2, y0 + .04, z); b('steel', w, .08, .16, (x0 + x1) / 2, y1 - .04, z);
      };
      const glazeZ = (z0, z1, y0, y1, x, step = 1.7) => {
        const w = z1 - z0, h = y1 - y0, n = Math.max(1, Math.round(w / step));
        b('glass', .04, h, w, x, (y0 + y1) / 2, (z0 + z1) / 2);
        for (let k = 0; k <= n; k++) b('steel', .14, h, .07, x, (y0 + y1) / 2, z0 + w * k / n);
      };
      const wallBack = (x0, x1, y0, y1, z) => { const g = new T.PlaneGeometry(x1 - x0, y1 - y0); add('wall', g, (x0 + x1) / 2, (y0 + y1) / 2, z); };
      const wallSide = (z0, z1, y0, y1, x, dir) => { const g = new T.PlaneGeometry(z1 - z0, y1 - y0); add('wall', g, x, (y0 + y1) / 2, (z0 + z1) / 2, dir * Math.PI / 2); };
      const pendant = (x, z, top, drop, r = .2) => { b('steel', .03, drop, .03, x, top - drop / 2, z); add('lamp', new T.SphereGeometry(r, 18, 12), x, top - drop - r * .7, z); };
      const rail = (x0, x1, z, y) => { const n = Math.round((x1 - x0) / 1.4); b('glass', x1 - x0, .85, .03, (x0 + x1) / 2, y + .45, z); b('steel', x1 - x0, .05, .07, (x0 + x1) / 2, y + .9, z); for (let k = 0; k <= n; k++) b('steel', .04, .9, .04, x0 + (x1 - x0) * k / n, y + .45, z); };
      const table = (x, z, y, w = 2.6, d = 1) => {
        b('timber', w, .08, d, x, y + .78, z);
        for (const s of [-1, 1]) b('steel', .06, .76, d * .9, x + s * (w / 2 - .15), y + .38, z);
        for (const s of [-.8, 0, .8]) { b('soft', .46, .08, .46, x + s, y + .46, z + d * .85); b('soft', .46, .5, .06, x + s, y + .72, z + d * .85 + .22); b('steel', .05, .44, .05, x + s, y + .22, z + d * .85); }
      };
      const shelves = (x, z, y, w, h) => {
        const n = Math.floor(h / .5);
        for (let k = 0; k <= n; k++) b('timber', w, .05, .36, x, y + k * .5, z);
        for (let k = 0; k < n; k++) for (let q = -w / 2 + .1; q < w / 2 - .1; q += .12) if (rnd() > .35) b(rnd() > .75 ? 'concrete' : rnd() > .5 ? 'soft' : 'steel', .07 + rnd() * .04, .22 + rnd() * .18, .24, x + q, y + k * .5 + .18, z);
      };

      if (i === 0) {            // Foundations, plant room and terrace: cloud and platforms
        b('concrete', 28, .34, 15, 1, 2.13, 0, 1);
        b('concrete', 26, 2.6, .5, 1, .65, -6.4, 1);
        b('concrete', .5, 2.6, 12.4, -11.6, .65, 0, 1); b('concrete', .5, 2.6, 12.4, 13.8, .65, 0, 1);
        b('concrete', 11, 2.6, .5, -6.2, .65, 6.2, 1); b('concrete', 26, .5, 13, 1, -.35, 0);
        glazeX(-.7, 13.5, .1, 1.96, 6.2, 1.18); wallBack(-.7, 13.5, -.1, 1.96, 2.6);
        for (let k = 0; k < 11; k++) { b('steel', .8, 1.6, .7, .4 + k * 1.2, .9, 3.5); for (let q = 0; q < 6; q++) b('lamp', .5, .03, .02, .4 + k * 1.2, .35 + q * .22, 3.87); }
        b('pool', 8.6, .06, 3, 8.6, 2.32, 5.1); b('concrete', 9.2, .14, .3, 8.6, 2.35, 6.75); b('concrete', 9.2, .14, .3, 8.6, 2.35, 3.45); b('concrete', .3, .14, 3.6, 4.15, 2.35, 5.1); b('concrete', .3, .14, 3.6, 13.05, 2.35, 5.1);
        for (let k = 0; k < 9; k++) b('concrete', 4.4, .22, .52, -8.6, 1.95 - k * .24, 7.75 + k * .5, k % 3 === 0);
        b('timber', 9, .16, 2.6, -8.6, .16, 13.1, 1); for (const s of [-4, 0, 4]) for (const q of [-1, 1]) b('steel', .12, 1.4, .12, -8.6 + s, -.3, 13.1 + q);
        for (const s of [-12, -9.9, -7.3, -5.2]) b('lamp', .12, .34, .12, s, .42, 14.2);
        rail(-5.6, 3.6, 7.3, 2.3);
      }
      if (i === 1) {            // Ground floor: data and AI
        b('concrete', 17, .3, 10.4, -2.4, 3.05, -.6, 1);
        b('concrete', .45, 2.9, 9.4, -10.4, 1.45, -.9, 1); b('concrete', 16, 2.9, .4, -2.4, 1.45, -5.4, 1);
        b('concrete', 3.4, 2.9, .5, -8.6, 1.45, 3.6, 1);
        glazeX(-6.9, 5.2, .02, 2.9, 3.6); glazeZ(-5.2, 3.6, .02, 2.9, 5.2);
        wallBack(-10.2, 5.1, 0, 2.9, -5.15); wallSide(-5.2, 3.4, 0, 2.9, -10.15, 1);
        b('timber', 15.4, .05, 8.8, -2.5, .03, -.9); b('timber', 15.4, .04, 8.8, -2.5, 2.88, -.9);
        table(-3.6, .6, 0, 3.4, 1.2); table(1.6, .2, 0, 2.8, 1.1);
        for (const x of [-4.8, -3.6, -2.4, .9, 2.3]) pendant(x, .5, 2.9, .8);
        shelves(-2.6, -4.7, .1, 6, 2.5);
        b('soft', 2.8, .42, 1.1, -7.6, .3, -1.8); b('soft', 2.8, .5, .3, -7.6, .7, -2.3);
        for (let k = 0; k < 11; k++) b('timber', 1.1, .08, 2.0, 3.6, .25 + k * .26, -.6 - k * .3 - .3);
        for (const x of [9.6, 12.6]) b('steel', .2, 2.95, .2, x, 1.48, 2.2);
        b('steel', .2, 2.95, .2, 12.6, 1.48, -4);
      }
      if (i === 2) {            // The long cantilever: web and mobile products
        b('concrete', 24.4, .42, 10.6, 3.4, 0, 0, 1); b('concrete', 24.4, .36, 10.6, 3.4, 3.2, 0, 1);
        b('concrete', .45, 3, 10, -8.5, 1.6, 0, 1); b('concrete', 24, 3, .4, 3.4, 1.6, -5, 1);
        glazeX(-1.6, 15, .22, 3.02, 4.6); glazeZ(-4.8, 4.6, .22, 3.02, 15);
        wallBack(-8.2, 14.9, .2, 3.02, -4.75); wallSide(-4.8, 4.4, .2, 3.02, -8.2, 1);
        for (let k = 0; k < 34; k++) b('timber', .08, 2.82, .24, -8.3 + k * .2, 1.62, 4.72);
        b('timber', 23.4, .05, 9.4, 3.4, .24, -.1); b('timber', 23.6, .05, 10, 3.4, -.24, 0); b('timber', 23.4, .05, 9.4, 3.4, 3, -.1);
        for (const x of [0, 4.2, 8.4, 12.4]) { table(x + .4, .9, .22, 3, 1.1); for (const s of [-.7, .7]) { b('steel', .85, .5, .04, x + .4 + s, 1.42, .9); b('lamp', .78, .43, .01, x + .4 + s, 1.42, .93); } }
        for (let x = -.6; x < 14.5; x += 1.9) pendant(x, 1.6, 3, .55, .17);
        shelves(4, -4.35, .3, 7, 2.5); shelves(12, -4.35, .3, 3.4, 2.5);
        b('concrete', .3, 2.8, 4, 6.4, 1.6, -3);
      }
      if (i === 3) {            // Upper studio: product design
        b('concrete', 13.4, .34, 9.6, -3.4, 0, -.2, 1);
        b('concrete', 13, 2.9, .4, -3.4, 1.5, -4.6, 1); b('concrete', .4, 2.9, 8.6, 2.9, 1.5, -.5, 1);
        glazeX(-9.6, .2, .18, 2.92, 3.8, 1.95); glazeZ(-4.4, 3.8, .18, 2.92, -9.6); b('concrete', 2.6, 2.9, .4, 1.6, 1.5, 3.8, 1);
        wallBack(-9.5, 2.7, .17, 2.92, -4.35); wallSide(-4.4, 3.6, .17, 2.92, 2.65, -1);
        b('timber', 12.2, .05, 8, -3.4, .2, -.3); b('timber', 12.2, .05, 8, -3.4, 2.92, -.3);
        table(-6.4, .8, .2, 3.4, 1.4); table(-2, .8, .2, 3, 1.2);
        for (let k = 0; k < 6; k++) b(k % 3 ? 'concrete' : 'soft', 1, 1.3 - (k % 2) * .4, .04, -8 + k * 1.5, 1.8, -4.28);
        for (const x of [-7.4, -5.4, -2.7, -1.2]) pendant(x, .9, 2.92, .7, .24);
        rail(3.4, 15.2, 4.9, .02); for (const x of [6, 9]) { b('timber', 1.9, .1, .75, x, .42, 2.6); b('timber', .8, .08, .75, x - 1.15, .72, 2.6); }
        for (const [x, z] of [[13.6, 2.6], [13.9, -2.4]]) { b('concrete', 1.2, .8, 1.2, x, .4, z); for (let k = 0; k < 90; k++) { const a = rnd() * 6.28, u = rnd(), l = .7 + rnd() * .8, q = .5 * Math.sqrt(u); const c = new T.ConeGeometry(.045, l, 4); c.rotateX((rnd() - .5) * .8); c.rotateZ((rnd() - .5) * .8); add('reed', c, x + Math.cos(a) * q, .8 + l / 2, z + Math.sin(a) * q); } }
      }
      if (i === 4) {            // Roof: care
        b('concrete', 16.4, .36, 11.6, -3.6, .1, -.1, 1); b('timber', 16, .05, 11.2, -3.6, -.1, -.1);
        glazeX(-8.4, -5, .3, 1.5, 1.4, 1.1); glazeX(-8.4, -5, .3, 1.5, -1.4, 1.1); glazeZ(-1.4, 1.4, .3, 1.5, -8.4, 1.4); glazeZ(-1.4, 1.4, .3, 1.5, -5, 1.4);
        b('lamp', 2.6, .06, 1.8, -6.7, .4, 0); b('concrete', 4, .2, 3.4, -6.7, 1.6, 0, 1);
        b('concrete', 1.2, 2.4, 1.6, 2.4, 1.4, -2.6, 1);
        for (let k = 0; k < 4; k++) for (let q = 0; q < 2; q++) { const g = box(1.35, .06, 2); g.rotateX(-.22); add('solar', g, -3 + k * 1.5, .62, .4 + q * 2.4 - 1); }
      }

      const g = new T.Group();
      for (const m in parts) {
        const mesh = new T.Mesh(merge(parts[m]), mats[m]);
        mesh.castShadow = m !== 'glass' && m !== 'lamp'; mesh.receiveShadow = m !== 'glass';
        if (m === 'glass') mesh.renderOrder = 3;
        g.add(mesh);
      }
      const pts = [];
      edges.forEach(e => pts.push(...e.attributes.position.array));
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      const lines = new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }));
      const lp = [[6, 1, 5], [-2, 2, .5], [6, 1.8, 1.4], [-4, 1.8, .8], [-6.7, 1, 0]][i];
      const light = new T.PointLight('#ffb066', 0, 26, 1.7); light.position.set(...lp); g.add(light);
      house.add(g, lines);
      floors.push({ g, lines, light, wall: mats.wall, lamp: mats.lamp, y: baseY[i] });
    }
    return house;
  }

  /* ---------- landscape ---------- */
  const wob = (a, s) => Math.sin(a * 3 + s) * .5 + Math.sin(a * 7 + s * 2.1) * .3 + Math.sin(a * 17 + s * 3.7) * .14 + Math.sin(a * 41 + s) * .06;

  function pineGeometry() {
    const p = [], layers = 20, seg = 18;
    for (let l = 0; l < layers; l++) {
      const t = l / layers, y = .9 + t * 8.6, r = (1 - t) * 1.75 + .1, drop = .5 + (1 - t) * .55, tw = rnd() * 6;
      for (let s = 0; s < seg; s++) {
        const a = tw + s / seg * 6.283, a2 = tw + (s + .62) / seg * 6.283, am = (a + a2) / 2, k = r * (.62 + rnd() * .5);
        p.push(0, y + .5, 0, Math.cos(a2) * k * .5, y - drop * .25, Math.sin(a2) * k * .5, Math.cos(am) * k, y - drop, Math.sin(am) * k);
        p.push(0, y + .5, 0, Math.cos(am) * k, y - drop, Math.sin(am) * k, Math.cos(a) * k * .5, y - drop * .25, Math.sin(a) * k * .5);
      }
    }
    for (let s = 0; s < 6; s++) { const a = s / 6 * 6.283, b = (s + 1) / 6 * 6.283; p.push(Math.cos(a) * .13, 0, Math.sin(a) * .13, 0, 8, 0, Math.cos(b) * .13, 0, Math.sin(b) * .13); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    return g;
  }

  const islandH = (x, z) => {
    const a = Math.atan2(z + 9, x), r = Math.hypot((x - 1) / 1.5, z + 9);
    return clamp((19 + wob(a, 2) * 3.4 - r) / 6, -1, 1) * 1.25 + (r < 17 && z < -9 ? (1 - r / 17) * 1.6 : 0) + Math.sin(x * .9) * Math.cos(z * .8) * .09;
  };

  function makeLand(root) {
    const land = new T.PlaneGeometry(80, 64, 160, 128); land.rotateX(-Math.PI / 2); land.translate(0, 0, -8);
    const p = land.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, islandH(p.getX(i), p.getZ(i)) - .05);
    land.computeVertexNormals();
    const lm = new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide }); greens.push([lm, 1]);
    const lmesh = new T.Mesh(land, lm); lmesh.receiveShadow = true; root.add(lmesh);

    const pine = pineGeometry(), pm = new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide }); greens.push([pm, .8]);
    const spots = [];
    for (let i = 0; i < 900 && spots.length < 74; i++) {
      const x = -32 + rnd() * 66, z = -28 + rnd() * 34;
      if (islandH(x, z) < .5 || (x > -14.5 && x < 17 && z > -10)) continue;
      if (spots.some(s => Math.hypot(s[0] - x, s[2] - z) < 1.6)) continue;
      spots.push([x, islandH(x, z) - .2, z, .75 + rnd() * .85]);
    }
    const near = new T.InstancedMesh(pine, pm, spots.length), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    spots.forEach((s, i) => { m.compose(new T.Vector3(s[0], s[1], s[2]), q.setFromAxisAngle(up, rnd() * 6), new T.Vector3(s[3], s[3] * (.9 + rnd() * .3), s[3])); near.setMatrixAt(i, m); });
    near.castShadow = true; near.frustumCulled = false; root.add(near);

    const rock = new T.IcosahedronGeometry(1, 3), rp = rock.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = 1 + Math.sin(x * 4 + y * 3) * .1 + Math.sin(z * 5 - y * 4) * .09; rp.setXYZ(i, x * k, y * k * .62, z * k); }
    rock.computeVertexNormals();
    const rm = new T.MeshStandardMaterial({ color: '#77787a', roughness: .95 }), rocks = new T.InstancedMesh(rock, rm, 60);
    for (let i = 0; i < 60; i++) {
      let x, z, t = 0;
      do { x = -34 + rnd() * 70; z = -4 + rnd() * 16; } while (t++ < 200 && (Math.abs(islandH(x, z)) > .3 || (x > -14 && x < 15 && z < 16)));
      const s = .3 + rnd() * 1.1; m.compose(new T.Vector3(x, -.05, z), q.setFromAxisAngle(up, rnd() * 6), new T.Vector3(s, s, s)); rocks.setMatrixAt(i, m);
    }
    rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; root.add(rocks);

    // Far shore and three ranges of hills, each paler than the one before
    const fm = new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }); hills.push([fm, .34]);
    const far = new T.InstancedMesh(pine, fm, 420);
    for (let i = 0; i < 420; i++) {
      const a = 1.15 + rnd() * 3.98, r = 142 + rnd() * 16, s = 1.1 + rnd() * 1.1;
      m.compose(new T.Vector3(Math.sin(a) * r, wob(a, 5) * 2, Math.cos(a) * r), q.setFromAxisAngle(up, a), new T.Vector3(s * 1.2, s, s * 1.2)); far.setMatrixAt(i, m);
    }
    far.frustumCulled = false; root.add(far);
    [[150, 3, 3, 5, .34], [260, 11, 9, 1, .5], [370, 24, 17, 9, .68], [470, 40, 25, 14, .82]].forEach(([R, h, amp, s, haze]) => {
      const n = 360, v = [], ix = [];
      for (let i = 0; i <= n; i++) { const a = i / n * 6.283185; v.push(Math.sin(a) * R, -4, Math.cos(a) * R, Math.sin(a) * R, Math.max(.6, h + wob(a, s) * amp), Math.cos(a) * R); if (i < n && (R > 200 || Math.cos(a) < .4)) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix);
      const mat = new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }); hills.push([mat, haze]);
      const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; root.add(mesh);
    });
  }

  /* ---------- sky and water ---------- */
  const NOISE = `
    float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}`;

  function makeSky() {
    const u = n => ({ value: new T.Color(n) });
    skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: u(0), mid: u(0), hor: u(0), cloud: u(0), sunCol: u(0), sunDir: { value: new T.Vector3() }, stars: { value: 0 }, glow: { value: 0 }, time: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,cloud,sunCol,sunDir;uniform float stars,glow,time;${NOISE}
        void main(){vec3 n=normalize(d);float y=max(n.y,0.);
          vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.09,.5,y));
          float s=max(dot(n,normalize(sunDir)),0.);c+=sunCol*(pow(s,5.)*.22+pow(s,60.)*.35)*glow;
          vec2 q=n.xz/(y+.16);float w=fbm(q*vec2(.55,1.5)+vec2(time*.006,0.));float m=smoothstep(.50,.80,w)*smoothstep(.02,.14,y);
          c=mix(c,cloud,m*.62);
          if(stars>.01){vec2 g=vec2(atan(n.x,n.z)*90.,n.y*130.);vec2 id=floor(g);float r=h2(id);vec2 o=fract(g)-.5-(vec2(h2(id+3.),h2(id+7.))-.5)*.6;
            c+=vec3(.9,.95,1.)*step(.93,r)*smoothstep(.10,.0,length(o))*(.3+.7*h2(id+1.))*stars*(1.-m)*smoothstep(.06,.3,y);}
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const geo = new T.SphereGeometry(500, 48, 32);
    const mesh = new T.Mesh(geo, skyMat); mesh.renderOrder = -10; mesh.frustumCulled = false; scene.add(mesh);
    skyScene = new T.Scene(); skyScene.add(new T.Mesh(geo, skyMat));
  }

  function makeWater() {
    rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 });
    water = new T.Mesh(new T.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: { refl: { value: rt.texture }, tm: { value: new T.Matrix4() }, time: { value: 0 }, deep: { value: new T.Color() }, hor: { value: new T.Color() } },
      vertexShader: 'uniform mat4 tm;varying vec4 r;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform sampler2D refl;uniform float time;uniform vec3 deep,hor;varying vec4 r;varying vec3 w;${NOISE}
        float hgt(vec2 p){return ns(p*vec2(.35,1.1)+vec2(time*.16,time*.22))*.6+ns(p*vec2(1.1,2.9)-vec2(time*.24,time*.1))*.28+ns(p*vec2(3.,6.)+time*.4)*.1;}
        void main(){vec3 v=normalize(cameraPosition-w);float dist=length(cameraPosition-w);float calm=1./(1.+dist*.012);
          float e=.12;float h=hgt(w.xz);vec2 n=vec2(hgt(w.xz+vec2(e,0.))-h,hgt(w.xz+vec2(0.,e))-h)/e;
          vec2 uv=r.xy/r.w;vec2 o=n*vec2(.010,.030)*calm*1.3;
          vec3 c=vec3(0.);float t=0.;
          for(int i=0;i<6;i++){float k=float(i)/5.;float g=1.-k*.6;c+=texture2D(refl,clamp(uv+o*(1.+k)+vec2(0.,-k*.020*calm),.001,.999)).rgb*g;t+=g;}
          c/=t;
          float f=mix(.42,.97,pow(1.-clamp(v.y,0.,1.),2.2));
          c=mix(deep,c,f);c+=hor*max(0.,n.y)*.05*calm;
          c=mix(c,hor,smoothstep(90.,330.,length(w.xz))*.55);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }));
    scene.add(water);
  }

  /* ---------- palette easing ---------- */
  const COLS = ['top', 'mid', 'hor', 'cloud', 'sunCol', 'deep', 'hill', 'green'], NUMS = ['sunI', 'hemi', 'env', 'lamp', 'stars', 'glow'];
  function stepPalette(k) {
    const s = SKIES[target.sky]; let move = 0;
    for (const c of COLS) {
      const t = lin(s[c]);
      if (!pal[c]) pal[c] = t.clone();
      move += Math.abs(pal[c].r - t.r) + Math.abs(pal[c].g - t.g) + Math.abs(pal[c].b - t.b);
      pal[c].lerp(t, k);
    }
    for (const n of NUMS) pal[n] = pal[n] === undefined ? s[n] : pal[n] + (s[n] - pal[n]) * k;
    const sd = new T.Vector3(...s.sun).normalize(); pal.sun = pal.sun ? pal.sun.lerp(sd, k) : sd;
    skyMoving = move;
    const u = skyMat.uniforms;
    u.top.value.copy(pal.top); u.mid.value.copy(pal.mid); u.hor.value.copy(pal.hor); u.cloud.value.copy(pal.cloud); u.sunCol.value.copy(pal.sunCol);
    u.sunDir.value.copy(pal.sun); u.stars.value = pal.stars; u.glow.value = pal.glow;
    water.material.uniforms.deep.value.copy(pal.deep); water.material.uniforms.hor.value.copy(pal.hor);
    sun.color.copy(pal.sunCol); sun.intensity = pal.sunI; sun.position.copy(pal.sun).multiplyScalar(70); sun.position.y = Math.max(sun.position.y, 9);
    hemi.color.copy(pal.mid); hemi.groundColor.copy(pal.deep); hemi.intensity = pal.hemi;
    scene.fog.color.copy(pal.hor).lerp(pal.mid, .4);
    for (const [m, haze] of hills) m.color.copy(pal.hill).lerp(pal.hor, haze * .72);
    for (const [m, f] of greens) m.color.copy(pal.green).multiplyScalar(f);
    if (skyMoving > .02 ? envAge++ % 6 === 0 : envAge !== 0) {
      const old = envRT; envRT = pmrem.fromScene(skyScene, .03, 1, 900); scene.environment = envRT.texture; if (old) old.dispose();
      if (skyMoving <= .02) envAge = 0;
    }
    scene.traverse(o => { if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = pal.env; });
  }

  /* ---------- frame ---------- */
  function apply(dt, instant) {
    const k = instant ? 1 : 1 - Math.exp(-dt * target.speed);
    for (const n of ['az', 'el', 'r', 'tx', 'ty', 'sx', 'sy', 'py', 'explode', 'build', 'lines']) cur[n] += (target[n] - cur[n]) * k;
    for (let i = 0; i < 5; i++) {
      cur.lights[i] += (target.lights[i] - cur.lights[i]) * (instant ? 1 : 1 - Math.exp(-dt * 4));
      cur.pull[i] += (target.pull[i] - cur.pull[i]) * k;
    }
    stepPalette(instant ? 1 : 1 - Math.exp(-dt * 1.9));
    pointer.cx += (pointer.x - pointer.cx) * Math.min(1, dt * 2.5); pointer.cy += (pointer.y - pointer.cy) * Math.min(1, dt * 2.5);

    floors.forEach((f, i) => {
      const b = clamp(cur.build - i), y = f.y + cur.explode * i * 5.4;
      f.g.visible = b > .004;
      f.g.position.set(cur.pull[i] * 2.2, y + (1 - ease(b)) * 26, cur.pull[i] * 3.2);
      f.lines.position.set(cur.pull[i] * 2.2, y, cur.pull[i] * 3.2);
      f.lines.material.opacity = Math.max(cur.lines, cur.pull[i] * .55); f.lines.visible = f.lines.material.opacity > .01;
      const l = cur.lights[i] * pal.lamp;
      f.wall.emissiveIntensity = l * .95; f.lamp.emissiveIntensity = l * 4.2; f.light.intensity = l * 62;
    });

    const asp = W / H, portrait = clamp((1.25 - asp) / .7);
    const r = cur.r * Math.max(1, Math.min(2.15, 1.2 / asp));
    const az = (cur.az + pointer.cx * 3.2) * D, el = (cur.el + pointer.cy * -1.1) * D;
    camera.aspect = asp;
    camera.position.set(cur.tx + Math.sin(az) * Math.cos(el) * r, Math.max(1.6, cur.ty + Math.sin(el) * r), Math.cos(az) * Math.cos(el) * r);
    camera.lookAt(cur.tx, cur.ty, 0);
    const ox = cur.sx * (1 - portrait), oy = cur.sy * (1 - portrait) + cur.py * portrait;
    camera.setViewOffset(W, H, ox * W, oy * H, W, H);
    camera.updateMatrixWorld();
  }

  function draw() {
    // Mirror pass for the lake
    mirrorCam.position.copy(camera.position); mirrorCam.position.y *= -1;
    mirrorCam.lookAt(cur.tx, -cur.ty, 0); mirrorCam.updateMatrixWorld();
    const P = mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    P.elements[9] *= -1; // the vertical lens shift is mirrored too
    mirrorCam.projectionMatrixInverse.copy(P).invert();
    const tm = water.material.uniforms.tm.value;
    tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(P).multiply(mirrorCam.matrixWorldInverse);
    water.visible = false; renderer.clippingPlanes = [clip];
    renderer.setRenderTarget(rt); renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(null); renderer.clippingPlanes = []; water.visible = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = true;
  }
  let clip;

  function resize() {
    if (!ok) return;
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    rt.setSize(Math.round(W * Math.min(dpr, 1.5) * .7), Math.round(H * Math.min(dpr, 1.5) * .7));
  }

  window.Scene = {
    target, pointer,
    init(el) {
      canvas = el;
      if (!T) return false;
      try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      clip = new T.Plane(new T.Vector3(0, 1, 0), .02);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      scene = new T.Scene(); scene.fog = new T.FogExp2('#888888', .0022);
      camera = new T.PerspectiveCamera(28, 1, 1, 1200); mirrorCam = new T.PerspectiveCamera(28, 1, 1, 1200); mirrorCam.matrixAutoUpdate = true;
      pmrem = new T.PMREMGenerator(renderer);
      sun = new T.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05;
      Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 40, bottom: -22, near: 1, far: 170 }); scene.add(sun);
      hemi = new T.HemisphereLight('#fff', '#222', 1); scene.add(hemi);
      makeSky(); makeWater(); makeLand(scene); scene.add(makeHouse(makeShared(), wallGlow()));
      ok = true; envAge = 1; resize(); apply(0, true); addEventListener('resize', resize);
      return true;
    },
    resize,
    snap() { if (ok) apply(0, true); },
    set(name, v) { if (Array.isArray(v)) v.forEach((x, i) => cur[name][i] = x); else cur[name] = v; },
    frame(dt, visible) {
      if (!ok) return;
      clock += dt; skyMat.uniforms.time.value = water.material.uniforms.time.value = clock;
      apply(dt, false);
      if (!visible) return;
      draw();
      // Lower the resolution on slow machines instead of dropping frames
      frames++; spent += dt;
      if (frames === 50) { if (spent / frames > .030 && dpr > 1) { dpr = Math.max(1, dpr - .5); resize(); } frames = 0; spent = 0; }
    },
    still() { if (ok) { apply(0, true); draw(); } }
  };
})();
