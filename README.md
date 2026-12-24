# True Urban website

Static site, no build step and no libraries. Upload the folder to any web host. To preview, run `python3 -m http.server` in this folder and open the address it prints.

## Connect the contact form

1. Create a form at https://formspree.io and choose the inbox that should receive enquiries.
2. Copy the last part of its address (`https://formspree.io/f/abcdwxyz` gives `abcdwxyz`).
3. Paste it into `formspreeId` in `js/config.js`.

Until an ID is set, the form shows visitors their details to copy or email instead.

## Where things are

- `js/config.js`: Formspree ID and contact email
- `index.html`: page text, contact details in the footer
- `js/content.js`: the featured projects and the list of more projects
- `img/`: project pictures. Upright ones are 4:5, wide ones end in `-w` and are 8:5
- `js/app.js`: hero headlines (`ASK`), services, loader, page routing, scroll effects and form
- `css/site.css`: colours and type (top of file)

The email and phone number are placeholders.

Mona Sans (SIL Open Font License) is included locally.
