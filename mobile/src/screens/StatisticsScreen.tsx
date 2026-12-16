import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Card } from "../components/Card";
import { CategoryIcon } from "../components/CategoryIcon";
import { DonutChart } from "../components/DonutChart";
import { LineChart } from "../components/LineChart";
import { OverlapCard } from "../components/OverlapCard";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import { sampleSpendLabels, sampleSpendValues, sampleTotalSpendingPaise, sampleTopCategories } from "../data/sample";
import { AppStackScreenProps } from "../navigation/types";
import { formatInr, formatInrWhole } from "../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../theme/theme";

type Props = AppStackScreenProps<"Statistics">;

export function StatisticsScreen({ navigation }: Props) {
  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader
        title="Statistics"
        onBack={() => navigation.goBack()}
        amountLabel="Total spending"
        amount={formatInr(sampleTotalSpendingPaise)}
      >
        <View style={styles.chart}>
          <LineChart
            labels={sampleSpendLabels}
            values={sampleSpendValues}
            color={colors.surface}
            labelColor={colors.textOnPrimary}
            rulesColor="rgba(255,255,255,0.3)"
          />
        </View>
      </BlueHeader>

      <OverlapCard>
        <View style={styles.insight}>
          <View style={styles.insightIcon}>
            <Ionicons name="trending-down" size={18} color={colors.textOnPrimary} />
          </View>
          <Text style={styles.insightText}>
            Your spending dropped 7.8% compared with last month. Keep it up.
          </Text>
        </View>
      </OverlapCard>

      <View style={styles.content}>
        <Card>
          <Text style={styles.cardTitle}>Where it went</Text>
          <DonutChart
            slices={sampleTopCategories.map((item) => ({
              label: item.name,
              value: item.amountPaise,
              color: item.color,
            }))}
            centerValue={formatInrWhole(sampleTotalSpendingPaise)}
            centerLabel="spent"
          />
        </Card>

        <SectionHeader title="Top spendings" />
        <View style={styles.rankList}>
          {sampleTopCategories.map((item, index) => (
            <View key={item.id} style={styles.rankRow}>
              <Text style={styles.rank}>{index + 1}</Text>
              <CategoryIcon icon={item.icon} color={item.color} size={36} />
              <Text style={styles.rankName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.rankAmount}>{formatInrWhole(item.amountPaise)}</Text>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chart: { marginTop: spacing.lg },
  insight: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  insightText: { flex: 1, fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.text, lineHeight: 20 },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  cardTitle: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  rankList: { gap: spacing.sm },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  rank: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.textFaint, width: 16 },
  rankName: { flex: 1, fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.text },
  rankAmount: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.expense },
});
