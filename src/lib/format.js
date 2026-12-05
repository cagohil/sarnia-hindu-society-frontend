const dateFmt = new Intl.DateTimeFormat("en-CA", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const shortFmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Dates from <input type="date"> are stored as UTC midnight, so format them in UTC. */
export const formatDate = (value) => (value ? dateFmt.format(new Date(value)) : "");
export const formatShortDate = (value) => (value ? shortFmt.format(new Date(value)) : "");

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })
    : "";

/** "2026-11-14T00:00:00.000Z" -> "2026-11-14" for date inputs. */
export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

/** The date line shown on an event card. */
export const eventDateLine = (event) => {
  if (event.startDate) {
    const start = formatDate(event.startDate);
    const end = event.endDate && toDateInput(event.endDate) !== toDateInput(event.startDate) ? formatDate(event.endDate) : "";
    return [end ? `${start} – ${end}` : start, event.time].filter(Boolean).join(" · ");
  }
  return [event.date, event.time].filter(Boolean).join(" · ");
};

export const timeAgo = (value) => {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d ago`;
  return formatShortDate(value);
};
