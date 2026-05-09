import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalizeRange } from "../utils/overlap.js";

function useDragSelection({ selectedRange, onRangeChange }) {
  const [draftRange, setDraftRange] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const anchorRef = useRef(null);
  const isDraggingRef = useRef(false);

  const commitRange = useCallback(
    (startDate, endDate) => {
      const nextRange = normalizeRange({
        start: startDate,
        end: endDate,
      });

      setDraftRange(nextRange);
      onRangeChange(nextRange);
    },
    [onRangeChange],
  );

  const finishDrag = useCallback(() => {
    if (!isDraggingRef.current) {
      return;
    }

    isDraggingRef.current = false;
    setIsDragging(false);
    anchorRef.current = null;
    setDraftRange(null);
  }, []);

  useEffect(() => {
    window.addEventListener("mouseup", finishDrag);
    return () => window.removeEventListener("mouseup", finishDrag);
  }, [finishDrag]);

  const getDayEventHandlers = useCallback(
    (date) => ({
      onMouseDown: (event) => {
        event.preventDefault();
        anchorRef.current = date;
        isDraggingRef.current = true;
        setIsDragging(true);
        commitRange(date, date);
      },
      onMouseEnter: () => {
        if (!isDraggingRef.current || !anchorRef.current) {
          return;
        }

        commitRange(anchorRef.current, date);
      },
      onMouseUp: () => {
        if (!isDraggingRef.current || !anchorRef.current) {
          return;
        }

        commitRange(anchorRef.current, date);
        finishDrag();
      },
      onFocus: () => {
        if (!selectedRange) {
          onRangeChange({
            start: date,
            end: date,
          });
        }
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onRangeChange({
            start: date,
            end: date,
          });
        }
      },
    }),
    [commitRange, finishDrag, onRangeChange, selectedRange],
  );

  const activeRange = useMemo(
    () => draftRange ?? selectedRange,
    [draftRange, selectedRange],
  );

  return {
    activeRange,
    isDragging,
    getDayEventHandlers,
  };
}

export default useDragSelection;
