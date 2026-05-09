import { memo } from "react";
import {
  formatDateKey,
  formatLongDate,
  isSameDay,
  isToday,
} from "../../utils/date.js";
import { isDateInSelectionRange } from "../../utils/dateRange.js";
import { getOccupancyLevel } from "../../utils/occupancy.js";

function DayCellComponent({
  day,
  range,
  occupancyCount,
  totalRooms,
  maxOccupancy,
  eventHandlers,
}) {
  const occupiedPercent =
    totalRooms > 0 ? Math.round((occupancyCount / totalRooms) * 100) : 0;
  const level = getOccupancyLevel(occupancyCount, totalRooms, maxOccupancy);
  const selected = range ? isDateInSelectionRange(day.date, range) : false;
  const rangeStart = range ? isSameDay(day.date, range.start) : false;
  const rangeEnd = range ? isSameDay(day.date, range.end) : false;
  const today = isToday(day.date);

  return (
    <button
      type="button"
      className={[
        "day-cell",
        `heat-${level}`,
        !day.isCurrentMonth ? "is-overflow" : "",
        selected ? "is-selected" : "",
        rangeStart ? "is-range-start" : "",
        rangeEnd ? "is-range-end" : "",
        today ? "is-today" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={`${formatLongDate(day.date)}. ${occupancyCount} active bookings.`}
      title={`${formatLongDate(day.date)} - ${occupancyCount} occupied rooms - ${occupiedPercent}% of inventory`}
      {...eventHandlers}
    >
      <span className="day-number">{day.date.getDate()}</span>
      <span className="occupancy-count">{occupancyCount}</span>
      <span className="occupancy-percent">{occupiedPercent}% occ.</span>
      <span className="tooltip-card">
        <strong>{formatLongDate(day.date)}</strong>
        <span>{occupancyCount} occupied rooms</span>
        <span>{occupiedPercent}% of available inventory</span>
        <span>Key: {formatDateKey(day.date)}</span>
      </span>
    </button>
  );
}

const DayCell = memo(DayCellComponent);

export default DayCell;
