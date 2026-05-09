import { addDays, formatDateKey, parseISODate } from "./date.js";
import {
  isOperationalBooking,
  isDateInBooking,
  validateBooking,
} from "./domain/bookingRules.js";

/**
 * @deprecated Use isOperationalBooking from domain/bookingRules.js instead
 */
export function isActiveBooking(booking) {
  return isOperationalBooking(booking);
}

export function isDateOccupied(dateLike, booking) {
  if (!isOperationalBooking(booking)) {
    return false;
  }

  return isDateInBooking(dateLike, booking);
}

export function buildOccupancyMap(bookings) {
  const occupancyMap = new Map();

  bookings.forEach((booking) => {
    // Validate booking before processing
    const validationError = validateBooking(booking);
    if (validationError) {
      if (process.env.NODE_ENV === "development") {
        console.warn(`Skipping invalid booking: ${validationError}`);
      }
      return;
    }

    if (!isOperationalBooking(booking)) {
      return;
    }

    let cursor = parseISODate(booking.checkIn);
    const checkOut = parseISODate(booking.checkOut);

    while (formatDateKey(cursor) < formatDateKey(checkOut)) {
      const key = formatDateKey(cursor);
      occupancyMap.set(key, (occupancyMap.get(key) ?? 0) + 1);
      cursor = addDays(cursor, 1);
    }
  });

  return occupancyMap;
}

export function getMaxOccupancy(occupancyMap) {
  return Math.max(0, ...occupancyMap.values());
}

export function getTotalRoomCount(bookings) {
  return new Set(bookings.map((booking) => booking.roomNumber)).size;
}

export function getOccupancyLevel(count, totalRooms, maxOccupancy) {
  if (count === 0) {
    return "none";
  }

  // Defensive: handle invalid inputs
  if (!Number.isFinite(count) || !Number.isFinite(totalRooms) || !Number.isFinite(maxOccupancy)) {
    return "none";
  }

  // Use totalRooms as baseline if available, otherwise maxOccupancy
  const baseline = totalRooms > 0 ? totalRooms : (maxOccupancy || 1);
  const ratio = count / baseline;

  if (ratio <= 0.3) {
    return "low";
  }

  if (ratio <= 0.55) {
    return "medium";
  }

  if (ratio <= 0.8) {
    return "high";
  }

  return "full";
}
