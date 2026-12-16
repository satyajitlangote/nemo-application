import { StyleSheet, Text, View } from "react-native";
import { DonutChart } from "../../components/DonutChart";
import { LineChart } from "../../components/LineChart";
import { ProgressRing } from "../../components/ProgressRing";
import { SectionHeader } from "../../components/SectionHeader";
import { sampleSpendLabels, sampleSpendValues, sampleTopCategories } from "../../data/sample";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

/** ProgressRing, LineChart and DonutChart with the sample data. */
export function PreviewCharts() {
  return (
    <View style={styles.section}>
      <SectionHeader title="ProgressRing" />
      <View style={styles.ringRow}>
        <ProgressRing progress={0.35}>
          <Text style={styles.ringValue}>35%</Text>
        </ProgressRing>
        <ProgressRing progress={0.72} color={colors.income}>
          <Text style={[styles.ringValue, { color: colors.income }]}>72%</Text>
        </ProgressRing>
        <ProgressRing progress={1} color={colors.expense}>
          <Text style={[styles.ringValue, { color: colors.expense }]}>100%</Text>
        </ProgressRing>
      </View>

      <SectionHeader title="LineChart" />
      <View style={styles.card}>
        <LineChart
          labels={sampleSpendLabels}
          values={sampleSpendValues}
          color={colors.primary}
          labelColor={colors.textFaint}
          rulesColor={colors.border}
        />
      </View>

      <SectionHeader title="DonutChart" />
      <View style={styles.card}>
        <DonutChart
          slices={sampleTopCategories.map((item) => ({
            label: item.name,
            value: item.amountPaise,
            color: item.color,
          }))}
          centerValue={formatInrWhole(3395000)}
          centerLabel="spent"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  ringRow: { flexDirection: "row", gap: spacing.xl, alignItems: "center" },
  ringValue: { fontFamily: fontFamilies.bold, fontSize: fontSizes.sm, color: colors.primary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
