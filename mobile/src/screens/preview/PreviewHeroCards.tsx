import { StyleSheet, Text, View } from "react-native";
import { BalanceCard } from "../../components/BalanceCard";
import { OverlapCard } from "../../components/OverlapCard";
import { SectionHeader } from "../../components/SectionHeader";
import { StatCard } from "../../components/StatCard";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

/** BlueHeader's children plus the two cards that sit over it. */
export function PreviewHeroCards() {
  return (
    <View style={styles.section}>
      <SectionHeader title="BlueHeader · OverlapCard" />
      <OverlapCard overlap={0}>
        <BalanceCard label="My available balance" amount={formatInrWhole(14250000)} />
        <Text style={styles.note}>
          BalanceCard sits on the blue header in the real screens; here it is on white so you can
          see it clearly.
        </Text>
      </OverlapCard>

      <SectionHeader title="StatCard" />
      <View style={styles.statRow}>
        <StatCard
          label="Income"
          amount={formatInrWhole(8500000)}
          detail="4 transactions"
          direction="up"
        />
        <StatCard
          label="Expenses"
          amount={formatInrWhole(4655000)}
          detail="12 transactions"
          direction="down"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  note: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textMuted, lineHeight: 18 },
  statRow: { flexDirection: "row", gap: spacing.md },
});
