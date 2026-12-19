<p align="center"><img src="public/logo.svg" alt="JobFox" width="120"></p>

# job-fe

Web frontend for [job-be](../job-be) (JobFox) — the AI job hunter,
available in Telegram, on the web, and (soon) on mobile.
Vite + React + TypeScript + Tailwind CSS v4.

## Pages

- `/` — landing page (hero, how-it-works, metrics, pricing, FAQ)
- `/login` — Telegram Login Widget + demo mode
- `/dashboard` — application funnel and recent-matches table (auth required)
- `/calendar` — interview calendar: upcoming interviews by day, add/remove,
  timezone check for the Telegram reminders (auth required)
- `/account` — every product setting: profile, search queries, locations,
  extra Telegram channels (defaults shown as locked), worldwide ratio,
  notify/auto-apply thresholds, pause, muted companies (auth required)

## Install as an app (PWA)

`public/manifest.webmanifest` + `public/sw.js` make the site installable
("Add to Home Screen" on iOS, "Install app" on Android/desktop). The
service worker is registered in production builds only, caches the app
shell and hashed assets, and never caches `/api` calls.

## Auth

Sign-in uses the Telegram Login Widget: Telegram signs the payload, the
backend (`POST /api/auth/telegram`) verifies the HMAC against the bot token
and returns a 30-day session token used as a `Bearer` header. "Demo mode"
(token `demo`) renders the whole UI from local fixture data — no backend or
Telegram account needed.

For real logins you must register the site domain with BotFather
(`/setdomain`) and set `VITE_TELEGRAM_BOT_USERNAME`.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
```

The dev server proxies `/api` and `/health` to `http://localhost:8000`
(see `vite.config.ts`), so run job-be locally first:

```bash
cd ../job-be && ./run-dev.sh
```

## Configure

| env var                      | purpose                                               |
| ---------------------------- | ----------------------------------------------------- |
| `VITE_TELEGRAM_BOT_URL`      | "Open in Telegram" link, e.g. `https://t.me/your_bot` |
| `VITE_TELEGRAM_BOT_USERNAME` | bot username (no @) for the Login Widget              |

## Build

```bash
npm run build        # output in dist/
```

## Brand

The fox mark in `src/components/FoxMark.tsx` and `public/*.svg` is generated
from `jobfox/branding.py` in job-be — that file is the source of truth.
