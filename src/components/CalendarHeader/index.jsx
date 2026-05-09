import { formatMonthYear } from "../../utils/date.js";

function CalendarHeader({ currentMonth, onPrevious, onNext, onToday }) {
  return (
    <div className="calendar-header">
      <div>
        <p className="section-kicker">Occupancy calendar</p>
        <h2>{formatMonthYear(currentMonth)}</h2>
      </div>
      <div className="calendar-actions">
        <button type="button" className="ghost-button" onClick={onToday}>
          Today
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onPrevious}
          aria-label="Previous month"
        >
          &lt;
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onNext}
          aria-label="Next month"
        >
          &gt;
        </button>
      </div>
    </div>
  );
}

export default CalendarHeader;
