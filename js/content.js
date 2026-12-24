/* Sample projects. Replace the text with your own. `img` picks the pictures:
   img/<img>-1.webp and -2.webp are upright, img/<img>-w.webp is wide. */
window.Projects = [
  { id: 'tidewater', name: 'Tidewater', kind: 'Port operations platform', img: 'tide', c: '#0b4a50', t: '#ffffff', year: '2026', team: 'Six people, eleven months', stack: 'React, Go, PostgreSQL, AWS',
    line: 'A live berth plan for a busy commercial port, replacing the whiteboard, the radio and three spreadsheets.',
    why: 'Berth planners were redrawing the day by hand every time a ship ran late. Pilots, crane crews and customs each kept their own copy, and none of the copies agreed.',
    what: 'One plan that everyone reads. Drag a ship and the system checks draught, tide and crane reach before it lets go, then tells every crew what changed. It keeps working when the quayside connection drops, and catches up when it returns.',
    how: 'We spent the first two weeks in the control room at shift change. The first release covered a single quay, ran beside the whiteboard for a month, and only then took over.', words: 'Berth schedule showing ships on a timeline' },
  { id: 'fennel', name: 'Fennel', kind: 'Cooking and grocery app', img: 'fen', c: '#b9d06a', t: '#17301a', year: '2025', team: 'Five people, seven months', stack: 'Swift, Kotlin, Node.js, Google Cloud',
    line: 'Plans the week, writes the shopping list, and talks you through dinner with your hands full.',
    why: 'Most recipe apps are built for browsing on a sofa. The client wanted one for the moment you are standing at the stove with wet hands and a timer running.',
    what: 'Native apps for iPhone and Android with big step-by-step screens, voice control and timers that survive a locked phone. The planner merges a week of recipes into one list and sorts it by aisle.',
    how: 'Every design review happened in a kitchen. If a screen could not be used with a floury thumb, it went back.', words: 'Three phones showing a week planner, a recipe and a cooking timer' },
  { id: 'nightline', name: 'Nightline', kind: 'Sleeper train booking', img: 'night', c: '#d23a4a', t: '#ffffff', year: '2025', team: 'Seven people, nine months', stack: 'React Native, TypeScript, Azure',
    line: 'Booking, boarding and breakfast for an overnight rail operator, in a single ticket.',
    why: 'A sleeper journey crosses borders, operators and time zones. Passengers were carrying one confirmation for the seat, another for the berth and a paper form for breakfast.',
    what: 'A booking flow that shows the actual berth you will sleep in, a ticket that opens without signal, and an alarm tied to the arrival of the train instead of the clock.',
    how: 'We rebuilt the reservation layer first and left the old site running on top of it. Passengers moved across route by route, with no switch-off day.', words: 'A red night train passing mountains beside a phone showing a sleeper ticket' },
  { id: 'halden', name: 'Halden Clinics', kind: 'Clinic scheduling system', img: 'hal', c: '#c9b8f5', t: '#241a4d', year: '2024', team: 'Eight people, fourteen months', stack: 'Vue, .NET, SQL Server, Azure',
    line: 'One diary for doctors, rooms and patients across a group of outpatient clinics.',
    why: 'Reception staff could see the doctor or the room, never both. Double bookings were found by patients, in the corridor.',
    what: 'A shared diary where a booking holds the person, the room and the equipment together. Clinicians see who is waiting and for how long, and call the next patient with one tap.',
    how: 'Access rules and audit history were designed before the first screen. One clinic went live, we fixed what its staff found, and the rest followed one at a time.', words: 'Tablet showing a clinic diary for the week with patients waiting' }
];
