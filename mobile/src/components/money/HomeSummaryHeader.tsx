import { StyleSheet, Text, View } from "react-native";
import type { MonthSummary } from "../../services/money";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { Badge } from "../Badge";
import { BalanceCard } from "../BalanceCard";
import { BlueHeader } from "../BlueHeader";

type HomeSummaryHeaderProps = {
  /** Null while the month summary is still loading. */
  summary: MonthSummary | null;
};

/** The blue dashboard header: available balance and this month's spend. */
export function HomeSummaryHeader({ summary }: HomeSummaryHeaderProps) {
  const balanceHint = summary?.availableBalanceIsEstimate ? "Estimate" : undefined;
  const balanceAmount = summary ? formatInrWhole(summary.availableBalancePaise) : "—";
  const spendAmount = summary ? formatInrWhole(summary.expensePaise) : "—";

  return (
    <BlueHeader>
      <BalanceCard label="My available balance" amount={balanceAmount} hint={balanceHint} />

      <View style={styles.spendRow}>
        <View style={styles.spendText}>
          <Text style={styles.spendLabel}>Money spend</Text>
          <Text style={styles.spendAmount}>{spendAmount}</Text>
        </View>
        {summary?.expenseIsEstimate ? <Badge label="Estimate" tone="estimate" /> : null}
      </View>
    </BlueHeader>
  );
}

const styles = StyleSheet.create({
  spendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xl,
  },
  spendText: { gap: 2 },
  spendLabel: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.9,
  },
  spendAmount: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.display,
    color: colors.textOnPrimary,
  },
});
