/* Pages, scroll and form. Decides what the house should be doing; scene.js draws it. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = window.Projects, S = window.Scene, G = S.target;

  /* Floors, roof first. `level` is the floor's index in the 3D model. */
  const FLOORS = [
    { level: 4, name: 'Care and support', short: 'Monitoring, fixes and steady improvement', text: 'The roof keeps the weather out. We watch your software around the clock, patch it before problems spread, and set aside time every month to make it better.', list: ['Monitoring', 'Security updates', 'Performance', 'Monthly improvements'] },
    { level: 3, name: 'Product design', short: 'Research, prototypes and interfaces', text: 'The top-floor studio, where the light is good. We watch how people work today, prototype what could be better, and test it with them until it feels obvious.', list: ['User research', 'Prototypes', 'Interface design', 'Design systems'] },
    { level: 2, name: 'Web and mobile apps', short: 'The part your customers live in', text: 'The main floor, and the one everyone sees. Fast web platforms and native mobile apps that stay quick on old phones and poor connections.', list: ['Web platforms', 'iPhone and Android', 'Online stores', 'Internal tools'] },
    { level: 1, name: 'Data and AI', short: 'Answers, predictions and automation', text: 'The library at ground level. We bring scattered data into one place you can trust, then add AI where it saves real hours, with a person able to overrule it.', list: ['Data platforms', 'Assistants', 'Document processing', 'Forecasting'] },
    { level: 0, name: 'Cloud and platforms', short: 'Hosting, integrations and security', text: 'The foundations. Infrastructure that scales without drama, releases that take minutes, and clean connections to the systems you already run.', list: ['Cloud architecture', 'Integrations', 'Release automation', 'Migrations'] }
  ];

  /* ---------- fill in repeated markup ---------- */
  const SHAPE = ['M8 52h60v10H8z', 'M12 40h40v10H12z', 'M8 28h68v10H8z', 'M12 16h34v10H12z', 'M8 6h44v8H8z'];
  $('#storeys').innerHTML = FLOORS.map(f => `<li><a href="#services"><svg viewBox="0 0 84 66" aria-hidden="true">${SHAPE.map((d, i) => `<path d="${d}"${i === f.level ? ' class="on"' : ''}/>`).join('')}</svg><div><h3>${f.name}</h3><p>${f.short}</p></div></a></li>`).join('');
  $('#floors').innerHTML = FLOORS.map(f => `<article class="floor"><div><h2>${f.name}</h2><p>${f.text}</p><ul>${f.list.map(x => `<li>${x}</li>`).join('')}</ul></div></article>`).join('');
  const tint = p => `style="--c:${p.c};--t:${p.t}"`;
  $('#reel').innerHTML = P.map(p => `<li><a href="#case-${p.id}" ${tint(p)}><div class="pic">${p.art()}</div><div class="cap"><h3>${p.name}</h3><p>${p.line}</p></div></a></li>`).join('');
  $('#bands').innerHTML = P.map(p => `<a class="band" href="#case-${p.id}" ${tint(p)}><div><h2>${p.name}</h2><p class="lead">${p.line}</p><span class="go">Read the case study</span></div><div class="pic">${p.art()}</div></a>`).join('');
  $('#footwork').innerHTML = P.map(p => `<li><a href="#case-${p.id}">${p.name}</a></li>`).join('');
  $('#gantt').innerHTML = '<div class="phases"><b></b><div class="t"><span>Survey</span><span>Drawings</span><span>Build</span><span>Care</span></div></div>' + [
    ['Project lead', [[1, 5, 1]]], ['Product designer', [[1, 3, 1], [3, 4, 0]]], ['Lead engineer', [[1, 2, 0], [2, 4, 1], [4, 5, 0]]], ['Engineers', [[3, 4, 1], [4, 5, 0]]], ['Quality engineer', [[2, 3, 0], [3, 4, 1], [4, 5, 0]]]
  ].map(([n, b]) => `<div><b>${n}</b><div class="t">${b.map(([a, z, f]) => `<i class="${f ? 'full' : ''}" style="grid-column:${a}/${z};grid-row:1"></i>`).join('')}</div></div>`).join('');
  const chip = (type, name, v, i, on) => `<label><input type="${type}" name="${name}" id="${name}-${i}" value="${v}"${on ? ' checked' : ''}><span>${v}</span></label>`;
  $('#needs').innerHTML = FLOORS.map((f, i) => chip('checkbox', 'need', f.name, i, i === 2)).join('');
  $('#stage').innerHTML = ['Just an idea', 'Designs exist', 'Replacing a system', 'Improving a live product'].map((v, i) => chip('radio', 'stage', v, i, !i)).join('');
  $('#when').innerHTML = ['Within 3 months', '3 to 6 months', '6 to 12 months', 'No fixed date'].map((v, i) => chip('radio', 'when', v, i, i === 1)).join('');

  const casePage = p => {
    const n = P[(P.indexOf(p) + 1) % P.length];
    return `<section class="casehero" ${tint(p)}><div class="top"><h1>${p.name}</h1><p class="lead">${p.line}</p></div><div class="pic">${p.art()}</div></section>
      <section class="panel"><div class="wrap"><div class="casetext"><div><section><h2>The problem</h2><p>${p.why}</p></section><section><h2>What we built</h2><p>${p.what}</p></section><section><h2>How it went in</h2><p>${p.how}</p></section></div>
      <dl><dt>Product</dt><dd>${p.kind}</dd><dt>Team</dt><dd>${p.team}</dd><dt>Built with</dt><dd>${p.stack}</dd><dt>Launched</dt><dd>${p.year}</dd></dl></div>
      <div class="crops" ${tint(p)}>${p.crops.map(b => `<div class="pic">${p.art(b)}</div>`).join('')}</div><p class="note">Sample project, shown to demonstrate the case study layout.</p></div></section>
      <a class="next" href="#case-${n.id}" ${tint(n)}><p>Next project</p><h2>${n.name}</h2></a>`;
  };

  /* ---------- the house on each page ---------- */
  const ALL = [1, 1, 1, 1, 1], NONE = [0, 0, 0, 0, 0];
  const progress = el => { const r = el.getBoundingClientRect(); return (innerHeight / 2 - r.top) / r.height; }; // 0 to 1 as the block crosses mid-screen
  const only = (i, on = 1, off = 0) => ALL.map((_, k) => k === i ? on : off);
  const heroTilt = () => clamp(scrollY / innerHeight);
  const base = (sky, o) => Object.assign(G, { sky, az: 26, el: 5, r: 74, tx: 0, ty: 6.6, sx: -.19, sy: .02, py: -.13, explode: 0, build: 5, lines: 0, lights: ALL, pull: NONE, speed: 2 }, o);
  const passed = el => el.getBoundingClientRect().bottom < innerHeight * .1;

  const SHOTS = {
    home() {
      const b = $('#build'), q = progress(b) * 4;
      if (passed(b)) return base('dusk', { az: -34, el: 7, r: 66, sx: -.15, ty: 4 });
      if (q < -.35) return base('dusk', { az: mix(26, 14, heroTilt()), el: mix(4, 9, heroTilt()) });
      const s = clamp(q, 0, 4);
      base('dusk', { az: mix(-30, 38, s / 4), el: mix(26, 7, clamp((s - .8) / 2.4)), r: 70, ty: 5, sx: -.17, speed: 3.5,
        lines: s < .75 ? 0 : clamp((s - .75) * 2.5) * clamp((3.1 - s) * 1.6) * .9, build: clamp((s - 1.7) / 1.2) * 5, lights: ALL.map((_, i) => clamp((s - 2.95 - i * .1) * 6)) });
    },
    services() {
      const f = $('#floors'), q = progress(f) * 5;
      if (passed(f)) return base('morning', { az: -30, el: 10, r: 66 });
      if (q < -.25) return base('morning', { az: mix(34, 38, heroTilt()), el: mix(8, 16, heroTilt()), explode: 0 });
      const i = clamp(Math.floor(q), 0, 4), lv = FLOORS[i].level;
      base('morning', { az: 38 - q * 5, el: 17, r: 78, sx: -.22, explode: 1, ty: [1, 9.5, 18, 26.5, 35][lv], lights: only(lv, 2.4, .1), pull: only(lv), speed: 2.6 });
    },
    work() { base('golden', { az: mix(48, 36, heroTilt()), el: 6, r: 72, ...(scrollY > innerHeight * 1.5 ? { az: -42, el: 8 } : {}) }); },
    case() { base('golden', { az: 48 }); },
    studio() { base('mist', { az: mix(14, 24, heroTilt()), el: 3, r: 76, ...(scrollY > innerHeight * 1.5 ? { az: 40, el: 14, r: 68 } : {}) }); },
    contact() {
      const on = $$('#needs input').map(x => x.checked), l = [0, 0, 0, 0, 0]; FLOORS.forEach((f, i) => l[f.level] = on[i] ? 1.15 : 0);
      base('night', innerWidth > 960 ? { az: 30, el: 6, r: 100, sx: -.27, sy: -.02, lights: l } : { az: 30, el: 6, r: 70, sx: 0, py: .17, lights: l });
    }
  };
  const SKY = { home: 'dusk', services: 'morning', work: 'golden', case: 'golden', studio: 'mist', contact: 'night' };

  /* ---------- routing ---------- */
  let page = '', timer = 0;
  function split(h) {
    if (!h || h.dataset.done) return; h.dataset.done = 1;
    h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  }
  function show(route, first) {
    const pr = P.find(p => 'case-' + p.id === route), name = pr ? 'case' : SHOTS[route] && route !== 'case' ? route : 'home';
    page = name;
    $$('[data-page]').forEach(d => d.hidden = d.dataset.page !== name);
    const el = $(`[data-page=${name}]`);
    if (pr) el.innerHTML = casePage(pr);
    document.title = pr ? `${pr.name} case study` : el.dataset.title;
    document.body.dataset.sky = SKY[name]; document.body.dataset.on = name;
    const h = el.querySelector('h1'); split(h);
    $$('#nav a').forEach(a => a.getAttribute('href') === '#' + (pr ? 'work' : name) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    window.scrollTo(0, 0); lastY = 0;
    $('#main').classList.remove('leaving');
    if (!first) $('#main').focus({ preventScroll: true });
    SHOTS[page](); head(); if (calm) S.still();
  }
  let route = '';
  function go(first) {
    const r = location.hash.slice(1) || 'home'; if (r === route) return; route = r;
    menu(false); clearTimeout(timer);
    if (first || calm) return show(r, first);
    $('#main').classList.add('leaving'); timer = setTimeout(show, 280, r);
  }
  addEventListener('hashchange', () => go(false));
  document.addEventListener('click', e => { // a link to the page you are on goes back to its top
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.id === 'skip') { e.preventDefault(); $('#main').focus(); return; }
    if (a.getAttribute('href').slice(1) === route) { e.preventDefault(); menu(false); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
  });

  /* ---------- header ---------- */
  let lastY = 0;
  const bar = $('#top');
  function menu(on) { document.body.classList.toggle('menuopen', on); $('#menu').setAttribute('aria-expanded', on); }
  $('#menu').onclick = () => menu(!document.body.classList.contains('menuopen'));
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));
  function head() {
    const y = scrollY;
    if (Math.abs(y - lastY) > 6) { bar.classList.toggle('away', y > lastY && y > 120); lastY = y; }
    // Clear over the sky, white over a page panel
    const under = $$('main .panel,main .casehero,main .band,main .next,main form,footer').some(s => { const r = s.getBoundingClientRect(); return r.height && r.top < 40 && r.bottom > 40; });
    bar.classList.toggle('solid', under && (page !== 'contact' || y > 20));
  }
  bar.addEventListener('focusin', () => bar.classList.remove('away'));

  /* ---------- project reel ---------- */
  const reel = $('#reel');
  const slide = d => { const it = reel.children, step = it[1].offsetLeft - it[0].offsetLeft; reel.scrollTo({ left: Math.round(reel.scrollLeft / step + d) * step, behavior: calm ? 'auto' : 'smooth' }); };
  $('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });

  /* ---------- project planner ---------- */
  const picked = n => $$(`#${n} input:checked`).map(i => i.value);
  function lightUp() {
    const n = picked('needs');
    $('#status').textContent = n.length ? `${n.length} of 5 floors lit: ${n.join(', ').toLowerCase().replace('ai', 'AI')}` : 'No floors lit yet. Pick at least one.';
    if (page === 'contact') { SHOTS.contact(); if (calm) S.still(); }
  }
  $('#needs').addEventListener('change', lightUp);
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = picked('needs'), name = $('#name').value.trim(), mail = $('#email').value.trim(), about = $('#about').value.trim();
    const [msg, el] = !n.length ? ['Pick at least one floor so we know what to price.', $('#needs input')] : !name ? ['Add your name so we know who to reply to.', $('#name')] : !/^\S+@\S+\.\S+$/.test(mail) ? ['Check the email address. It should look like name@company.com.', $('#email')] : ['', null];
    $('#err').textContent = msg; $('#result').hidden = !!msg; if (msg) return el.focus();
    const text = `Project brief from ${name}\n${mail}\n\nWe need: ${n.join(', ')}\nWhere we are: ${picked('stage')[0]}\nLive by: ${picked('when')[0]}${about ? '\n\n' + about : ''}`;
    $('#out').textContent = text; $('#copy').textContent = 'Copy brief';
    $('#mail').href = `mailto:hello@northgable.example?subject=${encodeURIComponent('Project brief from ' + name)}&body=${encodeURIComponent(text)}`;
    $('#ready').focus();
  });
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText($('#out').textContent); b.textContent = 'Brief copied'; } catch (x) { const s = getSelection(); s.selectAllChildren($('#out')); b.textContent = 'Selected, press copy'; } };

  /* ---------- run ---------- */
  const alive = S.init($('#house'));
  if (!alive) document.body.classList.add('nogl');
  go(true); lightUp();
  addEventListener('scroll', () => { head(); if (calm && alive) { SHOTS[page](); S.still(); } }, { passive: true });
  addEventListener('resize', () => { head(); if (calm && alive) { SHOTS[page](); S.still(); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { S.pointer.x = e.clientX / innerWidth * 2 - 1; S.pointer.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  if (alive && !calm) {
    // Opening: the floors land one after another, then the lights come on
    let start = 0, prev = 0; const opening = page !== 'case' && page !== 'contact';
    S.snap(); if (opening) { S.set('build', 0); S.set('lights', NONE); S.set('az', G.az - 16); }
    const windowSeen = () => $$('main [data-page]:not([hidden]) .open').some(o => { const r = o.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    requestAnimationFrame(function tick(now) {
      if (!start) start = prev = now;
      const dt = Math.min(.1, (now - prev) / 1000), t = (now - start) / 1000; prev = now;
      SHOTS[page]();
      if (opening && t < 4 && scrollY < innerHeight) { const b = clamp((t - .1) / 2.4) * 5; G.build = b; S.set('build', b); G.lights = G.lights.map((v, i) => t > 2.1 + i * .22 ? v : 0); }
      S.frame(dt, windowSeen());
      requestAnimationFrame(tick);
    });
  }
  window.addEventListener('load', () => S.resize && S.resize());
})();
