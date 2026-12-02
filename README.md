# APIwiz Settings & Connectors prototype

React 18 + TypeScript + Vite + Tailwind v4, styled with MDS tokens (`src/mds-tailwind.css`) and Phosphor icons.

- `/` and `/settings.html` — Settings (Workspace Config, Environment Map, Partner Groups, Products, Thresholds)
- `/connectors.html` — Connectors (single scrolling page with category nav)

```bash
bun install
bun run dev      # http://localhost:5290
bun run build    # type-check + production build to dist/
```

Deployed on Vercel as a static Vite site (`vercel --prod`).
Source of truth is `dashboard/src/settings` and `dashboard/src/connectors` in the figma-use repo; this folder is a standalone copy.
