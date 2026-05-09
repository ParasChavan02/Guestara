import DayCell from "../DayCell/index.jsx";
import { WEEKDAY_LABELS } from "../../utils/date.js";

function CalendarGrid({
  days,
  activeRange,
  occupancyMap,
  totalRooms,
  maxOccupancy,
  isDragging,
  getDayEventHandlers,
}) {
  return (
    <div className="calendar-grid-wrap">
      <div className="weekday-row">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="weekday-cell">
            {label}
          </div>
        ))}
      </div>
      <div className={`calendar-grid ${isDragging ? "is-dragging" : ""}`}>
        {days.map((day) => (
          <DayCell
            key={day.key}
            day={day}
            range={activeRange}
            occupancyCount={occupancyMap.get(day.key) ?? 0}
            totalRooms={totalRooms}
            maxOccupancy={maxOccupancy}
            eventHandlers={getDayEventHandlers(day.date)}
          />
        ))}
      </div>
    </div>
  );
}

export default CalendarGrid;
