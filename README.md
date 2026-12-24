# Melike Işıl Utal — Portfolio

Portfolio of Melike Işıl Utal, a computer engineer working on product design, UX/UI and mobile development.

**Live site:** [melikeisilutal.com](https://melikeisilutal.com)

The site is called **The Personal Universe**. It includes selected projects with case studies (HydroGuard, Iris, Stil & Müzik, CanlıRaf and more), moodboards, a visual diary of my own photographs, and a Sound section of the music I listen to.

## How it works

It is a static single-page site: plain HTML, CSS and JavaScript with hash routing (`#/work`, `#/chapter/sound` …). There is no build step and nothing to install. The repository root is the site: publish it as it is.

The site is hosted on Hostinger. With Hostinger's Git deployment and auto-deploy turned on, every push to `main` updates the live site.

If the address ever changes, update `og:image` and `og:url` in `index.html` to the new full URL.

## Updating content

Most changes only touch two files. You don't need to edit the layout.

- `content/content.js` — all text and data: profile, projects, chapters, Sound shelves, moodboards, visual diary, experience and skills.
- `content/i18n.js` — Turkish translations. When you add an English sentence in `content.js`, add its Turkish version here.

After changing `content.js` or `i18n.js`, bump the `?v=` number on their `<script>` tags in `index.html` so browsers load the new version instead of a cached one.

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

Fonts load from Google Fonts (Instrument Serif and Bricolage Grotesque). The visual diary photographs are my own.

Earlier design directions are archived in a separate repository, `portfolio-alternatives`.

## Contact

- Email: melikeisilutal@gmail.com
- LinkedIn: [linkedin.com/in/melike-isil-utal](https://linkedin.com/in/melike-isil-utal)
