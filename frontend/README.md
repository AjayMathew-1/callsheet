# PAULY JR PICTURES — Daily Call Sheet

Single-page film call sheet application built with **React 19**, **Vite 7**, **TypeScript 5.9 (strict)**, **Tailwind CSS v4**, and **Vitest + Testing Library**.

## Commands

Run all commands inside `D:\callsheet\frontend`:

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run typecheck  # Strict TypeScript project-reference check (tsc -b --noEmit)
npm run lint       # ESLint check
npm test           # Run unit, integration, and UI tests once (Vitest + jsdom)
npm run test:watch # Run tests in watch mode
npm run build      # Typecheck + production bundle into dist/
npm run preview    # Preview production bundle locally
```

## Architecture Overview

- **Single source of truth (`src/hooks/useCallSheet.ts` + `src/hooks/callSheetReducer.ts`):**
  All shoot details, scenes, and cast members live in one pure reducer (`callSheetReducer`). Sorted scene and cast lists (`sortedScenes`, `sortedCast`) are derived via `useMemo` rather than stored twice, so the editor and the live call sheet preview can never drift out of sync.
- **Date & time handling (`src/utils/dateUtils.ts`, `src/utils/timeUtils.ts`):**
  - Shoot dates are calendar dates (`YYYY-MM-DD`) restricted to **today or future dates** (`min={getTodayDateString()}` on the date picker plus `Shoot date cannot be in the past.` validation), parsed and formatted with UTC calendar arithmetic (`Date.prototype.setUTCFullYear` / `getUTC*`) and static month/weekday tables so there are no timezone or DST off-by-one shifts.
  - Times are stored internally in 24-hour `HH:mm` format at **1-minute precision** (`step={60}`, `00:00`–`23:59`), sorted numerically by minutes since midnight, and formatted for display as 12-hour `hh:mm AM/PM` without mutating user input.
- **Validation (`src/utils/validation.ts`):**
  - Normalizes leading, trailing, and repeated internal whitespace (`normalizeText`).
  - Rejects empty/whitespace-only inputs, invalid dates/times, duplicate scene numbers (case- and whitespace-insensitive, while allowing an edited scene to keep its own number), and duplicate `(actor, character)` cast pairs.
- **Versioned LocalStorage persistence (`src/services/callSheetStorage.ts`):**
  - Storage key: `pauly-jr-pictures:call-sheet:v1`
  - Versioned envelope: `{ "version": 1, "callSheet": { ... } }` (`SCHEMA_VERSION = 1`), with automatic read-migration from legacy unversioned call sheet objects.
  - Runtime validation (`parseStoredData` / `parseCallSheet`) verifies every field type and checks that scene/cast entity IDs are unique.
  - Unreadable JSON, invalid schemas, or unknown future schema versions are backed up to `pauly-jr-pictures:call-sheet:v1:corrupt` before falling back cleanly to an empty call sheet.
  - If `localStorage` is unavailable or quota is exceeded, `saveCallSheet` returns `false` and the header status pill switches from **Saved** to **Not saved — storage unavailable** while keeping the app usable in memory.
- **Print / PDF (`src/styles/print.css`):**
  - `@media print` hides all `.no-print` chrome (header, forms, banners, jump links) and prints only `.call-sheet-document` on A4 portrait white paper, repeating table `<thead>` across multi-page schedules without splitting individual rows (`tr { break-inside: avoid }`).

## Known Limitations of Browser LocalStorage

- **Device- and browser-specific:** Data saved in `localStorage` stays in that specific browser profile on that device. It is not synced across phones, tablets, or crew members automatically. To distribute the call sheet, use **Print / PDF** (`window.print()`) and share the generated PDF.
- **Storage quota & private browsing:** Browsers typically cap `localStorage` around 5 MB per origin and may block or clear storage in strict private/incognito modes. When writes fail, the header explicitly warns that changes are not saved.
- **Same-day 24-hour schedule:** Call and shooting times represent times within the shoot day (`00:00`–`23:59`); overnight shoots crossing midnight (`+1 day` split call sheets) are sorted as `00:00` at the start of the calendar day.
