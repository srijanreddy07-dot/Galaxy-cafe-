# Lumina · Fine Dining Experience

A cinematic, single-folder static website for a luxury restaurant, in the smooth
immersive spirit of reflexion.co — extended with an **interactive WebGL fluid
simulation** that flows behind the content and reacts to your cursor.

## Stack
- **GSAP 3 + ScrollTrigger + ScrollTo** (via CDN) — preloader, hero intro,
  parallax, scroll reveals, word-stagger titles, animated counters, smooth anchor scroll.
- **WebGL fluid simulation** (`js/fluid.js`) — self-contained GPU fluid solver
  (advection → curl → vorticity → divergence → Jacobi pressure → gradient subtract).
  No external library; warm gold palette, mouse/touch reactive, performance-tuned.
- **Vanilla CSS + JS** — no build tools, no frameworks.

## Structure
```
lumina/
├── index.html        Full markup (nav, hero, story, menu, experiences,
│                     gallery, testimonials, reservations, footer)
├── css/
│   └── style.css     Dark luxury palette, gold accents, fully responsive
└── js/
    ├── fluid.js      WebGL fluid simulation + window.LuminaFluid API
    └── main.js       GSAP timelines, ScrollTrigger, cursor, form, carousel
```

## Run it
Just open `index.html` in a modern browser. For best results (and to avoid any
CDN/CORS quirks) serve it locally:

```bash
# Python
python -m http.server 8000
# or Node
npx serve .
```
Then visit `http://localhost:8000/lumina/` (or the folder you served).

## Reservations form
The form is in **demo mode** by default — it shows a confirmation without sending.
To go live, create a form at [formspree.io](https://formspree.io) and replace the
endpoint in `index.html`:

```html
<form ... action="https://formspree.io/f/yourid" method="POST">
```
Swap `yourid` for your real Formspree form ID. `main.js` auto-detects a real
endpoint and switches from demo to live submission.

## Customization quick reference
- **Colors / fonts**: CSS variables at the top of `css/style.css` (`:root`).
- **Fluid feel**: the `config` object at the top of `js/fluid.js`
  (`CURL`, `DENSITY_DISSIPATION`, `SPLAT_FORCE`, `SPLAT_RADIUS`, resolutions).
- **Fluid intensity / blend**: `.fluid-canvas { opacity / mix-blend-mode }` in CSS.
- **Images**: currently Unsplash placeholders — swap the `src` URLs in `index.html`.

## Notes
- Honors `prefers-reduced-motion`: disables the fluid canvas and heavy animation.
- Pauses the simulation when the tab is hidden to save battery/GPU.
- Custom cursor is desktop-only; touch devices fall back to the native cursor.
