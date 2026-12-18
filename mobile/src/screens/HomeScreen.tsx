import { ScrollView, StyleSheet, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { GoalCard } from "../components/GoalCard";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { BudgetSummaryCard } from "../components/money/BudgetSummaryCard";
import { HomeSummaryHeader } from "../components/money/HomeSummaryHeader";
import { MonthStatsRow } from "../components/money/MonthStatsRow";
import { NemoInsightCard } from "../components/money/NemoInsightCard";
import { RecentTransactions } from "../components/money/RecentTransactions";
import { goalVisualFor } from "../data/goalVisuals";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../hooks/useAuth";
import { useBudgetAlerts } from "../hooks/useBudgetAlerts";
import { useDataVersion } from "../hooks/data-version-context";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { useTransactionList } from "../hooks/useTransactionList";
import { TabScreenProps } from "../navigation/types";
import { fetchBudgets } from "../services/budgets";
import { fetchGoals } from "../services/goals";
import { fetchInsights } from "../services/insights";
import { fetchMonthSummary } from "../services/money";
import type { TransactionDto } from "../services/transactions";
import { currentMonth, formatInrWhole } from "../theme/format";
import { colors, spacing } from "../theme/theme";

type Props = TabScreenProps<"Home">;

const RECENT_COUNT = 5;

/** Dashboard: balance and month stats, budgets, plans, activity, an insight. */
export function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { version } = useDataVersion();
  const summaryState = useAsync(() => fetchMonthSummary(currentMonth()), [version]);
  const budgetsState = useAsync(() => fetchBudgets(currentMonth()), [version]);
  useBudgetAlerts(budgetsState.data);
  const insightsState = useAsync(() => fetchInsights(currentMonth()), [version]);
  const goalsState = useAsync(fetchGoals, [version]);
  const recent = useTransactionList({ pageSize: RECENT_COUNT });

  const busy =
    summaryState.loading ||
    budgetsState.loading ||
    insightsState.loading ||
    goalsState.loading ||
    recent.loading;

  function reloadAll() {
    summaryState.reload();
    budgetsState.reload();
    insightsState.reload();
    goalsState.reload();
    recent.reload();
  }

  const { refreshing, onRefresh } = usePullToRefresh(reloadAll, busy);
  const errorMessage =
    summaryState.error ?? budgetsState.error ?? insightsState.error ?? goalsState.error;
  const insight = insightsState.data?.insights[0] ?? null;

  const openExpense = (transaction: TransactionDto) =>
    navigation.navigate("AddExpense", { transaction });
  const openGoal = (goalId: string) => navigation.navigate("GoalDetail", { goalId });

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={<AddButton onPress={() => navigation.navigate("AddExpense")} />}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      <HomeSummaryHeader summary={summaryState.data} userName={user?.name ?? ""}>
        <MonthStatsRow summary={summaryState.data} />
      </HomeSummaryHeader>

      {budgetsState.data ? <BudgetSummaryCard view={budgetsState.data} /> : null}

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <SectionHeader
          title="My saving plans"
          actionLabel="See all goals"
          onAction={() => navigation.navigate("Goals")}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.goalStrip}
        >
          {goalsState.data?.map((goal) => {
            const visual = goalVisualFor(goal.id);
            return (
              <GoalCard
                key={goal.id}
                icon={visual.icon}
                color={goal.completed ? colors.income : visual.color}
                name={goal.name}
                targetLabel={formatInrWhole(goal.targetPaise)}
                progress={goal.progress}
                onPress={() => openGoal(goal.id)}
              />
            );
          })}
          {goalsState.data?.length === 0 ? (
            <GoalCard
              icon="flag-outline"
              color={colors.primary}
              name="Create a goal"
              targetLabel="Set a target"
              progress={0}
              onPress={() => navigation.navigate("GoalForm")}
            />
          ) : null}
        </ScrollView>

        <SectionHeader
          title="Recent transactions"
          actionLabel="See all transactions"
          onAction={() => navigation.navigate("Money")}
        />
        <RecentTransactions list={recent} onEdit={openExpense} />

        <NemoInsightCard
          insight={insight}
          loading={insightsState.loading}
          onAskNemo={() => navigation.navigate("Nemo")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  goalStrip: { gap: spacing.md, paddingRight: spacing.lg },
});
