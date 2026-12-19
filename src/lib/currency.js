/**
 * Shared currency formatting utilities.
 *
 * Fixure's mock data is denominated in Nigerian naira (NGN). Real API mode
 * should pass through whatever `currency` the backend returns; do not
 * silently reinterpret backend amounts.
 */

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/**
 * Format a numeric amount as Nigerian naira, e.g. 12500 -> "₦12,500".
 * Returns "—" for missing/non-numeric values.
 */
export function formatNaira(value) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return nairaFormatter.format(amount);
}

/**
 * Format an existing starting-price string (e.g. "₦8,000/hr") unchanged.
 * Numeric values are formatted as naira with an optional suffix.
 */
export function formatStartingPrice(value, suffix = "") {
  if (typeof value === "number") {
    return `${formatNaira(value)}${suffix}`;
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return "—";
}

/** Strip currency symbols and return a numeric amount when possible. */
export function parseAmount(value) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return null;
  const digits = value.replace(/[^\d.]/g, "");
  const amount = Number(digits);
  return Number.isFinite(amount) ? amount : null;
}

export const CURRENCY_CODE = "NGN";
