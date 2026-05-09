import { formatDateKey } from "./date.js";
import { isOperationalBooking } from "./domain/bookingRules.js";

function toBreakdownMap(items, accessor) {
  const map = new Map();

  items.forEach((item) => {
    const key = accessor(item);
    map.set(key, (map.get(key) ?? 0) + 1);
  });

  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count);
}

function getAverageOccupancy(days, occupancyMap, totalRooms) {
  if (days.length === 0 || totalRooms === 0) {
    return 0;
  }

  const total = days.reduce(
    (sum, day) => sum + ((occupancyMap.get(formatDateKey(day)) ?? 0) / totalRooms) * 100,
    0,
  );

  return Math.round(total / days.length);
}

function getHighestOccupancyDay(days, occupancyMap) {
  return days.reduce(
    (best, day) => {
      const count = occupancyMap.get(formatDateKey(day)) ?? 0;

      if (count > best.count) {
        return { day, count };
      }

      return best;
    },
    { day: null, count: 0 },
  );
}

function calculateTrend(days, occupancyMap, totalRooms) {
  if (days.length === 0 || totalRooms === 0) {
    return {
      firstHalf: 0,
      secondHalf: 0,
      direction: "flat",
      label: "Stable",
    };
  }

  const midpoint = Math.ceil(days.length / 2);
  const firstHalf = getAverageOccupancy(days.slice(0, midpoint), occupancyMap, totalRooms);
  const secondHalf = getAverageOccupancy(days.slice(midpoint), occupancyMap, totalRooms);
  const delta = secondHalf - firstHalf;

  if (delta > 5) {
    return { firstHalf, secondHalf, direction: "up", label: "Rising" };
  }

  if (delta < -5) {
    return { firstHalf, secondHalf, direction: "down", label: "Cooling" };
  }

  return { firstHalf, secondHalf, direction: "flat", label: "Stable" };
}

export function calculateStatistics({ bookings, occupancyMap, days, totalRooms }) {
  if (!Array.isArray(bookings) || !occupancyMap || !Array.isArray(days)) {
    console.error("Invalid input to calculateStatistics", { bookings, occupancyMap, days });
    return createEmptyStatistics();
  }

  const activeBookings = bookings.filter(isOperationalBooking);
  const cancelledBookings = bookings.filter((booking) => booking.status === "cancelled");
  const highestOccupancy = getHighestOccupancyDay(days, occupancyMap);
  const roomTypeBreakdown = toBreakdownMap(bookings, (booking) => booking.roomType);
  const sourceDistribution = toBreakdownMap(bookings, (booking) => booking.source || "Unknown");
  const statusBreakdown = toBreakdownMap(bookings, (booking) => booking.status);

  return {
    averageOccupancy: getAverageOccupancy(days, occupancyMap, totalRooms),
    activeBookings: activeBookings.length,
    cancelledBookings: cancelledBookings.length,
    estimatedRevenue: activeBookings.reduce(
      (sum, booking) => sum + (booking.totalAmount ?? 0),
      0,
    ),
    currency: bookings[0]?.currency ?? "INR",
    mostBookedRoomType: roomTypeBreakdown[0]?.label ?? null,
    highestOccupancyDay: highestOccupancy.day,
    highestOccupancyCount: highestOccupancy.count,
    occupancyTrend: calculateTrend(days, occupancyMap, totalRooms),
    sourceDistribution,
    statusBreakdown,
  };
}

function createEmptyStatistics() {
  return {
    averageOccupancy: 0,
    activeBookings: 0,
    cancelledBookings: 0,
    estimatedRevenue: 0,
    currency: "INR",
    mostBookedRoomType: null,
    highestOccupancyDay: null,
    highestOccupancyCount: 0,
    occupancyTrend: {
      firstHalf: 0,
      secondHalf: 0,
      direction: "flat",
      label: "Stable",
    },
    sourceDistribution: [],
    statusBreakdown: [],
  };
}
