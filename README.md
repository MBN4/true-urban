# True Urban website

Static site, no build step. Upload the folder to any web host. To preview, open `index.html` in a browser.

- `index.html`: page text (home, services, work, studio, contact)
- `js/content.js`: the four sample projects and their drawings
- `js/app.js`: service floors, page routing, form, and what the house does on each page
- `js/scene.js`: the 3D house, sky colours (`SKIES`) and landscape
- `css/site.css`: colours and type (top of file)

Replace the placeholder email `hello@trueurban.example` and the phone number with your own.
The contact form writes a brief for the visitor to copy or email. To receive it directly, post it to your own endpoint in the `submit` handler in `js/app.js`.

Three.js 0.160 (MIT) and Mona Sans (SIL Open Font License) are included locally.
