export const SENTIMENT_EMOJI = {
  positive: "😊",
  negative: "😠",
  neutral: "😐",
};

export const SENTIMENT_LABEL = {
  positive: "Positive",
  negative: "Negative",
  neutral: "Neutral",
};

export function formatTimestamp(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function truncateText(text, max = 120) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}
