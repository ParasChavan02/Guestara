import { formatDateKey, parseISODate } from "./date.js";

/**
 * Unified date range comparison utility.
 * Checks if a date falls within a booking (date >= checkIn && date < checkOut)
 */
export function isDateInBookingRange(date, booking) {
  if (!booking) {
    return false;
  }

  const dateKey = formatDateKey(date);
  const checkInKey = formatDateKey(booking.checkIn);
  const checkOutKey = formatDateKey(booking.checkOut);

  return dateKey >= checkInKey && dateKey < checkOutKey;
}

/**
 * Checks if a date falls within a selected date range (inclusive start, exclusive end)
 * Consistent with booking date logic: date >= start && date < end
 */
export function isDateInSelectionRange(date, range) {
  if (!range) {
    return false;
  }

  const dateKey = formatDateKey(date);
  const startKey = formatDateKey(range.start);
  const endKey = formatDateKey(range.end);

  // Ensure end is exclusive (date must be < end, not <=)
  return dateKey >= startKey && dateKey < endKey;
}

/**
 * Gets the count of days in a range (exclusive end).
 * For range start=2026-01-05, end=2026-01-08:
 * Days are: 05, 06, 07 (not 08) = 3 days
 */
export function getDayCountInRange(range) {
  if (!range) {
    return 0;
  }

  const start = parseISODate(range.start);
  const end = parseISODate(range.end);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffMs / 86400000);

  return Math.max(0, diffDays);
}
