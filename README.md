Live Demo :- https://guestara-mvry.onrender.com

# Guestara Occupancy Dashboard

React + Vite hospitality operations dashboard with correct occupancy math and responsive date selection.

## Quick Start

```bash
npm install
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview build
```

Data fetched from `public/bookings.json`.

## Architecture

**Domain Layer** (`src/utils/domain/bookingRules.js`): Centralized booking semantics used everywhere.

**Key Features:**
- Occupancy rule: `date >= checkIn && date < checkOut` (checkout NOT occupied)
- Cancelled bookings excluded from all calculations
- Timezone-safe date parsing via `parseLocalDate()`
- Range overlaps use half-open interval math: `a < d && b > c`
- All date logic flows through domain utilities—no inline duplication

**State Management:**
- Source state: `bookings`, `currentMonth`, `selectedRange`, `filters`, `loading`, `error`
- Derived state: `visibleDays`, `occupancyMap`, `filteredBookings`, `statistics` (memoized)

**Folders:**
- `src/components/` - Dashboard UI pieces
- `src/hooks/` - `useBookings` (fetch), `useDragSelection` (range), `useLocalStorage` (persist)
- `src/utils/domain/` - Booking business logic (centralized)
- `src/utils/` - Calendar, date parsing, occupancy, filtering, statistics
- `src/state/` - Redux reducer

## Key Design Decisions

1. **No `new Date("YYYY-MM-DD")`** - Browser parsing causes timezone shifts. Use `parseLocalDate()` instead.
2. **Half-open intervals [start, end)** - Cleaner math. Start inclusive, end exclusive.
3. **Precomputed occupancy map** - Avoids `days × bookings` recalc on every render.
4. **Native drag selection** - Mouse events + `normalizeRange()` for stable reverse drag.
5. **Validation at parse time** - Invalid dates throw early with context.
6. **Memoized derived state** - Correct dependency arrays prevent cache staleness.

## Occupancy Example

Booking: `checkIn: 2026-02-10`, `checkOut: 2026-02-13`

Occupied: Feb 10, 11, 12  
Not occupied: Feb 13 (checkout day)
