import { StyleSheet, View } from "react-native";
import { Badge } from "../components/Badge";
import { BlueHeader } from "../components/BlueHeader";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { OverlapCard } from "../components/OverlapCard";
import { Screen } from "../components/Screen";
import { Skeleton } from "../components/Skeleton";
import { StatCard } from "../components/StatCard";
import { CategorySplitCard } from "../components/money/CategorySplitCard";
import { MonthFlowCard } from "../components/money/MonthFlowCard";
import { useAsync } from "../hooks/useAsync";
import { useDataVersion } from "../hooks/data-version-context";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { AppStackScreenProps } from "../navigation/types";
import { fetchStatistics, type StatisticsView } from "../services/statistics";
import { currentMonth, formatInr, formatInrWhole } from "../theme/format";
import { spacing } from "../theme/theme";

type Props = AppStackScreenProps<"Statistics">;

/** No confirmed activity anywhere in the window: nothing to chart yet. */
function hasNoData(data: StatisticsView): boolean {
  return data.history.length === 0 && data.topCategories.length === 0;
}

function actualOrEstimate(isEstimate: boolean): string {
  return isEstimate ? "Estimate" : "Actual";
}

/** The month's totals and charts, from the API and refreshed on every change. */
export function StatisticsScreen({ navigation }: Props) {
  const { version } = useDataVersion();
  const state = useAsync(() => fetchStatistics(currentMonth()), [version]);
  const { refreshing, onRefresh } = usePullToRefresh(state.reload, state.loading);
  const data = state.data;

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <BlueHeader
        title="Statistics"
        onBack={() => navigation.goBack()}
        amountLabel="Total spending"
        amount={data ? formatInr(data.expensePaise) : "—"}
      >
        {data ? (
          <View style={styles.badgeRow}>
            <Badge
              label={actualOrEstimate(data.expenseIsEstimate)}
              tone={data.expenseIsEstimate ? "estimate" : "neutral"}
            />
          </View>
        ) : null}
      </BlueHeader>

      {state.error ? (
        <View style={styles.content}>
          <ErrorState
            title="Couldn't load statistics"
            message={state.error}
            actionLabel="Try again"
            onAction={state.reload}
          />
        </View>
      ) : null}

      {!state.error && !data ? (
        <View style={styles.content}>
          <Skeleton height={96} />
          <Skeleton height={220} />
          <Skeleton height={260} />
        </View>
      ) : null}

      {data && hasNoData(data) ? (
        <View style={styles.content}>
          <EmptyState
            icon="bar-chart-outline"
            title="No spending yet"
            message="Add income and expenses and your month's story will show up here."
            actionLabel="Add an expense"
            onAction={() => navigation.navigate("AddExpense")}
          />
        </View>
      ) : null}

      {data && !hasNoData(data) ? (
        <>
          <OverlapCard>
            <View style={styles.statRow}>
              <StatCard
                label="Income"
                amount={formatInrWhole(data.incomePaise)}
                detail={actualOrEstimate(data.incomeIsEstimate)}
                direction="up"
              />
              <StatCard
                label="Expenses"
                amount={formatInrWhole(data.expensePaise)}
                detail={actualOrEstimate(data.expenseIsEstimate)}
                direction="down"
              />
            </View>
          </OverlapCard>

          <View style={styles.content}>
            <MonthFlowCard history={data.history} />
            <CategorySplitCard
              categories={data.topCategories}
              totalSpendingPaise={data.expensePaise}
            />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeRow: { alignItems: "center", marginTop: spacing.sm },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  statRow: { flexDirection: "row", gap: spacing.md },
});
