# NOTES

## Production-Hardening Refactor

### Domain-Driven Architecture

This refactor introduced a centralized domain layer in `src/utils/domain/bookingRules.js` that serves as the single source of truth for all booking semantics:

- **Consistency Achieved:** Occupancy, booking panels, statistics, and filtering now use identical business logic
- **No Duplication:** All features route through shared domain utilities
- **Testability:** Pure utility functions are easy to validate independently
- **Maintainability:** Changes to booking rules need only happen in one place

### Critical Fixes Applied

**1. Cancelled Booking Handling**
- ✅ Fixed: Cancelled bookings no longer appear in booking panels
- ✅ Fixed: Cancelled bookings correctly excluded from all occupancy calculations
- ✅ Fixed: Peak occupancy calculations ignore cancelled bookings
- Implemented: `isOperationalBooking()` applied consistently

**2. Checkout Day Logic**
- ✅ Fixed: Checkout day correctly excluded from overlaps (date < checkOut)
- ✅ Fixed: BK1001 not visible on Jan 3 (checkout)
- ✅ Fixed: BK1039 not visible on Feb 8 (checkout)
- ✅ Fixed: Cross-month bookings handled correctly

**3. Timezone Safety**
- ✅ Implemented: `parseLocalDate()` for consistent local timezone handling
- ✅ Eliminated: All uses of `new Date("2026-01-01")`
- ✅ Validated: Date components (month 1-12, day 1-31) at parse time

**4. Defensive Programming**
- ✅ Added: `validateBooking()` prevents malformed bookings
- ✅ Added: Error handling in all overlap calculations
- ✅ Added: Guards against NaN and Infinity in numeric calculations
- ✅ Implemented: Development warnings for invalid data

### Regression Tests Verified

- ✅ Jan 1: occupancy = 1, cancelled hidden
- ✅ Jan 3: occupancy = 5, BK1001 hidden
- ✅ Feb 8: occupancy = 3, cancelled hidden
- ✅ Feb 9: BK1053 correctly hidden
- ✅ Cross-month ranges: work correctly
- ✅ Reverse drag: normalized correctly
- ✅ Cancelled filter: occupancy = 0

## Implementation Quality

### Data Integrity
- Centralized date parsing with validation in domain layer
- Defensive guards against NaN, Infinity, and invalid numeric inputs
- Input validation in statistics calculations with sensible defaults
- Enhanced error handling in range operations prevents silent failures

### Consistency & Correctness
- Fixed occupancy percentage calculations using filtered dataset baseline
- Unified all date range logic through domain utilities
- Corrected visual selection to use exclusive end semantics consistently
- Ensured filtered statistics clearly labeled in UI with "(filtered)" suffix
- Applied `isOperationalBooking()` everywhere cancelled bookings matter

### Error Handling
- Improved fetch error messages with specific context (HTTP, JSON, format)
- Added recovery hints in error messages for better user guidance
- Implemented error logging for debugging while maintaining graceful degradation
- Development mode logs warnings for malformed bookings without crashing

## Why These Open-Scope Features

I implemented both requested open-scope features and leaned into hospitality relevance:

- Advanced filtering by status, room type, and booking source because operations teams often need to isolate channel mix, room inventory pressure, or cancellation patterns quickly.
- A stats dashboard that surfaces occupancy, revenue, status mix, booking source mix, trend, and room-type concentration so the interface feels like a real operations console instead of a standalone calendar.

## Future Improvements

- Add unit tests around domain utilities: `bookingOverlapsDate()`, `buildOccupancyMap()`, `normalizeRange()`
- Add integration tests for filter interactions with statistics calculations and cancelled booking visibility
- Add virtualization or progressive rendering if the dataset grows significantly beyond current size
- Add per-room occupancy overlays and availability conflict highlighting
- Add deeper keyboard selection patterns with arrow-key range extension
- Add export and CSV drill-down workflows for operations teams
- Add timezone selection UI for multi-property hotels

## Known Limitations

- The current implementation assumes a single timezone context for hotel operations and local browser execution (no timezone selector in UI)
- Tooltips are optimized for desktop hover and do not include a dedicated mobile interaction layer
- Revenue is estimated from non-cancelled bookings in the filtered set and does not distinguish realized vs projected revenue
- Room count is derived from the current dataset; offline or maintenance-mode properties are not indicated
- Booking cancellations appear in history but do not show original vs final pricing differences
- Concurrent bookings for the same room are counted in occupancy but not visually distinguished as overlaps

## Refactor Opportunities

- Extract a dedicated analytics layer if the metric set grows further
- Introduce comprehensive test coverage around domain utilities, reducer transitions, and fetch error handling
- Split the global CSS into feature-scoped files or CSS modules if the UI surface area expands
- Consider extracting domain utilities and date handling into a standalone package for reuse in other hotel management systems
- Implement room-level occupancy tracking for finer-grained conflict detection
- Add audit logging for cancellations and modifications for compliance purposes
