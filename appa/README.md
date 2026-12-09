# For Appa

A standalone, three-part birthday card: kinetic greeting, a 90-tile family photo wall, and a letter. This folder is independent of the iPod homepage; deploying it does not change the homepage.

## Run

From the repository root:

```sh
python3 -m http.server 8124 --bind 0.0.0.0 --directory appa
```

Open http://localhost:8124. There is no build step, package installation, analytics, third-party runtime request, or service worker. All fonts and photographs are local.

## Make it personal

Edit **content.js**:

- `birthday`: date and display label.
- `defaultPalette`: `seiji` (celadon, selected default), `paper` (original), `kohaku` (amber), or `shiso` (muted plum). Preview alternatives with `?palette=paper`, `?palette=kohaku`, or `?palette=shiso`. These are light adaptations of [Ruben Hume's Japanese-inspired gradients](https://x.com/rubenhume/status/2127897375889076346), keeping the photos unfiltered.
- `memories`: one object per photo, with a filename stem, useful alt text, ISO date, visible date label, and caption. Each stem references a full-size `.webp` and a smaller `-thumb.webp` in `assets/photos/`.
- `letter`: salutation, an array of paragraphs, closing, and signature. Set `draft` to `false` when the actual letter is in place.

The wall arranges the 15 photos in six passes, with a date on every tile. It scrolls naturally from the greeting to the letter on all screen sizes. Clicking any tile opens the corresponding full-size photo in a native dialog; previous/next and arrow keys navigate the 15 unique photos. Escape closes the dialog and returns focus to the tile.

## Publish

Deploy **appa/** as a static-site root, with **no build command**. For Cloudflare Pages, use a separate project (for example `appa-birthday`), not the root site's `ipod` project. Attach `appa.lucasian.tech` to that project and follow the provided DNS target. Do not point DNS at the authenticated Devin preview.

## Motion research

The greeting uses letter-by-letter shallow 3D hinge entrances. As it leaves the viewport, its letters spread and rise. The implementation uses CSS transforms and a single event-scheduled animation frame, so it needs no animation framework. Reduced motion disables the kinetic effects.

References reviewed:

- [Codrops: 3D scroll-driven text](https://tympanus.net/codrops/2025/11/04/creating-3d-scroll-driven-text-animations-with-css-and-gsap/) — perspective and character transforms without WebGL.
- [Codrops: staggered text reveals](https://tympanus.net/codrops/2020/06/17/making-stagger-reveal-animations-for-text/) — stagger and transform-origin rhythm.
- [Codrops: kinetic typography](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) — coordinated, legible entrance/hold/exit phases rather than continuous spectacle.
- [Codrops: on-scroll typography](https://tympanus.net/codrops/2023/01/18/on-scroll-typography-animations/) — expressive rotation, scale, and transform origins; use effects sparingly.
- [MDN: reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) — remove large nonessential movement when requested.

These are conceptual references, not copied code or commercial fonts. The native implementation intentionally avoids scroll smoothing, canvas, WebGL, and scroll hijacking.

## Asset credits

Bricolage Grotesque and Instrument Serif are bundled under their SIL Open Font Licenses in `assets/fonts/`. The dates on the family photos come from the dated folders in the owner's Hearted Photos album.
