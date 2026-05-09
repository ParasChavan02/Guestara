import { useEffect, useMemo, useReducer } from "react";
import BookingPanel from "./components/BookingPanel/index.jsx";
import CalendarGrid from "./components/CalendarGrid/index.jsx";
import CalendarHeader from "./components/CalendarHeader/index.jsx";
import EmptyState from "./components/EmptyState/index.jsx";
import FiltersBar from "./components/FiltersBar/index.jsx";
import HeatmapLegend from "./components/HeatmapLegend/index.jsx";
import LoadingSkeleton from "./components/LoadingSkeleton/index.jsx";
import StatsBar from "./components/StatsBar/index.jsx";
import useBookings from "./hooks/useBookings.js";
import useDragSelection from "./hooks/useDragSelection.js";
import useLocalStorage from "./hooks/useLocalStorage.js";
import { createInitialState, reducer, actions } from "./state/reducer.js";
import { getMonthGrid } from "./utils/calendar.js";
import { formatDateKey, getMonthStorageValue, STORAGE_KEYS } from "./utils/date.js";
import { buildFilterOptions, filterBookings, hasActiveFilters } from "./utils/filters.js";
import {
  buildOccupancyMap,
  getMaxOccupancy,
  getTotalRoomCount,
} from "./utils/occupancy.js";
import { getBookingsForRange } from "./utils/overlap.js";
import { calculateStatistics } from "./utils/statistics.js";

function App() {
  const [storedMonth, setStoredMonth] = useLocalStorage(
    STORAGE_KEYS.currentMonth,
    getMonthStorageValue(new Date()),
  );
  const [storedFilters, setStoredFilters] = useLocalStorage(
    STORAGE_KEYS.filters,
    {
      statuses: [],
      roomTypes: [],
      sources: [],
    },
  );

  const [state, dispatch] = useReducer(
    reducer,
    createInitialState({
      currentMonthKey: storedMonth,
      filters: storedFilters,
    }),
  );

  const { retry } = useBookings({
    dispatch,
    url: "/bookings.json",
  });

  useEffect(() => {
    setStoredMonth(getMonthStorageValue(state.currentMonth));
  }, [setStoredMonth, state.currentMonth]);

  useEffect(() => {
    setStoredFilters(state.filters);
  }, [setStoredFilters, state.filters]);

  const visibleDays = useMemo(
    () => getMonthGrid(state.currentMonth),
    [state.currentMonth],
  );

  const filterOptions = useMemo(
    () => buildFilterOptions(state.bookings),
    [state.bookings],
  );

  const filteredBookings = useMemo(
    () => filterBookings(state.bookings, state.filters),
    [state.bookings, state.filters],
  );

  const occupancyMap = useMemo(
    () => buildOccupancyMap(filteredBookings),
    [filteredBookings],
  );

  const totalRooms = useMemo(
    () => getTotalRoomCount(filteredBookings),
    [filteredBookings],
  );

  const maxOccupancy = useMemo(
    () => getMaxOccupancy(occupancyMap),
    [occupancyMap],
  );

  const currentMonthDays = useMemo(
    () => visibleDays.filter((day) => day.isCurrentMonth),
    [visibleDays],
  );

  const {
    activeRange,
    isDragging,
    getDayEventHandlers,
  } = useDragSelection({
    selectedRange: state.selectedRange,
    onRangeChange: (range) =>
      dispatch({
        type: actions.SET_SELECTED_RANGE,
        payload: range,
      }),
  });

  const selectedRangeBookings = useMemo(
    () => getBookingsForRange(filteredBookings, activeRange),
    [activeRange, filteredBookings],
  );

  const statistics = useMemo(
    () =>
      calculateStatistics({
        bookings: filteredBookings,
        occupancyMap,
        days: currentMonthDays.map((day) => day.date),
        totalRooms,
      }),
    [currentMonthDays, filteredBookings, occupancyMap, totalRooms],
  );

  const selectedSummary = activeRange
    ? `${formatDateKey(activeRange.start)} to ${formatDateKey(activeRange.end)}`
    : "No date range selected";

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Guestara Frontend Assignment</p>
          <h1>Hotel occupancy command center</h1>
          <p className="hero-copy">
            A data-dense calendar for front-office and revenue teams. Date
            correctness stays strict: occupancy counts only when
            <code> date &gt;= checkIn && date &lt; checkOut</code>.
          </p>
        </div>
        <div className="hero-meta">
          <div className="hero-chip">
            <span className="hero-chip-label">Dataset</span>
            <strong>{state.bookings.length} bookings loaded</strong>
          </div>
          <div className="hero-chip">
            <span className="hero-chip-label">Selection</span>
            <strong>{selectedSummary}</strong>
          </div>
        </div>
      </header>

      {state.loading ? (
        <LoadingSkeleton />
      ) : state.error ? (
        <EmptyState
          title="Unable to load bookings"
          description={state.error}
          actionLabel="Retry fetch"
          onAction={retry}
        />
      ) : (
        <>
          <StatsBar 
            statistics={statistics} 
            totalRooms={totalRooms}
            hasActiveFilters={hasActiveFilters(state.filters)}
          />
          <FiltersBar
            filters={state.filters}
            filterOptions={filterOptions}
            hasActiveFilters={hasActiveFilters(state.filters)}
            onToggle={(group, value) =>
              dispatch({
                type: actions.TOGGLE_FILTER_VALUE,
                payload: { group, value },
              })
            }
            onReset={() => dispatch({ type: actions.RESET_FILTERS })}
          />
          <main className="dashboard-grid">
            <section className="surface-card calendar-surface">
              <CalendarHeader
                currentMonth={state.currentMonth}
                onPrevious={() => dispatch({ type: actions.GO_TO_PREVIOUS_MONTH })}
                onNext={() => dispatch({ type: actions.GO_TO_NEXT_MONTH })}
                onToday={() => dispatch({ type: actions.GO_TO_TODAY })}
              />
              <HeatmapLegend totalRooms={totalRooms} maxOccupancy={maxOccupancy} />
              <CalendarGrid
                days={visibleDays}
                activeRange={activeRange}
                occupancyMap={occupancyMap}
                totalRooms={totalRooms}
                maxOccupancy={maxOccupancy}
                isDragging={isDragging}
                getDayEventHandlers={getDayEventHandlers}
              />
            </section>

            <BookingPanel
              range={activeRange}
              bookings={selectedRangeBookings}
              totalFilteredBookings={filteredBookings.length}
              onClearSelection={() =>
                dispatch({ type: actions.SET_SELECTED_RANGE, payload: null })
              }
            />
          </main>
        </>
      )}
    </div>
  );
}

export default App;
