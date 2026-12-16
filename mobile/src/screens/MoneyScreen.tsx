import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { BlueHeader } from "../components/BlueHeader";
import { EmptyState } from "../components/EmptyState";
import { Screen } from "../components/Screen";
import { SegmentedTabs } from "../components/SegmentedTabs";
import { TransactionRow } from "../components/TransactionRow";
import { sampleTransactions } from "../data/sample";
import { TabScreenProps } from "../navigation/types";
import { formatInrWhole } from "../theme/format";
import { colors, spacing } from "../theme/theme";

type Props = TabScreenProps<"Money">;

const TAB_OPTIONS = ["Expenses", "Income"] as const;
type MoneyTab = (typeof TAB_OPTIONS)[number];

export function MoneyScreen({ navigation }: Props) {
  const [tab, setTab] = useState<MoneyTab>("Expenses");
  const isIncomeTab = tab === "Income";
  const visible = sampleTransactions.filter((transaction) => transaction.isIncome === isIncomeTab);

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={<AddButton onPress={() => navigation.navigate("AddExpense")} />}
    >
      <BlueHeader
        title="Money"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open statistics"
            hitSlop={8}
            onPress={() => navigation.navigate("Statistics")}
          >
            <Ionicons name="stats-chart" size={20} color={colors.textOnPrimary} />
          </Pressable>
        }
      />

      <View style={styles.content}>
        <SegmentedTabs options={TAB_OPTIONS} value={tab} onChange={setTab} />

        {visible.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title={`No ${tab.toLowerCase()} yet`}
            message="Add one with the round button and it will show up here."
          />
        ) : (
          <View style={styles.list}>
            {visible.map((transaction) => (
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
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  list: { gap: spacing.md },
});
