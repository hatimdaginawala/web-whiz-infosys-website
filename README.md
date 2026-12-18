# Web Whiz Infosys — website

A 7-page static site (no build step). Vanilla HTML/CSS/JS + GSAP (ScrollTrigger, Flip) + Lenis smooth scroll.
All libraries are vendored in `js/vendor/`, so it works offline.

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: hero, manifesto, services stack, numbers, horizontal showcase, process, clients, CTA |
| `work.html` | 42 projects with animated filters (Flip) and a lightbox |
| `reels.html` | 14 industries, 50 reels, each linking to the original Instagram reel |
| `services.html` | 8 services with hover image preview, 6 creative services |
| `about.html` | Story, team photo, approach timeline |
| `contact.html` | Details, map buttons, enquiry form (opens email / WhatsApp) |
| `404.html` | Not-found page |

## Run locally
Double-click `index.html`, or for the most faithful result:
```
python3 -m http.server 8000      # then open http://localhost:8000
```

## Deploy
Upload the whole folder to any static host (Netlify drag-and-drop, Vercel, Cloudflare Pages, GitHub Pages, cPanel).
Domain used in canonical/OG/sitemap is `https://webwhizinfosys.com/` — search-replace it if different.

## Customise
- **Colours:** `:root` variables at the top of `css/style.css` (navy, blue, deep blue, tint).
- **Copy:** edit the HTML directly.
- **Reels / thumbnails:** `reels.html` cards; thumbnails in `assets/img/thumbs/`.
- **Contact form:** currently builds a `mailto:` / WhatsApp message. To post to a backend, replace the submit
  handler in `js/main.js` (`form.addEventListener('submit', …)`) with a `fetch()` to Formspree, Web3Forms, etc.
- **Animation off-switch:** users with "reduce motion" enabled automatically get a calm version.

## Scroll/animation features (see ANALYSIS.md)
Preloader · page curtain transitions · Lenis smooth scroll · scroll % counter · split-text reveals · scrubbed manifesto ·
sticky stacking cards · pinned horizontal scroll · sticky process list · velocity-reactive marquees · live network canvas ·
tilted reel wall · custom cursor · magnetic + text-roll buttons · Flip filtering · lightbox · wordmark fill footer.
