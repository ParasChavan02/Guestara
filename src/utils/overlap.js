import {
  normalizeRange as normalizeRangeImpl,
  bookingOverlapsRange,
  getOperationalBookingsForRange,
} from "./domain/bookingRules.js";

/**
 * @deprecated Use normalizeRange from domain/bookingRules.js instead
 */
export function normalizeRange(range) {
  return normalizeRangeImpl(range);
}

/**
 * @deprecated Use bookingOverlapsRange from domain/bookingRules.js instead
 */
export function overlapsRange(booking, range) {
  return bookingOverlapsRange(booking, range);
}

/**
 * Get bookings that overlap a date range.
 * ONLY includes operational (non-cancelled) bookings.
 *
 * @deprecated Use getOperationalBookingsForRange from domain/bookingRules.js instead
 */
export function getBookingsForRange(bookings, range) {
  return getOperationalBookingsForRange(bookings, range);
}
