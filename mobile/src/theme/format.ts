// Indian digit grouping: the last three digits stay together, the rest come in
// pairs (1,23,456). Written by hand so we do not depend on Hermes Intl.

function groupIndianDigits(digits: string): string {
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}`;
}

/** Formats integer paise as rupees, e.g. 123456 -> "₹1,234.56". */
export function formatInr(paise: number): string {
  const isNegative = paise < 0;
  const totalPaise = Math.round(Math.abs(paise));
  const rupees = groupIndianDigits(String(Math.floor(totalPaise / 100)));
  const cents = String(totalPaise % 100).padStart(2, "0");
  const sign = isNegative ? "-" : "";
  return `₹${sign}${rupees}.${cents}`;
}

/** The same value without paise, for headings: 123456 -> "₹1,235". */
export function formatInrWhole(paise: number): string {
  return formatInr(paise).replace(/\.\d{2}$/, "");
}

/** Short form for tight spaces like chart labels: 15000000 -> "₹1.5L". */
export function formatInrCompact(paise: number): string {
  const rupees = Math.abs(paise) / 100;
  if (rupees >= 10_000_000) return `₹${(rupees / 10_000_000).toFixed(1)}Cr`;
  if (rupees >= 100_000) return `₹${(rupees / 100_000).toFixed(1)}L`;
  if (rupees >= 1_000) return `₹${(rupees / 1_000).toFixed(1)}k`;
  return formatInr(paise);
}

/** Rupee text from an input, e.g. "45000" -> "₹45,000"; blank -> null. */
export function formatRupeesInput(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return null;
  return formatInrWhole(Math.round(value * 100));
}

/** The same, keeping paise: "1250.5" -> "₹1,250.50"; blank or junk -> null. */
export function formatRupeesExact(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return null;
  return formatInr(Math.round(value * 100));
}

/**
 * Integer paise back to the plain rupee text an amount field accepts,
 * e.g. 125050 -> "1250.5". This is display round-tripping for editing;
 * every calculation stays in the backend.
 */
export function paiseToInputValue(paise: number): string {
  return String(paise / 100);
}

/** Turns "2026-12" into "Dec 2026" for month pickers and headers. */
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-");
  const date = new Date(Number(year), Number(monthNumber) - 1, 1);
  return date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

/** The current month as "YYYY-MM", used to ask the API for this month. */
export function currentMonth(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${month}`;
}

/** "₹350 left" or "₹100 over" from a server-computed remainder. */
export function remainingLabel(remainingPaise: number): string {
  if (remainingPaise < 0) return `${formatInrWhole(Math.abs(remainingPaise))} over`;
  return `${formatInrWhole(remainingPaise)} left`;
}

/** Today as YYYY-MM-DD in local time, for a new expense's date. */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** "2026-12-16" -> "16 Dec", for transaction rows. */
export function formatShortDate(iso: string): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const parts = iso.split("-");
  const monthIndex = Number(parts[1]) - 1;
  return `${Number(parts[2])} ${months[monthIndex] ?? ""}`;
}
