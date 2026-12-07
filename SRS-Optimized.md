# Bharat Brahmee — Optimized SRS (v2.0)

Website: www.manickambooks.com
Based on: *Bharat Brahmee SRS v1.1 – Revised*
This version: tightened scope, resolved contradictions, measurable acceptance criteria.

---

## 1. What changed from v1.1 and why

| # | v1.1 said | v2.0 says | Why |
|---|-----------|-----------|-----|
| 1 | Book preview only; full reading is a "future enhancement" | **Whole book readable online, free**, in a dedicated reader | Client brief: readers read the book free on the site. Biggest reason to visit. |
| 2 | No sales at all | **"Buy the print edition" links out** to manickambooks.com / retailers. Still no cart, checkout or payments on this site | Author sells books, but the site stays a reading and author site, as v1.1 intended |
| 3 | 11 separate pages | **One scrolling home page** (book, contents, seven days of worship, words, author, publication, contact) **+ the reader** | SRS §12 asks for "a digital journey through a person's life". A single continuous story does that better than 11 thin pages, and costs less to build and maintain |
| 4 | Book Preview and Publication Info as separate pages | Merged into **Contents → Reader** and **Get the book** | Avoids duplicate content |
| 5 | Custom Node + Express + MongoDB admin | **Phase 2: headless CMS** (Sanity, Decap or Strapi) feeding the same content model | A custom admin is the most expensive, highest-risk part of v1.1. A CMS gives secure login, image upload and an enquiries inbox for free |
| 6 | Bootstrap UI | **Hand-built responsive CSS** | Bootstrap fights the premium, heritage-led look required in §6 |
| 7 | Vague NFRs ("pages should load quickly") | **Measurable targets** (§5) | Makes "done" testable |

## 2. Scope

**In (Phase 1, built):**
- FR-01 Home with 3D book hero, headline and calls to action
- FR-03 About the book
- FR-05 Contents: 16 chapters, following the printed book page by page: My Childhood Prayer, Creation of Three Worlds, Worship of Celestial Bodies, Naturopathy, Beauty, Wellness and Personality Development, Madras University Student, the Seven Days of Worship (Monday to Sunday), Love All the Creations of Universe, Shivjee Brand of Me, Coooool Mind Is… Divine. The book's photographs are included; its project-credits page is not.
- FR-08+ **Free online reader, paged like an e-reader**: the book is laid out into real pages (two-page spreads on wide screens, one page on phones), turned with a 3D paper page-turn that follows a drag or swipe; tap zones, arrow keys and a page scrubber; contents with page numbers; resume at the exact page; text size, line spacing, Paper / Sepia / Night pages; a fade option for people who prefer less motion
- FR-04 My journey (timeline)
- FR-06 My words to the world
- FR-07 Gallery: deferred until real photographs are supplied (no stand-in images)
- FR-02 About the author
- FR-09 Get the book: publication details, read online, buy the print edition (external link), share
- FR-10 Contact form with validation (sends to a form endpoint, or opens the reader's email app if none is set)
- SEO: titles, meta descriptions, Open Graph tags, JSON-LD `Book` schema

**Phase 2:**
- FR-11 Admin through a headless CMS: journey posts, gallery, chapters, publication details, enquiries
- Newsletter, reader reviews, multiple languages (Tamil first), audiobook

**Out:** cart, checkout, payment gateway, order management, user accounts for readers.

## 3. Users

- **Reader** (students, general readers, people interested in Indian culture, the Indian diaspora, family and friends). Wants to start reading in one click, on a phone.
- **Author/Admin.** Wants to add a journey entry or photo without a developer.

## 4. Content model (one source, CMS-ready)

All content lives in `assets/js/content.js`, shaped like future CMS collections:

- `site`: title, Brahmi wordmark, author, tagline, store URL, contact email, form endpoint, social links
- `publication`: publisher, year, language, formats, ISBN, status
- `chapters[]`: id, number, group, title, subtitle, summary, body (paragraphs, headings, verse with lang, meanings, lists, affirmations, pull quotes, proclamations, captions, photographs and photo rows with their pixel sizes)
- `journey[]`: era, title, text, image
- `words`: a featured message and a list of quotes, each linked to its chapter
- `gallery[]`: title, category, caption, aspect ratio, image

## 5. Non-functional requirements (measurable)

- **Performance:** Lighthouse Performance ≥ 90 on mobile. Largest Contentful Paint < 2.5 s on 4G. The 3D scene renders only while visible, and the site falls back to a CSS book if WebGL is missing.
- **Accessibility:** WCAG 2.2 AA. Visible focus, keyboard access throughout, honours `prefers-reduced-motion` (no 3D scroll scenes, no smooth scrolling), text contrast ≥ 4.5:1.
- **Responsive:** 360 px to 2560 px. The reader is designed phone-first.
- **Security:** HTTPS only. Form inputs validated on the client and on the endpoint. No secrets in the front end.
- **SEO:** unique title and description per view, Open Graph image, `Book` and `Person` structured data.

## 6. Design direction

- **Theme (v2.1, from the client's reference strata-voxel.framer.website):** a dark, ember-lit site. Near-black `#0A0909` with panels `#151212`, warm off-white text `#F4EEE8`, and **one** accent, saffron `#F26B2C`, used for light: the glowing star in the hero field, buttons, labels and active states. The book itself carries the colour: the author's painted cover, with a deep green spine and night-sky endpapers to match.
- **Type:** *Geist* (display and interface; tight tracking at large sizes), *Geist Mono* (small uppercase labels, counters, chapter numbers), *Literata* (reader body; built for long-form screen reading). *Rozha One* is kept only for the title on the 3D cover. *Noto Sans Brahmi* sets the title in the Brahmi script: Bhārata Brāhmī → 𑀪𑀸𑀭𑀢 𑀩𑁆𑀭𑀸𑀳𑁆𑀫𑀻
- **Reader:** an open book on the site's dark desk. Pages in Paper (default), Sepia or Night; Literata for text, Noto Serif Tamil for the Tamil prayers; running heads, page numbers, a gutter shadow at the spine and page edges that thicken on the side you have read. Chapter openers carry the author's round emblem, and the days of the week sit in a gold banner, as in the printed book.
- **Motif:** the four-point gold star from the cover's night sky. Used as the logo, chapter ornaments, endpapers and the glow under the 3D book.
- **Signature moment:** a real-time 3D leather-and-gold book floating over a field of dark voxels, where a four-point star is lit in saffron from below. As you scroll the book turns, opens its cover, flips the front pages and lands open at Chapter One.

## 7. Acceptance criteria

1. Every section in §2 "In" renders with content from `content.js`.
2. Every chapter opens in the reader from the home page, and the reader resumes where you left off.
3. "Buy the print edition" opens the store URL in a new tab, and the site has no checkout of its own.
4. The contact form rejects an empty name, an invalid email or an empty message, with inline errors.
5. The site works on current Chrome, Safari (macOS and iOS), Firefox and Edge.
6. The §5 targets pass.
