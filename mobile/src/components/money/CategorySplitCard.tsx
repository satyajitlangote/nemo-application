import { StyleSheet, Text, View } from "react-native";
import { categoryColorFor, categoryIconFor } from "../../constants/categories";
import type { CategoryShare } from "../../services/statistics";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { CategoryIcon } from "../CategoryIcon";
import { Card } from "../Card";
import { DonutChart } from "../DonutChart";

type CategorySplitCardProps = {
  /** Ranked confirmed spending, biggest first, shares from the server. */
  categories: CategoryShare[];
  /** The month's spending total for the donut's centre. */
  totalSpendingPaise: number;
};

function RankRow({ category }: { category: CategoryShare }) {
  return (
    <View style={styles.rankRow}>
      <CategoryIcon
        icon={categoryIconFor(category.category)}
        color={categoryColorFor(category.category)}
        size={36}
      />
      <View style={styles.rankText}>
        <Text style={styles.rankName}>{category.category}</Text>
        <Text style={styles.rankShare}>{category.sharePct}% of spending</Text>
      </View>
      <Text style={styles.rankAmount}>{formatInrWhole(category.spentPaise)}</Text>
    </View>
  );
}

/** The month's spending split as a donut, plus the categories ranked. */
export function CategorySplitCard({ categories, totalSpendingPaise }: CategorySplitCardProps) {
  const slices = categories.map((item) => ({
    label: item.category,
    value: item.spentPaise,
    color: categoryColorFor(item.category),
  }));

  return (
    <Card>
      <Text style={styles.title}>Spending by category</Text>

      {categories.length === 0 ? (
        <Text style={styles.empty}>No confirmed spending in this month yet.</Text>
      ) : (
        <>
          <DonutChart
            slices={slices}
            centerValue={formatInrWhole(totalSpendingPaise)}
            centerLabel="Spent"
          />
          <View style={styles.rankList}>
            {categories.slice(0, 5).map((category) => (
              <RankRow key={category.category} category={category} />
            ))}
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  empty: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textFaint },
  rankList: { gap: spacing.md },
  rankRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  rankText: { flex: 1, gap: 2 },
  rankName: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.text },
  rankShare: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  rankAmount: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.text },
});
