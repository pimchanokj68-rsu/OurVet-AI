const BANGKOK_YMD_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Returns YYYY-MM-DD in Asia/Bangkok (UTC+7), avoiding midnight–06:59 UTC off-by-one shifts. */
export function getBangkokDateIso(date: Date = new Date()): string {
  return BANGKOK_YMD_FORMATTER.format(date);
}

export function getBangkokYearMonth(date: Date = new Date()): { year: number; month: number } {
  const [year, month] = getBangkokDateIso(date).split("-").map(Number);
  return { year, month: month - 1 };
}
