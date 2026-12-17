import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SectionHeader } from "../SectionHeader";
import type { ContributionDto } from "../../services/goals";
import { formatInr, formatMonth } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

type ContributionListProps = {
  contributions: ContributionDto[];
  removing: boolean;
  /** Called with the tapped entry; the caller asks before deleting. */
  onRemove: (contribution: ContributionDto) => void;
};

/** Every contribution to the goal, newest month first, each removable. */
export function ContributionList({ contributions, removing, onRemove }: ContributionListProps) {
  return (
    <View style={styles.card}>
      <SectionHeader title="Contributions" />
      {contributions.length === 0 ? (
        <Text style={styles.empty}>No contributions yet.</Text>
      ) : (
        contributions.map((entry) => (
          <View key={entry.id} style={styles.row}>
            <View style={styles.details}>
              <Text style={styles.month}>{formatMonth(entry.month)}</Text>
              <Text style={styles.amount}>{formatInr(entry.amountPaise)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove the ${formatMonth(entry.month)} contribution`}
              disabled={removing}
              onPress={() => onRemove(entry)}
              style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={20} color={colors.expense} />
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  empty: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  details: { gap: 2 },
  month: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.text },
  amount: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textMuted },
  remove: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  pressed: { opacity: 0.6 },
});
