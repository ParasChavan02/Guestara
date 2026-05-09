function LoadingSkeleton() {
  return (
    <div className="loading-layout" aria-live="polite" aria-busy="true">
      <div className="stats-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="surface-card skeleton-card" />
        ))}
      </div>
      <div className="surface-card skeleton-filter" />
      <div className="dashboard-grid">
        <div className="surface-card skeleton-calendar" />
        <div className="surface-card skeleton-panel" />
      </div>
    </div>
  );
}

export default LoadingSkeleton;
