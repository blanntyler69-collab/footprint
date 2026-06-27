// Single source of truth for exposure-score color thresholds (report + dashboard cards).
export function exposureColor(score) {
  if (score >= 70) return "#E05D3A"; // high
  if (score >= 45) return "#C28B2B"; // moderate
  return "#1A44FF"; // low / calm
}
