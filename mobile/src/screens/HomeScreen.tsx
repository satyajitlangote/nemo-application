import { ScrollView, StyleSheet, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { GoalCard } from "../components/GoalCard";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { HomeSummaryHeader } from "../components/money/HomeSummaryHeader";
import { RecentTransactions } from "../components/money/RecentTransactions";
import { sampleGoals } from "../data/sample";
import { useAsync } from "../hooks/useAsync";
import { useDataVersion } from "../hooks/data-version-context";
import { useTransactionList } from "../hooks/useTransactionList";
import { TabScreenProps } from "../navigation/types";
import { fetchMonthSummary } from "../services/money";
import type { TransactionDto } from "../services/transactions";
import { currentMonth, formatInrWhole } from "../theme/format";
import { spacing } from "../theme/theme";

type Props = TabScreenProps<"Home">;

const RECENT_COUNT = 5;

/** Dashboard: month totals from the API, recent activity and saving plans. */
export function HomeScreen({ navigation }: Props) {
  const { version } = useDataVersion();
  const summaryState = useAsync(() => fetchMonthSummary(currentMonth()), [version]);
  const recent = useTransactionList({ pageSize: RECENT_COUNT });

  const openExpense = (transaction: TransactionDto) =>
    navigation.navigate("AddExpense", { transaction });

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={<AddButton onPress={() => navigation.navigate("AddExpense")} />}
    >
      <HomeSummaryHeader summary={summaryState.data} />

      <View style={styles.content}>
        {summaryState.error ? <InlineError message={summaryState.error} /> : null}

        <SectionHeader title="My saving plans" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.goalStrip}
        >
          {sampleGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              icon={goal.icon}
              color={goal.color}
              name={goal.name}
              targetLabel={formatInrWhole(goal.targetPaise)}
              progress={goal.progress}
            />
          ))}
        </ScrollView>

        <SectionHeader
          title="Recent transactions"
          actionLabel="See all transactions"
          onAction={() => navigation.navigate("Money")}
        />
        <RecentTransactions list={recent} onEdit={openExpense} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  goalStrip: { gap: spacing.md, paddingRight: spacing.lg },
});
