# Reference analysis → how it shaped the Web Whiz site

**Method and limits.** I read the rendered page content, metadata and (for contentarchitecture.dev) the published repo
structure/README. I could not read the sites' CSS/JS source, so motion details below are *inferred* from structure and
copy; items marked ✔ are directly evidenced in the fetched content.

## sumslab.com — "Make complex data human-readable"
- ✔ Hand-built single page, hash-anchored sections (`#cash #arch #trust #access`), theme colour `#E6E4DF`, no site generator.
- ✔ Scroll progress readout ("0%") in the header; duplicated nav (pinned/morphing nav).
- ✔ Headline broken into one word per line ("Make / complex / data / human- / readable") → staggered word reveals.
- ✔ Manifesto block + sticky narrative sections; product UI mock-ups (lineage inspector, query graph with "node / edge" states)
  → scroll-synced demos.
- ✔ Stat cards (4 days, 98%, 30 h) that drill metric → record → source; testimonial slider "01 / 04"; 3-step timeline; success
  state "Thanks — you're a node now."
- **Used here:** scroll % counter, split-word headlines, manifesto, stat cards, sticky process list, network-graph hero canvas
  with travelling "payment" pulses, personality in the form success copy.

## exosat.com — "Satellites Without Borders"
- ✔ Built in **Webflow** (generator meta) → Webflow interactions (scroll-triggered) + custom JS.
- ✔ Full-bleed looping MP4 hero (planet + satellites), live coordinate readout ("0.344, 0.2312"), "Drag up / down" hint.
- ✔ Editorial structure: bracketed tag pills ("[Our Mission]"), numbered cards 01/02/03, big sentences, spec blocks,
  image grid of sectors, bold CTA, newsletter in footer. AVIF imagery.
- **Used here:** pointer-driven coordinate readout, "Scroll to dive in", tilted 3D reel wall in place of video, numbered stacking
  cards, tag pills, full-bleed CTA with orbit rings.

## contentarchitecture.dev — "The stack agents don't reinvent."
- ✔ **Next.js 16 (App Router) + React + Tailwind 4 + Sanity**; repo lists `lenis.tsx`, a `motion` feature, `view-transition`,
  Rive/Lottie/Mux support → Lenis smooth scroll + GSAP-style scroll motion + view transitions.
- ✔ Button labels appear twice in the DOM ("GetGet accessaccess") → the **text-roll hover** technique (two stacked copies).
- ✔ Numbered sections ("001 /", "Q.001 /"), animated cost counters, an interactive "this is the actual repo" file-tree/terminal
  mock-up, testimonial slider, award showcase grid, FAQ, `llms.txt` + Markdown twins for agents.
- **Used here:** Lenis, text-roll buttons, page transitions (curtain), numbered steps, scroll counters, `llms.txt`, sitemap,
  JSON-LD, accessible semantics.

## Stack decision for Web Whiz
Static HTML/CSS/JS + GSAP + Lenis: no build tooling, deploys anywhere, easy for your team to edit, and still delivers the same
class of scroll choreography.
