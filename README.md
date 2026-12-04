# Trend King site

A static site for Trend King, a rules-based trend-following method published as software and education. Source pages live in `pages/` and `partials/`; a small Node script (`build.mjs`) writes the finished site into `dist/`. No npm packages are required.

## Build

```bash
npm run build
```

The build writes the finished site into `dist/`.

## View it locally

Serve `dist` with any static web server:

```bash
npx serve dist
```

Opening `index.html` straight from the disk may not work, because the pages load their styles and fonts from the site root.

## Render

This site is deployed as a Render static site from the `main` branch.

- Build command: `npm run build`
- Publish path: `dist`
- Auto-deploy is on
