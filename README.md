# Guestara Occupancy Dashboard

Single-page React + Vite application for the Guestara Frontend Intern Assignment. The app is designed as a hospitality operations dashboard, with an emphasis on correct occupancy math, derived state discipline, and responsive interaction around date selection.

## Setup

1. Install dependencies:
   `npm install`
2. Start development:
   `npm run dev`
3. Build production bundle:
   `npm run build`
4. Preview build locally:
   `npm run preview`

The application fetches booking data asynchronously from `public/bookings.json` through `fetch("/bookings.json")`. The JSON is never imported directly into modules.

## Architecture Overview

The codebase follows a domain-driven design pattern with clear separation between business logic, state management, and UI rendering.

### Source state

- `bookings`
- `currentMonth`
- `selectedRange`
- `filters`
- `loading`
- `error`

These live in the reducer or booking fetch hook orchestration.

### Derived state

- `visibleDays`
- `occupancyMap`
- `filteredBookings`
- `selectedRangeBookings`
- `statistics`

These are computed with `useMemo` in `src/App.jsx` so they stay synchronized without introducing duplication or invalid cache state.

### Domain Layer

**`src/utils/domain/bookingRules.js`** (centralized business logic)

Contains all booking semantics used consistently across the application:

- `isOperationalBooking()` - Determines if a booking affects operational metrics
- `parseLocalDate()` - Timezone-safe date parsing
- `normalizeDate()` - Ensures consistent date representation
- `bookingOverlapsDate()` - Checks if booking applies to a single date
- `bookingOverlapsRange()` - Checks if booking overlaps a date range
- `normalizeRange()` - Standardizes range objects for comparison
- `isSameDay()` - Safe day comparison
- `getBookingNights()` - Calculates stay duration
- `isCheckoutDay()` - Identifies checkout day
- `validateBooking()` - Validates booking structure
- `getBookingStatus()` - Categorizes booking state

**Critical:** All features use these shared utilities—no duplicated inline date logic.

### Main folders

- `src/components/*`: presentational dashboard pieces
- `src/hooks/useBookings.js`: async fetch, loading, error, retry behavior with enhanced error messages
- `src/hooks/useDragSelection.js`: mouse-driven range selection with stable callbacks
- `src/hooks/useLocalStorage.js`: persistence for month and filters
- `src/utils/calendar.js`: month grid generation
- `src/utils/date.js`: safe date parsing with validation, formatting utilities
- `src/utils/domain/`: centralized booking business logic and validation
- `src/utils/occupancy.js`: occupancy preprocessing using domain utilities
- `src/utils/overlap.js`: range and overlap checks routing to domain
- `src/utils/filters.js`: dataset filtering with validation
- `src/utils/statistics.js`: hospitality metrics using domain utilities
- `src/state/reducer.js`: app state transitions

## Occupancy Logic

This project avoids `new Date("YYYY-MM-DD")` because browser parsing can introduce timezone shifts. All dates are parsed using `parseLocalDate()` from the domain layer, which creates local midnight dates using validated year, month, and day components.

Occupancy follows the strict rule everywhere:

`date >= checkIn && date < checkOut`

That means:

- `checkIn: 2026-02-10`
- `checkOut: 2026-02-13`

Occupies:

- `2026-02-10`
- `2026-02-11`
- `2026-02-12`

Does **not** occupy:

- `2026-02-13` (checkout day)

**Cancelled Bookings**

Cancelled bookings are non-operational and therefore:

- Do NOT affect occupancy calculations
- Do NOT appear in booking detail panels
- Do NOT affect occupancy percentages or peak occupancy
- Can be shown separately if explicitly filtered

Implementation details:

- `bookingOverlapsDate()` applies the rule to individual day checks via domain layer
- `buildOccupancyMap()` walks from `checkIn` up to but excluding `checkOut`
- All overlap checks use `bookingOverlapsRange()` from domain for consistency
- `isOperationalBooking()` filters cancelled bookings consistently everywhere
- Defensive validation prevents malformed bookings from crashing the app
- Error handling logs warnings in development without silencing failures

## Drag Selection Logic

Selection is implemented with native mouse events only.

- `onMouseDown` stores the anchor day.
- `onMouseEnter` updates the draft selection while dragging.
- `onMouseUp` finalizes the range.
- `normalizeRange()` ensures backward dragging and forward dragging produce the same internal shape, with error handling to gracefully degrade on invalid dates.
- The rendered highlight uses the active draft range during drag, so feedback appears in real time.
- Keyboard users can also focus a day and press `Enter` or `Space` to select a single day.
- Selection range display uses exclusive end logic consistently: when selecting a range, the end date displays as the last occupied date, not included.

Because the calendar always renders a 42-cell rectangular grid including overflow dates, dragging across visible days at month edges works without needing a calendar library.

## Performance Decisions

- Occupancy is precomputed into `Map<dateString, occupancyCount>` from filtered bookings.
- The app avoids recalculating `days x bookings` on every render.
- Filtered bookings, visible month grid, occupancy map, selected-range bookings, and statistics all use memoized derived state with correct dependency arrays.
- The `totalRooms` baseline recalculates with filtered bookings to ensure accurate occupancy percentages when filters are applied.
- Business logic is kept in pure utilities so it is easy to validate independently.
- The month grid is fixed to 42 cells, which keeps layout stable and reduces visual jank between months.
- Statistics labels indicate when data is filtered, providing clear feedback to users about the current data context.

## Data Integrity & Validation

- All date inputs are validated at parse time via `parseLocalDate()` in domain layer
- Invalid dates throw descriptive errors instead of failing silently
- `validateBooking()` checks for required fields and logical consistency
- Occupancy calculations include guards against NaN and Infinity
- Statistics calculations validate input structure with sensible defaults
- Range normalization includes error handling to prevent silent failures
- Fetch errors provide context-specific messages for HTTP, JSON, and format errors
- Development mode logs warnings for malformed bookings without crashing

## Booking Semantics

All booking-related logic is centralized in `src/utils/domain/bookingRules.js`:

```javascript
// Booking status classification
isOperationalBooking(booking)        // Returns false for cancelled
getBookingStatus(booking)            // Returns: confirmed, checked_in, checked_out, cancelled

// Date calculations
parseLocalDate(dateStr)              // Safe local timezone parsing
normalizeDate(date)                  // Consistent date representation
getBookingNights(booking)            // Duration calculation
isCheckoutDay(date, booking)         // Checkout identification

// Range operations
bookingOverlapsDate(booking, date)   // Single day check
bookingOverlapsRange(booking, range) // Range overlap check
normalizeRange(range)                // Range standardization
isSameDay(left, right)               // Safe day comparison

// Validation
validateBooking(booking)             // Structural validation
```

**This eliminates inconsistencies:** occupancy, panels, statistics, and filtering all use the same rules.

## Tradeoffs

- The dashboard uses a bespoke CSS system instead of a third-party component kit to keep the visual language intentional and assignment-focused.
- Tooltip behavior is hover-driven for desktop clarity, while native button semantics maintain keyboard focusability.
- Statistics are computed from the filtered dataset and current visible month, which keeps analytics aligned with what the user is currently inspecting.
- Labels dynamically indicate "(filtered)" when filters are active, making the data context explicit to operators.
- Booking panel text uses operational language: "3 active stays for this night" instead of generic "overlapping bookings."

## Documentation

For detailed implementation guidance, see:

- `00_START_HERE.md` - Quick navigation to all resources
- `DOMAIN_USAGE_GUIDE.md` - How to use domain utilities (500+ lines)
- `BEFORE_AFTER_EXAMPLES.md` - Code comparison and patterns (400+ lines)
- `ARCHITECTURE_OVERVIEW.md` - System design and data flow
- `COMPLETION_REPORT.md` - Refactor metrics and status
