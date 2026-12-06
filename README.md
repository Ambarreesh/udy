# Bharat Brahmee: author website

Author site for *Bharat Brahmee* by Meenakshi, with a free online reader. Dark, ember-lit theme after strata-voxel.framer.website. See `SRS-Optimized.md` for the trimmed requirements.

## Run it

The site uses ES modules, so serve the folder rather than opening the files directly:

```bash
cd ~/Downloads/udy && python3 -m http.server 5173
```

Then open http://localhost:5173

## Files

| File | What it is |
|------|------------|
| `index.html` | Home: 3D book over a glowing voxel field, marquee, about, contents, seven days of worship, words, author, get the book, contact |
| `read.html` | Free reader: resume, text size, line spacing, Night (default) / Dusk / Paper themes, ← → keys |
| `assets/js/content.js` | **All text lives here.** Edit this to change the chapters, the week, quotes, author and links |
| `assets/js/book3d.js` | Three.js scene: the book that opens on scroll, and the voxel field lit by the cover's star |
| `assets/js/covers.js` | Cover, spine, endpaper and page artwork (canvas) |
| `assets/js/star.js` | The four-point star from the cover, the site's one ornament |
| `assets/css/base.css` | Colour and type tokens (`--saffron`, `--panel`, Geist / Geist Mono / Literata) and buttons |

## Before launch, replace

- In `content.js`, everything marked `PLACEHOLDER`: email, social links, author bio
- The manuscript is in (5 chapters). The author bio in `content.js` is drafted from the book: replace it with the author's own
- The author portrait: put an `<img>` inside `.author__portrait` (it shows a large "M" until then)
- `contactEndpoint`: set a form service URL (e.g. Formspree), or leave it empty to open the reader's email app

## Libraries (CDN)

Three.js 0.170 (3D book), Lenis 1.1 (smooth scroll), Google Fonts (Geist, Geist Mono, Literata, Noto Sans Brahmi; Rozha One for the 3D cover title).
If WebGL is unavailable or the visitor prefers reduced motion, the site shows a static CSS book instead.
