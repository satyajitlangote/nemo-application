import { StyleSheet, View } from "react-native";
import { EXPENSE_CATEGORIES } from "../../constants/categories";
import { PERIOD_OPTIONS, PeriodOption } from "../../data/moneyFilters";
import { spacing } from "../../theme/theme";
import { Input } from "../Input";
import { ChipRow } from "./ChipRow";

type TransactionFiltersProps = {
  search: string;
  category: string | null;
  period: PeriodOption;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onPeriodChange: (value: PeriodOption) => void;
};

const CATEGORY_OPTIONS = ["All", ...EXPENSE_CATEGORIES];

/** Search plus the category and period filters, over the transaction list. */
export function TransactionFilters({
  search,
  category,
  period,
  onSearchChange,
  onCategoryChange,
  onPeriodChange,
}: TransactionFiltersProps) {
  return (
    <View style={styles.stack}>
      <Input
        label="Search"
        placeholder="Description or category"
        value={search}
        onChangeText={onSearchChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      <ChipRow
        label="Category"
        options={CATEGORY_OPTIONS}
        value={category ?? "All"}
        onChange={onCategoryChange}
      />
      <ChipRow label="Period" options={PERIOD_OPTIONS} value={period} onChange={onPeriodChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
});
