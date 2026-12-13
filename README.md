# Lemo

Gamified 30+ day English podcast & vocabulary learning web application built with React, TypeScript, Vite, Express, and Supabase.

## Key Features

- **Google Authentication & Onboarding**: Google Identity Services sign-in verified server-side, followed by a 3-step interactive guide.
- **08:00 & 20:00 Sequential Game Journey**: Morning (`08:00`) and evening (`20:00`) lessons unlock in strict sequence with live countdown timers.
- **Automated Speed-Stage Audio Player**: Enforced automatic progression (`1× → 1.5× → 2× → 2.5×`), mandatory vocabulary memorization (`Yodladim`), and a final `1×` replay.
- **Content Protection**: Dynamic user-email watermark, blocked context menu, seek-ahead lock, and tab-blur/PrintScreen deterrent (`useScreenShield`). Native mobile screenshot blocking (`FLAG_SECURE`) can be added when packaging with Capacitor.
- **4 Languages & Light/Dark Themes**: Full UI support for Uzbek (`UZ`), Russian (`RU`), English (`EN`), and Turkish (`TR`), plus Day/Night theme toggle.
- **Vocabulary, Reading Library, Interactive Doska & Read-Only Profile**: Saved memorized words with pronunciation, curated Reading cards with word counts and 4 selectable fonts, modern interactive Doska whiteboard & text notes persisted in device cache (with PNG export), and immutable Google profile.
- **Admin Panel (`sayfulloh822@gmail.com`)**: Daily & total user analytics, dynamic day/episode CRUD (supports Day 31+, replacing/deleting any day), Reading article CRUD with live word count, audio/video & vocabulary management.

## Setup & Run Locally

1. Copy `.env.example` to `.env` and fill in your Google OAuth Client ID and Supabase credentials.
2. Run the SQL migrations in `supabase/migrations/` in your Supabase SQL Editor.
3. Install dependencies and start both backend and frontend:

```bash
npm install
npm run server
npm run dev
```

## Production Build

```bash
npm run lint
npm run build
```
