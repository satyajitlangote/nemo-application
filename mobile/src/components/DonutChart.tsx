import { PieChart as GiftedPieChart } from "react-native-gifted-charts";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";

export type DonutSlice = {
  label: string;
  value: number;
  color: string;
};

type DonutChartProps = {
  slices: DonutSlice[];
  size?: number;
  centerLabel?: string;
  centerValue?: string;
};

export function DonutChart({ slices, size = 160, centerLabel, centerValue }: DonutChartProps) {
  const data = slices.map((slice) => ({ value: slice.value, color: slice.color }));

  return (
    <View style={styles.wrapper}>
      <GiftedPieChart
        data={data}
        donut
        radius={size / 2}
        innerRadius={size / 2 - 18}
        strokeWidth={0}
        centerLabelComponent={() => (
          <View style={styles.center}>
            {centerValue ? <Text style={styles.centerValue}>{centerValue}</Text> : null}
            {centerLabel ? <Text style={styles.centerLabel}>{centerLabel}</Text> : null}
          </View>
        )}
      />

      <View style={styles.legend}>
        {slices.map((slice) => (
          <View key={slice.label} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: slice.color }]} />
            <Text style={styles.legendLabel} numberOfLines={1}>
              {slice.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: "row", alignItems: "center", gap: spacing.xl, flexWrap: "wrap" },
  center: { alignItems: "center" },
  centerValue: { fontFamily: fontFamilies.bold, fontSize: fontSizes.lg, color: colors.text },
  centerLabel: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  legend: { flex: 1, minWidth: 120, gap: spacing.sm },
  legendRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textMuted },
});
