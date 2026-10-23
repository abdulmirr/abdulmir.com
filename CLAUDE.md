# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project Overview

Static personal website for abdulmir.com. Pure HTML, CSS and a little JS, no build step. Deployed on Vercel (project `abdulmir.com`, linked via `.vercel/`); `CNAME` is kept for the custom domain. Layout and type are an adaptation of henrybpan.com (Satoshi, off-white, text-first) — see `DESIGN-NOTES.md` for the full design system (fonts, sizes, colors, spacing, components).

## Structure

- `index.html` — home: centered link page (avatar, name, social icons, one-line bio, About / Work / Blog row, Contact pill)
- `about/index.html` — about page
- `work/index.html` — project list (icon, title, dates, description); `work/<slug>/index.html` detail pages: `favorite`, `human-delta`, `built-by-abdul`, `combat`
- `resume.html` — redirect to the Google Drive resume
- `site.css` — the single stylesheet; `site.js` — strip navigation + full-screen image viewer (Human Delta, Combat only)
- `fonts/` — self-hosted Satoshi (free ITF license); `icons/` — project icons
- Media lives next to its page (`work/combat/journal/`, `work/combat/techpacks/`, `work/human-delta/`), with viewer-size copies in a `full/` subfolder

## Conventions

- All asset paths are absolute (`/site.css`, `/work/...`) so pages work at any depth.
- "Blog" links out to Substack; project pages end with a `.page-nav` footer listing all four projects in the same order as the work page (current one gets `aria-current="page"`).
- Copy is short and plain; no em dashes in body text where a colon or period works.
- Detail-page media: `.strip` (horizontal scroll-snap with prev/next) for many images, `.pair` for two. Wrap an image in `<a class="zoom" href="…/full/x.webp">` to make it open in the viewer.
- After changing `site.css`, `site.js` or a favicon, bump its `?v=` query in every page (`vercel.json` caches media for 7 days).

## Performance rules

- Images are WebP, encoded with `sharp` (`npm i sharp` in a scratch dir, `sharp(src).resize({width}).webp({quality}).toFile(out)`), quality ~80. Never commit a raw camera JPEG or PNG screenshot; convert first.
- Inline images are sized to roughly 2–3x their display size (avatar 264px, icons 64px, strip thumbnails 600–800w, article images 1000–1280w). The viewer files in `full/` are larger (1400–2880w) and only load on click.
- Every `<img>` carries `width`/`height`; below-the-fold images get `loading="lazy" decoding="async"`; the home avatar gets `fetchpriority="high"`.
- Satoshi 400/500/700 is preloaded on every page; `font-display: swap`.
- `vercel.json` sets long-lived `Cache-Control` for `/fonts` and media; HTML/CSS stay `must-revalidate`.

## Development

```
npx serve .
```
