# The Personal Universe — Melike Işıl Utal

Portfolio site of Melike Işıl Utal, a computer engineer working on product design, UX/UI and mobile development.

It is a static single-page site: plain HTML, CSS and JavaScript with hash routing (`#/work`, `#/chapter/sound` …). There is no build step and nothing to install.

## Publishing

The site lives in this folder: `prototype/personal-universe`. Publish the folder as it is.

**Vercel or Netlify (recommended)**
1. Import the `living-archive` repository.
2. Set **Root Directory** to `prototype/personal-universe`.
3. Leave the build command empty. The output directory is the folder itself.
4. Deploy. Every push to `main` updates the live site.

**GitHub Pages**
Pages only serves a repository's root or its `/docs` folder. To serve this folder, use a GitHub Actions workflow that deploys `prototype/personal-universe`.

**After the first deploy**
Once the site has its final address, change `og:image` in `index.html` to the full URL (for example `https://your-domain.com/assets/og.jpg`), so link previews show the image everywhere.

## Updating content

Most changes only touch two files. You don't need to edit the layout.

- `content/content.js` — all text and data: profile, projects, chapters, Sound shelves, moodboards, visual diary, experience and skills.
- `content/i18n.js` — Turkish translations. When you add an English sentence in `content.js`, add its Turkish version here.

Common edits:
- **Project:** copy an entry in `projects` and change its fields. It appears on Home, Work and Archive, and gets its own page at `#/work/<slug>`.
- **Photo in the visual diary:** add the image and a smaller `-s.jpg` copy to `assets/img/`, then add an entry to `diary`.
- **Moodboard:** add the image to `assets/img/` and an entry to `moodboards`.
- **Sound shelf:** edit `sound`. Each shelf has a lead track, a tracklist and artists, all linking to Spotify. To link a public playlist, add `playlist: { name, url, count }` to a shelf.

## Folder structure

- `index.html` — layout, styles, router and page templates
- `content/` — text, data and translations
- `assets/img/` — project screens, moodboards and photographs
- `assets/cv/` — CV in English and Turkish (PDF)
- `assets/og.jpg`, `assets/favicon*` — link preview image and site icons

Fonts load from Google Fonts (Instrument Serif and Bricolage Grotesque). The visual diary photographs are Melike's own.
