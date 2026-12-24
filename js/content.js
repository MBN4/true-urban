/* Sample projects. Replace the text here and the drawings in `art` with your own. */
(function () {
  'use strict';
  const t = (x, y, s, txt, fill, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${fill}" ${o}>${txt}</text>`;
  const r = (x, y, w, h, fill, rx = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${o}/>`;
  const B = 'font-weight="650"', M = 'text-anchor="middle"', E = 'text-anchor="end"';

  const ship = (x, y, w, name, cargo, col) => `<g transform="translate(${x} ${y})">
    <path d="M0 14H${w - 26}Q${w - 6} 14 ${w} 4L${w - 14} 44Q${w - 17} 50 ${w - 24} 50H12Q4 50 3 43Z" fill="${col}"/>
    ${r(10, -8, 26, 22, '#fff', 3)}${r(14, -3, 18, 5, col)}
    ${Array.from({ length: Math.floor((w - 90) / 25) }, (_, i) => r(46 + i * 25, i % 3 ? -6 : 1, 22, i % 3 ? 20 : 13, ['#f7b5a1', '#ffffff', '#8fd0cc'][i % 3], 2)).join('')}
    ${t(14, 37, 16, name, '#fff', B)}${w > 210 ? t(w - 40, 37, 14, cargo, '#fff', E) : ''}</g>`;

  function tidewater() {
    const rows = ['North quay 1', 'North quay 2', 'Deepwater', 'Ro-ro ramp', 'Coastal pier'];
    return r(110, 60, 980, 690, '#fff', 18) + r(110, 60, 980, 74, '#f1f6f5', 18) + r(110, 100, 980, 34, '#f1f6f5')
      + t(144, 106, 24, 'Berth plan', '#0b3b40', B) + t(290, 106, 18, 'Thursday 14 May', '#4c6c6f')
      + r(850, 78, 100, 38, '#dfeceb', 19) + t(900, 103, 16, 'Day', '#0b3b40', M + ' ' + B) + t(1000, 103, 16, 'Week', '#4c6c6f', M)
      + [6, 8, 10, 12, 14, 16, 18, 20].map((h, i) => t(300 + i * 98, 168, 15, String(h).padStart(2, '0') + ':00', '#4c6c6f') + `<path d="M${300 + i * 98} 182V750" stroke="#dbe7e6" stroke-width="1.5"/>`).join('')
      + rows.map((n, i) => t(144, 244 + i * 108, 18, n, '#0b3b40', B) + t(144, 268 + i * 108, 15, ['14.5 m draught', '14.5 m draught', '17 m draught', 'Closed 15:00', '6 m draught'][i], '#4c6c6f') + `<path d="M110 ${294 + i * 108}H1090" stroke="#dbe7e6" stroke-width="1.5"/>`).join('')
      + ship(320, 220, 330, 'Marit Solveig', '1,240 TEU', '#0f7f86') + ship(720, 220, 270, 'Anholt', '860 TEU', '#0f7f86')
      + `<g><animateTransform attributeName="transform" type="translate" values="-34 0;0 0;0 0;-34 0" keyTimes="0;.3;.8;1" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .2 1;0 0 1 1;.4 0 .2 1"/>${ship(420, 328, 380, 'Kestrel Bay', 'Moved 40 min later', '#ef5b3c')}</g>`
      + ship(300, 436, 540, 'Ostrava Star', '3,900 TEU', '#0b3b40') + ship(520, 544, 240, 'Linnet', '', '#0f7f86') + r(800, 510, 290, 108, '#eef2f2') + t(945, 570, 16, 'Closed for repair', '#4c6c6f', M)
      + ship(330, 652, 180, 'Tern', '', '#0f7f86') + ship(610, 652, 210, 'Fjordlys', '', '#0f7f86')
      + `<path d="M612 182V750" stroke="#ef5b3c" stroke-width="3"/>` + r(580, 176, 64, 28, '#ef5b3c', 14) + t(612, 196, 15, '12:22', '#fff', M + ' ' + B);
  }

  const phone = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${r(-9, -9, 318, 648, '#15181d', 50)}${r(-5, -5, 310, 640, '#3a3f47', 47)}${r(0, 0, 300, 630, '#fff', 42)}<g clip-path="url(#screen)">${inner}</g>${r(105, 13, 90, 25, '#15181d', 13)}</g>`;

  const plate = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="4" cy="8" r="98" fill="#1f3a1d" opacity=".16"/><circle r="96" fill="#fbf8f0"/><circle r="74" fill="#efe8d8"/>
    <path d="M-52 10Q-60 -40 -10 -50Q50 -58 54 -6Q56 44 4 52Q-44 54 -52 10Z" fill="#e8b23f"/><path d="M-30 -30Q-4 -56 18 -26Q28 -2 0 4Q-32 4 -30 -30Z" fill="#7da33c"/><path d="M-20 -24Q0 -34 10 -14" stroke="#c9dc8a" stroke-width="4" fill="none"/>
    ${[[24, 18], [-24, 24], [34, -20], [0, 32]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="#d8472f"/><circle cx="${a - 3}" cy="${b - 4}" r="4" fill="#f2907c"/>`).join('')}
    ${[[-6, 14], [12, -36], [-38, 0], [40, 6]].map(([a, b]) => `<path d="M${a} ${b}q10 -12 20 -2q-8 12 -20 2Z" fill="#3f6b2c"/>`).join('')}</g>`;
  const bulb = (x, y, k, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-14 -60Q-40 -190 -90 -250M0 -60Q-6 -210 6 -290M14 -60Q46 -190 96 -236" stroke="#6f9a3e" stroke-width="15" fill="none" stroke-linecap="round"/>
    ${[[-90, -250], [6, -290], [96, -236]].map(([a, b]) => Array.from({ length: 11 }, (_, i) => `<path d="M${a} ${b + 24}Q${a + (i - 5) * 9} ${b - 20} ${a + (i - 5) * 17} ${b - 50 + Math.abs(i - 5) * 7}" stroke="#4d7a2b" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')).join('')}
    <path d="M-20 -78Q-84 -50 -88 18Q-88 82 0 88Q88 82 88 18Q84 -50 20 -78Z" fill="#eef3d6"/><path d="M-20 -78Q-52 0 -22 86M20 -78Q52 0 22 86M0 -78V88" stroke="#b9cc86" stroke-width="5" fill="none"/><path d="M40 -62Q84 -30 86 18Q86 74 26 86Q74 40 40 -62Z" fill="#d3dfa6"/></g>`;

  function fennel() {
    const a = r(0, 0, 300, 330, '#cfe08f') + plate(150, 190, 1.15) + t(24, 372, 25, 'Saffron fennel stew', '#1f3a1d', B) + t(24, 400, 15, '35 minutes, serves four', '#5d6e54')
      + ['2 fennel bulbs', '400 g plum tomatoes', '1 pinch saffron', '250 g butter beans'].map((s, i) => `<circle cx="36" cy="${440 + i * 34}" r="9" fill="${i < 2 ? '#3f6b2c' : 'none'}" stroke="#3f6b2c" stroke-width="2"/>` + t(56, 446 + i * 34, 16, s, '#1f3a1d')).join('') + r(24, 562, 252, 46, '#1f3a1d', 23) + t(150, 591, 16, 'Start cooking', '#fff', M + ' ' + B);
    const b = r(0, 0, 300, 630, '#1f3a1d') + t(150, 92, 17, 'Step 3 of 6', '#cfe08f', M) + `<text font-size="29" fill="#fff" font-weight="600" x="30">${['Soften the', 'fennel until the', 'edges turn gold'].map((s, i) => `<tspan x="30" y="${152 + i * 37}">${s}</tspan>`).join('')}</text>`
      + `<circle cx="150" cy="390" r="98" fill="none" stroke="#35572f" stroke-width="15"/><circle cx="150" cy="390" r="98" fill="none" stroke="#f0c04a" stroke-width="15" stroke-linecap="round" stroke-dasharray="616" stroke-dashoffset="190" transform="rotate(-90 150 390)"><animate attributeName="stroke-dashoffset" values="100;520" dur="14s" repeatCount="indefinite"/></circle>` + t(150, 402, 44, '6:20', '#fff', M + ' ' + B) + r(30, 548, 112, 50, '#35572f', 25) + t(86, 579, 16, 'Back', '#fff', M) + r(158, 548, 112, 50, '#f0c04a', 25) + t(214, 579, 16, 'Next', '#1f3a1d', M + ' ' + B);
    const c = t(24, 90, 27, 'This week', '#1f3a1d', B) + [['Mon', 'Saffron fennel stew'], ['Tue', 'Charred corn tacos'], ['Wed', 'Leftovers'], ['Thu', 'Miso aubergine'], ['Fri', 'Eating out']].map(([d, n], i) => r(20, 116 + i * 82, 260, 70, i ? '#f3f6e6' : '#cfe08f', 14) + t(38, 157 + i * 82, 15, d, '#5d6e54') + t(82, 157 + i * 82, 16, n, '#1f3a1d', B)).join('') + r(20, 548, 260, 50, '#1f3a1d', 25) + t(150, 579, 16, 'Send list to shop', '#fff', M + ' ' + B);
    return bulb(170, 610, 1.5, -14) + bulb(1080, 660, 1.35, 16) + phone(205, 130, .95, c) + phone(755, 130, .95, b) + phone(455, 50, 1.06, a);
  }

  function nightline() {
    const win = Array.from({ length: 7 }, (_, i) => r(60 + i * 128, 452, 84, 62, i === 4 ? '#ffd37a' : i % 3 ? '#ffe6b0' : '#5b1a26', 12)).join('');
    const train = `<g><animateTransform attributeName="transform" type="translate" values="-60 0;0 0;-60 0" dur="16s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"/><path d="M-80 420H930Q1060 424 1120 540Q1132 588 1090 590H-80Z" fill="#7b1427"/><path d="M-80 420H930Q985 422 1024 440H-80Z" fill="#a52a3c"/>${win}<path d="M960 452H1000Q1044 470 1072 514H960Z" fill="#ffe6b0"/><path d="M-80 548H1112Q1116 560 1114 568H-80Z" fill="#f4b740"/>${[40, 150, 420, 530, 800, 910].map(x => `<circle cx="${x}" cy="598" r="24" fill="#22060c"/><circle cx="${x}" cy="598" r="10" fill="#7a5058"/>`).join('')}</g>`;
    const app = r(0, 0, 300, 630, '#2a0810') + t(24, 88, 16, 'Tonight', '#f0a9a4') + t(24, 122, 27, 'Vienna to Turin', '#fff', B) + r(18, 150, 264, 300, '#fff5e4', 18)
      + t(38, 190, 15, 'Departs', '#8a5a5c') + t(38, 222, 28, '21:48', '#2a0810', B) + t(262, 190, 15, 'Arrives', '#8a5a5c', E) + t(262, 222, 28, '07:35', '#2a0810', E + ' ' + B)
      + `<path d="M38 252H262" stroke="#d9b9a4" stroke-width="2" stroke-dasharray="5 6"/><circle cx="18" cy="252" r="10" fill="#2a0810"/><circle cx="282" cy="252" r="10" fill="#2a0810"/>` + t(38, 290, 15, 'Coach 12', '#8a5a5c') + t(38, 314, 19, 'Berth 4, lower', '#2a0810', B)
      + Array.from({ length: 30 }, (_, i) => r(38 + i * 7.5, 344, [2, 4, 3, 5][(i * 7) % 4], 78, '#2a0810')).join('') + t(24, 492, 16, 'Wake me before Turin', '#fff') + r(226, 474, 52, 30, '#f4b740', 15) + `<circle cx="263" cy="489" r="12" fill="#2a0810"/>` + r(18, 546, 264, 50, '#f4b740', 25) + t(150, 577, 16, 'Order breakfast', '#2a0810', M + ' ' + B);
    return `<path d="M222 88A64 64 0 1 0 266 172A54 54 0 0 1 222 88Z" fill="#ffe6b0"/><path d="M0 420L150 250L260 350L430 180L620 380L780 270L960 400L1200 230V640H0Z" fill="#b52b3c"/><path d="M0 500L210 360L380 450L560 340L800 470L1000 370L1200 460V640H0Z" fill="#941f32"/>` + r(0, 600, 1200, 150, '#3d0c18') + r(0, 616, 1200, 6, '#8a5a5c') + train + phone(800, 66, 1.04, app);
  }

  function halden() {
    const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const ap = (d, y, h, n, w, c, ink = '#241a4d') => r(392 + d * 128, y, 118, h, c, 10) + t(404 + d * 128, y + 25, 15, n, ink, B) + (h > 50 ? t(404 + d * 128, y + 46, 14, w, ink) : '');
    return r(94, 64, 1012, 686, '#17181f', 38) + r(112, 82, 976, 668, '#fff', 24)
      + r(112, 82, 252, 668, '#f4effa', 24) + r(340, 82, 24, 668, '#f4effa') + t(140, 134, 22, 'Dr Ines Calloway', '#241a4d', B) + t(140, 162, 16, 'Room 3', '#6a6190')
      + t(140, 216, 16, 'Waiting now', '#6a6190') + [['O. Lind', '4 min', '#ff8d7a'], ['T. Abara', '11 min', '#ffc65c'], ['P. Novak', 'Just arrived', '#8edbc4']].map(([n, w, c], i) => r(132, 234 + i * 78, 212, 66, '#fff', 14) + `<circle cx="164" cy="${267 + i * 78}" r="17" fill="${c}"/><circle cx="164" cy="${262 + i * 78}" r="6" fill="#241a4d"/><path d="M153 ${278 + i * 78}q11 -14 22 0" fill="#241a4d"/>` + t(192, 262 + i * 78, 16, n, '#241a4d', B) + t(192, 283 + i * 78, 14, w, '#6a6190')).join('')
      + r(132, 484, 212, 54, '#4a33a8', 27) + t(238, 517, 16, 'Call next patient', '#fff', M + ' ' + B)
      + day.map((d, i) => t(452 + i * 128, 134, 18, d, i === 2 ? '#4a33a8' : '#6a6190', M + (i === 2 ? ' ' + B : '')) + (i === 2 ? r(436 + i * 128, 146, 32, 4, '#4a33a8', 2) : '')).join('')
      + Array.from({ length: 7 }, (_, i) => `<path d="M376 ${176 + i * 90}H1066" stroke="#ebe5f5" stroke-width="1.5"/>`).join('') + r(646, 166, 122, 584, '#f7f3fd')
      + ap(0, 182, 76, 'Check-up', 'J. Park', '#d9cdfa') + ap(0, 300, 120, 'Physio', 'R. Osei', '#8edbc4') + ap(0, 500, 60, 'Bloods', 'L. Meyer', '#ffd9d1') + ap(1, 210, 100, 'Surgery', 'Theatre 1', '#4a33a8', '#fff') + ap(1, 390, 76, 'Check-up', 'S. Ito', '#d9cdfa') + ap(1, 590, 70, 'Scan', 'M. Roy', '#ffe2a6')
      + ap(2, 182, 62, 'Check-up', 'O. Lind', '#d9cdfa') + ap(2, 270, 76, 'Review', 'T. Abara', '#ffc65c') + ap(2, 366, 62, 'New visit', 'P. Novak', '#8edbc4') + ap(2, 520, 120, 'Physio', 'K. Dahl', '#d9cdfa') + ap(3, 240, 90, 'Scan', 'A. Silva', '#ffe2a6') + ap(3, 440, 120, 'Surgery', 'Theatre 2', '#4a33a8', '#fff') + ap(4, 182, 120, 'Physio', 'E. Brandt', '#8edbc4') + ap(4, 330, 62, 'Bloods', 'H. Wong', '#ffd9d1') + ap(4, 480, 90, 'Review', 'N. Aydin', '#d9cdfa')
      + `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 120;0 0" dur="20s" repeatCount="indefinite"/><path d="M376 356H1066" stroke="#ff5a45" stroke-width="3"/><circle cx="376" cy="356" r="8" fill="#ff5a45"/></g>`;
  }

  const art = { tidewater, fennel, nightline, halden };
  window.Projects = [
    { id: 'tidewater', name: 'Tidewater', kind: 'Port operations platform', c: '#0b4a50', t: '#fff', year: '2026', team: 'Six people, eleven months', stack: 'React, Go, PostgreSQL, AWS',
      line: 'A live berth plan for a busy commercial port, replacing the whiteboard, the radio and three spreadsheets.',
      why: 'Berth planners were redrawing the day by hand every time a ship ran late. Pilots, crane crews and customs each kept their own copy, and none of the copies agreed.',
      what: 'One plan that everyone reads. Drag a ship and the system checks draught, tide and crane reach before it lets go, then tells every crew what changed. It keeps working when the quayside connection drops, and catches up when it returns.',
      how: 'We spent the first two weeks in the control room at shift change. The first release covered a single quay, ran beside the whiteboard for a month, and only then took over.', crops: ['300 180 620 310', '560 200 420 420'], words: 'Berth schedule showing ships on a timeline' },
    { id: 'fennel', name: 'Fennel', kind: 'Cooking and grocery app', c: '#b9d06a', t: '#17301a', year: '2025', team: 'Five people, seven months', stack: 'Swift, Kotlin, Node.js, Google Cloud',
      line: 'Plans the week, writes the shopping list, and talks you through dinner with your hands full.',
      why: 'Most recipe apps are built for browsing on a sofa. The client wanted one for the moment you are standing at the stove with wet hands and a timer running.',
      what: 'Native apps for iPhone and Android with big step-by-step screens, voice control and timers that survive a locked phone. The planner merges a week of recipes into one list and sorts it by aisle.',
      how: 'Every design review happened in a kitchen. If a screen could not be used with a floury thumb, it went back.', crops: ['440 90 380 400', '760 180 300 420'], words: 'Three phones showing a week planner, a recipe and a cooking timer' },
    { id: 'nightline', name: 'Nightline', kind: 'Sleeper train booking', c: '#d23a4a', t: '#fff', year: '2025', team: 'Seven people, nine months', stack: 'React Native, TypeScript, Azure',
      line: 'Booking, boarding and breakfast for an overnight rail operator, in a single ticket.',
      why: 'A sleeper journey crosses borders, operators and time zones. Passengers were carrying one confirmation for the seat, another for the berth and a paper form for breakfast.',
      what: 'A booking flow that shows the actual berth you will sleep in, a ticket that opens without signal, and an alarm tied to the arrival of the train instead of the clock.',
      how: 'We rebuilt the reservation layer first and left the old site running on top of it. Passengers moved across route by route, with no switch-off day.', crops: ['60 380 720 240', '800 130 320 380'], words: 'A red night train passing mountains beside a phone showing a sleeper ticket' },
    { id: 'halden', name: 'Halden Clinics', kind: 'Clinic scheduling system', c: '#c9b8f5', t: '#241a4d', year: '2024', team: 'Eight people, fourteen months', stack: 'Vue, .NET, SQL Server, Azure',
      line: 'One diary for doctors, rooms and patients across a group of outpatient clinics.',
      why: 'Reception staff could see the doctor or the room, never both. Double bookings were found by patients, in the corridor.',
      what: 'A shared diary where a booking holds the person, the room and the equipment together. Clinicians see who is waiting and for how long, and call the next patient with one tap.',
      how: 'Access rules and audit history were designed before the first screen. One clinic went live, we fixed what its staff found, and the rest followed one at a time.', crops: ['370 90 700 420', '112 190 300 380'], words: 'Tablet showing a clinic diary for the week with patients waiting' }
  ].map(p => Object.assign(p, { art: (box = '0 0 1200 750') => `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.words}" font-family="Mona Sans, sans-serif">${art[p.id]()}</svg>` }));
})();
