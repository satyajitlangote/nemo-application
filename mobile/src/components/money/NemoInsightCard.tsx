import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { Insight, InsightTone } from "../../services/insights";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { Card } from "../Card";
import { Skeleton } from "../Skeleton";

type NemoInsightCardProps = {
  /** The most urgent insight the server found; null while loading or empty. */
  insight: Insight | null;
  loading: boolean;
  onAskNemo: () => void;
};

/** The figure's colour follows the server's tone. */
function amountColor(tone: InsightTone): string {
  if (tone === "income") return colors.income;
  if (tone === "expense") return colors.expense;
  if (tone === "warning") return colors.warning;
  return colors.text;
}

/** The dashboard's rules-based insight, with its figure and an ask action. */
export function NemoInsightCard({ insight, loading, onAskNemo }: NemoInsightCardProps) {
  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="sparkles" size={16} color={colors.textOnPrimary} />
        </View>
        <Text style={styles.title}>Nemo insight</Text>
      </View>

      {loading && !insight ? <Skeleton height={72} /> : null}

      {!loading && !insight ? (
        <Text style={styles.message}>
          Add income and expenses, and Nemo will point out what stands out.
        </Text>
      ) : null}

      {insight ? (
        <View style={styles.insight}>
          <Text style={styles.insightTitle}>{insight.title}</Text>
          <Text style={styles.message}>{insight.message}</Text>
          <View style={styles.figureRow}>
            {insight.amountPaise !== null ? (
              <Text style={[styles.amount, { color: amountColor(insight.tone) }]}>
                {formatInrWhole(insight.amountPaise)}
              </Text>
            ) : null}
            <Badge
              label={insight.isEstimate ? "Estimate" : "Actual"}
              tone={insight.isEstimate ? "estimate" : "neutral"}
            />
          </View>
        </View>
      ) : null}

      <Button label="Ask Nemo" variant="secondary" onPress={onAskNemo} />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  insight: { gap: spacing.xs },
  insightTitle: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.text },
  message: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
  figureRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.xs },
  amount: { fontFamily: fontFamilies.bold, fontSize: fontSizes.xl },
});
