import { StyleSheet, View } from "react-native";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../constants/categories";
import type { ReviewRow } from "../../services/statement";
import { colors, spacing } from "../../theme/theme";
import { Input } from "../Input";
import { SegmentedTabs } from "../SegmentedTabs";
import { CategoryChips } from "./CategoryChips";

type StatementRowEditorProps = {
  row: ReviewRow;
  onChange: (patch: Partial<ReviewRow>) => void;
};

const TYPE_OPTIONS = ["Expense", "Income"] as const;
type TypeChoice = (typeof TYPE_OPTIONS)[number];

function categoriesFor(type: ReviewRow["type"]): readonly string[] {
  return type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
}

/** The editable fields of one row; the server re-validates all of them. */
export function StatementRowEditor({ row, onChange }: StatementRowEditorProps) {
  const handleType = (choice: TypeChoice) => {
    const type = choice === "Expense" ? "EXPENSE" : "INCOME";
    const options = categoriesFor(type);
    // Switching direction keeps a category only when it fits the new one.
    const category = options.includes(row.category) ? row.category : options[0];
    onChange({ type, category });
  };

  return (
    <View style={styles.editor}>
      <SegmentedTabs
        options={TYPE_OPTIONS}
        value={row.type === "EXPENSE" ? "Expense" : "Income"}
        onChange={handleType}
      />

      <Input
        label="Date"
        placeholder="YYYY-MM-DD"
        value={row.date}
        onChangeText={(text) => onChange({ date: text })}
        autoCapitalize="none"
      />

      <Input
        label="Amount (₹)"
        placeholder="0.00"
        value={row.amountText}
        onChangeText={(text) => onChange({ amountText: text })}
        keyboardType="decimal-pad"
      />

      <Input
        label="Description"
        placeholder="What was it?"
        value={row.description}
        onChangeText={(text) => onChange({ description: text })}
      />

      <CategoryChips
        options={categoriesFor(row.type)}
        value={row.category}
        onChange={(category) => onChange({ category })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  editor: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
});
