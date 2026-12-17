import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DATE_PATTERN, type ReviewRow } from "../../services/statement";
import { formatRupeesExact, formatShortDate } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Badge } from "../Badge";
import { StatementRowEditor } from "./StatementRowEditor";

type StatementRowCardProps = {
  row: ReviewRow;
  duplicate: boolean;
  onChange: (patch: Partial<ReviewRow>) => void;
  onRemove: () => void;
};

function dateLabel(date: string): string {
  const trimmed = date.trim();
  if (trimmed === "") return "—";
  return DATE_PATTERN.test(trimmed) ? formatShortDate(trimmed) : trimmed;
}

/** Blank or half-typed amounts show as unknown, never as zero. */
function amountLabel(text: string): string {
  return formatRupeesExact(text) ?? (text.trim() === "" ? "—" : text.trim());
}

/** One parsed row: a summary line that opens into the editor when tapped. */
export function StatementRowCard({ row, duplicate, onChange, onRemove }: StatementRowCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <View style={styles.summary}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? "Collapse row" : "Edit row"}
          onPress={() => setExpanded((current) => !current)}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        >
          <View style={styles.line}>
            <Text style={styles.date}>{dateLabel(row.date)}</Text>
            <Text style={styles.description} numberOfLines={1}>
              {row.description.trim() === "" ? "—" : row.description}
            </Text>
            <Text style={styles.amount}>{amountLabel(row.amountText)}</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.category}>
              {row.category} · {row.type === "EXPENSE" ? "Expense" : "Income"}
            </Text>
            {duplicate ? <Badge label="Possible duplicate" tone="estimate" /> : null}
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove this row"
          onPress={onRemove}
          style={({ pressed }) => [styles.trash, pressed && styles.pressed]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>

        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textFaint}
        />
      </View>

      {expanded ? <StatementRowEditor row={row} onChange={onChange} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    overflow: "hidden",
  },
  cardExpanded: {
    borderColor: colors.primary,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: spacing.sm,
  },
  main: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  line: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  date: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    width: 52,
  },
  description: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  amount: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  category: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  trash: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
});
