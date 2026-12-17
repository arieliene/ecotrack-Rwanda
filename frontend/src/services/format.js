export function formatDate(value, options = {}) {
  if (!value) return "Not scheduled";
  const date = new Date(value.includes?.(" ") ? `${value.replace(" ", "T")}Z` : value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-RW", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatCategory(value = "") {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
