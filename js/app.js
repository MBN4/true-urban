/* Pages, loader, scroll effects and the form. No libraries. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, wait = ms => new Promise(r => setTimeout(r, ms));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const P = window.Projects, SITE = window.SITE;
  const AR = '<svg class="ar" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16 16 4M6 4h10v10"/></svg>';
  const MARK = '<svg class="mark" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M0 0h32v7H0z"/><path d="M12.5 7h7v13h-7z"/><path d="M0 11h7v14h18V11h7v21H0z"/></svg>';
  const COL = { deep: '#0c4137', em: '#06d6a0', polar: '#e6fbf6' };

  const SERVICES = [
    { name: 'Product design', img: 'svc-design', c: '#06d6a0', t: '#03110e', text: 'We watch how people work today, sketch what could be better, and test clickable prototypes until using them feels obvious.', list: ['User research', 'Prototypes', 'Interface design', 'Design systems'] },
    { name: 'Web and mobile apps', img: 'svc-web', c: '#0c4137', t: '#ffffff', text: 'Fast web platforms and native mobile apps. Accessible, tested on real devices, and built so new features stay cheap to add.', list: ['Web platforms', 'iPhone and Android', 'Online stores', 'Internal tools'] },
    { name: 'AI and automation', img: 'chat', c: '#9af0d8', t: '#03110e', text: 'Assistants, document reading and forecasting, used where they save real hours. Every answer shows its source, and a person can overrule it.', list: ['Assistants', 'Document processing', 'Workflow automation', 'Forecasting'] },
    { name: 'Data and integrations', img: 'stack', c: '#03130f', t: '#ffffff', text: 'We connect the systems you already run, clean up what is in them, and give everyone the same numbers.', list: ['APIs', 'Data platforms', 'Dashboards', 'Migrations'] },
    { name: 'Cloud and support', img: 'code', c: '#08795c', t: '#ffffff', text: 'Infrastructure that grows with you and releases that take minutes. We monitor it, patch it, and pick up when something breaks.', list: ['Cloud architecture', 'Release automation', 'Monitoring', 'Security updates'] }
  ];
  const BADGE = ['#e6fbf6', '#06d6a0', '#9af0d8', '#ffffff', '#5cc9ab'];

  /* ---------- repeated markup ---------- */
  const tint = p => `style="--c:${p.c};--t:${p.t}"`, img = (n, alt = '') => `<img src="img/${n}.webp" alt="${alt}" loading="lazy" decoding="async" draggable="false">`;
  const chips = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('#rows').innerHTML = SERVICES.map(s => `<a href="#services" data-img="${s.img}"><h3>${s.name}</h3>${chips(s.list)}${AR}</a>`).join('');
  $('#more').innerHTML = window.MoreProjects.map(m => `<a href="https://github.com/MBN4/${m.repo}" target="_blank" rel="noopener" data-img="${m.img || ''}"><h3>${m.name}</h3><p>${m.line}</p>${AR}</a>`).join('');
  $('#cards').innerHTML = SERVICES.map(s => `<section class="sheet svc" ${tint(s)}><div><h2 data-split>${s.name}</h2><div><p>${s.text}</p>${chips(s.list)}</div></div>${img(s.img)}</section>`).join('');
  $('#folders').innerHTML = P.map(p => `<a class="folder" href="#case-${p.id}" data-cur="Open" ${tint(p)}><div class="in3"><div class="back"></div>${img(p.img + '-1')}${img(p.img + '-2')}${img(p.img + '-w')}<div class="front"><h3>${p.name}</h3><div><p>${p.kind}</p>${AR}</div></div></div></a>`).join('');
  $('#wall').innerHTML = P.map(p => `<a href="#case-${p.id}" data-cur="Open" ${tint(p)}><div class="pic" data-drift>${img(p.img + '-w', p.name + ' on a laptop and a phone')}</div><div class="cap"><h2>${p.name}</h2><p>${p.line}</p></div></a>`).join('');
  $('#footwork').innerHTML = P.map(p => `<li><a href="#case-${p.id}">${p.name}</a></li>`).join('');
  $('#gantt').innerHTML = '<div class="phases"><b></b><div class="t"><span>Research</span><span>Prototype</span><span>Build</span><span>Support</span></div></div>' + [
    ['Project lead', [[1, 5, 1]]], ['Product designer', [[1, 3, 1], [3, 4, 0]]], ['Lead engineer', [[1, 2, 0], [2, 4, 1], [4, 5, 0]]], ['Engineers', [[3, 4, 1], [4, 5, 0]]], ['Quality engineer', [[2, 3, 0], [3, 4, 1], [4, 5, 0]]]
  ].map(([n, b], r) => `<div><b>${n}</b><div class="t">${b.map(([a, z, f]) => `<i class="${f ? 'full' : ''}" style="grid-column:${a}/${z};grid-row:1;--i:${a + r}"></i>`).join('')}</div></div>`).join('');
  $$('[data-close]').forEach(s => s.innerHTML = `<div class="pin"><p class="name" aria-hidden="true"><b>True</b><b>Urban</b></p><div class="grow">${MARK}<div><h2>Start with<br>an idea</h2><a class="btn" href="#contact"><span>Start a project</span><i>${AR}</i></a></div></div></div>`);
  const chip = (type, name, v, i, on) => `<label><input type="${type}" name="${name}" id="${name}-${i}" value="${v}"${on ? ' checked' : ''}><span>${v}</span></label>`;
  $('#needs').innerHTML = SERVICES.map((f, i) => chip('checkbox', 'need', f.name, i, i < 2)).join('');
  $('#stage').innerHTML = ['Just an idea', 'Designs exist', 'Replacing a system', 'Improving a live product'].map((v, i) => chip('radio', 'stage', v, i, !i)).join('');
  $('#when').innerHTML = ['Within 3 months', '3 to 6 months', '6 to 12 months', 'No fixed date'].map((v, i) => chip('radio', 'when', v, i, i === 1)).join('');
  $$('[data-fill]').forEach(p => p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<i${w === '/' ? ' class="cut"' : ''}>${w}</i>`).join(' '));

  const GH = 'https://github.com/MBN4/', out = 'target="_blank" rel="noopener"';
  const casePage = p => {
    const n = P[(P.indexOf(p) + 1) % P.length];
    return `<section class="sheet casehero" ${tint(p)}><div class="top"><h1 data-split>${p.name}</h1><p class="late">${p.line}</p></div><img src="img/${p.img}-w.webp" alt="${p.name} on a laptop and a phone"></section>
      <section class="sheet paper"><div class="casetext"><div><section><h2 data-split>What it is</h2><p>${p.lede}</p></section><section><h2 data-split>What it does</h2><ul class="ticks">${p.does.map(d => `<li>${d}</li>`).join('')}</ul></section><section><h2 data-split>How it is built</h2>${p.built.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}</section></div>
      <dl><dt>Product</dt><dd>${p.kind}</dd><dt>Built with</dt><dd>${p.stack}</dd><dt>Year</dt><dd>${p.year}</dd><div class="row"><a class="btn" href="${GH + p.repo}" ${out}><span>See the code</span><i>${AR}</i></a>${p.site ? `<a class="plain" href="${p.site}" ${out}>Visit the site</a>` : ''}</div></dl></div>
      <div class="pairpics" ${tint(p)}><div class="pic" data-drift>${img(p.img + '-1')}</div><div class="pic" data-drift>${img(p.img + '-2')}</div></div></section>
      <a class="sheet nextup" href="#case-${n.id}" data-cur="Next" ${tint(n)}><p>Next project</p><h2 data-split>${n.name}</h2></a>`;
  };
  function split(h) {
    if (h.dataset.done) return; h.dataset.done = 1; const words = h.textContent.trim().split(/\s+/);
    h.innerHTML = `<span class="vh">${words.join(' ')}</span><span aria-hidden="true">${words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ')}</span>`;
  }

  /* ---------- pointer ---------- */
  const mx = { x: innerWidth / 2, y: innerHeight / 2, seen: false }, cur = $('#cur'), cp = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx.x = e.clientX; mx.y = e.clientY; if (!mx.seen) { cp.x = mx.x; cp.y = mx.y; mx.seen = true; } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx.seen = false; cur.classList.remove('on'); });

  /* ---------- smooth wheel scrolling (touch, keys and scrollbar stay native) ---------- */
  let aim = 0, soft = 0, gliding = false, speed = 0, lastY = 0;
  const maxY = () => document.documentElement.scrollHeight - innerHeight;
  if (mouse && !calm) addEventListener('wheel', e => {
    if (e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const box = e.target.closest && e.target.closest('textarea'); if (box && box.scrollHeight > box.clientHeight + 2) return;
    e.preventDefault(); if (!gliding) { aim = soft = scrollY; gliding = true; }
    aim = clamp(aim + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), 0, maxY());
  }, { passive: false });
  function glide(dt) {
    if (gliding) {
      if (Math.abs(scrollY - soft) > 3) gliding = false; // something else moved the page
      else { soft = mix(soft, aim, 1 - Math.exp(-dt * 8.5)); if (Math.abs(aim - soft) < .4) { soft = aim; gliding = false; } scrollTo(0, soft); }
    }
    speed = mix(speed, scrollY - lastY, .2); lastY = scrollY;
  }

  /* ---------- effects: each returns {el, draw(rect, dt, time)} and only runs near the screen ---------- */
  const near = r => r.bottom > -80 && r.top < innerHeight + 80;
  const dpr = () => Math.min(devicePixelRatio || 1, 2);
  function fit(c) { const w = c.clientWidth, h = c.clientHeight, d = dpr(); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); return true; } return false; }

  /* a field of dots that swells around the pointer */
  function field(c) {
    const x = c.getContext('2d'); let px = innerWidth * .72, py = innerHeight * .4, on = 0; const dark = !!c.closest('.ink');
    return { el: c, draw(r, dt, t) {
      fit(c); const d = dpr(), W = c.clientWidth, H = c.clientHeight, g = 24, R = 190; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      const tx = mx.seen ? mx.x : W * (.5 + .36 * Math.cos(t * .35)), ty = mx.seen ? mx.y - r.top : H * (.5 + .34 * Math.sin(t * .5)), k = calm ? 1 : 1 - Math.exp(-dt * 5); px = mix(px, tx, k); py = mix(py, ty, k); on = mix(on, 1, k);
      x.fillStyle = dark ? '#ffffff21' : '#a9d8ca'; x.beginPath(); const big = [];
      for (let a = g / 2; a < W; a += g) for (let b = g / 2; b < H; b += g) { const q = Math.hypot(a - px, b - py); if (q < R) big.push(a, b, 1 - q / R); else x.rect(a - 1, b - 1, 2, 2); }
      x.fill(); x.fillStyle = dark ? (mouse ? COL.em : '#06d6a066') : mouse ? COL.deep : '#9fd8c8'; x.beginPath();
      for (let i = 0; i < big.length; i += 3) { const s = big[i + 2] ** 1.5 * on, a = Math.atan2(big[i + 1] - py, big[i] - px), z = 1 + s * 6.5, X = big[i] + Math.cos(a) * s * 9, Y = big[i + 1] + Math.sin(a) * s * 9; x.moveTo(X + z, Y); x.arc(X, Y, z, 0, 7); }
      x.fill();
    } };
  }

  /* the hero: our mark swings on a rope, and the rope is the edge between a question and its answer.
     Each headline changes only while the rope has it fully covered. Grab the mark to throw it. */
  const ASK = [['Need a|web platform?', 'We build it.'], ['Need a|mobile app?', 'We ship it.'], ['Buried in|paperwork?', 'We automate it.'], ['Ready to|sell online?', 'We open|your store.'], ['Stuck with|old software?', 'We rebuild it.']];
  function hero(el) {
    const a = $('.sa .shout', el), b = $('.sb .shout', el), over = $('.sb', el), bob = $('.bob', el), cord = $('i', bob), tile = $('b', bob), put = (e, t) => e.innerHTML = t.replace('|', '<br>');
    const SPEED = 1.62, SIDE = calm ? 1 : -1;
    let W = 0, H = 0, up = 0, len = 0, edge = .4, q = SIDE * .4, v = 0, n = 0, seen = SIDE, held = false, grab = 0, lastT = 0, box = { left: 0, top: 0 };
    function size() {
      W = el.clientWidth; H = el.clientHeight; up = H * (W < 700 ? 1 : .55); len = up + Math.min(H * .665, $('.sa .note', el).offsetTop - tile.offsetHeight - 18);
      let half = 0, top = H; const keep = [a.innerHTML, b.innerHTML];
      ASK.forEach(([x, y]) => [[b, x], [a, y]].forEach(([e, t]) => { put(e, t); half = Math.max(half, e.offsetWidth / 2); top = Math.min(top, e.offsetTop - e.offsetHeight / 2); }));
      a.innerHTML = keep[0]; b.innerHTML = keep[1]; edge = Math.atan((half + (W < 700 ? 4 : 26)) / (top + up));
      bob.style.top = -up + 'px'; cord.style.height = len + 'px'; tile.style.top = len + 'px';
    }
    function place() {
      const m = Math.tan(clamp(q, -1.3, 1.3)), x0 = W / 2 + m * up, x1 = W / 2 + m * (up + H), far = Math.max(W, x0, x1) + 9;
      over.style.clipPath = `polygon(${x0.toFixed(1)}px 0,${far.toFixed(0)}px 0,${far.toFixed(0)}px 100%,${x1.toFixed(1)}px 100%)`;
      bob.style.transform = `rotate(${(-q).toFixed(5)}rad)`; tile.style.transform = `rotate(${(v * .07).toFixed(4)}rad)`;
    }
    const angle = e => Math.atan2(e.clientX - box.left - W / 2, e.clientY - box.top + up);
    tile.addEventListener('pointerdown', e => { if (calm || e.button) return; e.preventDefault(); box = el.getBoundingClientRect(); held = true; grab = q - angle(e); v = 0; lastT = e.timeStamp; tile.setPointerCapture(e.pointerId); el.classList.add('held'); });
    tile.addEventListener('pointermove', e => { if (!held) return; const to = clamp(angle(e) + grab, -1.2, 1.2), d = Math.max(4, e.timeStamp - lastT) / 1000; v = mix(v, clamp((to - q) / d, -7, 7), .5); q = to; lastT = e.timeStamp; });
    const drop = e => { if (!held) return; held = false; el.classList.remove('held'); if (e.timeStamp - lastT > 90) v = 0; };
    tile.addEventListener('pointerup', drop); tile.addEventListener('pointercancel', drop);
    return { el, reset() { W = 0; size(); held = false; n = 0; seen = SIDE; v = 0; q = SIDE * edge * 1.07; if (!calm) { put(b, ASK[0][0]); put(a, ASK[0][1]); } place(); }, draw(r, dt) {
      if (W !== el.clientWidth || H !== el.clientHeight) { size(); if (calm) q = SIDE * edge * 1.07; }
      if (calm) return place();
      if (!held) {
        const full = SPEED * SPEED * (1 - Math.cos(edge * 1.07));
        for (let k = 0; k < 4; k++) {
          const d = dt / 4, have = v * v / 2 + SPEED * SPEED * (1 - Math.cos(q)); v -= SPEED * SPEED * Math.sin(q) * d;
          const push = clamp((full - have) / full, -1, 1); v += push > 0 ? (Math.abs(v) > .01 ? Math.sign(v) : -Math.sign(q) || 1) * push * .9 * d : v * push * .75 * d; q += v * d;
          if (Math.abs(q) > 1.2) { q = Math.sign(q) * 1.2; v *= -.3; }
        }
      }
      if (q > edge && seen < 0) { seen = 1; n = (n + 1) % ASK.length; put(b, ASK[n][0]); } else if (q < -edge && seen > 0) { seen = -1; put(a, ASK[n][1]); }
      place();
    } };
  }

  /* carousel: cards sit on the inside of a drum and fan out of a single stack */
  function arc(el) {
    const set = ['clip-1', 'sultan-1', 'helix-2', 'skins-1', 'chat', 'circle-1', 'madina-1', 'clip-2', 'code', 'circle-2', 'sultan-2', 'stack'];
    const link = n => { const p = P.find(p => n.startsWith(p.img + '-')); return p ? [`#case-${p.id}`, `${p.name}, ${p.kind}`] : ['#services', 'Our services']; };
    el.innerHTML = set.map(n => { const [h, a] = link(n); return `<a href="${h}" aria-label="${a}" draggable="false"><img src="img/${n}.webp" alt="" draggable="false"></a>`; }).join('');
    el.dataset.cur = 'Drag'; const cards = [...el.children], N = cards.length; let pos = 0, v = 0, open = 0, held = false, moved = 0, sx = 0, w = 0;
    el.addEventListener('pointerdown', e => { held = true; moved = 0; sx = e.clientX; });
    addEventListener('pointermove', e => { if (!held) return; const d = e.clientX - sx; sx = e.clientX; moved += Math.abs(d); v = -d / (w * 1.12); pos += v; if (moved > 6 && !el.hasPointerCapture(e.pointerId)) try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    const up = () => held = false; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener('focusin', e => { const i = cards.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) { let d = i - pos; d -= Math.round(d / N) * N; pos += d; v = 0; } });
    return { el, reset() { open = calm ? 1 : -.35; v = 0; }, draw(r, dt) {
      w = cards[0].offsetWidth || w; const step = .235, R = w * 1.12 / step; if (r.top < innerHeight * .8) open = Math.min(1, open + dt * .62);
      if (!held) { v *= Math.exp(-dt * 2.6); pos += v * dt * 60 + (calm || el.matches(':focus-within') ? 0 : dt * .22) + speed * .0008; }
      const e = 1 - (1 - clamp(open)) ** 4;
      cards.forEach((c, i) => { let d = i - pos; d -= Math.round(d / N) * N; const a = d * step * e, X = Math.sin(a) * R, Z = (1 - Math.cos(a)) * R;
        c.style.transform = `translate(-50%,-50%) translate3d(${X.toFixed(1)}px,${((1 - e) * 60).toFixed(1)}px,${(Z - (1 - e) * Math.abs(d) * 20).toFixed(1)}px) rotateY(${(-a).toFixed(4)}rad) rotate(${((1 - e) * d * 3).toFixed(2)}deg)`;
        c.style.zIndex = 50 - Math.round(Math.abs(d) * 4); c.style.opacity = clamp(open * 6 + 1.9) * clamp((N / 2 - Math.abs(d)) * 2); });
    } };
  }

  /* sentences that fill in word by word */
  function fill(el) { const w = [...el.children]; return { el, draw(r) { const p = calm ? 1 : clamp((innerHeight * .86 - r.top) / (r.height + innerHeight * .34)) * (w.length + 5); w.forEach((x, i) => x.style.setProperty('--o', clamp((p - i) / 4).toFixed(2))); } }; }

  /* the picture that follows the pointer over the services list, flipping between rows */
  function peek(list) {
    const rows = $$('a', list), box = document.createElement('div'); box.className = 'peek' + (list.id === 'more' ? ' wide' : ''); box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<div></div>'; list.after(box); const inner = box.firstElementChild; let x = 0, y = 0, flip = 0, live = -1;
    const hit = (i, from) => { if (i === live) return; const down = i > live; rows.forEach((r, k) => { if (k !== i && r.classList.contains('hit')) { r.style.setProperty('--from', down ? 1 : -1); r.classList.remove('hit'); } });
      if (i >= 0) { const r = rows[i]; r.style.setProperty('--from', from); void r.offsetWidth; r.classList.add('hit');
        if (live < 0) { inner.innerHTML = ''; flip = 0; inner.style.transition = 'none'; inner.style.transform = ''; void inner.offsetWidth; inner.style.transition = ''; x = mx.x; y = mx.y; } else flip += down ? -180 : 180;
        const im = new Image(); if (r.dataset.img) im.src = `img/${r.dataset.img}.webp`; else im.style.visibility = 'hidden'; im.alt = ''; im.style.transform = `rotateX(${-flip}deg)`; inner.append(im); while (inner.children.length > 2) inner.firstChild.remove(); inner.style.transform = `rotateX(${flip}deg)`; }
      live = i; box.classList.toggle('on', i >= 0 && mouse); };
    rows.forEach((r, i) => { r.addEventListener('focus', () => r.matches(':focus-visible') && hit(i, 1)); r.addEventListener('blur', () => hit(-1)); });
    return { el: list, draw(r, dt) {
      if (mouse) { let i = -1, from = 1; if (mx.seen) { const el = document.elementFromPoint(mx.x, mx.y), a = el && el.closest('.rows a'); if (a && list.contains(a)) { i = rows.indexOf(a); const q = a.getBoundingClientRect(); from = mx.y > q.top + q.height / 2 ? 1 : -1; } } if (!rows.includes(document.activeElement) || i >= 0) hit(i, from); }
      else { const m = innerHeight * .55; hit(rows.findIndex(a => { const q = a.getBoundingClientRect(); return q.top < m && q.bottom > m; }), 1); }
      const k = 1 - Math.exp(-dt * 9), ox = x; x = mix(x, clamp(mx.x + 60, 160, innerWidth - 160), k); y = mix(y, mx.y, k); box.style.transform = `translate(${x}px,${y}px) rotate(${clamp((x - ox) * .5, -9, 9)}deg)`;
    } };
  }

  /* folders open under the pointer, or as they pass the middle on touch */
  function folder(el) { const h = v => el.classList.toggle('hit', v); el.addEventListener('focus', () => h(true)); el.addEventListener('blur', () => h(false)); if (mouse) { el.addEventListener('pointerenter', () => h(true)); el.addEventListener('pointerleave', () => h(false)); return null; } return { el, draw(r) { const m = r.top + r.height / 2; h(m > innerHeight * .25 && m < innerHeight * .72); } }; }

  /* the rope that draws itself down the process */
  function rope(el) {
    const svg = $('.rope', el), path = $('path', svg), stops = $$('.stop', el); let len = 0, table = [], at = 0, W = 0, H = 0, marks = [];
    function build() {
      W = el.clientWidth; H = el.clientHeight; const small = innerWidth <= 900; let d;
      marks = stops.map(s => s.offsetTop + s.offsetHeight * .5);
      if (small) { d = `M${W * .7} -160C${W * .7} -40 14 -60 14 ${marks[0]}`; for (let i = 1; i < 4; i++) { const a = marks[i - 1], b = marks[i], m = (a + b) / 2; d += `C14 ${a + 90} 46 ${m - 60} 30 ${m}S14 ${b - 90} 14 ${b}`; } d += `C14 ${marks[3] + 160} ${W / 2} ${H - 90} ${W / 2} ${H + 60}`; }
      else {
        const c = W / 2, s = W * .15, h = stops[0].offsetHeight, [a, b, e, f] = marks;
        const q = [[W * .74, -420], [W * .73, -150], [c + s * .5, a - h * .42], [c, a], [c - s * .9, a + h * .4], [c - s * .3, a + h * .62], [c + s * .4, b - h * .2], [c, b], [c - s * 1.5, b + h * .36], [c - s * 1.7, b + h * .62], [c - s * .9, b + h * .72], [c - s * .35, b + h * .52], [c - s * .85, b + h * .36], [c - s * 1.05, b + h * .56], [c - s * .2, e - h * .22], [c, e], [c + s * .08, e + h * .3], [c + s * 1.1, e + h * .5], [c + s * .7, e + h * .7], [c + s * .1, f - h * .2], [c, f], [c - s * .1, H - 60], [c, H + 60], [c, H + 160]];
        d = `M${q[1]}`; for (let k = 1; k < q.length - 2; k++) { const [p0, p1, p2, p3] = [q[k - 1], q[k], q[k + 1], q[k + 2]], m = 5.4; d += `C${p1[0] + (p2[0] - p0[0]) / m} ${p1[1] + (p2[1] - p0[1]) / m} ${p2[0] - (p3[0] - p1[0]) / m} ${p2[1] - (p3[1] - p1[1]) / m} ${p2[0]} ${p2[1]}`; }
      }
      path.setAttribute('d', d); len = path.getTotalLength(); path.style.strokeDasharray = `${len} ${len}`; table = Array.from({ length: 401 }, (_, i) => path.getPointAtLength(len * i / 400).y);
    }
    return { el, reset() { build(); at = 0; }, draw(r, dt) {
      if (el.clientWidth !== W || Math.abs(el.clientHeight - H) > 2) build();
      const y = innerHeight * .62 - r.top; let i = table.findIndex(v => v > y); if (i < 0) i = 400; const want = calm ? len : len * i / 400; at = calm ? len : mix(at, want, 1 - Math.exp(-dt * 6));
      path.style.strokeDashoffset = len - at; const tip = Math.floor(at / len * 400); stops.forEach((s, k) => { const m = table.findIndex(v => v >= marks[k] - 2); s.classList.toggle('on', tip >= m - 4); });
    } };
  }
  function ropeStill(svg) { return { el: svg, draw(r) { svg.style.setProperty('--d', calm ? 1 : clamp((innerHeight * .95 - r.top) / (innerHeight * .75)).toFixed(3)); } }; }

  /* a name pass on a strap: a short chain of points pulled by gravity, and you can throw it */
  function pass(el) {
    const card = $('.pass', el), path = $('.strap path', el), tall = el.classList.contains('tall'), n = 6; let pts = [], W = 0, H = 0, held = null, ang = 0, va = 0, acc = 0;
    monogram($('.face', el));
    function reset() { W = el.clientWidth; H = el.clientHeight; const top = tall ? -20 : 0, L = (tall ? H * .3 : H * .2) / (n - 1); pts = Array.from({ length: n }, (_, i) => ({ x: W / 2 + (calm ? 0 : i * L * .8), y: top + i * L * (calm ? 1 : .6), px: W / 2 + i * L * .8, py: top + i * L * .6 })); pts.L = L; pts.top = top; if (calm) pts.forEach(p => { p.px = p.x; p.py = p.y; }); ang = calm ? 0 : -.5; va = 0; paint(); }
    function paint() { const e = pts[n - 1], cw = card.offsetWidth; path.setAttribute('d', 'M' + pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')); card.style.transform = `translate(${(e.x - cw / 2).toFixed(1)}px,${(e.y - 14).toFixed(1)}px) rotate(${ang.toFixed(4)}rad)`; }
    card.addEventListener('pointerdown', e => { if (calm) return; e.preventDefault(); card.setPointerCapture(e.pointerId); const b = el.getBoundingClientRect(), p = pts[n - 1]; held = { x: e.clientX - b.left, y: e.clientY - b.top, dx: p.x - (e.clientX - b.left), dy: p.y - (e.clientY - b.top) }; });
    card.addEventListener('pointermove', e => { if (!held) return; const b = el.getBoundingClientRect(); held.x = e.clientX - b.left; held.y = e.clientY - b.top; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => card.addEventListener(k, () => held = null));
    card.dataset.cur = 'Pull';
    return { el, reset, kick() { pts[n - 1].px -= 4; va += .8; }, draw(r, dt) {
      if (calm) return; if (el.clientWidth !== W) reset(); acc = Math.min(acc + dt, .05);
      while (acc > 1 / 120) { acc -= 1 / 120; const lx = pts[n - 1].x;
        for (let i = 1; i < n; i++) { const p = pts[i], vx = (p.x - p.px) * .9935, vy = (p.y - p.py) * .9935; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + .16 - speed * .0015; }
        if (held) { const e = pts[n - 1]; e.x = mix(e.x, held.x + held.dx, .25); e.y = mix(e.y, held.y + held.dy, .25); }
        for (let k = 0; k < 14; k++) { pts[0].x = W / 2; pts[0].y = pts.top; for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - pts.L) / d / 2 * (held ? .5 : 1), s = i === 1 ? 2 : 1; if (i > 1) { a.x += dx * f; a.y += dy * f; } b.x -= dx * f * s; b.y -= dy * f * s; } }
        const e = pts[n - 1], q = pts[n - 3], lean = Math.atan2(-(e.x - q.x), Math.max(20, e.y - q.y)); va += ((lean - ang) * 55 - (e.x - lx) * 2.2 - va * 2.6) / 120; ang += va / 120;
      }
      paint();
    } };
  }
  function monogram(c) { const x = c.getContext('2d'), g = 14.5; x.fillStyle = '#fff'; const on = (a, b) => (b < 7) || (a > 12.5 && a < 19.5 && b < 20) || ((a < 7 || a > 25) && b > 11) || b > 25; for (let i = 0; i < 36; i++) for (let j = 0; j < 30; j++) { const u = i / 35, v = j / 29, a = u * 42 - 5, b = v * 36 - 2, inside = a >= 0 && a <= 32 && b >= 0 && b <= 32 && on(a, b); x.globalAlpha = inside ? 1 : .32; x.beginPath(); x.arc(i * g + 6, j * g + 8, inside ? 5.6 - v * 1.5 : 1.6, 0, 7); x.fill(); } }

  /* the closing card that opens out of the name */
  function closing(el) { const pin = $('.pin', el), g = $('.grow', el); return { el, draw(r) { const p = calm ? 1 : clamp(-r.top / (r.height - innerHeight) * 1.25 - .04), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, small = innerWidth <= 900; pin.style.setProperty('--g', e.toFixed(4)); const gap = 14; g.style.setProperty('--t', mix(innerHeight * (small ? .41 : .33), gap, e).toFixed(1) + 'px'); g.style.setProperty('--l', mix(innerWidth * (small ? .39 : .435), gap, e).toFixed(1) + 'px'); g.style.pointerEvents = e > .6 ? '' : 'none'; } }; }
  function drift(el) { return { el, draw(r) { el.style.setProperty('--v', calm ? 0 : clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1).toFixed(3)); } }; }

  /* footer name made of dots that part around the pointer */
  function dots(c) {
    const x = c.getContext('2d'); let pts = [], key = '';
    function build(W, H) {
      const t = document.createElement('canvas'), g = clamp(W / 190, 3.6, 8.5), cw = t.width = Math.round(W / g), ch = t.height = Math.round(H / g), q = t.getContext('2d', { willReadFrequently: true }); let s = ch * 1.05; q.font = `640 100px "Mona Sans"`; if ('letterSpacing' in q) q.letterSpacing = '-5px'; const m = q.measureText('True Urban'); s = Math.min(cw / m.width * 100 * .995, ch / (m.actualBoundingBoxAscent + 4) * 100);
      q.font = `640 ${s}px "Mona Sans"`; if ('letterSpacing' in q) q.letterSpacing = -.05 * s + 'px'; q.textBaseline = 'alphabetic'; q.fillText('True Urban', 0, ch - 1.5); const d = q.getImageData(0, 0, cw, ch).data; pts = [];
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const a = d[(j * cw + i) * 4 + 3] / 255; if (a > .3) pts.push({ x: (i + .5) * g, y: (j + .5) * g, ox: 0, oy: 0, vx: 0, vy: 0, s: g * .43 * (.45 + a * .55) }); }
    }
    return { el: c, draw(r, dt, t) {
      const W = c.clientWidth, H = c.clientHeight; if (!W) return; fit(c); if (key !== W + 'x' + H) { key = W + 'x' + H; build(W, H); } const d = dpr(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      const px = mx.seen ? mx.x - r.left : W * (.5 + .42 * Math.sin(t * .45)), py = mx.seen ? mx.y - r.top : H * .6, R = Math.max(60, W * .075), hot = new Path2D(), cool = new Path2D(), k = Math.min(dt, .033);
      for (const p of pts) { const dx = p.x + p.ox - px, dy = p.y + p.oy - py, q = Math.hypot(dx, dy) || 1; if (!calm) { if (q < R) { const f = (1 - q / R) * 5200 * k; p.vx += dx / q * f; p.vy += dy / q * f; } p.vx += -p.ox * 90 * k; p.vy += -p.oy * 90 * k; const z = Math.exp(-k * 9); p.vx *= z; p.vy *= z; p.ox += p.vx * k; p.oy += p.vy * k; } const o = Math.abs(p.ox) + Math.abs(p.oy) > 3 ? hot : cool, X = p.x + p.ox, Y = p.y + p.oy; o.moveTo(X + p.s, Y); o.arc(X, Y, p.s, 0, 7); }
      const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e6fbf6'); gr.addColorStop(1, '#06d6a0'); x.fillStyle = gr; x.fill(cool); x.fillStyle = '#1b7f66'; x.fill(hot);
    } };
  }

  /* ---------- set up effects for a page ---------- */
  let FX = [], sheets = [], waitFor = [];
  const made = new Map(), once = (el, f) => { if (!made.has(el)) made.set(el, f(el)); return made.get(el); };
  const foot = $('#foot'), footFx = dots($('#dots'));
  function measure() { sheets.forEach(s => s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'); foot.classList.toggle('tall', foot.offsetHeight > innerHeight + 2); }
  function mount(el) {
    $$('[data-split]', el).forEach(split); sheets = $$('.sheet', el).filter(s => !s.parentElement.closest('.sheet'));
    FX = [].concat($$('.field', el).map(e => once(e, field)), $$('#hero', el).map(e => once(e, hero)), $$('#arc', el).map(e => once(e, arc)), $$('[data-fill]', el).map(e => once(e, fill)), $$('.rows', el).map(e => once(e, peek)), $$('.folder', el).map(e => once(e, folder)), $$('.route', el).map(e => once(e, rope)), $$('.rope.still', el).map(e => once(e, ropeStill)), $$('[data-hang]', el).map(e => once(e, pass)), $$('[data-close]', el).map(e => once(e, closing)), $$('[data-drift]', el).map(e => once(e, drift)), [footFx]).filter(Boolean);
    waitFor = $$('[data-split],[data-in],.hero h1,.reel', el); waitFor.forEach(e => e.classList.remove('in')); measure(); FX.forEach(f => f.reset && f.reset());
  }
  let clock = 0;
  function frame(dt) {
    clock += dt; const hold = document.body.classList.contains('loading');
    if (!hold) waitFor = waitFor.filter(e => { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .88) { e.classList.add('in'); return false; } return true; });
    FX.forEach(f => { const own = f.el.closest('.sheet'); if (own && own.cover > .97) return; const r = f.el.getBoundingClientRect(); if (near(r) && !(hold && f.reset)) f.draw(r, dt, clock); });
    sheets.forEach((s, i) => { const n = sheets[i + 1]; if (!n) return; const c = clamp(1 - n.getBoundingClientRect().top / innerHeight); if (s.cover !== c) { s.cover = c; s.style.setProperty('--cover', c.toFixed(3)); s.classList.toggle('still', c > .97); } const gone = n.getBoundingClientRect().top < -90 || n.cover > .97 || (s.id === 'hero' && c > .999) ? 'hidden' : ''; if (s.style.visibility !== gone) { s.style.visibility = gone; if (s.id === 'hero') s.style.contentVisibility = gone; } });
    if (mouse) { const k = 1 - Math.exp(-dt * 14); cp.x = mix(cp.x, mx.x, k); cp.y = mix(cp.y, mx.y, k); cur.style.transform = `translate(${cp.x}px,${cp.y}px)`; const u = mx.seen && document.elementFromPoint(mx.x, mx.y), t = u && u.closest('[data-cur]'), on = !!t && !hold; cur.classList.toggle('on', on); if (on && cur.firstChild.textContent !== t.dataset.cur) cur.firstChild.textContent = t.dataset.cur; }
  }

  /* ---------- loader ---------- */
  const load = $('#load'), up = $('.fillmark .up'), LABEL = { home: 'Home', services: 'Services', work: 'Work', about: 'About', contact: 'Contact' };
  const meter = v => up.style.setProperty('--p', v);
  function columns() { const n = innerWidth > 900 ? 9 : 5; const c = $('.cols', load); if (c.children.length !== n) c.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join(''); }
  async function cover(name) {
    columns(); $('#loadname').textContent = name; load.classList.add('jump'); load.classList.remove('off', 'on'); up.style.transition = 'none'; meter(0); void load.offsetWidth; up.style.transition = ''; load.classList.remove('jump');
    load.classList.add('on'); document.body.classList.add('loading'); setTimeout(meter, 380, .6); await wait(calm ? 0 : 1000);
  }
  function uncover() { load.classList.remove('on'); load.classList.add('off'); setTimeout(() => document.body.classList.remove('loading'), calm ? 0 : 420); clearTimeout(uncover.t); uncover.t = setTimeout(() => load.classList.remove('off'), 1300); }

  /* ---------- routing ---------- */
  let page = '', route = '', trip = 0, ready = false;
  const find = r => { const pr = P.find(p => 'case-' + p.id === r); return { pr, name: pr ? 'case' : LABEL[r] ? r : 'home' }; };
  function pill() { const a = $('#nav [aria-current]'), p = $('#nav .pill'); p.classList.toggle('on', !!a); if (a) { p.style.setProperty('--x', a.offsetLeft + 'px'); p.style.setProperty('--w', a.offsetWidth + 'px'); } }
  function show(r, first) {
    const { pr, name } = find(r); page = name; $$('[data-page]').forEach(d => d.hidden = d.dataset.page !== name);
    const el = $(`[data-page=${name}]`); if (pr) el.innerHTML = casePage(pr); document.title = pr ? `${pr.name} case study` : el.dataset.title;
    $$('#nav a').forEach(a => a.getAttribute('href') === '#' + (pr ? 'work' : name) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); pill();
    gliding = false; scrollTo(0, 0); lastY = speed = 0; if (!first) $('#main').focus({ preventScroll: true }); mount(el); badge(); frame(0);
  }
  async function go() {
    const r = location.hash.slice(1) || 'home'; if (r === route) return; route = r; const me = ++trip, { pr, name } = find(r); menu(false); if (!ready) return;
    await cover(pr ? pr.name : LABEL[name]); if (me !== trip) return; show(r); meter(1); await wait(calm ? 0 : 480); if (me === trip) uncover();
  }
  addEventListener('hashchange', go);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; if (a.id === 'skip') { e.preventDefault(); $('#main').focus(); } else if (a.getAttribute('href').slice(1) === route) { e.preventDefault(); menu(false); gliding = false; scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } });
  function menu(on) { document.body.classList.toggle('menuopen', on); $('#menu').setAttribute('aria-expanded', on); }
  $('#menu').onclick = () => menu(!document.body.classList.contains('menuopen')); addEventListener('keydown', e => e.key === 'Escape' && menu(false));

  /* ---------- contact form, delivered by Formspree ---------- */
  const picked = n => $$(`#${n} input:checked`).map(i => i.value);
  function badge() {
    const n = $$('#needs input').map(i => i.checked), name = $('#name').value.trim(), c = n.filter(Boolean).length;
    $$('.pass').forEach(p => { $('.who', p).textContent = name || 'Your name'; $$('.needs i', p).forEach((d, i) => { d.style.setProperty('--k', BADGE[i]); d.classList.toggle('on', p.id === 'pass1' || n[i]); }); });
    $('#pass2 .role').textContent = picked('stage')[0]; $('#status').textContent = c ? `${c} of 5 services picked` : 'No services picked yet';
  }
  $('#form').addEventListener('input', badge); $('#needs').addEventListener('change', () => { const f = made.get($('#pass2').parentElement); if (f && !calm) f.kick(); });
  const sized = new ResizeObserver(() => ready && measure()); $$('.sheet').forEach(s => sized.observe(s));
  function finish(title, text, details) { $('#ready').textContent = title; $('#readytext').textContent = text; $('#fallback').hidden = !details; if (details) $('#out').textContent = details; $('#copy').textContent = 'Copy details'; $('#result').hidden = false; $('#ready').focus(); }
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const n = picked('needs'), name = $('#name').value.trim(), mail = $('#email').value.trim(), about = $('#message').value.trim(), send = $('#send');
    const [msg, el] = !n.length ? ['Pick at least one service so we know what to price.', $('#needs input')] : !name ? ['Add your name so we know who to reply to.', $('#name')] : !/^\S+@\S+\.\S+$/.test(mail) ? ['Check the email address. It should look like name@company.com.', $('#email')] : ['', null];
    $('#err').textContent = msg; $('#result').hidden = true; if (msg) return el.focus();
    const stage = picked('stage')[0], when = picked('when')[0];
    const text = `Project enquiry from ${name}\n${mail}\n\nWe need: ${n.join(', ')}\nWhere we are: ${stage}\nLive by: ${when}${about ? '\n\n' + about : ''}`;
    $('#mail').href = `mailto:${SITE.email}?subject=${encodeURIComponent('Project enquiry from ' + name)}&body=${encodeURIComponent(text)}`;
    if (!SITE.formspreeId) return finish('Your details are ready to send', `Copy them or open them in your email app, and send to ${SITE.email}.`, text);
    send.disabled = true; send.textContent = 'Sending';
    try {
      const res = await fetch(`https://formspree.io/f/${SITE.formspreeId}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name, email: mail, services: n.join(', '), stage, timeline: when, message: about || '(left blank)', _subject: `Project enquiry from ${name}`, _gotcha: $('#site').value }) });
      if (!res.ok) throw new Error(res.status);
      ['name', 'email', 'message'].forEach(i => { $('#' + i).value = ''; $('#' + i).dispatchEvent(new Event('input', { bubbles: true })); });
      finish('Your project details are sent', `Thanks, ${name}. We'll reply to ${mail}.`);
    } catch (x) { finish('Your details did not send', `The connection to our form service failed. Copy your details below and email them to ${SITE.email}.`, text); }
    send.disabled = false; send.textContent = 'Send project details';
  });
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#out').textContent); b.textContent = 'Details copied'; } catch (x) { getSelection().selectAllChildren($('#out')); b.textContent = 'Selected, press copy'; } };

  /* ---------- start ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  route = location.hash.slice(1) || 'home'; load.classList.add('jump'); columns(); void load.offsetWidth; load.classList.remove('jump');
  (async function start() {
    const t0 = performance.now(); let done = 0; const jobs = [], pic = n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `img/${n}.webp`; });
    const track = p => jobs.push(Promise.race([p, wait(6000)]).catch(() => {}).then(() => meter(++done / jobs.length)));
    if (document.fonts) track(document.fonts.load('520 20px "Mona Sans"')); ['clip-1', 'sultan-1', 'helix-2', 'skins-1', 'circle-2', 'sultan-2', 'stack'].forEach(n => track(pic(n))); if (!calm) track(wait(700));
    await Promise.all(jobs); const least = 1500 - (performance.now() - t0); if (!calm && least > 0) await wait(least);
    ready = true; show(route, true); uncover();
    if (calm) { frame(0); setTimeout(frame, 60, 0); addEventListener('scroll', () => frame(0), { passive: true }); return; }
    let prev = 0; requestAnimationFrame(function tick(now) { const dt = prev ? Math.min(.05, (now - prev) / 1000) : .016; prev = now; glide(dt); frame(dt); requestAnimationFrame(tick); });
  })();
  addEventListener('resize', () => { columns(); if (!ready) return; measure(); pill(); if (calm) frame(0); });
})();
