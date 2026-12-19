# প্রিয় তুলসীপুর · Priyo Tulsipur

A bilingual (বাংলা/English) village community portal — built as **one standalone `index.html`** with two fully separated applications inside it.

## ✨ Features (v2)
- 🌗 **Dark / Light mode** — one-tap toggle, remembered across visits
- 🌐 **বাংলা / English** — one-tap language switch (UI + all content)
- ✨ **Animations** — cinematic intro, count-up stats, market price ticker, scroll progress bar, staggered entrances, hero orbs
- 📱 Fully responsive · 🔍 global search · 📞 tap-to-call

## 🌐 Public Website (`#public-app`)
Cinematic intro · hero · **four directories** (Market + price board · Healthcare · Education · Services) · notices · social links · photo gallery · emergency contacts · floating logo · detail modals + filters.

## 🔐 Admin Dashboard (`#admin-login` / `#admin-app`)
- Login gate — **one-tap demo login** + remember me (demo: `admin / admin123`)
- Dashboard overview + **7 management tabs** with full Add/Edit/Delete (bilingual fields)
- Confirm dialogs, toast notifications, account & settings, reset demo data
- Access: Admin button or **Alt + A** · Logout returns to the public site

## 🗂 Architecture
| Root container | Purpose |
|---|---|
| `#cin-intro` | Cinematic intro |
| `#public-app` | Public user website |
| `#admin-login` | Admin authentication |
| `#admin-app` | Private management dashboard |

Both interfaces share **one centralized data layer** (LocalStorage key `jcp_portal_db_v2`) — admin changes instantly update the public site. Source lives in `build/` (`app.js` grouped into named modules, CSS split into public `.pub-*` / admin `.adm-*` conventions); `build/inject.py` assembles the final single-file `index.html` with embedded images.

> ⚠️ Frontend authentication is demo-level. Production deployments require server-side auth.

## 🚀 Deployment
Static site — deploy `index.html` from the repo root on Vercel (no build step).
