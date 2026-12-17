import { StyleSheet, Text, View } from "react-native";
import type { RowTotals } from "../../services/statement";
import { formatInr } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Skeleton } from "../Skeleton";

type StatementTotalsProps = {
  /** Server totals for the rows as they stand now; null while they load. */
  totals: RowTotals | null;
};

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, tone ? { color: tone } : null]}>{value}</Text>
    </View>
  );
}

/** Count, income, expense and duplicates - every figure computed server-side. */
export function StatementTotals({ totals }: StatementTotalsProps) {
  if (!totals) {
    return (
      <View style={styles.card}>
        <Skeleton width="60%" height={18} />
        <Skeleton width="80%" height={18} />
        <Skeleton width="45%" height={18} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Row label="Rows" value={String(totals.count)} />
      <Row label="Income" value={formatInr(totals.incomePaise)} tone={colors.income} />
      <Row label="Expense" value={formatInr(totals.expensePaise)} tone={colors.expense} />
      <Row
        label="Possible duplicates"
        value={String(totals.duplicateCount)}
        tone={totals.duplicateCount > 0 ? colors.warning : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  label: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  value: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
});
