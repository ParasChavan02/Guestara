import EmptyState from "../EmptyState/index.jsx";
import {
  formatCurrency,
  formatRangeLabel,
  formatShortDate,
  getNights,
  isSameDay,
} from "../../utils/date.js";
import { getBookingsSummary } from "../../utils/domain/bookingRules.js";

function BookingPanel({
  range,
  bookings,
  totalFilteredBookings,
  onClearSelection,
}) {
  if (!range) {
    return (
      <aside className="surface-card booking-panel">
        <div className="panel-header">
          <div>
            <p className="section-kicker">Booking intelligence</p>
            <h2>Select a day or drag a range</h2>
          </div>
        </div>
        <EmptyState
          title="No range selected"
          description="Drag across the calendar to inspect overlapping reservations, room mix, and operational load."
        />
      </aside>
    );
  }

  const isSingleDay = isSameDay(range.start, range.end);
  const bookingsSummary = getBookingsSummary(bookings.length, isSingleDay);

  return (
    <aside className="surface-card booking-panel">
      <div className="panel-header">
        <div>
          <p className="section-kicker">Booking intelligence</p>
          <h2>{formatRangeLabel(range)}</h2>
          <p className="muted-copy">
            {bookingsSummary} in selection
            {totalFilteredBookings < 0 ? "" : ` (${totalFilteredBookings} total filtered)`}.
          </p>
        </div>
        <button type="button" className="ghost-button" onClick={onClearSelection}>
          Clear
        </button>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title="No active reservations in this range"
          description="Try another date window or relax the active filters to inspect more reservations."
        />
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <article key={booking.id} className="booking-card">
              <div className="booking-card-top">
                <div>
                  <h3>{booking.guestName}</h3>
                  <p>
                    Room {booking.roomNumber} - {booking.roomType}
                  </p>
                </div>
                <span className={`status-pill status-${booking.status}`}>
                  {booking.status.replace("_", " ")}
                </span>
              </div>
              <div className="booking-meta-grid">
                <p>
                  <span>Check-in</span>
                  <strong>{formatShortDate(booking.checkIn)}</strong>
                </p>
                <p>
                  <span>Check-out</span>
                  <strong>{formatShortDate(booking.checkOut)}</strong>
                </p>
                <p>
                  <span>Nights</span>
                  <strong>{getNights(booking.checkIn, booking.checkOut)}</strong>
                </p>
                <p>
                  <span>Guests</span>
                  <strong>{booking.guests}</strong>
                </p>
                <p>
                  <span>Source</span>
                  <strong>{booking.source || "Unknown"}</strong>
                </p>
                <p>
                  <span>Amount</span>
                  <strong>{formatCurrency(booking.totalAmount, booking.currency)}</strong>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}

export default BookingPanel;
