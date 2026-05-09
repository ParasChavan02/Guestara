function HeatmapLegend({ totalRooms, maxOccupancy }) {
  return (
    <div className="legend-container" aria-label="Occupancy heatmap legend">
      {/* LEFT: Legend scale */}
      <div className="legend-section">
        <div className="legend-scale">
          <div className="legend-item">
            <span className="legend-swatch heat-none" />
            <span className="legend-label">0</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch heat-low" />
            <span className="legend-label">Low</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch heat-medium" />
            <span className="legend-label">Medium</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch heat-high" />
            <span className="legend-label">High</span>
          </div>
          <div className="legend-item">
            <span className="legend-swatch heat-full" />
            <span className="legend-label">Full</span>
          </div>
        </div>
      </div>

      {/* RIGHT: Operational metrics */}
      <div className="metrics-section">
        <div className="metric-line">
          <span className="metric-label">Inventory:</span>
          <span className="metric-value">{totalRooms} rooms</span>
        </div>
        <div className="metric-line">
          <span className="metric-label">Peak occupancy:</span>
          <span className="metric-value">{maxOccupancy} / {totalRooms}</span>
        </div>
      </div>
    </div>
  );
}

export default HeatmapLegend;
