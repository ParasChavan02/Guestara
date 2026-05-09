export const STORAGE_KEYS = {
  currentMonth: "guestara.currentMonth",
  filters: "guestara.filters",
};

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const longDateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const monthYearFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
});

export function parseISODate(dateLike) {
  if (dateLike instanceof Date) {
    return new Date(dateLike.getFullYear(), dateLike.getMonth(), dateLike.getDate());
  }

  const parts = String(dateLike).split("-").map(Number);
  const [year, month, day] = parts;
  
  if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`Invalid ISO date format: ${dateLike}`);
  }
  
  return new Date(year, month - 1, day);
}

export function addDays(dateLike, amount) {
  const date = parseISODate(dateLike);
  date.setDate(date.getDate() + amount);
  return date;
}

export function startOfMonth(dateLike) {
  const date = parseISODate(dateLike);
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(dateLike) {
  const date = parseISODate(dateLike);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function startOfWeek(dateLike) {
  const date = parseISODate(dateLike);
  const dayOfWeek = date.getDay();
  const mondayShift = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addDays(date, mondayShift);
}

export function endOfWeek(dateLike) {
  return addDays(startOfWeek(dateLike), 6);
}

export function isSameDay(left, right) {
  return formatDateKey(left) === formatDateKey(right);
}

export function isSameMonth(left, right) {
  const a = parseISODate(left);
  const b = parseISODate(right);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function formatDateKey(dateLike) {
  const date = parseISODate(dateLike);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMonthYear(dateLike) {
  return monthYearFormatter.format(parseISODate(dateLike));
}

export function formatShortDate(dateLike) {
  return shortDateFormatter.format(parseISODate(dateLike));
}

export function formatLongDate(dateLike) {
  return longDateFormatter.format(parseISODate(dateLike));
}

export function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount ?? 0);
}

export function getDayCount(startDate, endDate) {
  const start = parseISODate(startDate).getTime();
  const end = parseISODate(endDate).getTime();
  return Math.round((end - start) / 86400000);
}

export function getNights(checkIn, checkOut) {
  return Math.max(getDayCount(checkIn, checkOut), 0);
}

export function isDateInRange(dateLike, range) {
  if (!range) {
    return false;
  }

  const dateKey = formatDateKey(dateLike);
  return dateKey >= formatDateKey(range.start) && dateKey < formatDateKey(range.end);
}

export function isToday(dateLike) {
  return isSameDay(dateLike, new Date());
}

export function getMonthStorageValue(dateLike) {
  const date = startOfMonth(dateLike);
  return formatDateKey(date);
}

export function getDateFromMonthStorageValue(monthKey) {
  return monthKey ? startOfMonth(monthKey) : startOfMonth(new Date());
}

export function formatRangeLabel(range) {
  if (!range) {
    return "No range selected";
  }

  if (isSameDay(range.start, range.end)) {
    return formatLongDate(range.start);
  }

  return `${formatShortDate(range.start)} to ${formatShortDate(range.end)}`;
}
