/* The product scene: real 3D devices whose screens are drawn live.
   app.js calls Scene.show(layout, options); every object eases to its place. */
(function () {
  'use strict';
  const T = window.THREE;
  const C = { blue: '#1f1fe8', ink: '#0a0a3c', pale: '#e8eaff', white: '#ffffff', coral: '#ff6b45', mint: '#5fe3b5', sun: '#ffd24a', sky: '#8fb4ff', grey: '#6b6f9c' };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const UI = '"Mona Sans", system-ui, sans-serif', CODE = '"JetBrains Mono", monospace';

  let renderer, scene, camera, root, canvas, ok = false, W = 1, H = 1, dpr = 1, clock = 0, frames = 0, spent = 0;
  const things = {}, screens = [], pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  const state = { layout: 'hero', stage: 3, active: 0, on: [1, 1, 1, 1, 1], lift: 0, stageNow: 3 };

  /* ---------- drawing kit for the screens ---------- */
  function kit(x) {
    const k = {
      x,
      box(a, b, w, h, f, r = 0, s, lw = 2) { x.beginPath(); x.roundRect(a, b, Math.max(0, w), Math.max(0, h), r); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw; x.stroke(); } },
      text(s, a, b, size, f, w = 500, al = 'left', fam = UI) { x.font = `${w} ${size}px ${fam}`; x.fillStyle = f; x.textAlign = al; x.fillText(s, a, b); },
      dot(a, b, r, f) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = f; x.fill(); },
      line(pts, c, lw) { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = c; x.lineWidth = lw; x.lineJoin = x.lineCap = 'round'; x.stroke(); },
      cursor(a, b, c, label, s = 1) {
        x.save(); x.translate(a, b); x.scale(s, s); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 34); x.lineTo(9, 26); x.lineTo(24, 26); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
        if (label) { x.font = `600 20px ${UI}`; const w = x.measureText(label).width; k.box(20, 34, w + 28, 36, c, 10); k.text(label, 34, 59, 20, C.ink, 600); } x.restore();
      }
    };
    return k;
  }

  function screen(w, h, draw, fps = 12) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter;
    const s = { tex, k: kit(c.getContext('2d')), w, h, draw, fps, last: -9 };
    s.paint = t => { s.k.x.clearRect(0, 0, w, h); draw(s.k, t, w, h); tex.needsUpdate = true; s.last = t; };
    screens.push(s); return s;
  }

  /* The sample product on the laptop. `st` goes 0 research, 1 wireframe, 2 build, 3 live. */
  function product(k, t, w, h) {
    const st = state.stageNow, x = k.x;
    if (st < .6) return research(k, t, w, h, st);
    const built = smooth((st - 1.25) / 1.35), live = smooth((st - 2.5) / .5), cut = built * (w + 160) - 80;
    wire(k, w, h);
    x.save(); x.beginPath(); x.rect(0, 0, cut, h); x.clip(); real(k, t, w, h, live); x.restore();
    if (built > .01 && built < .99) { k.box(cut - 3, 0, 6, h, C.coral); k.cursor(cut, h * .44 + Math.sin(t * 2) * 40, C.coral, 'Engineer', 1.5); }
    if (st < 1.35) { const a = 420 + Math.sin(t * .9) * 90, b = 330 + Math.cos(t * .7) * 60; k.box(312, 250, 640, 330, null, 6, C.blue, 5); [[312, 250], [952, 250], [312, 580], [952, 580]].forEach(p => k.box(p[0] - 8, p[1] - 8, 16, 16, '#fff', 2, C.blue, 4)); k.cursor(a + 200, b + 80, C.mint, 'Designer', 1.5); }
  }
  function research(k, t, w, h, st) {
    k.box(0, 0, w, h, '#f4f5ff');
    for (let a = 40; a < w; a += 40) for (let b = 40; b < h; b += 40) k.dot(a, b, 1.6, '#c9cdf0');
    k.text('What people told us', 70, 96, 40, C.ink, 650);
    const n = [['I retype every', 'order by hand', C.sun, 70, 150], ['We find out about', 'delays from', C.coral, 370, 190, 'customers'], ['Nobody trusts', 'the stock count', C.mint, 680, 150], ['Month end takes', 'four days', C.sky, 980, 200]];
    n.forEach((q, i) => { const p = smooth((st + 1.05) * 2 - i * .1); k.x.save(); k.x.translate(q[3] + 120, q[4] + 110 + Math.sin(t + i) * 5); k.x.rotate([-.03, .025, -.015, .03][i]); k.x.scale(p, p); k.box(-120, -110, 250, 220, q[2], 6); k.text(q[0], -98, -60, 26, C.ink, 600); k.text(q[1], -98, -26, 26, C.ink, 600); if (q[5]) k.text(q[5], -98, 8, 26, C.ink, 600); k.x.restore(); });
    const y = 590; k.line([[190, y], [1090, y]], C.blue, 5);
    [['Order placed', 190], ['Stock checked', 490], ['Packed', 790], ['Delivered', 1090]].forEach(([s, a], i) => { k.box(a - 110, y - 40, 220, 80, i === 1 ? C.blue : '#fff', 40, C.blue, 4); k.text(s, a, y + 9, 26, i === 1 ? '#fff' : C.ink, 600, 'center'); });
    k.text('Start here', 490, 690, 26, C.blue, 650, 'center'); k.cursor(520 + Math.sin(t) * 40, 610 + Math.cos(t) * 20, C.coral, 'Lead', 1.5);
  }
  function wire(k, w, h) {
    k.box(0, 0, w, h, '#fbfbff'); const s = '#aab0dc';
    k.box(32, 32, 210, h - 64, null, 10, s, 3); for (let i = 0; i < 6; i++) k.box(56, 130 + i * 62, 150, 16, '#dadef6', 8);
    k.box(280, 44, 300, 34, '#dadef6', 8); k.box(1080, 40, 160, 48, null, 24, s, 3);
    for (let i = 0; i < 3; i++) k.box(280 + i * 326, 120, 300, 110, null, 10, s, 3);
    k.box(280, 256, 626, 300, null, 10, s, 3); k.line([[280, 256], [906, 556]], '#dadef6', 3); k.line([[906, 256], [280, 556]], '#dadef6', 3);
    k.box(932, 256, 300, 300, null, 10, s, 3); for (let i = 0; i < 3; i++) k.box(280, 590 + i * 66, 952, 46, null, 8, s, 3);
  }
  function real(k, t, w, h, live) {
    k.box(0, 0, w, h, '#ffffff'); k.box(0, 0, 250, h, C.ink);
    k.box(36, 40, 34, 34, C.coral, 8); k.text('Roastery', 84, 68, 28, '#fff', 650);
    ['Orders', 'Stock', 'Deliveries', 'Customers', 'Invoices'].forEach((s, i) => { if (!i) k.box(20, 118, 210, 50, C.blue, 12); k.text(s, 40, 152 + i * 60, 24, i ? '#aab0dc' : '#fff', 560); });
    k.text('Orders today', 282, 74, 36, C.ink, 650); k.box(1070, 36, 170, 52, C.blue, 26); k.text('New order', 1155, 70, 23, '#fff', 620, 'center');
    const up = Math.floor(live * (t % 60) / 4);
    [['To pack', 38 + up, C.pale], ['On the road', 112, '#dff8ee'], ['Needs a call', 3, '#ffe1d8']].forEach(([s, n, c], i) => { k.box(282 + i * 322, 116, 304, 114, c, 14); k.text(s, 304 + i * 322, 154, 23, C.ink, 520); k.text(String(n), 304 + i * 322, 208, 48, C.ink, 680); });
    k.box(282, 254, 626, 304, null, 14, '#dfe2f7', 2.5); k.text('Bags roasted this week', 306, 296, 23, C.ink, 600);
    [.52, .66, .48, .8, .92, .6, .34].forEach((v, i) => { const g = v * (1 + .05 * Math.sin(t * 1.6 + i)) * 190; k.box(312 + i * 84, 512 - g, 56, g, i === 4 ? C.coral : C.blue, 8); k.text('MTWTFSS'[i], 340 + i * 84, 542, 20, C.grey, 560, 'center'); });
    k.box(932, 254, 306, 304, C.ink, 14); k.text('Van 2', 956, 296, 23, '#fff', 620); k.text('Next stop, 11:40', 956, 326, 20, '#aab0dc', 500);
    const path = [[970, 510], [1010, 440], [1080, 460], [1110, 390], [1190, 370]]; k.line(path, '#4a4ea0', 9);
    const q = (t * .12) % 1 * 4, i = Math.floor(q), f = q - i; k.dot(path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f, 15, C.coral); path.forEach(p => k.dot(p[0], p[1], 7, '#fff'));
    [['Harbour Cafe', '24 bags', 'Packed', '#dff8ee'], ['Mill Street Bakery', '12 bags', 'On the road', C.pale], ['The Long Room', '40 bags', 'Call back', '#ffe1d8']].forEach((r, n) => { const y = 584 + n * 68; k.text(r[0], 290, y + 38, 24, C.ink, 600); k.text(r[1], 660, y + 38, 24, C.grey, 500); k.box(1060, y + 6, 178, 46, r[3], 23); k.text(r[2], 1149, y + 37, 21, C.ink, 600, 'center'); k.box(282, y + 62, 956, 2, '#e6e8f8'); });
  }

  const SOURCE = [
    [['export async function ', 1], ['placeOrder', 2], ['(order) {', 0]], [['  const stock = await ', 0], ['reserve', 2], ['(order.items);', 0]], [['  if (!stock.ok) ', 0], ['return', 1], [' offerSwap(stock);', 0]], [['', 0]],
    [['  const van = await ', 0], ['route', 2], ['.nextFree(order.town);', 0]], [['  await ', 1], ['notify', 2], ['(order.customer, {', 0]], [['    arriving: van.eta,', 0]], [['    from: ', 0], ['"Mill Street"', 3]], [['  });', 0]], [['', 0]], [['  return', 1], [' { ...order, van };', 0]], [['}', 0]]];
  function code(k, t, w, h) {
    k.box(0, 0, w, h, '#10104f'); k.box(0, 0, w, 62, '#0a0a3c'); [C.coral, C.sun, C.mint].forEach((c, i) => k.dot(36 + i * 30, 31, 9, c)); k.text('orders.ts', 150, 40, 23, '#c9cdf0', 500, 'left', CODE);
    let left = Math.min(330, (t * 26) % 460), cx = 84, cy = 0;
    SOURCE.forEach((ln, i) => { const y = 112 + i * 46; if (left > 0) k.text(String(i + 1), 52, y, 21, '#5a5fae', 400, 'right', CODE); let a = 84; ln.forEach(([s, c]) => { if (left <= 0) return; const p = s.slice(0, Math.ceil(left)); left -= s.length; k.text(p, a, y, 25, ['#e8eaff', '#ff9a7d', '#8fb4ff', '#5fe3b5'][c], 500, 'left', CODE); a += k.x.measureText(p).width; cx = a; cy = y; }); });
    if (t % 1 < .55) k.box(cx + 3, cy - 24, 14, 31, C.coral);
  }
  function terminal(k, t, w, h) {
    k.box(0, 0, w, h, '#ffffff'); k.text('Release 48', 36, 62, 32, C.ink, 660);
    const p = (t * .55) % 7;
    ['Build', '214 tests', 'Security scan', 'Live'].forEach((s, i) => { const d = p > i + 1, r = !d && p > i, y = 116 + i * 74; k.dot(58, y + 18, 20, d ? C.mint : r ? C.sun : C.pale); if (d) k.line([[49, y + 18], [56, y + 26], [68, y + 11]], C.ink, 5); if (r) { k.x.beginPath(); k.x.arc(58, y + 18, 11, t * 6, t * 6 + 4); k.x.strokeStyle = C.ink; k.x.lineWidth = 4; k.x.stroke(); } k.text(s, 100, y + 28, 28, d || r ? C.ink : '#a4a8d0', 600); });
  }
  function chat(k, t, w, h) {
    k.box(0, 0, w, h, '#ffffff'); const p = (t * .8) % 9;
    k.box(130, 34, w - 164, 74, C.blue, 26); k.text('Who ran low on beans last month?', w - 60, 81, 26, '#fff', 560, 'right');
    if (p < 1) [0, 1, 2].forEach(i => k.dot(60 + i * 26, 168, 8, i === Math.floor(t * 5) % 3 ? C.blue : '#cfd3f5'));
    else { const s = ['Four cafes did. Harbour Cafe', 'ran out twice, both on Fridays.']; let n = (p - 1) * 26; s.forEach((q, i) => { k.text(q.slice(0, Math.max(0, n)), 38, 172 + i * 38, 27, C.ink, 520); n -= q.length; }); }
    if (p > 3.4) { k.box(38, 236, 248, 48, C.pale, 24); k.text('From 212 orders', 62, 268, 22, C.ink, 600); k.box(300, 236, 230, 48, C.coral, 24); k.text('Suggest a top-up', 415, 268, 22, C.ink, 640, 'center'); }
  }
  function phone(k, t, w, h) {
    k.box(0, 0, w, h, C.coral); k.box(w / 2 - 70, 20, 140, 36, C.ink, 18); k.text('Arriving 11:40', 42, 132, 42, C.ink, 680); k.text('24 bags for Harbour Cafe', 42, 174, 25, C.ink, 520);
    k.box(0, 214, w, h, '#ffffff', 40); k.box(34, 250, w - 68, 400, C.pale, 28);
    const x = k.x; x.save(); x.beginPath(); x.roundRect(34, 250, w - 68, 400, 28); x.clip(); [[0, 370, w, 340], [0, 520, w, 560], [160, 240, 120, 660], [390, 240, 420, 660]].forEach(l => k.line([[l[0], l[1]], [l[2], l[3]]], '#ffffff', 26));
    const pt = [[130, 640], [148, 385], [398, 352], [410, 545]]; k.line(pt, C.blue, 10); const q = (t * .1) % 1 * 3, i = Math.floor(q), f = q - i; const a = pt[i][0] + (pt[i + 1][0] - pt[i][0]) * f, b = pt[i][1] + (pt[i + 1][1] - pt[i][1]) * f; k.dot(a, b, 24, '#fff'); k.dot(a, b, 17, C.coral); k.dot(410, 545, 15, C.ink); x.restore();
    ['Packed', 'On the road', 'Delivered'].forEach((s, n) => { const y = 704 + n * 62; k.dot(62, y, 14, n < 2 ? C.blue : '#cfd3f5'); if (n < 2) k.box(59, y + 14, 6, 36, n ? '#cfd3f5' : C.blue); k.text(s, 96, y + 10, 28, n === 2 ? '#a4a8d0' : C.ink, 600); });
    k.box(34, h - 124, w - 68, 80, C.ink, 40); k.text('Message driver', w / 2, h - 74, 28, '#fff', 640, 'center');
  }
  const LAYERS = [
    ['Product design', C.coral, C.ink, (k, t) => { [C.ink, '#fff', C.blue, C.sun, C.mint].forEach((c, i) => k.box(60 + i * 96, 210, 80, 80, c, 40)); k.text('Aa', 60, 500, 190, C.ink, 680); for (let i = 0; i < 3; i++) k.box(620, 210 + i * 150, 520, 118, '#fff', [8, 28, 59][i]); k.text('Button', 880, 584, 44, C.ink, 640, 'center'); k.cursor(960 + Math.sin(t) * 60, 500 + Math.cos(t * 1.3) * 40, C.blue, '', 2.6); }],
    ['Web and mobile apps', '#ffffff', C.ink, (k, t) => { k.box(60, 200, 760, 520, C.pale, 24); k.box(60, 200, 190, 520, C.blue, 24); [.4, .7, .5, .9, .62].forEach((v, i) => { const g = v * 300 + Math.sin(t + i) * 12; k.box(310 + i * 96, 660 - g, 64, g, i === 3 ? C.coral : C.blue, 10); }); k.box(890, 160, 290, 570, C.ink, 48); k.box(908, 178, 254, 534, '#fff', 36); k.box(908, 178, 254, 210, C.coral, 36); for (let i = 0; i < 3; i++) k.box(934, 430 + i * 74, 202, 50, C.pale, 14); }],
    ['AI and automation', C.sun, C.ink, (k, t) => { const n = [[160, 300], [160, 560], [470, 220], [470, 430], [470, 640], [800, 320], [800, 540], [1110, 430]]; [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7]].forEach(([a, b], i) => { k.line([n[a], n[b]], C.ink, 5); const f = (t * .5 + i * .23) % 1; k.dot(n[a][0] + (n[b][0] - n[a][0]) * f, n[a][1] + (n[b][1] - n[a][1]) * f, 13, C.blue); }); n.forEach((p, i) => { k.dot(p[0], p[1], 46, i === 7 ? C.blue : '#fff'); k.dot(p[0], p[1], 18, i === 7 ? '#fff' : C.ink); }); }],
    ['Data and integrations', C.mint, C.ink, (k, t) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const on = Math.floor(t * 1.5) % 6 === r; k.box(60 + c * 226, 200 + r * 88, 212, 74, !r ? C.ink : on ? C.blue : '#ffffff', 12); k.box(84 + c * 226, 230 + r * 88, [120, 90, 150, 70, 110][(c + r) % 5], 14, !r || on ? '#fff' : '#b9bfe6', 7); } }],
    ['Cloud and support', C.blue, '#ffffff', (k, t) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const a = 60 + c * 284, b = 200 + r * 180; k.box(a, b, 264, 156, '#3a3af5', 18); k.box(a + 26, b + 32, 150, 14, '#fff', 7); for (let i = 0; i < 9; i++) { const g = 22 + 30 * Math.abs(Math.sin(t * .9 + i * .8 + r + c * 2)); k.box(a + 26 + i * 18, b + 128 - g, 10, g, '#8fb4ff', 4); } k.dot(a + 228, b + 38, 11, C.mint); } }]
  ];
  const layerDraw = i => (k, t, w, h) => { const [n, bg, fg, f] = LAYERS[i]; k.box(0, 0, w, h, bg); k.text(n, 60, 122, 74, fg, 660); f(k, t); };

  /* ---------- geometry ---------- */
  function shape(w, h, r) { const s = new T.Shape(), a = -w / 2, b = -h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; }
  function plate(w, h, r, d, mat) { const v = Math.min(.03, d / 3); const g = new T.ExtrudeGeometry(shape(w - v * 2, h - v * 2, Math.max(.01, r - v)), { depth: d - v * 2, bevelEnabled: true, bevelSize: v, bevelThickness: v, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -d / 2 + v); const m = new T.Mesh(g, mat); m.castShadow = true; return m; }
  function face(w, h, r, tex) { const g = new T.ShapeGeometry(shape(w, h, r), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return new T.Mesh(g, new T.MeshBasicMaterial(tex ? { map: tex, toneMapped: false } : { color: '#07072a', toneMapped: false })); }
  const metal = (c, rough = .32, m = .85) => new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: m });
  const gloss = c => new T.MeshPhysicalMaterial({ color: c, roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .12 });

  function add(name, group, uses = [], lag = 3) {
    root.add(group);
    things[name] = { g: group, uses, lag, p: [0, -6, -3, 0, 0, 0, 0], to: null, seed: Object.keys(things).length * 1.7 };
    group.visible = false; return group;
  }
  function windowOf(name, w, h, scr, body, lag) { const g = new T.Group(); g.add(plate(w + .06, h + .06, .15, .1, body)); const f = face(w, h, .12, scr.tex); f.position.z = .056; g.add(f); return add(name, g, [scr], lag); }

  function build() {
    const L = screen(1280, 800, product, 20), P = screen(520, 1080, phone, 15), K = screen(900, 680, code, 20), R = screen(520, 420, terminal, 15), A = screen(620, 310, chat, 15);
    // Laptop
    const lap = new T.Group(), alu = metal('#d3d6ee'), dark = metal('#08082c', .4, .4), lid = new T.Group();
    lid.add(plate(5.3, 3.44, .17, .09, alu)); const bez = face(5.2, 3.34, .13); bez.position.z = .047; lid.add(bez);
    const f = face(5.04, 3.15, .06, L.tex); f.position.set(0, .03, .05); lid.add(f); lid.position.y = 1.74; const hinge = new T.Group(); hinge.add(lid); hinge.rotation.x = -.2; hinge.position.set(0, .06, -1.62); lap.add(hinge);
    const base = plate(5.3, 3.5, .2, .15, alu); base.rotation.x = -Math.PI / 2; lap.add(base);
    const keys = screen(1024, 676, (k, t, w, h) => { k.box(0, 0, w, h, '#d3d6ee'); k.box(90, 40, w - 180, 350, '#0d0d3a', 18); for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) if (!(r === 4 && c > 3 && c < 9)) k.box(102 + c * 58.6, 52 + r * 66, 51, 58, '#23235c', 9); k.box(102 + 4 * 58.6, 52 + 264, 285, 58, '#23235c', 9); k.box(330, 420, 364, 226, '#c2c6e6', 18); }, 0);
    const kb = new T.Mesh(new T.PlaneGeometry(5.1, 3.36), new T.MeshStandardMaterial({ map: keys.tex, roughness: .5, metalness: .3 })); kb.rotation.x = -Math.PI / 2; kb.position.y = .08; kb.receiveShadow = true; lap.add(kb);
    add('laptop', lap, [L], 2.6);
    // Phone
    const ph = new T.Group(); ph.add(plate(1.62, 3.3, .27, .17, metal('#1a1a52', .25, .9))); const pf = face(1.5, 3.18, .22, P.tex); pf.position.z = .088; ph.add(pf); add('phone', ph, [P], 3.2);
    windowOf('code', 3.9, 2.947, K, gloss('#2b2b8c'), 2.2); windowOf('release', 2.1, 1.696, R, gloss('#ffffff'), 3.6); windowOf('chat', 3.1, 1.55, A, gloss('#ffffff'), 3.4);
    // Cursors, one for each role
    const cs = new T.Shape(); [[0, 0], [0, -1.42], [.37, -1.08], [1, -1.08]].forEach((q, i) => i ? cs.lineTo(...q) : cs.moveTo(...q)); cs.closePath();
    [['Design', C.mint], ['Engineering', '#ffffff'], ['Data', C.sun], ['Quality', C.sky], ['Lead', '#cbbcff']].forEach(([n, c], i) => {
      const g = new T.Group(), geo = new T.ExtrudeGeometry(cs, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 6 }); const cm = gloss(c); cm.clearcoat = .25; cm.emissive = new T.Color(c); cm.emissiveIntensity = .45; cm.envMapIntensity = .6; const m = new T.Mesh(geo, cm); m.castShadow = true; m.scale.setScalar(.62); g.add(m);
      const wide = n.length * 31 + 76, s = screen(wide, 88, (k, t, w, h) => { k.box(0, 0, w, h, c); k.text(n, w / 2, 61, 50, C.ink, 640, 'center'); }, 0); const tag = new T.Group(); const tw = wide / 190, th = 88 / 190; tag.add(plate(tw + .04, th + .04, .15, .08, gloss(c))); const tf = face(tw, th, .13, s.tex); tf.position.z = .045; tag.add(tf); tag.position.set(.4 + tw / 2, -1.12, .06); g.add(tag); add('cursor' + i, g, [], 4 - i * .3);
    });
    // Service layers
    for (let i = 0; i < 5; i++) { const s = screen(1240, 780, layerDraw(i), 10); windowOf('layer' + i, 4.6, 2.894, s, gloss(LAYERS[i][1]), 3 - i * .15); }
    // Project boards, filled in by app.js once their drawings are ready
    (window.Projects || []).forEach((p, i) => { const s = screen(1200, 750, (k, t, w, h) => { k.box(0, 0, w, h, p.c); if (s.img) k.x.drawImage(s.img, 0, 0, w, h); }, 0); p.board = s; windowOf('work' + i, 4.4, 2.75, s, gloss(p.c), 2.8 - i * .2); });
  }

  /* ---------- where everything goes: x y z, turn x y z, size ---------- */
  const LAYOUT = {
    hero: () => ({ laptop: [2.72, -1.55, 0, .18, -.42, .03, .87], code: [3.75, 2.2, -1.4, .05, -.36, .03, .74], phone: [4.12, -1.15, 2.5, .03, -.46, .05, .74], chat: [1.05, -2.2, 2.2, -.04, -.12, .02, .66], cursor1: [.35, 2.35, .9, .1, -.1, .08, .72] }),
    hero2: () => ({ laptop: [2.6, -1.4, .4, .13, -.26, .02, .92], code: [4.5, 2.2, -1.8, .06, -.45, .03, .74], phone: [4.75, -1.2, 1.7, .04, -.55, .05, .8], chat: [.7, -2.5, 2, -.04, -.1, .02, .68] }),
    step0: () => ({ laptop: [2.6, -1.7, .4, .13, -.3, .02, 1] }),
    step1: () => ({ laptop: [2.6, -1.7, .4, .13, -.16, 0, 1], cursor0: [4.0, 2.95, .4, .1, -.2, -.05, .74] }),
    step2: () => ({ laptop: [2.9, -1.5, 0, .15, -.32, .02, .97], code: [1.35, -1.75, 2.3, 0, .06, -.02, .64] }),
    step3: () => ({ laptop: [2.65, -1.6, 0, .15, -.3, .02, .95], phone: [4.7, -.9, 1.6, .04, -.42, .05, .84], release: [1.0, -1.95, 2.2, 0, .1, -.03, .78] }),
    outro: () => ({ laptop: [2.95, -1.55, 0, .16, .32, -.02, .95], phone: [.95, -1.1, 1.7, .02, .42, -.05, .76], cursor1: [4.6, 2.75, .5, .1, -.1, .05, .74] }),
    stack: () => { const o = {}; for (let i = 0; i < 5; i++) { const a = state.active, on = i === a, d = i - a; o['layer' + i] = on ? [2.5, .35, 2.0, -.42, -.16, .1, .84] : [3.3, .1 - d * .82 - Math.sign(d) * .95, -1.1, -1.02, 0, .55, .7]; } return o; },
    stackIn: () => { const o = {}; for (let i = 0; i < 5; i++) o['layer' + i] = [3.2, 1.85 - i * .92, .2, -1.0, 0, .62, .95]; return o; },
    pick: () => { const o = {}; let n = state.on.filter(Boolean).length, q = 0; state.on.forEach((v, i) => { if (v) { o['layer' + i] = [3.35, ((n - 1) / 2 - q) * Math.min(1.2, 4.6 / n) + .25, 0, -.98, 0, .6, .82]; q++; } }); return o; },
    boards: () => { const o = {}; for (let i = 0; i < 4; i++) o['work' + i] = [1.35 + i * 1.12, -1.2 + i * .92, 1.7 - i * 1.4, .06, -.46, .02, .82]; return o; },
    boardsOut: () => { const o = {}; for (let i = 0; i < 4; i++) o['work' + i] = [1.5 + (i % 2) * 3, i < 2 ? 1.35 : -1.2, -.6, .05, -.32, .02, .68]; return o; },
    people: () => { const t = clock, o = { laptop: [2.75, -1.6, -.3, .14, -.24, .02, .97] }; [[.1, 2.4], [2.95, 2.6], [.2, -.9], [3.3, -.8], [2.3, .75]].forEach(([a, b], i) => o['cursor' + i] = [a + Math.sin(t * .5 + i * 2) * .42, b + Math.cos(t * .42 + i * 1.6) * .34, i === 3 ? 2.7 : 1.7, .08, -.12, .05, i === 3 ? .66 : .72]); return o; },
    none: () => ({})
  };

  function init(el) {
    canvas = el; if (!T) return false;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    dpr = Math.min(devicePixelRatio || 1, 2); renderer.setClearColor(0, 0); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.VSMShadowMap;
    scene = new T.Scene(); camera = new T.PerspectiveCamera(30, 1, .1, 80); root = new T.Group(); scene.add(root);
    // Studio softboxes for reflections
    const env = new T.Scene(), soft = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    env.background = new T.Color('#5a5fc0'); soft('#ffffff', 7, 0, 9, 3, 12, 5); soft('#ffffff', 4, -9, 2, 5, 4, 9); soft('#ffb9a3', 3, 9, 0, 4, 3, 9); soft('#1f1fe8', 2, 0, -9, 0, 14, 14);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture;
    const sun = new T.DirectionalLight('#ffffff', 2.2); sun.position.set(-4, 8, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 14; sun.shadow.blurSamples = 14; sun.shadow.bias = -.0006; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 }); scene.add(sun);
    const wall = new T.Mesh(new T.PlaneGeometry(60, 40), new T.ShadowMaterial({ color: C.ink, opacity: .26 })); wall.position.z = -3.6; wall.receiveShadow = true; scene.add(wall);
    build(); ok = true; resize(); addEventListener('resize', resize); return true;
  }
  function resize() { if (!ok) return; W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }

  function step(dt, snap) {
    const plan = (LAYOUT[state.layout] || LAYOUT.none)();
    if (W / H < 1) { if (state.layout.startsWith('hero')) delete plan.code; delete plan.chat; } // upright screens: keep clear of the text
    state.stageNow += (state.stage - state.stageNow) * (snap ? 1 : 1 - Math.exp(-dt * 5));
    for (const n in things) {
      const o = things[n], to = plan[n];
      if (to && o.p[6] < .02) for (let i = 0; i < 6; i++) o.p[i] = [to[0] + 1.5, to[1] - 2.6, to[2] - 2, to[3] + .5, to[4] - .9, to[5]][i]; // enters from below
      for (let i = 0; i < 7; i++) { const goal = to ? to[i] : i === 6 ? 0 : i === 1 ? o.p[1] - .5 : o.p[i]; o.p[i] += (goal - o.p[i]) * (snap ? 1 : 1 - Math.exp(-dt * o.lag * (to ? 1 : 1.8))); }
      const v = o.p[6] > .015; o.g.visible = v; if (!v) continue;
      const s = o.seed; o.g.position.set(o.p[0], o.p[1] + (snap ? 0 : Math.sin(clock * .7 + s) * .055), o.p[2]);
      o.g.rotation.set(o.p[3] + Math.sin(clock * .5 + s) * .012, o.p[4] + Math.cos(clock * .43 + s) * .02, o.p[5]); o.g.scale.setScalar(o.p[6]);
      o.uses.forEach(u => { if (u.fps && (snap || clock - u.last > 1 / u.fps)) u.paint(clock); });
    }
    pointer.cx += (pointer.x - pointer.cx) * Math.min(1, dt * 3); pointer.cy += (pointer.y - pointer.cy) * Math.min(1, dt * 3);
    const asp = W / H, q = clamp((1.32 - asp) / .55), fit = Math.min(1, asp / 1.62), tall = clamp(asp * 7.5 / 6.7, .4, 1);
    const size = fit + (tall - fit) * q; root.scale.setScalar(size); root.position.set((1 - q) * (fit - 1) * -1.2 - q * 2.75 * size, q * -1.55 + state.lift * q, 0);
    root.rotation.set(pointer.cy * .035, pointer.cx * .06, 0);
    camera.position.set(pointer.cx * .25, .15 - pointer.cy * .15, 14); camera.lookAt(0, 0, 0);
  }

  window.Scene = {
    state, pointer, init, resize,
    screens: () => screens,
    show(layout, o = {}) { state.layout = layout; if (o.stage !== undefined) state.stage = o.stage; if (o.active !== undefined) state.active = o.active; if (o.on) state.on = o.on; state.lift = o.lift || 0; },
    clear() { for (const n in things) things[n].p[6] = 0; },
    frame(dt, visible) { if (!ok) return; clock += dt; if (!visible) return; step(dt, false); renderer.render(scene, camera); frames++; spent += dt; if (frames === 50) { if (spent / 50 > .030 && dpr > 1) { dpr = Math.max(1, dpr - .5); resize(); } frames = spent = 0; } },
    still() { if (!ok) return; if (!clock) clock = 13.6; step(0, true); renderer.render(scene, camera); }
  };
})();
