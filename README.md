# প্রিয় তুলসীপুর · Priyo Tulsipur

Community information portal for Tulsipur (Jamalpur) — market prices, notices, health & education directories, emergency numbers, gallery, and an admin dashboard.

**Live site (Vercel):** https://priyotulsipur.vercel.app

## Features

- Public portal: scrolling market-price ticker & price board, notices, shops/health/education/services directories, emergency numbers, gallery with lightbox, contact & social links
- One-tap **বাংলা / English** switch and **dark / light** theme (both saved between visits)
- Cinematic intro (first visit only), scroll animations, global search
- Admin dashboard: manage all entities, prices, notices, gallery and site settings, with one-tap demo login
- **Restore Default Data** in the admin Settings page: deleted default information can be brought back per category (or all at once) — your own added entries are never touched
- Admin panel is fully mobile-responsive (drawer navigation, stacked forms, full-width buttons on phones)
- **Fully responsive on mobile phones**: 1024 / 640 / 400 px breakpoints, touch-friendly buttons, no accidental horizontal scrolling, no iOS auto-zoom, home-indicator (safe-area) aware

## Repository layout

| Path | What it is |
| --- | --- |
| `index.html`, `style.css`, `app1.js`, `app2a.js`, `app2b.js`, `app2c.js`, `app3.js` | The live website — exactly what is deployed |
| `assets/` | Images (loaded via `raw.githubusercontent.com`) |
| `build/` | Authoring sources: HTML/CSS/JS parts (`part1..part5`) and inject scripts, kept for reference. The root files above are the deployable truth |

## Admin (demo)

- Login: `admin` / `admin123` — demo-level client-side auth, for demonstration only

## Notes

- Static site: no backend needed; data persists in the browser (localStorage)
