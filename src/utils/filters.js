import { validateBooking } from "./domain/bookingRules.js";

export function buildFilterOptions(bookings) {
  return {
    statuses: [...new Set(bookings.map((booking) => booking.status))].sort(),
    roomTypes: [...new Set(bookings.map((booking) => booking.roomType))].sort(),
    sources: [...new Set(bookings.map((booking) => booking.source).filter(Boolean))].sort(),
  };
}

function matchesGroup(value, activeValues) {
  return activeValues.length === 0 || activeValues.includes(value);
}

export function filterBookings(bookings, filters) {
  return bookings
    .filter((booking) => {
      // Validate booking before filtering
      const validationError = validateBooking(booking);
      if (validationError) {
        if (process.env.NODE_ENV === "development") {
          console.warn(`Skipping invalid booking in filter: ${validationError}`);
        }
        return false;
      }
      return true;
    })
    .filter(
      (booking) =>
        matchesGroup(booking.status, filters.statuses) &&
        matchesGroup(booking.roomType, filters.roomTypes) &&
        matchesGroup(booking.source, filters.sources),
    );
}

export function hasActiveFilters(filters) {
  return Object.values(filters).some((values) => values.length > 0);
}
