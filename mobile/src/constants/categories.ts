import { Ionicons } from "@expo/vector-icons";

// The fixed expense categories. The server validates against the same list.

export const EXPENSE_CATEGORIES = [
  "Housing",
  "Groceries",
  "Transportation",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Subscriptions",
  "Healthcare",
  "Debt Repayment",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Other",
] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];

export const EXPENSE_CATEGORY_ICONS: Record<ExpenseCategory, keyof typeof Ionicons.glyphMap> = {
  Housing: "home",
  Groceries: "cart",
  Transportation: "car",
  Utilities: "flash",
  Shopping: "bag",
  Entertainment: "tv",
  Subscriptions: "repeat",
  Healthcare: "medkit",
  "Debt Repayment": "card",
  Other: "ellipsis-horizontal",
};

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Housing: "#2866FB",
  Groceries: "#12B76A",
  Transportation: "#F5A524",
  Utilities: "#00B8D9",
  Shopping: "#9B51E0",
  Entertainment: "#F04438",
  Subscriptions: "#7A5AF8",
  Healthcare: "#2E90FA",
  "Debt Repayment": "#EF6820",
  Other: "#98A2B3",
};

export function isExpenseCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

/** Icon for any category string the API returns; unknown ones read as Other. */
export function categoryIconFor(category: string): keyof typeof Ionicons.glyphMap {
  if (isExpenseCategory(category)) return EXPENSE_CATEGORY_ICONS[category];
  return EXPENSE_CATEGORY_ICONS.Other;
}

/** The matching colour for any category string, same fallback as the icon. */
export function categoryColorFor(category: string): string {
  if (isExpenseCategory(category)) return EXPENSE_CATEGORY_COLORS[category];
  return EXPENSE_CATEGORY_COLORS.Other;
}
