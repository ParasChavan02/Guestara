function FilterGroup({ title, group, options, activeValues, onToggle }) {
  return (
    <div className="filter-group">
      <p className="section-kicker">{title}</p>
      <div className="tag-row">
        {options.map((option) => {
          const active = activeValues.includes(option);
          return (
            <button
              key={option}
              type="button"
              className={`filter-chip ${active ? "is-active" : ""}`}
              onClick={() => onToggle(group, option)}
              aria-pressed={active}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FiltersBar({
  filters,
  filterOptions,
  hasActiveFilters,
  onToggle,
  onReset,
}) {
  return (
    <section className="surface-card filters-surface">
      <div className="filters-header">
        <div>
          <p className="section-kicker">Live filters</p>
          <h2>Operational slices</h2>
        </div>
        <button
          type="button"
          className="ghost-button"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          Reset filters
        </button>
      </div>
      <div className="filters-grid">
        <FilterGroup
          title="Status"
          group="statuses"
          options={filterOptions.statuses}
          activeValues={filters.statuses}
          onToggle={onToggle}
        />
        <FilterGroup
          title="Room type"
          group="roomTypes"
          options={filterOptions.roomTypes}
          activeValues={filters.roomTypes}
          onToggle={onToggle}
        />
        <FilterGroup
          title="Source"
          group="sources"
          options={filterOptions.sources}
          activeValues={filters.sources}
          onToggle={onToggle}
        />
      </div>
    </section>
  );
}

export default FiltersBar;
