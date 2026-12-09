# For Appa

A standalone, three-part birthday card: kinetic greeting, a dense 48-photo wall, and a letter. This folder is independent of the iPod homepage; deploying it does not change the homepage.

## Run

From the repository root:

```sh
python3 -m http.server 8124 --bind 0.0.0.0 --directory appa
```

Open http://localhost:8124. There is no build step, package installation, analytics, third-party runtime request, or service worker. All fonts and example photographs are local.

## Make it personal

Edit **content.js** only:

- `birthday`: date and display label.
- `defaultPalette`: `paper` (original), `seiji` (celadon), `kohaku` (amber), or `shiso` (muted plum). Preview alternatives with `?palette=seiji`, `?palette=kohaku`, or `?palette=shiso`; the default stays unchanged until selected. These are light adaptations of [Ruben Hume's Japanese-inspired gradients](https://x.com/rubenhume/status/2127897375889076346), keeping the photos unfiltered.
- `memories`: one object per photo, with an image path, useful alt text, ISO date, visible date label, and caption. Replace the images in `assets/photos/`; change `sample` to `false` on real photos. The sample notice disappears once every photo is real. Keep dates marked as samples until verified.
- `letter`: salutation, an array of paragraphs, closing, and signature. Set `draft` to `false` when the actual letter is in place.

The wall supports dozens of photos. Forty-eight fit the default eight-column desktop composition. On phones, all photos flow naturally in three columns. Clicking a photo opens a native dialog with full-size viewing, previous/next buttons, arrow-key support, Escape to close, and restored focus. Reduced motion disables the kinetic effects and sticky scroll sequence.

## Publish

Deploy **appa/** as a static-site root, with **no build command**. For Cloudflare Pages, use a separate project (for example `appa-birthday`), not the root site's `ipod` project. Attach `appa.lucasian.tech` to that project and follow the provided DNS target. Do not point DNS at the authenticated Devin preview.

## Motion research

The design combines letter-by-letter shallow 3D hinge entrances with a native sticky scene. Scroll advances photo assembly over the first 45% of the sticky interval; the finished wall then stays still. Scrolling is never intercepted. Mobile and short landscape viewports skip the pin entirely so every photo stays reachable. The implementation uses CSS transforms and a single event-scheduled animation frame, so it needs no animation framework.

References reviewed:

- [Codrops: 3D scroll-driven text](https://tympanus.net/codrops/2025/11/04/creating-3d-scroll-driven-text-animations-with-css-and-gsap/) — perspective and character transforms without WebGL.
- [Codrops: staggered text reveals](https://tympanus.net/codrops/2020/06/17/making-stagger-reveal-animations-for-text/) — stagger and transform-origin rhythm.
- [Codrops: kinetic typography](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) — coordinated, legible entrance/hold/exit phases rather than continuous spectacle.
- [Codrops: sticky grid scroll](https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/) — one fixed scene with explicit assembly and stabilization phases.
- [Codrops: on-scroll typography](https://tympanus.net/codrops/2023/01/18/on-scroll-typography-animations/) — expressive rotation, scale, and transform origins; use effects sparingly.
- [MDN: reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) — remove large nonessential movement when requested.

These are conceptual references, not copied code or commercial fonts. The native implementation intentionally avoids scroll smoothing, canvas, WebGL, and scroll hijacking.

## Asset credits

Bricolage Grotesque and Instrument Serif are bundled under their SIL Open Font Licenses in `assets/fonts/`. The first six scenic sample photographs come from [Unsplash](https://unsplash.com); the remaining sample images are from [Lorem Picsum](https://picsum.photos/), which serves Unsplash photographs. Their original source IDs are recorded in `assets/photos/credits.json`. These are placeholders, not family memories. Replace them before the real birthday delivery.
