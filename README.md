# PAULY JR PICTURES — Daily Call Sheet

A responsive, single-page film production **Daily Call Sheet** application built for **PAULY JR PICTURES**.

## Features

- **Shoot Day Details:** Shoot date (today and future dates, timezone-safe), shoot location, and general crew call time (`1`-minute precision).
- **Scene Schedule Management:** Add, edit, and delete scenes with duplicate scene-number prevention (`1` / `01` and case-insensitive) and automatic chronological sorting.
- **Cast Call Times:** Add, edit, and delete cast members with duplicate `(actor, character)` prevention and automatic chronological sorting.
- **Live Paper Call Sheet Preview:** Continuously updated printable call sheet document alongside the editor on desktop and below the editor on mobile.
- **Browser Persistence & History:** Versioned `localStorage` autosave with corrupted-data backup/recovery, optional demo sample data, customizable shoot-day ribbon & production note, and **+ New Sheet / History** archiving.
- **Print / Save as PDF:** Dedicated `@media print` A4 portrait stylesheet that hides all editing controls and prints only the clean call sheet document.

## Tech Stack

- **React 19** + **TypeScript 5.9** (`strict: true`)
- **Vite 7** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons
- **Vitest** + **React Testing Library** (`jsdom`)

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Quality & Build Scripts

Run inside `frontend/`:

```bash
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint check
npm test            # Unit, storage, validation & UI integration tests
npm run build       # Production build into frontend/dist
```

See [frontend/README.md](./frontend/README.md) for architecture details and `localStorage` notes.
