# Open Property

Look up Edmonton property assessments using the City of Edmonton’s public
Socrata API. Open Property uses plain HTML, CSS, and JavaScript, with Chart.js
for assessment history and Vite+ for development and builds.

## Develop

pnpm manages the pinned Node.js runtime from `package.json`.

```sh
pnpm install
pnpm dev
```

## Build and deploy

```sh
pnpm build
pnpm preview
```

The production build is in `dist/`. Cloudflare serves it as static assets with
an SPA fallback so direct links to `/<account-number>` load the property view.
The browser fetches assessment data directly from Edmonton Open Data.

To test the packaged Worker and its routing locally, run:

```sh
pnpm build:cloudflare
pnpm exec vp preview --config vite.cloudflare.config.js
```

Sign in to Cloudflare and deploy to `openproperty.ca` with the following commands.

```sh
pnpm exec cf auth login
pnpm deploy
```
