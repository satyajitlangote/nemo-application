import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AddButton } from "../components/AddButton";
import { BlueHeader } from "../components/BlueHeader";
import { BottomBar } from "../components/BottomBar";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { sampleMonthSpendPaise } from "../data/sample";
import { AppStackScreenProps } from "../navigation/types";
import { currentMonth, formatInrWhole, formatMonth } from "../theme/format";
import { colors, spacing } from "../theme/theme";
import { PreviewCharts } from "./preview/PreviewCharts";
import { PreviewControls } from "./preview/PreviewControls";
import { PreviewHeroCards } from "./preview/PreviewHeroCards";
import { PreviewLists } from "./preview/PreviewLists";

type Props = AppStackScreenProps<"UiKit">;

/** Every component in the kit, rendered once with sample data. */
export function UiKitScreen({ navigation }: Props) {
  const [month, setMonth] = useState(currentMonth());
  const [activeTab, setActiveTab] = useState("Home");

  const shiftMonth = (delta: number) => {
    const [year, monthNumber] = month.split("-").map(Number);
    const date = new Date(year, monthNumber - 1 + delta, 1);
    setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
  };

  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader
        title="UI kit preview"
        onBack={() => navigation.goBack()}
        monthLabel={formatMonth(month)}
        onPreviousMonth={() => shiftMonth(-1)}
        onNextMonth={() => shiftMonth(1)}
        amountLabel="Money spend"
        amount={formatInrWhole(sampleMonthSpendPaise)}
        right={
          <Pressable accessibilityLabel="Calendar" hitSlop={8}>
            <Ionicons name="calendar" size={20} color={colors.textOnPrimary} />
          </Pressable>
        }
      />

      <View style={styles.content}>
        <PreviewHeroCards />
        <PreviewLists />
        <PreviewCharts />
        <PreviewControls />

        <SectionHeader title="BottomBar · AddButton" />
        <View style={styles.dock}>
          <AddButton onPress={() => navigation.navigate("AddExpense")} style={styles.fab} />
          <BottomBar activeName={activeTab} onSelect={setActiveTab} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.xxl, paddingBottom: spacing.xxxl },
  // Room above the bar for the raised Nemo button and the floating add button.
  dock: { paddingTop: 72, borderRadius: 24, overflow: "hidden" },
  fab: { bottom: 72 },
});
