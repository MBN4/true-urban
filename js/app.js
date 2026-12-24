/* Pages, loader, scroll and form. scene.js draws the devices. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wait = ms => new Promise(r => setTimeout(r, ms));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = window.Projects, S = window.Scene, SITE = window.SITE;

  /* Order matches the layers in the 3D stack, top first. */
  const SERVICES = [
    { name: 'Product design', text: 'We watch how people work today, sketch what could be better, and test clickable prototypes until using them feels obvious.', list: ['User research', 'Prototypes', 'Interface design', 'Design systems'] },
    { name: 'Web and mobile apps', text: 'Fast web platforms and native mobile apps. Accessible, tested on real devices, and built so new features stay cheap to add.', list: ['Web platforms', 'iPhone and Android', 'Online stores', 'Internal tools'] },
    { name: 'AI and automation', text: 'Assistants, document reading and forecasting, used where they save real hours. Every answer shows its source, and a person can overrule it.', list: ['Assistants', 'Document processing', 'Workflow automation', 'Forecasting'] },
    { name: 'Data and integrations', text: 'We connect the systems you already run, clean up what is in them, and give everyone the same numbers.', list: ['APIs', 'Data platforms', 'Dashboards', 'Migrations'] },
    { name: 'Cloud and support', text: 'Infrastructure that grows with you and releases that take minutes. We monitor it, patch it, and pick up when something breaks.', list: ['Cloud architecture', 'Release automation', 'Monitoring', 'Security updates'] }
  ];

  /* ---------- repeated markup ---------- */
  const tint = p => `style="--c:${p.c};--t:${p.t}"`;
  $('#layers').innerHTML = SERVICES.map(f => `<article class="floor"><div><h2>${f.name}</h2><p>${f.text}</p><ul>${f.list.map(x => `<li>${x}</li>`).join('')}</ul></div></article>`).join('');
  $('#reel').innerHTML = P.map(p => `<li><a href="#case-${p.id}" ${tint(p)}><div class="pic">${p.art()}</div><div class="cap"><h3>${p.name}</h3><p>${p.line}</p></div></a></li>`).join('');
  $('#bands').innerHTML = P.map(p => `<a class="band" href="#case-${p.id}" ${tint(p)}><div><h2>${p.name}</h2><p class="lead">${p.line}</p><span class="go">Read the case study</span></div><div class="pic">${p.art()}</div></a>`).join('');
  $('#footwork').innerHTML = P.map(p => `<li><a href="#case-${p.id}">${p.name}</a></li>`).join('');
  $('#gantt').innerHTML = '<div class="phases"><b></b><div class="t"><span>Research</span><span>Prototype</span><span>Build</span><span>Support</span></div></div>' + [
    ['Project lead', [[1, 5, 1]]], ['Product designer', [[1, 3, 1], [3, 4, 0]]], ['Lead engineer', [[1, 2, 0], [2, 4, 1], [4, 5, 0]]], ['Engineers', [[3, 4, 1], [4, 5, 0]]], ['Quality engineer', [[2, 3, 0], [3, 4, 1], [4, 5, 0]]]
  ].map(([n, b]) => `<div><b>${n}</b><div class="t">${b.map(([a, z, f]) => `<i class="${f ? 'full' : ''}" style="grid-column:${a}/${z};grid-row:1"></i>`).join('')}</div></div>`).join('');
  const chip = (type, name, v, i, on) => `<label><input type="${type}" name="${name}" id="${name}-${i}" value="${v}"${on ? ' checked' : ''}><span>${v}</span></label>`;
  $('#needs').innerHTML = SERVICES.map((f, i) => chip('checkbox', 'need', f.name, i, i < 2)).join('');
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

  /* ---------- what the scene shows, by page and scroll ---------- */
  const progress = el => { const r = el.getBoundingClientRect(); return (innerHeight / 2 - r.top) / r.height; };
  const passed = el => el.getBoundingClientRect().bottom < innerHeight * .1;
  const needsOn = () => $$('#needs input').map(x => x.checked ? 1 : 0);
  const narrow = () => innerWidth <= 960;
  const SHOTS = {
    home() {
      const b = $('#build'), q = progress(b) * 4;
      if (passed(b)) return S.show('outro', { stage: 3 });
      if (q < -.5) return S.show(scrollY > innerHeight * .35 ? 'hero2' : 'hero', { stage: 3 });
      const i = clamp(Math.floor(q), 0, 3); S.show('step' + i, { stage: [0, 1, clamp(1.4 + (q - 2) * 1.25, 1.4, 2.4), 3][i] });
    },
    services() {
      const f = $('#layers'), q = progress(f) * 5;
      if (passed(f)) return S.show('stackIn');
      if (q < -.25) return S.show('stackIn');
      S.show('stack', { active: clamp(Math.floor(q), 0, 4) });
    },
    work() { S.show(scrollY > innerHeight * 1.5 ? 'boardsOut' : 'boards'); },
    case() { S.show('none'); },
    about() { S.show(scrollY > innerHeight * 1.5 ? 'outro' : 'people', { stage: 3 }); },
    contact() { S.show('pick', { on: needsOn(), lift: narrow() ? 3.1 : 0 }); }
  };
  const GROUND = { home: 'blue', services: 'ink', work: 'pale', case: 'pale', about: 'coral', contact: 'blue' };
  const LABEL = { home: 'Home', services: 'Services', work: 'Work', about: 'About', contact: 'Contact' };

  /* ---------- loader ---------- */
  const load = $('#load'), cells = load.querySelector('.cells'), bar = $('#loadbar'); let cellCount = 0;
  function tile() {
    const cx = innerWidth > innerHeight ? 12 : 6, cy = innerWidth > innerHeight ? 7 : 11; if (cellCount === cx * cy) return; cellCount = cx * cy;
    load.style.setProperty('--cx', cx); load.style.setProperty('--cy', cy);
    cells.innerHTML = Array.from({ length: cx * cy }, (_, i) => `<i style="--d:${Math.round(((i % cx) / cx * .6 + Math.floor(i / cx) / cy * .4) * 230 + Math.random() * 110)}"></i>`).join('');
  }
  const meter = v => bar.style.transform = `scaleX(${v})`;
  async function cover(name) { tile(); $('#loadname').textContent = name; meter(0); load.classList.remove('off'); void load.offsetWidth; document.body.classList.add('loading'); load.classList.add('on'); setTimeout(meter, 260, .55); await wait(calm ? 0 : 640); }
  function uncover() { load.classList.add('off'); load.classList.remove('on', 'first'); document.body.classList.remove('loading'); clearTimeout(uncover.t); uncover.t = setTimeout(() => load.classList.remove('off'), 760); }

  /* ---------- routing ---------- */
  let page = '', route = '', trip = 0;
  const find = r => { const pr = P.find(p => 'case-' + p.id === r); return { pr, name: pr ? 'case' : LABEL[r] ? r : 'home' }; };
  function split(h) {
    if (!h || h.dataset.done) return; h.dataset.done = 1; h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  }
  function show(r, first) {
    const { pr, name } = find(r); page = name;
    $$('[data-page]').forEach(d => d.hidden = d.dataset.page !== name);
    const el = $(`[data-page=${name}]`); if (pr) el.innerHTML = casePage(pr);
    document.title = pr ? `${pr.name} case study` : el.dataset.title;
    document.body.dataset.ground = GROUND[name]; document.body.dataset.on = name;
    split(el.querySelector('h1'));
    $$('#nav a').forEach(a => a.getAttribute('href') === '#' + (pr ? 'work' : name) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    window.scrollTo(0, 0); lastY = 0; if (!first) $('#main').focus({ preventScroll: true });
    S.clear(); SHOTS[page](); head(); if (calm) S.still();
  }
  async function go() {
    const r = location.hash.slice(1) || 'home'; if (r === route) return; route = r; const me = ++trip, { pr, name } = find(r); menu(false);
    if (!ready) return; // the first load shows whatever route is current when it finishes
    await cover(pr ? pr.name : LABEL[name]); if (me !== trip) return;
    show(r); meter(1); await wait(calm ? 0 : 520); if (me === trip) uncover();
  }
  addEventListener('hashchange', go);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.id === 'skip') { e.preventDefault(); $('#main').focus(); return; }
    if (a.getAttribute('href').slice(1) === route) { e.preventDefault(); menu(false); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
  });

  /* ---------- header ---------- */
  let lastY = 0; const top = $('#top');
  function menu(on) { document.body.classList.toggle('menuopen', on); $('#menu').setAttribute('aria-expanded', on); }
  $('#menu').onclick = () => menu(!document.body.classList.contains('menuopen'));
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));
  function head() {
    const y = scrollY; if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 120); lastY = y; }
    const under = $$('main .panel,main .tiles,main .casehero,main .band,main .next,main form,footer').some(s => { const r = s.getBoundingClientRect(); return r.height && r.top < 40 && r.bottom > 40; });
    top.classList.toggle('solid', under && (page !== 'contact' || y > 20));
  }
  top.addEventListener('focusin', () => top.classList.remove('away'));

  /* ---------- project reel ---------- */
  const reel = $('#reel');
  const slide = d => { const it = reel.children, step = it[1].offsetLeft - it[0].offsetLeft; reel.scrollTo({ left: Math.round(reel.scrollLeft / step + d) * step, behavior: calm ? 'auto' : 'smooth' }); };
  $('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
  reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });

  /* ---------- contact form, delivered by Formspree ---------- */
  const picked = n => $$(`#${n} input:checked`).map(i => i.value);
  function chosen() {
    const n = picked('needs'); $('#status').textContent = n.length ? `Your stack: ${n.length} of 5 services` : 'Pick at least one service to start your stack.';
    if (page === 'contact') { SHOTS.contact(); if (calm) S.still(); }
  }
  $('#needs').addEventListener('change', chosen);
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

  /* ---------- project drawings become textures for the 3D boards ---------- */
  async function fontData() { try { const b = await (await fetch('fonts/mona-sans-latin-wdth-normal.woff2')).blob(); return await new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = j; f.readAsDataURL(b); }); } catch (e) { return ''; } }
  const picture = (p, font) => new Promise(done => {
    const i = new Image(), css = font ? `<style>@font-face{font-family:"Mona Sans";src:url(${font});font-weight:200 900}</style>` : '';
    i.onload = () => { p.board.img = i; done(); }; i.onerror = done;
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.art().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" ').replace('>', `>${css}<clipPath id="screen"><rect width="300" height="630" rx="42"/></clipPath>`));
  });

  /* ---------- start ---------- */
  let ready = false; tile(); document.body.classList.add('loading'); route = location.hash.slice(1) || 'home';
  const alive = S.init($('#scene'));
  (async function start() {
    const t0 = performance.now(); let done = 0; const jobs = [];
    const track = p => { jobs.push(Promise.race([p, wait(6000)]).catch(() => {}).then(() => { done++; meter(done / jobs.length); })); };
    const fonts = document.fonts ? Promise.all(['500 20px "Mona Sans"', '680 20px "Mona Sans"', '500 20px "JetBrains Mono"'].map(f => document.fonts.load(f))) : Promise.resolve();
    track(fonts); if (alive) { const fd = fontData(); P.forEach(p => track(fd.then(f => picture(p, f)))); }
    track(wait(calm ? 0 : 500)); track(wait(calm ? 0 : 1000));
    await Promise.all(jobs);
    if (alive) for (const s of S.screens()) { s.paint(4); if (performance.now() - t0 < 5000) await wait(0); }
    const least = 1700 - (performance.now() - t0); if (!calm && least > 0) await wait(least);
    ready = true; show(route, true); chosen(); if (!calm) run(); uncover();
  })();

  addEventListener('scroll', () => { if (!ready) return; head(); if (calm && alive) { SHOTS[page](); S.still(); } }, { passive: true });
  addEventListener('resize', () => { tile(); if (!ready) return; head(); if (calm && alive) { SHOTS[page](); S.still(); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm) { S.pointer.x = e.clientX / innerWidth * 2 - 1; S.pointer.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  function run() {
    if (!alive) return; let prev = 0;
    const seen = () => $$('main [data-page]:not([hidden]) .open').some(o => { const r = o.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    requestAnimationFrame(function tick(now) { const dt = prev ? Math.min(.1, (now - prev) / 1000) : .016; prev = now; SHOTS[page](); S.frame(dt, seen()); requestAnimationFrame(tick); });
  }
})();
