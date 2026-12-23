# abdulmir.com — design notes (layout after henrybpan.com)

Static site, no build step. Serve with `npx serve .` (pages live at `/about/`, `/work/`, `/work/<slug>/`).

## Structure
- `index.html` — link page centered both ways in the viewport (`min-height: 100svh`): Polaroid photo → name → social icons (Instagram, Substack, LinkedIn, GitHub, X, Email/mailto) → one-line bio (`text-wrap: balance`) → one row of text links (About / Work / Writing). The old "Contact" pill is gone; email is the last social icon. Each block rises in on load, staggered 60ms.
- Home photo is a Polaroid (`.polaroid`): `polaroid.webp` 520px square crop (sharp, q82) of `_reference/source-images/abdulpfp.jpeg`, off-white frame with a thick bottom lip, tilted -2.5deg, straightens on hover. The third home link is now **Writing** (`/writing/`) instead of the Substack "Blog" link (Substack is still in the social icons).
- `writing/index.html` — copy of henrybpan.com/writings: home-link, `.title`, `ul.list` rows (title + muted month), newest first. The 13 published Substack posts were converted from the Substack export into `writing/<slug>/index.html` (`← Writing`, title, optional subtitle `.essay-dek`, date + "Read on Substack ↗", `.prose`, Newsletter subscribe block). Images and galleries hotlink Substack's CDN (`substackcdn.com/image/fetch/w_…`), YouTube embeds use youtube-nocookie, Substack subscribe widgets were dropped, Substack-hosted video became a link to the post. Unpublished drafts were not converted. New pieces: copy any post folder, edit, add a row to the list.
- `about/index.html` — `.wrap` article: muted home-link, `.title`, `.prose` (h2 History / More about me), photo at the end.
- `work/index.html` — each project is one `a.project` grid: icon in a 1.35rem gutter, title (1.25rem/500) with dates right-aligned (.82rem muted), description underneath indented to the title (.95rem muted); 2.75rem between projects. Under 520px the dates drop under the title. Staggered `riseIn` (delay via `--i`). "Output" is still in an HTML comment.
- Detail pages `work/favorite|human-delta|built-by-abdul|combat/` — `← Work` home-link, title, `.meta` line (dates · role), prose, media, hairline `.page-nav` listing all four projects (current page = `aria-current`, muted).
  - Favorite is text only.
  - Combat: two horizontal `.strip`s (tech packs, Combat Journal) with pill prev/next buttons, counter and caption.
  - Every image wrapped in `a.zoom` (Human Delta `.pair`, all 96 Combat pages) opens a full-screen viewer; ←/→ buttons, arrow keys and swipe move through the other images in the same `.strip`/`.pair`, Escape or a click outside closes. The viewer shows the already-loaded thumbnail instantly, swaps in the `full/` file when it arrives, and preloads the neighbours.
- `site.js` — strip navigation + the viewer (loaded `defer` on Human Delta and Combat).
- `site.css` — everything, one cached file.
- `resume.html` — redirect to the Google Drive resume.

## Type
- **Advercase** Bold (Indieground Design) for the home name, every `.title`, and `.wrap h2/h3`, after henrybpan.com (`--serif`). `fonts/advercase-bold.otf` is currently the **free demo** (personal/non-commercial, must not be published), so it's listed in `.vercelignore`. Buy the full license, swap the file and remove that line before deploying.
- **Satoshi** 400/500/700 (Indian Type Foundry via Fontshare, ITF Free Font License — self-hosting allowed), self-hosted in `fonts/satoshi-*.woff2` (~25KB each), preloaded on every page, `font-display: swap`. Henry loads it from `api.fontshare.com`; self-hosting removes that render-blocking third-party request.
- body `clamp(1rem, 1.2vw, 1.075rem)` / 1.6; name 700 `-0.015em`; titles 700 `clamp(1.6rem, 4vw, 2.1rem)`; prose h2 1.2rem 700.

## Colors (`:root`)
- `--paper #f9f8f5` subtle warm off-white (Henry uses cream `#ece8de`) · `--ink #1c1c1c` · `--mut #6b6b6b` · `--rule #dcd8cf` hairline · `--well #f0eee9` image placeholder. `theme-color` and the manifest match `--paper`. Prose links underline in `--rule`, turn `--ink` on hover.

## Motion (off under `prefers-reduced-motion`)
- social icons: muted → ink + `translateY(-1px)`; home links: underline draws in from the center; pill: inverts; work titles: underline fades in; work list items and home blocks rise in on load; zoomable images: border darkens; viewer fades in.

## Assets
- Social SVGs are copied verbatim from henrybpan.com (Simple Icons paths, 24×24, `fill: currentColor`). Mail icon is Material Icons "mail".
- All images are WebP, encoded with `sharp`:
  - `pfp.webp` 264px (620px crop of the original polaroid photo), `about-abdul-and-ali.webp` 1280w, `icons/*.webp` 64px.
  - Human Delta: `scan-*.webp` 1000w thumbnails, `full/scan-*.webp` 2880w for the viewer.
  - Combat pages are rendered from the source PDFs (`Product Tech Packs.pdf`, `CombatJournalPrint-compressed.pdf`) with pdf.js in headless Chrome: thumbnails `techpacks/*.webp` 800w and `journal/*.webp` 600w, viewer files in `techpacks/full/` (2400w) and `journal/full/` (1400w).
- Favicons (16/32 PNG + 180 apple-touch) are a 570px head-and-shoulders crop of the same photo.
- Cache busting: favicon links carry `?v=4`, `site.css`/`site.js` `?v=3`. Bump them when those files change (`vercel.json` caches media for 7 days).
