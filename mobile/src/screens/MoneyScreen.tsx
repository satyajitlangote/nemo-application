import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { BlueHeader } from "../components/BlueHeader";
import { Screen } from "../components/Screen";
import { SegmentedTabs } from "../components/SegmentedTabs";
import { ExpensesTab } from "../components/money/ExpensesTab";
import { IncomeTab } from "../components/money/IncomeTab";
import { TabScreenProps } from "../navigation/types";
import type { IncomeSourceDto } from "../services/incomeSources";
import type { TransactionDto } from "../services/transactions";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../theme/theme";

type Props = TabScreenProps<"Money">;

const TAB_OPTIONS = ["Expenses", "Income"] as const;
type MoneyTab = (typeof TAB_OPTIONS)[number];

/** Expenses and income sources, each with its own list and add flow. */
export function MoneyScreen({ navigation }: Props) {
  const [tab, setTab] = useState<MoneyTab>("Expenses");
  const isIncomeTab = tab === "Income";

  const addNew = () => {
    if (isIncomeTab) navigation.navigate("IncomeSource");
    else navigation.navigate("AddExpense");
  };

  const openExpense = (transaction: TransactionDto) =>
    navigation.navigate("AddExpense", { transaction });

  const openIncomeSource = (incomeSource: IncomeSourceDto) =>
    navigation.navigate("IncomeSource", { incomeSource });

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={
        <AddButton
          onPress={addNew}
          accessibilityLabel={isIncomeTab ? "Add income source" : "Add expense"}
        />
      }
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Import a bank statement"
          onPress={() => navigation.navigate("StatementImport")}
          style={({ pressed }) => [styles.importRow, pressed && styles.pressed]}
        >
          <Ionicons name="document-text-outline" size={18} color={colors.primary} />
          <Text style={styles.importLabel}>Import a bank statement</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </Pressable>

        <SegmentedTabs options={TAB_OPTIONS} value={tab} onChange={setTab} />
        {isIncomeTab ? (
          <IncomeTab onAdd={addNew} onEdit={openIncomeSource} />
        ) : (
          <ExpensesTab onEdit={openExpense} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  importRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  importLabel: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  pressed: { opacity: 0.6 },
});
