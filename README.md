# True Urban website

Static site, no build step. Upload the folder to any web host. To preview, run a local server (`python3 -m http.server`) and open the address it prints.

## Connect the contact form

1. Create a form at https://formspree.io and choose the inbox that should receive enquiries.
2. Copy the last part of its address (`https://formspree.io/f/abcdwxyz` gives `abcdwxyz`).
3. Paste it into `formspreeId` in `js/config.js`.

Until an ID is set, the form shows visitors their details to copy or email instead.

## Where things are

- `js/config.js`: Formspree ID and contact email
- `index.html`: page text
- `js/content.js`: the four sample projects and their drawings
- `js/app.js`: services, loader, page routing and form
- `js/scene.js`: the 3D devices, what their screens show, and where they sit on each page (`LAYOUT`)
- `css/site.css`: colours and type (top of file)

The email also appears in the footer of `index.html`. It and the phone number are placeholders.

Three.js 0.160 (MIT), Mona Sans and JetBrains Mono (SIL Open Font License) are included locally.
