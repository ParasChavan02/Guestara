/**
 * Centralized domain rules for booking semantics.
 * All booking operations must use these shared predicates to ensure consistency.
 *
 * CRITICAL: HALF-OPEN INTERVAL SEMANTICS [start, end)
 * ==============================================
 * All date ranges (bookings, selections, occupancy) use half-open interval semantics:
 * - Start date: INCLUSIVE (included in the interval)
 * - End date: EXCLUSIVE (NOT included in the interval, first day after the interval)
 *
 * EXAMPLES:
 * - Booking checkIn: 2026-01-01, checkOut: 2026-01-04
 *   Interval: [2026-01-01, 2026-01-04)
 *   Occupied: Jan 1, 2, 3 (NOT Jan 4)
 *
 * - Selection range start: 2026-03-23, end: 2026-04-02
 *   Interval: [2026-03-23, 2026-04-02)
 *   Included: Mar 23, 24, ..., Apr 1 (NOT Apr 2)
 *
 * CORE RULES:
 * 1. A date is occupied only if: date >= checkIn && date < checkOut
 * 2. Checkout day is NEVER occupied.
 * 3. Two intervals [a, b) and [c, d) overlap if: a < d && b > c
 * 4. Cancelled bookings are NEVER operational and must be excluded from all calculations.
 *
 * ALL FUNCTIONS MUST MAINTAIN THIS INVARIANT.
 */

import { formatDateKey, parseISODate, addDays } from "../date.js";

/**
 * Core operational check: Is this booking active/operational?
 * Cancelled bookings are non-operational and should be excluded from
 * occupancy calculations, overlap panels, and operational analytics.
 *
 * @param {Object} booking - The booking object
 * @returns {boolean} true if the booking status is not "cancelled"
 */
export function isOperationalBooking(booking) {
  if (!booking) {
    return false;
  }
  return booking.status !== "cancelled";
}

/**
 * Check if a specific date falls within a booking's stay.
 * Uses exclusive checkout: date >= checkIn && date < checkOut
 *
 * @param {Date|string} date - The date to check
 * @param {Object} booking - The booking object with checkIn/checkOut
 * @returns {boolean} true if date is within booking range
 */
export function isDateInBooking(date, booking) {
  if (!booking?.checkIn || !booking?.checkOut) {
    return false;
  }

  try {
    const dateKey = formatDateKey(date);
    const checkInKey = formatDateKey(booking.checkIn);
    const checkOutKey = formatDateKey(booking.checkOut);
    return dateKey >= checkInKey && dateKey < checkOutKey;
  } catch (error) {
    console.error("Invalid date in isDateInBooking", { date, booking, error });
    return false;
  }
}

/**
 * Check if a booking overlaps with a date range.
 * Uses half-open interval semantics: [start, end) meaning start inclusive, end exclusive.
 * 
 * This is the correct overlap formula for half-open intervals:
 * Two intervals [a, b) and [c, d) overlap if: a < d && b > c
 * 
 * Examples:
 * - Range [Mar 23, Apr 2): includes Mar 23-31, Apr 1. Does NOT include Apr 2.
 * - Booking [Apr 2, Apr 3): includes Apr 2. Does NOT include Apr 3.
 * - Result: No overlap (Apr 2 is not in [Mar 23, Apr 2))
 *
 * @param {Object} booking - The booking with checkIn/checkOut
 * @param {Object} range - Range object with start/end dates (already half-open)
 * @returns {boolean} true if booking overlaps the range
 */
export function bookingOverlapsRange(booking, range) {
  if (!booking?.checkIn || !booking?.checkOut || !range?.start || !range?.end) {
    return false;
  }

  try {
    // Parse all dates to consistent format
    const rangeStart = parseISODate(range.start);
    const rangeEnd = parseISODate(range.end);
    const bookingStart = parseISODate(booking.checkIn);
    const bookingEnd = parseISODate(booking.checkOut);

    // Half-open interval overlap: [booking) overlaps [range) if:
    // bookingStart < rangeEnd AND bookingEnd > rangeStart
    return (
      formatDateKey(bookingStart) < formatDateKey(rangeEnd) &&
      formatDateKey(bookingEnd) > formatDateKey(rangeStart)
    );
  } catch (error) {
    console.error("Invalid dates in bookingOverlapsRange", { booking, range, error });
    return false;
  }
}

/**
 * Normalize a date range (handle reverse-selected ranges).
 * Returns normalized range with start <= end, or null if invalid.
 * 
 * Both input and output use half-open interval semantics [start, end):
 * - start is inclusive
 * - end is exclusive (the first day NOT included)
 *
 * @param {Object} range - Range with start/end dates
 * @returns {Object|null} Normalized range or null if invalid
 */
export function normalizeRange(range) {
  if (!range?.start || !range?.end) {
    return null;
  }

  try {
    const start = parseISODate(range.start);
    const end = parseISODate(range.end);

    // Ensure start <= end for half-open interval [start, end)
    return formatDateKey(start) <= formatDateKey(end)
      ? { start, end }
      : { start: end, end: start };
  } catch (error) {
    console.error("Invalid date in normalizeRange", { range, error });
    return null;
  }
}

/**
 * Calculate the number of nights in a booking (exclusive checkout).
 * BK1001 (Jan 1-3) = 2 nights, BK1039 (Jan 25-Feb 8) = 14 nights, etc.
 *
 * @param {Date|string} checkIn - Check-in date
 * @param {Date|string} checkOut - Check-out date
 * @returns {number} Number of nights, or 0 if invalid
 */
export function getBookingNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) {
    return 0;
  }

  try {
    const start = parseISODate(checkIn);
    const end = parseISODate(checkOut);
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffMs / 86400000);
    return Math.max(0, diffDays);
  } catch (error) {
    console.error("Invalid dates in getBookingNights", { checkIn, checkOut, error });
    return 0;
  }
}

/**
 * Check if a date is a checkout day for a booking.
 * Checkout day is NOT included in occupancy.
 *
 * @param {Date|string} date - The date to check
 * @param {Object} booking - The booking object
 * @returns {boolean} true if date equals booking checkout date
 */
export function isCheckoutDay(date, booking) {
  if (!booking?.checkOut) {
    return false;
  }

  try {
    const dateKey = formatDateKey(date);
    const checkOutKey = formatDateKey(booking.checkOut);
    return dateKey === checkOutKey;
  } catch (error) {
    console.error("Invalid date in isCheckoutDay", { date, booking, error });
    return false;
  }
}

/**
 * Validate a booking for structural integrity.
 * Returns error message if invalid, null if valid.
 *
 * @param {Object} booking - The booking object to validate
 * @returns {string|null} Error message if invalid, null if valid
 */
export function validateBooking(booking) {
  if (!booking) {
    return "Booking is null or undefined";
  }

  if (!booking.id) {
    return "Booking missing id";
  }

  if (!booking.roomNumber) {
    return `Booking ${booking.id} missing roomNumber`;
  }

  if (!booking.checkIn || !booking.checkOut) {
    return `Booking ${booking.id} missing check-in or check-out date`;
  }

  try {
    const start = parseISODate(booking.checkIn);
    const end = parseISODate(booking.checkOut);

    if (formatDateKey(start) >= formatDateKey(end)) {
      return `Booking ${booking.id} has invalid date order: checkIn >= checkOut`;
    }
  } catch (error) {
    return `Booking ${booking.id} has invalid dates: ${error.message}`;
  }

  return null;
}

/**
 * Filter a list of bookings to only operational ones.
 *
 * @param {Array} bookings - Array of booking objects
 * @returns {Array} Array of operational bookings
 */
export function filterOperationalBookings(bookings) {
  if (!Array.isArray(bookings)) {
    return [];
  }

  return bookings.filter(isOperationalBooking);
}

/**
 * Get operational bookings that overlap a given range.
 * This is the canonical function for panel/UI display.
 *
 * @param {Array} bookings - Array of booking objects
 * @param {Object} range - Range with start/end dates
 * @returns {Array} Sorted array of operational bookings in range
 */
export function getOperationalBookingsForRange(bookings, range) {
  if (!range) {
    return [];
  }

  if (!Array.isArray(bookings)) {
    return [];
  }

  return bookings
    .filter(isOperationalBooking)
    .filter((booking) => bookingOverlapsRange(booking, range))
    .sort((left, right) =>
      formatDateKey(left.checkIn).localeCompare(formatDateKey(right.checkIn))
    );
}

/**
 * Check if a date is valid and within reasonable bounds.
 *
 * @param {Date|string} date - The date to validate
 * @returns {boolean} true if date is valid
 */
export function isValidDate(date) {
  try {
    parseISODate(date);
    return true;
  } catch {
    return false;
  }
}

/**
 * Count unique rooms occupied on a given date by operational bookings.
 *
 * @param {Array} bookings - Array of booking objects
 * @param {Date|string} date - The date to check
 * @returns {number} Count of unique rooms occupied
 */
export function countUniqueRoomsOnDate(bookings, date) {
  if (!Array.isArray(bookings) || !date) {
    return 0;
  }

  const rooms = new Set();

  bookings.forEach((booking) => {
    if (isOperationalBooking(booking) && isDateInBooking(date, booking)) {
      rooms.add(booking.roomNumber);
    }
  });

  return rooms.size;
}

/**
 * Get summary description for operational bookings in a range.
 * Examples: "3 active stays", "5 active reservations", etc.
 *
 * @param {number} count - Count of operational bookings
 * @param {boolean} isSingleDay - Whether range is a single day
 * @returns {string} Human-readable summary
 */
export function getBookingsSummary(count, isSingleDay = false) {
  if (count === 0) {
    return "No active reservations";
  }

  if (isSingleDay) {
    return count === 1 ? "1 active stay" : `${count} active stays`;
  }

  return count === 1 ? "1 active reservation" : `${count} active reservations`;
}
