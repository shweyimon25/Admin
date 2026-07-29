export function formatPercentage(value: number | null | undefined) {
  if (value == null || Number.isNaN(Number(value))) return "0.00%"
  return `${Number(value).toFixed(2)}%`
}
