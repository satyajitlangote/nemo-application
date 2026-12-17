import { Ionicons } from "@expo/vector-icons";
import { categoryColorFor, categoryIconFor } from "../constants/categories";
import type { TransactionDto } from "../services/transactions";
import { formatInrWhole, formatShortDate } from "../theme/format";

// One API transaction shaped for a row: icon, colour, the two text lines
// and a signed amount. Money is only formatted here, never calculated.

export type TransactionRowView = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  /** Small top line: category and date, e.g. "Groceries · 16 Dec". */
  category: string;
  /** Bold line: the note, falling back to "No description". */
  description: string;
  /** Already signed and formatted, e.g. "-₹1,250". */
  amountLabel: string;
  isIncome: boolean;
};

export function toTransactionRowView(transaction: TransactionDto): TransactionRowView {
  const isIncome = transaction.type === "INCOME";
  const sign = isIncome ? "+" : "-";
  return {
    icon: categoryIconFor(transaction.category),
    color: categoryColorFor(transaction.category),
    category: `${transaction.category} · ${formatShortDate(transaction.occurredOn)}`,
    description: transaction.note ?? "No description",
    amountLabel: `${sign}${formatInrWhole(transaction.amountPaise)}`,
    isIncome,
  };
}
