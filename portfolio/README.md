# Software engineering portfolio

This portfolio is for recruiters considering me for an entry-level software engineering role and for engineers who want to look more closely at my work. A visitor should be able to open a project, understand what I built and how I tested it, and reach me about an interview.

The first implementation includes the homepage and the RegulaRAG case study, using the approved Prototype D design. See the [product specification](https://github.com/Awee3/web-porto/issues/1) and the [implementation ticket](https://github.com/Awee3/web-porto/issues/2).

Run these commands from `portfolio/`:

```sh
npm ci
npm test
npm run build
npm run dev
```

The static build is written to `_site/`. In the local preview, open `/projects/regularag/` directly or follow the card from the homepage. Edit [`src/projects/regularag.md`](src/projects/regularag.md) to update both pages.

The launch collection includes RegulaRAG, Webcam Poker, and a third project whose details still need to be supplied. The public hostname and connection method are also open.
