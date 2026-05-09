import { getDateFromMonthStorageValue } from "../utils/date.js";

export const actions = {
  FETCH_START: "FETCH_START",
  FETCH_SUCCESS: "FETCH_SUCCESS",
  FETCH_ERROR: "FETCH_ERROR",
  GO_TO_PREVIOUS_MONTH: "GO_TO_PREVIOUS_MONTH",
  GO_TO_NEXT_MONTH: "GO_TO_NEXT_MONTH",
  GO_TO_TODAY: "GO_TO_TODAY",
  SET_SELECTED_RANGE: "SET_SELECTED_RANGE",
  TOGGLE_FILTER_VALUE: "TOGGLE_FILTER_VALUE",
  RESET_FILTERS: "RESET_FILTERS",
};

export const defaultFilters = {
  statuses: [],
  roomTypes: [],
  sources: [],
};

export function createInitialState({ currentMonthKey, filters }) {
  return {
    bookings: [],
    currentMonth: getDateFromMonthStorageValue(currentMonthKey),
    selectedRange: null,
    filters: {
      ...defaultFilters,
      ...filters,
    },
    loading: true,
    error: null,
  };
}

function shiftMonth(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function toggleFilterValue(values, nextValue) {
  return values.includes(nextValue)
    ? values.filter((value) => value !== nextValue)
    : [...values, nextValue];
}

export function reducer(state, action) {
  switch (action.type) {
    case actions.FETCH_START:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case actions.FETCH_SUCCESS:
      return {
        ...state,
        bookings: action.payload,
        loading: false,
        error: null,
      };
    case actions.FETCH_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case actions.GO_TO_PREVIOUS_MONTH:
      return {
        ...state,
        currentMonth: shiftMonth(state.currentMonth, -1),
      };
    case actions.GO_TO_NEXT_MONTH:
      return {
        ...state,
        currentMonth: shiftMonth(state.currentMonth, 1),
      };
    case actions.GO_TO_TODAY:
      return {
        ...state,
        currentMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      };
    case actions.SET_SELECTED_RANGE:
      return {
        ...state,
        selectedRange: action.payload,
      };
    case actions.TOGGLE_FILTER_VALUE:
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.group]: toggleFilterValue(
            state.filters[action.payload.group],
            action.payload.value,
          ),
        },
      };
    case actions.RESET_FILTERS:
      return {
        ...state,
        filters: defaultFilters,
      };
    default:
      return state;
  }
}
