/* Projects from github.com/MBN4.
   `img` picks the pictures: img/<img>-1.webp and -2.webp are upright, -w.webp is wide.
   `c` is the picture's background colour, `t` the text colour on it. `site` is optional. */
window.Projects = [
  { id: 'clipforge', name: 'Clipforge', kind: 'AI video tool', img: 'clip', c: '#08795c', t: '#ffffff', year: '2026', stack: 'TypeScript, Next.js, Python, FFmpeg, Whisper, Claude API', repo: 'clipforge',
    line: 'Turns a long video into captioned vertical shorts, then lets you edit each one in the browser.',
    lede: 'Paste a link or drop in a file. Clipforge transcribes it, scores the best moments, reframes them to vertical and burns in captions word by word.',
    does: ['Works from YouTube, Instagram, TikTok and Facebook links, or uploads.', 'Opens every clip in an editor with trim, reframe, captions, overlays, filters and music.', 'Processes many videos at once with live progress, and splits very long ones into parts.'],
    built: [['Transcription on a normal computer', 'Every word gets its own timing, with no graphics card needed.'], ['A shared scheduler', 'Downloads, transcription and renders take turns, so jobs queue instead of slowing each other down.'], ['One-pass export', 'Every edit is combined into a single render.']] },
  { id: 'helix', name: 'Helix', kind: 'AI workspace', img: 'helix', c: '#9af0d8', t: '#03110e', year: '2026', stack: 'TypeScript, React, Express, SQLite, Zustand', repo: 'Constellation',
    line: 'Keeps one conversation going across many AI models, and moves it when one hits its limit.',
    lede: 'Free AI access is split across a dozen providers, each with its own limits and reset times. Helix treats them as one pool and keeps a single thread as you move between them.',
    does: ['Carries the whole conversation, images included, when you switch models.', 'Shows a countdown to the real reset time when a model runs out.', 'Hands the thread to the best model that still has quota.', 'Compares models side by side and builds small apps.'],
    built: [['No model owns the thread', 'Messages are stored in one neutral format on your own machine.'], ['Search with no database to run', 'The search index rebuilds itself from a plain file.'], ['Useful before setup', 'With no API keys it still runs, and walks you through adding them.']] },
  { id: 'circle', name: 'Circle', kind: 'AI tool directory', img: 'circle', c: '#0c4137', t: '#ffffff', year: '2026', stack: 'TypeScript, Next.js, Tailwind CSS, Framer Motion', repo: 'circle-the-ai-universe', site: 'https://circle-the-ai-universe.vercel.app',
    line: 'Finds the right AI tool for you, with side-by-side comparison and a cost calculator.',
    lede: 'There are too many AI tools to try. Circle asks what you do and what matters to you, then gives you a shortlist.',
    does: ['Filters more than 100 tools by role, goal and pricing.', 'Compares any two side by side.', 'Adds up what a set of tools costs, and shares it as a stack.'],
    built: [['Recommendations without a server', 'The matchmaker runs entirely in the browser.'], ['One catalogue behind every page', 'Directory, workflows, compare, calculator and stack all read the same source.']] },
  { id: 'madina-collar', name: 'Madina Collar', kind: 'Wholesale ordering', img: 'madina', c: '#06d6a0', t: '#03110e', year: '2026', stack: 'React Native, Next.js, React, Express, PostgreSQL', repo: 'madina-collar', site: 'https://almadina.site',
    line: 'Fabric ordering for a wholesale business: a phone app, a web app and a staff panel.',
    lede: 'Customers browse fabric qualities and pick a style, and the price matrix does the rest. Staff run the whole catalogue from one panel.',
    does: ['Lets customers order from a phone app or the web and follow each order.', 'Gives staff a panel for catalogue, pricing, stock and fulfilment.', 'Signs people in with one-time codes.'],
    built: [['One API, three clients', 'The phone app, the website and the staff panel share the same data and rules.'], ['Sessions that can be revoked', 'Signing out ends the session on the server as well as the device.'], ['Self-hosted', 'It runs on the business\u2019s own server, across three subdomains.']] },
  { id: 'sultan-dates', name: 'Sultan Dates', kind: 'Online store', img: 'sultan', c: '#052a22', t: '#ffffff', year: '2026', stack: 'TypeScript, Next.js, Framer Motion', repo: 'Sultan-Dates',
    line: 'A storefront for premium dates, with weight options, a saved cart and a step-by-step checkout.',
    lede: 'Premium dates are bought by origin, grade and weight. The store puts those choices up front, in English with Arabic lettering, and keeps the basket if you leave and come back.',
    does: ['Prices update as you pick 250 g, 500 g or 1 kg.', 'Keeps the cart on the device between visits.', 'Walks through a demo checkout with bank transfer, JazzCash and EasyPaisa options.'],
    built: [['Ready for search engines', 'Every page carries its own title, preview card and store data, with a sitemap that builds itself.'], ['Movement that suits the brand', 'A custom preloader, drifting particles and gentle scroll reveals.']] },
  { id: 'skins-oins', name: 'Skins Oins', kind: 'Online store', img: 'skins', c: '#c2f5e6', t: '#03110e', year: '2026', stack: 'TypeScript, Next.js, Framer Motion', repo: 'skinsOins',
    line: 'A calm skincare storefront organised by category, with a product carousel and cart.',
    lede: 'Skincare shops tend to shout. This one gives each product room, and lets people get to the right shelf in one tap.',
    does: ['Browse by category, or filter and sort the whole collection.', 'Open a page for each product.', 'Review the basket in a drawer without leaving the page.'],
    built: [['Built around the product shots', 'A full-width carousel leads, and the interface stays quiet around it.'], ['Designed for the phone', 'Two-column shelves, large tap targets and a cart that is always in reach.']] }
];

/* Shown as a list on the Work page. `img` is optional. */
window.MoreProjects = [
  { name: 'HRM', line: 'HR software for many companies at once, from hiring to payroll', repo: 'HRM' },
  { name: 'Urban Village', line: 'An organic food shop selling ghee, pickles and honey', repo: 'Urban-Village', img: 'more-urban' },
  { name: 'Reelora', line: 'A multi-track video editor in the browser', repo: 'Reelora', img: 'more-reelora' },
  { name: 'Jev SEO', line: 'A dashboard for running and tracking website audits', repo: 'jev-seo-dashboard', img: 'more-jev' },
  { name: 'Biznes', line: 'A Lahore food guide with search, reviews and owner tools', repo: 'help' },
  { name: 'MediDent', line: 'A website for a medical billing company', repo: 'medical-billing-web', img: 'more-medident' },
  { name: 'Nexbyte', line: 'A company site for an IT services firm, with an interactive map', repo: 'NexByte', img: 'more-nexbyte' },
  { name: 'MCQ Study Room', line: '620 exam questions with study guides and instant feedback', repo: 'mcq-study-room', img: 'more-mcq' }
];
