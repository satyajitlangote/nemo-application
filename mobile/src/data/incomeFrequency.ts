import type { IncomeFrequency } from "../services/incomeSources";
import type { Option } from "./onboardingOptions";

// How often a recurring income arrives: the choice rows the form shows and
// the short label a list row reads. The server normalises these itself.

export const FREQUENCY_OPTIONS: Option<IncomeFrequency>[] = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "FORTNIGHTLY", label: "Fortnightly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "YEARLY", label: "Yearly" },
];

export function frequencyLabel(frequency: IncomeFrequency): string {
  const match = FREQUENCY_OPTIONS.find((option) => option.value === frequency);
  return match?.label ?? frequency;
}
