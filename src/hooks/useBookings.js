import { useCallback, useEffect } from "react";
import { actions } from "../state/reducer.js";

function useBookings({ dispatch, url }) {
  const fetchBookings = useCallback(async () => {
    dispatch({ type: actions.FETCH_START });

    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const status = response.status;
        const statusText = response.statusText || "Unknown error";
        throw new Error(`HTTP ${status} ${statusText}: unable to fetch booking data. Please check the server.`);
      }

      let payload;
      try {
        payload = await response.json();
      } catch (jsonError) {
        throw new Error("Server returned invalid JSON. Please contact support.");
      }

      if (!Array.isArray(payload)) {
        throw new Error("Booking dataset is not an array. Expected JSON array format.");
      }

      if (payload.length === 0) {
        console.warn("Booking dataset is empty but valid.");
      }

      dispatch({
        type: actions.FETCH_SUCCESS,
        payload,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unknown error while loading bookings.";
      
      dispatch({
        type: actions.FETCH_ERROR,
        payload: errorMessage,
      });
    }
  }, [dispatch, url]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return {
    retry: fetchBookings,
  };
}

export default useBookings;
