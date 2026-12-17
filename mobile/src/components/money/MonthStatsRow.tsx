import { StyleSheet, View } from "react-native";
import type { MonthSummary } from "../../services/money";
import { formatInrCompact } from "../../theme/format";
import { spacing } from "../../theme/theme";
import { StatCard } from "../StatCard";

type MonthStatsRowProps = {
  /** Null while the month summary is still loading. */
  summary: MonthSummary | null;
};

/** The server's Actual/Estimate flag as a one-word detail line. */
function actualOrEstimate(isEstimate: boolean | undefined): string | undefined {
  if (isEstimate === undefined) return undefined;
  return isEstimate ? "Estimate" : "Actual";
}

/** Income, expenses and savings for the month, side by side. */
export function MonthStatsRow({ summary }: MonthStatsRowProps) {
  return (
    <View style={styles.row}>
      <StatCard
        label="Income"
        amount={summary ? formatInrCompact(summary.incomePaise) : "—"}
        detail={actualOrEstimate(summary?.incomeIsEstimate)}
        direction="up"
      />
      <StatCard
        label="Expenses"
        amount={summary ? formatInrCompact(summary.expensePaise) : "—"}
        detail={actualOrEstimate(summary?.expenseIsEstimate)}
        direction="down"
      />
      <StatCard
        label="Savings"
        amount={summary ? formatInrCompact(summary.goalContributionPaise) : "—"}
        detail="Set aside"
        direction="up"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
});
