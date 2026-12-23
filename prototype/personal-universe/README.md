# The Personal Universe — portfolio prototype

Static single-page site (hash routing, no build step).

- `index.html` — layout, styles, router, 3D aperture record (three.js from jsDelivr)
- `content/content.js` — ALL editable text: person, projects, rooms, experience, skills, darkroom, records
- `assets/img/` — Stil & Müzik screens (yours) and Unsplash atmosphere photos

Add a project: copy one entry in `CONTENT.projects`, change slug/no/name and fields. It appears on Home, Work, Archive and gets its own case study at `#/work/<slug>`.

Search for `[` in content.js to find every placeholder you still need to fill.

Run locally: open with any static server (e.g. `npx serve .`) or deploy the folder to Vercel/Netlify as is.
