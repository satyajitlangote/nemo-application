import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { PAGE_SIZE, PeriodOption, periodToRange, hasActiveFilters } from "../../data/moneyFilters";
import { useTransactionList } from "../../hooks/useTransactionList";
import type { TransactionDto } from "../../services/transactions";
import { spacing } from "../../theme/theme";
import { TransactionFilters } from "./TransactionFilters";
import { TransactionListBody } from "./TransactionListBody";

type ExpensesTabProps = {
  onEdit: (transaction: TransactionDto) => void;
};

/** The filtered, paginated expense list behind the Money screen. */
export function ExpensesTab({ onEdit }: ExpensesTabProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [period, setPeriod] = useState<PeriodOption>("All time");

  const range = periodToRange(period);
  const trimmedSearch = search.trim();
  const list = useTransactionList({
    type: "EXPENSE",
    category: category ?? undefined,
    from: range.from,
    to: range.to,
    q: trimmedSearch === "" ? undefined : trimmedSearch,
    pageSize: PAGE_SIZE,
  });

  return (
    <View style={styles.stack}>
      <TransactionFilters
        search={search}
        category={category}
        period={period}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onPeriodChange={setPeriod}
      />
      <TransactionListBody
        list={list}
        filtered={hasActiveFilters(search, category, period)}
        onEdit={onEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.lg },
});
