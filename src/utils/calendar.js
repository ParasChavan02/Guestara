import {
  addDays,
  endOfMonth,
  endOfWeek,
  formatDateKey,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "./date.js";

export function getMonthGrid(currentMonth) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const gridStart = startOfWeek(monthStart);
  const naturalGridEnd = endOfWeek(monthEnd);
  const days = [];

  for (
    let current = gridStart;
    formatDateKey(current) <= formatDateKey(naturalGridEnd);
    current = addDays(current, 1)
  ) {
    days.push({
      date: current,
      key: formatDateKey(current),
      isCurrentMonth: isSameMonth(current, monthStart),
    });
  }

  while (days.length < 42) {
    const lastDay = days[days.length - 1].date;
    const nextDay = addDays(lastDay, 1);
    days.push({
      date: nextDay,
      key: formatDateKey(nextDay),
      isCurrentMonth: isSameMonth(nextDay, monthStart),
    });
  }

  return days;
}
