import { StyleSheet, Text, View } from "react-native";
import type { AffordResult } from "../../services/chat";
import { formatInr } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Badge } from "../Badge";

type AffordCardProps = {
  afford: AffordResult;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/** The server's arithmetic, shown exactly as it computed it - nothing recalculated here. */
export function AffordCard({ afford }: AffordCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {afford.description}
        </Text>
        <Badge
          label={afford.canAfford ? "Yes, for now" : "Not yet"}
          tone={afford.canAfford ? "income" : "expense"}
        />
      </View>

      <Row label="Price" value={formatInr(afford.amountPaise)} />
      <Row label="Available this month" value={formatInr(afford.availablePaise)} />
      {afford.availableIsEstimate ? <Badge label="Estimate" tone="estimate" /> : null}
      <Row label="After this purchase" value={formatInr(afford.afterPaise)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  rowLabel: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  rowValue: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
});
