# Bharat Brahmee: author website

Author site for *Bharat Brahmee* by Meenakshi, with a free online reader. Light theme, written for readers of every age: large type (19px body), strong contrast, large buttons and form fields. Layout and motion after strata-voxel.framer.website. See `SRS-Optimized.md` for the trimmed requirements.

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
| `read.html` | Free reader, paged like an e-reader: two-page spreads (one page on phones), 3D paper page turns you can drag, contents with page numbers, page scrubber, resume at the exact page, text size, line spacing, Paper / Sepia / Night pages |
| `assets/js/content.js` | **All text lives here.** Edit this to change the chapters, the week, quotes, author and links |
| `assets/js/reader.js` | The reader: pagination into pages, spreads, the page-turn leaf, settings and saved position |
| `assets/book/` | The book's photographs and its emblem, taken from the printed book |
| `assets/js/book3d.js` | Three.js scene: the book that opens on scroll, and the voxel field lit by the cover's star |
| `assets/js/covers.js` | Cover, spine, endpaper and page artwork (canvas) |
| `assets/js/star.js` | The four-point star from the cover, the site's one ornament |
| `assets/css/base.css` | Colour and type tokens (`--saffron`, `--panel`, Geist / Geist Mono / Literata) and buttons |

## Before launch, replace

- In `content.js`, everything marked `PLACEHOLDER`: social links (hidden until real addresses are added), author bio
- The whole book is in (16 chapters, from `Bharat Brahmee (4).pdf`). The author bio in `content.js` is drafted from the book: replace it with the author's own
- The author portrait uses the book's Monday photograph (`author.portrait` in `content.js`): swap it for another if preferred
- Contact form: messages go to **meenakshi08@gmail.com** through FormSubmit (`contactEndpoint` in `content.js`), with no account or key. The first message from the live site makes FormSubmit email that inbox an **Activate form** link: click it once, and every later message arrives as a normal email whose Reply goes to the visitor.
  - If the service is down, the form keeps the visitor's message and offers a **Send it by email instead** button that opens their own email app with everything filled in, so nothing is lost.

## Libraries (CDN)

Three.js 0.170 (3D book), Lenis 1.1 (smooth scroll), Google Fonts (Geist, Geist Mono, Literata, Noto Serif Tamil, Noto Sans Brahmi; Rozha One for the 3D cover title).
If WebGL is unavailable or the visitor prefers reduced motion, the site shows a static CSS book instead.
