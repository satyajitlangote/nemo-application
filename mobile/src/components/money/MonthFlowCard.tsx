import { StyleSheet, Text, View } from "react-native";
import type { HistoryPoint } from "../../services/statistics";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { Card } from "../Card";
import { LineChart } from "../LineChart";

type MonthFlowCardProps = {
  /** Months with confirmed activity, oldest first. */
  history: HistoryPoint[];
};

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2026-12" -> "Dec" for the chart's axis. */
function shortMonthLabel(month: string): string {
  const monthNumber = Number(month.split("-")[1]);
  return MONTH_SHORT[monthNumber - 1] ?? month;
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

/** Income against expenses, one point per month that actually has data. */
export function MonthFlowCard({ history }: MonthFlowCardProps) {
  const labels = history.map((point) => shortMonthLabel(point.month));
  const incomes = history.map((point) => point.incomePaise);
  const expenses = history.map((point) => point.expensePaise);

  return (
    <Card>
      <Text style={styles.title}>Income vs expenses</Text>
      <LineChart
        labels={labels}
        values={incomes}
        color={colors.income}
        secondValues={expenses}
        secondColor={colors.expense}
        labelColor={colors.textFaint}
      />
      <View style={styles.legend}>
        <LegendDot color={colors.income} label="Income" />
        <LegendDot color={colors.expense} label="Expenses" />
      </View>
      <Text style={styles.note}>Confirmed transactions only - months with no activity are skipped.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  legend: { flexDirection: "row", gap: spacing.lg },
  legendItem: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.textMuted },
  note: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});
