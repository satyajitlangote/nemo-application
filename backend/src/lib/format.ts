// Whole paise to the rupee string the AI prompt quotes back. The model must
// never format or compute money itself, so the server hands it the string.

const PAINTE_PER_RUPEE = 100;

export function formatInrPaise(paise: number): string {
  const rounded = Math.round(paise);
  const sign = rounded < 0 ? "-" : "";
  const absolute = Math.abs(rounded);
  const rupees = Math.floor(absolute / PAINTE_PER_RUPEE);
  const fraction = String(absolute % PAINTE_PER_RUPEE).padStart(2, "0");
  return `${sign}₹${rupees.toLocaleString("en-IN")}.${fraction}`;
}
