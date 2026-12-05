# XAVCOMM’27 — Tapestry of Stories

Official interactive website for **XAVCOMM’27** (5th Edition), the annual inter-college & university departmental fest organised by the **Department of Mass Communication, St. Xavier’s University, Kolkata**, in association with the **St. Xavier’s University Kolkata Alumni Association**.

- **Fest Dates:** 29th & 30th January, 2027
- **Competitive Events Day:** 30th January, 2027

## Project Structure

- `index.html` — Main single-page tabbed application (`Home`, `About SXUK & Mass Comm`, `Events (15)`, `Theme`, `Official Poster`, `Past Events & Stars`, `Meet the Team`, `Sponsorship`)
- `css/styles.css` — Editorial dark-tapestry styling and responsive layout
- `js/data.js` — Event rules, team directory, past highlights, and registration links
- `js/app.js` — Tab routing, live countdown, graphical canvas backdrop, and interactive event tabs
- `assets/` — SXUK crest, high-resolution official poster, past stars portraits, and team member photos
- `.nojekyll` — Ensures GitHub Pages serves static assets directly without Jekyll processing

## Deploying on GitHub Pages

1. Upload all files and folders (`index.html`, `css/`, `js/`, `assets/`, `.nojekyll`, `README.md`) to the repository root (`main` branch).
2. Go to **Settings → Pages** in the GitHub repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
