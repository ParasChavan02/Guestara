import { formatCurrency, formatShortDate } from "../../utils/date.js";

function StatsBar({ statistics, totalRooms, hasActiveFilters }) {
  const cards = [
    {
      label: hasActiveFilters ? "Average occupancy (filtered)" : "Average occupancy",
      value: `${statistics.averageOccupancy}%`,
      detail: `${totalRooms} rooms in inventory baseline`,
    },
    {
      label: hasActiveFilters ? "Active bookings (filtered)" : "Active bookings",
      value: statistics.activeBookings,
      detail: `${statistics.cancelledBookings} cancelled after filters`,
    },
    {
      label: hasActiveFilters ? "Estimated revenue (filtered)" : "Estimated revenue",
      value: formatCurrency(statistics.estimatedRevenue, statistics.currency),
      detail: `${statistics.mostBookedRoomType || "No room type"} most booked`,
    },
    {
      label: "Peak day",
      value: statistics.highestOccupancyDay
        ? formatShortDate(statistics.highestOccupancyDay)
        : "No data",
      detail: `${statistics.highestOccupancyCount} occupied rooms`,
    },
  ];

  return (
    <section className="stats-section">
      <div className="stats-grid">
        {cards.map((card) => (
          <article key={card.label} className="surface-card stat-card">
            <p className="section-kicker">{card.label}</p>
            <h2>{card.value}</h2>
            <p className="muted-copy">{card.detail}</p>
          </article>
        ))}
      </div>
      <div className="stats-detail-grid">
        <article className="surface-card stat-detail-card">
          <div className="stat-detail-head">
            <p className="section-kicker">Occupancy trend</p>
            <strong
              className={`trend-indicator trend-${statistics.occupancyTrend.direction}`}
            >
              {statistics.occupancyTrend.label}
            </strong>
          </div>
          <p className="muted-copy">
            First half average {statistics.occupancyTrend.firstHalf}% vs second half{" "}
            {statistics.occupancyTrend.secondHalf}%.
          </p>
        </article>
        <article className="surface-card stat-detail-card">
          <p className="section-kicker">Booking status mix</p>
          <div className="tag-row">
            {statistics.statusBreakdown.map((item) => (
              <span key={item.label} className={`status-pill status-${item.label}`}>
                {item.label.replace("_", " ")}: {item.count}
              </span>
            ))}
          </div>
        </article>
        <article className="surface-card stat-detail-card">
          <p className="section-kicker">Source distribution</p>
          <div className="tag-row">
            {statistics.sourceDistribution.length === 0 ? (
              <span className="muted-copy">No sources available</span>
            ) : (
              statistics.sourceDistribution.map((item) => (
                <span key={item.label} className="meta-pill">
                  {item.label}: {item.count}
                </span>
              ))
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

export default StatsBar;
