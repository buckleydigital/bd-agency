# buckleydigital.com.au: landing page source

Vite + React + TypeScript + Tailwind CSS v4 + Motion. The design spec is `../DESIGN_PROMPT.md`.

GitHub Pages serves the repo root as-is, so the build writes `index.html` and `assets/` to the repo root. Rebuild and commit after any change:

```bash
cd site && npm install && npm run build
```

- All copy, including `BOOKING_URL`, lives in `src/content.ts`.
- All design tokens live in `src/styles/tokens.css`.
- `npm run dev` serves the page and the repo-root images, fonts and other pages at http://localhost:5173.
