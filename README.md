# TIMOR GAP Annual Report Dashboards (2012–2025)

An interactive, dashboard-style presentation of TIMOR GAP, E.P.'s publicly
published annual reports, one page per year from 2012 to 2025, plus a
landing page to browse them all.

**This is an unofficial, citizen-built project.** It is not affiliated
with, endorsed by, or produced by TIMOR GAP, E.P. It repackages TIMOR
GAP's own public annual reports into a more explorable format. For
official information, see [timorgap.com](https://www.timorgap.com).

## Structure

```
.
├── web/           HTML dashboards + shared stylesheet (deployed as the site)
│   ├── index.html     Landing page — one card per year, links to each dashboard
│   ├── 2012.html … 2025.html   One dashboard per annual report
│   └── styles.css      Shared stylesheet for every page
├── reports/       Source PDFs, one per year (2012.pdf … 2025.pdf)
└── vercel.json    Deployment config (see below)
```

All pages share one stylesheet (`web/styles.css`) — colors, layout,
components, and typography are defined once and reused across all 15
pages.

## Local preview

Any static file server works, served from the **repo root** (not
`web/`), since `web/index.html` links to `/styles.css` and the PDF
download buttons link to `/reports/<year>.pdf` as root-absolute paths:

```
python -m http.server 8000
```

Then open `http://localhost:8000/web/index.html`.

Note: a plain static server doesn't understand `vercel.json`, so clean
URLs like `/2012` (instead of `/web/2012.html`) won't work locally
unless you use the Vercel CLI's `vercel dev` instead of a plain file
server.

## Deploying (Vercel)

1. Import this repository into Vercel.
2. Leave the project's **Root Directory** as the repo root (do **not**
   set it to `web/`) — `vercel.json` needs to see both `web/` and
   `reports/` to route correctly.
3. No build step or framework preset is needed; it's static files.
4. Deploy. `vercel.json` rewrites requests so the site behaves as if
   `web/` were the root:
   - `/` → `web/index.html`
   - `/styles.css` → `web/styles.css`
   - `/2012` (and `/2012.html`) → `web/2012.html`, and likewise for
     every year through 2025
   - `/reports/2012.pdf` etc. need no rewrite — they're served from
     their real path.

After deploying, every report is reachable at a clean URL
(`yoursite.com/2012`) with no `.html` in the address bar, and each
year's source PDF is downloadable from the landing page.
