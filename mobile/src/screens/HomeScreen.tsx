import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { BalanceCard } from "../components/BalanceCard";
import { BlueHeader } from "../components/BlueHeader";
import { GoalCard } from "../components/GoalCard";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { TransactionRow } from "../components/TransactionRow";
import {
  sampleBalancePaise,
  sampleGoals,
  sampleMonthSpendPaise,
  sampleTransactions,
} from "../data/sample";
import { TabScreenProps } from "../navigation/types";
import { formatInrWhole } from "../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";

type Props = TabScreenProps<"Home">;

export function HomeScreen({ navigation }: Props) {
  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={<AddButton onPress={() => navigation.navigate("AddExpense")} />}
    >
      <BlueHeader>
        <BalanceCard label="My available balance" amount={formatInrWhole(sampleBalancePaise)} />
        <View style={styles.spendRow}>
          <View style={styles.spendText}>
            <Text style={styles.spendLabel}>Money spend</Text>
            <Text style={styles.spendAmount}>{formatInrWhole(sampleMonthSpendPaise)}</Text>
          </View>
          <View style={styles.trend}>
            <Ionicons name="trending-down" size={14} color={colors.textOnPrimary} />
            <Text style={styles.trendText}>3.2%</Text>
          </View>
        </View>
      </BlueHeader>

      <View style={styles.content}>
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
        <View style={styles.transactions}>
          {sampleTransactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              icon={transaction.icon}
              color={transaction.color}
              category={transaction.category}
              description={transaction.description}
              amountLabel={`${transaction.isIncome ? "+" : "-"}${formatInrWhole(transaction.amountPaise)}`}
              isIncome={transaction.isIncome}
            />
          ))}
        </View>
      </View>
    </Screen>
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
  spendLabel: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textOnPrimary, opacity: 0.9 },
  spendAmount: { fontFamily: fontFamilies.bold, fontSize: fontSizes.display, color: colors.textOnPrimary },
  trend: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  trendText: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.xs, color: colors.textOnPrimary },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  goalStrip: { gap: spacing.md, paddingRight: spacing.lg },
  transactions: { gap: spacing.md },
});
