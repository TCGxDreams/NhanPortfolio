# Nguyễn Vũ Trọng Nhân — Portfolio

Personal portfolio of **Nguyễn Vũ Trọng Nhân**, an AI researcher working at the
intersection of deep learning and molecular biology — lightweight Graph Neural
Networks for protein–ligand binding site prediction, plus machine-learning
interpretability in physics.

Single-page, bilingual (EN / VI), light + dark, and fully static —
**no build step**. Open `index.html` and it runs.

## Highlights

- **Live molecular-graph hero** — a canvas graph where the cursor acts as a
  ligand, lighting up the nodes it passes; on load the nodes converge into the
  Argentina/PTNK *Sol de Mayo* emblem before dispersing into the background.
- **Bilingual EN ⇄ VI** — one toggle, state kept in the URL (`?lang=vi`), no
  `localStorage`. English lives in the markup; only Vietnamese is tabled, so the
  two can never drift.
- **Light / dark themes** — resolved before first paint (no flash), celeste +
  navy + Sol-de-Mayo gold in both.
- **Scroll-linked motion** — an animated GNN pipeline diagram and drawn-in
  timelines, plus self-hosted [Lenis](https://github.com/darkroomengineering/lenis)
  smooth scroll (desktop only; off for touch and reduced-motion).
- **Interactive skills graph** — skills as a force-laid graph; hover isolates a
  node and its neighbours. A flat chip list stays in the DOM as the accessible
  fallback.
- **Working contact form** via [Web3Forms](https://web3forms.com) — no backend.
- **Accessible & fast** — Lighthouse 95+ / 100 / 100 / 100, WCAG-AA contrast,
  keyboard-navigable, honours `prefers-reduced-motion`, readable with JS off.

## Structure

```
index.html            # the page
404.html              # themed not-found page
assets/
  css/main.css        # all styles + self-hosted @font-face
  js/
    main.js           # loader, nav, theme, i18n wiring, scroll, contact form
    graph.js          # hero molecular-graph canvas
    emblem.js         # generative Sol de Mayo emblem
    i18n.js           # Vietnamese translation table
    vendor/lenis.mjs  # smooth scroll (self-hosted)
  fonts/              # Be Vietnam Pro + Fraunces, subset to woff2
favicon.svg  og.png  robots.txt  sitemap.xml
```

## Run locally

Any static server works, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

Static hosting — **GitHub Pages** or **Vercel**. Before launch, replace the
`DOMAIN` / `TODO(deploy)` placeholders in `index.html` (`og:url`, canonical),
`robots.txt`, and `sitemap.xml` with the real URL.

## Credits

- Type: [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) ·
  [Fraunces](https://fonts.google.com/specimen/Fraunces)
- Smooth scroll: [Lenis](https://github.com/darkroomengineering/lenis)

## License

Code is released under the [MIT License](LICENSE). Personal content — the
writing, CV details, research summaries, and the Sol de Mayo mark as used here —
is © Nguyễn Vũ Trọng Nhân and not covered by the MIT grant.
