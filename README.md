# US Mortality Dashboard

A static, single-page visualization of **US infant mortality rates** sourced live from the
[World Bank Open Data API](https://data.worldbank.org/).

**Live site:** https://zsaravia00.github.io/us-mortality-dashboard/

## What it shows

- **Indicator:** Mortality rate, infant (per 1,000 live births) — World Bank code `SP.DYN.IMRT.IN`
- **Country:** United States (`USA`)
- KPI summary (latest, earliest, peak, total decline)
- Year-over-year line chart
- Decade-average bar chart
- Sortable yearly data table

## How it works

The page fetches data directly from the World Bank API in the browser — no backend, no API key, no build step.

```
https://api.worldbank.org/v2/country/USA/indicator/SP.DYN.IMRT.IN?format=json&per_page=200
```

Charts are rendered with [Chart.js](https://www.chartjs.org/) loaded from a CDN.

## Run locally

It's a static site — open `index.html` in a browser, or serve the folder with any static server:

```sh
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Hosted via **GitHub Pages** from the `main` branch (root). Pushing to `main` updates the live site within a minute or two.

## Files

- `index.html` — page layout and CDN imports
- `styles.css` — dark theme styling
- `app.js` — fetches the API and renders charts / KPIs / table

## Data attribution

Data © The World Bank, redistributed under the
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license used by the World Bank Open Data Catalog.
