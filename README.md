# TIMOR GAP Annual Report Dashboards (2012–2025)

An interactive, dashboard-style presentation of TIMOR GAP, E.P.'s publicly
published annual reports, one page per year from 2012 to 2025, plus a
landing page to browse them all. Live at
[timor-gap-report.vercel.app](https://timor-gap-report.vercel.app).

**This is an unofficial, citizen-built project.** It is not affiliated
with, endorsed by, or produced by TIMOR GAP, E.P. It repackages TIMOR
GAP's own public annual reports into a more explorable format. For
official information, see [timorgap.com](https://www.timorgap.com).
This disclaimer is also shown directly on the landing page.

## Structure

```
.
├── web/                    HTML dashboards + shared assets (deployed as the site)
│   ├── index.html              Landing page — one card per year, links + PDF downloads
│   ├── 2012.html … 2025.html   One dashboard per annual report
│   ├── styles.css              Shared stylesheet for every page
│   ├── tg.png                  Logo (transparent background), used in the nav on every page
│   ├── og-image.jpg            1200×630 social-preview image (Open Graph / Twitter Card)
│   ├── favicon.ico, favicon-16.png, favicon-32.png, apple-touch-icon.png
│   └── ...
├── reports/                Source PDFs, one per year (2012.pdf … 2025.pdf)
└── vercel.json             Deployment config (see below)
```

All pages share one stylesheet (`web/styles.css`) — colors, layout,
components, and typography are defined once and reused across all 15
pages.

## SEO & social preview

Every page has its own `<title>`, meta description, canonical URL, and
Open Graph / Twitter Card tags, all pointing at
`https://timor-gap-report.vercel.app`. The landing page (`/`) uses
`og:type=website`; individual year pages use `og:type=article` with a
description built from that year's actual highlights. All pages share
the same `og-image.jpg` as their link-preview image, so sharing the
site root — the primary URL people will share — shows the landing
page's branding and description as the social card.

If the domain ever changes, update the `BASE` value baked into every
page's canonical/OG/Twitter URLs (a simple find-and-replace across
`web/*.html` for the old domain string).

## Local preview

Every page references its CSS, logo, favicons, and OG image as
root-absolute paths (`/styles.css`, `/tg.png`, `/og-image.jpg`, …)
because that's how they resolve once `vercel.json`'s rewrites put
`web/` at the site root. A plain static file server doesn't apply
those rewrites, so it can't reproduce the real site — pages will load
unstyled, without the logo/favicon, and clean URLs like `/2012` won't
resolve.

For a real local preview, install the Vercel CLI and run it from the
repo root:

```
vercel dev
```

A plain server (e.g. `python -m http.server 8000` from the repo root)
is only useful for confirming that individual files exist at their
real paths, e.g. `http://localhost:8000/web/index.html` or
`http://localhost:8000/reports/2012.pdf` — not for previewing the site
as visitors will see it.

## Visitor logging

Every page loads `web/visitor-log.js`, which fires a `navigator.sendBeacon`
(with a `fetch` fallback) to `POST /api/visit` on load, sending only the
page path. The serverless function at `api/visit.js` appends a line
(timestamp, IP, path, user agent, referrer) to a `visitors.log` file kept
in **Vercel Blob storage**, written with `access: 'private'` — the file
isn't reachable by a public URL, only via the store's read-write token.

Blob storage is used instead of writing to disk because Vercel's
serverless functions run on an ephemeral filesystem — anything written
locally (including `/tmp`) is lost between invocations and redeploys.
Blob storage persists across both.

To enable it on a deployed project:

1. In the Vercel dashboard, open the project → **Storage** → **Create
   Database** → **Blob**, and connect it to this project. Vercel sets the
   `BLOB_READ_WRITE_TOKEN` environment variable automatically.
2. Add a `VISITOR_LOG_KEY` environment variable (any random string you
   pick) — it gates the read endpoint below.
3. Redeploy. `visitors.log` is created on the first visit and appended to
   on every subsequent one.

To view the log:

- **Vercel dashboard** — Storage → your Blob store → `visitors.log` →
  view/download. Works regardless of the key, since the dashboard is
  already authenticated as you.
- **`GET /api/visitors-log?key=<VISITOR_LOG_KEY>`** — a small read-only
  endpoint (`api/visitors-log.js`) that checks the key against the
  `VISITOR_LOG_KEY` env var and returns the raw log as `text/plain`.
  Without a matching key it 401s, so the log (which contains visitor IPs)
  isn't world-readable.

Locally, `vercel dev` picks up Blob credentials via `vercel env pull` (run
`vercel link` once, then `vercel env pull` to get a local `.env` with
`BLOB_READ_WRITE_TOKEN`). Without that token, `/api/visit` requests will
fail with a 500 — the pages still work fine, they just won't log.

## Deploying (Vercel)

1. Import this repository into Vercel.
2. Leave the project's **Root Directory** as the repo root (do **not**
   set it to `web/`) — `vercel.json` needs to see both `web/` and
   `reports/` to route correctly.
3. No build step or framework preset is needed; it's static files.
4. Deploy. `vercel.json` rewrites requests so the site behaves as if
   `web/` were the root:
   - `/` → `web/index.html`
   - `/2012` (and `/2012.html`) → `web/2012.html`, and likewise for
     every year through 2025
   - `/styles.css`, `/tg.png`, `/og-image.jpg`, `/favicon.ico`,
     `/favicon-16.png`, `/favicon-32.png`, `/apple-touch-icon.png` →
     their counterparts under `web/`
   - `/reports/2012.pdf` etc. need no rewrite — they're served from
     their real path.

After deploying, every report is reachable at a clean URL
(`timor-gap-report.vercel.app/2012`) with no `.html` in the address
bar, each year's source PDF is downloadable from the landing page, and
sharing any page link shows a branded social preview card.
