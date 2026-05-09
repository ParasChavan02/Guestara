/**
 * Domain module - Centralized booking semantics
 * All booking operations should use these exports
 */

export {
  isOperationalBooking,
  isDateInBooking,
  bookingOverlapsRange,
  normalizeRange,
  getBookingNights,
  isCheckoutDay,
  validateBooking,
  filterOperationalBookings,
  getOperationalBookingsForRange,
  isValidDate,
  countUniqueRoomsOnDate,
  getBookingsSummary,
} from "./bookingRules.js";
