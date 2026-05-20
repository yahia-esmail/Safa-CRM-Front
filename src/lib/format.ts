import { format, toZonedTime } from "date-fns-tz";

export const CAIRO_TZ = "Africa/Cairo";

export function fmtCairo(utcInput: string | Date | null | undefined, pattern = "yyyy-MM-dd HH:mm") {
  if (!utcInput) return "—";
  try {
    const d = typeof utcInput === "string" ? new Date(utcInput) : utcInput;
    return format(toZonedTime(d, CAIRO_TZ), pattern, { timeZone: CAIRO_TZ });
  } catch {
    return "—";
  }
}

export function fmtDate(utcInput: string | Date | null | undefined) {
  return fmtCairo(utcInput, "yyyy-MM-dd");
}

export function fmtCurrency(amount: number | null | undefined, currency = "USD") {
  if (amount == null) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}
