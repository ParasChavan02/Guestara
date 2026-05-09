function HeatmapLegend({ totalRooms, maxOccupancy }) {
  return (
    <div className="legend-row" aria-label="Occupancy heatmap legend">
      <div className="legend-scale">
        <span className="legend-swatch heat-none" />
        <span className="legend-swatch heat-low" />
        <span className="legend-swatch heat-medium" />
        <span className="legend-swatch heat-high" />
        <span className="legend-swatch heat-full" />
      </div>
      <div className="legend-copy">
        <span>0 occupancy</span>
        <span>Low</span>
        <span>Medium</span>
        <span>High</span>
        <span>Near full</span>
      </div>
      <p className="legend-detail">
        Inventory baseline: {totalRooms} rooms - Peak filtered occupancy: {maxOccupancy}
      </p>
    </div>
  );
}

export default HeatmapLegend;
