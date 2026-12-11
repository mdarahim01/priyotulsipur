# জামালপুর কমিউনিটি পোর্টাল · Jamalpur Community Portal

A bilingual (বাংলা + English) community portal — built as **one standalone `index.html`** with two fully separated applications inside it.

## 🌐 Public Website (`#public-app`)
- Cinematic intro screen & floating logo
- Hero + data-driven stats
- **Four directories**: Market (with live price board) · Healthcare · Education · Services
- Search filters + global search + detail modals
- Educational notices, community/social links, photo gallery, emergency contacts

## 🔐 Admin Dashboard (`#admin-login` / `#admin-app`)
- Login gate (demo: **admin / admin123**, changeable in Settings)
- Dashboard overview + **7 management tabs** (Market · Healthcare · Education · Services · Notices · Gallery · Settings)
- Full Add/Edit/Delete with confirm dialogs & toast notifications
- Account & settings: site identity, social links, emergency contacts, reset demo data
- Access: Admin button on the site or **Alt + A** · Logout returns to the public site

## 🗂 Architecture
| Root container | Purpose |
|---|---|
| `#cin-intro` | Cinematic intro |
| `#public-app` | Public user website |
| `#admin-login` | Admin authentication |
| `#admin-app` | Private management dashboard |

Both interfaces share **one centralized data layer** (LocalStorage key `jcp_portal_db_v1`) — admin changes instantly update the public site. Source lives in `build/` (`app.js` grouped into named modules, CSS split into public `.pub-*` / admin `.adm-*` conventions); `build/inject.py` assembles the final single-file `index.html` with embedded images.

> ⚠️ Frontend authentication is demo-level. Production deployments require server-side auth.

## 🚀 Deployment
Static site — deploy `index.html` from the repo root on Vercel (no build step).
