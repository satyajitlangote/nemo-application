/** The current month as "YYYY-MM" in UTC, the timezone the app stores months in. */
export function currentUtcMonth(): string {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${now.getUTCFullYear()}-${month}`;
}
