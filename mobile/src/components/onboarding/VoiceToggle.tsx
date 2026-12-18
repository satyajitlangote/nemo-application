import { StyleSheet, Switch, Text, View } from "react-native";
import { useVoice } from "../../hooks/voice-context";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

const ON_HINT = "Nemo asks out loud and listens for your answer.";
const OFF_HINT = "Turn on to answer out loud.";

/** The switch that turns voice answers on for the whole onboarding flow. */
export function VoiceToggle() {
  const { enabled, toggle } = useVoice();

  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={styles.title}>Voice answers</Text>
        <Text style={styles.hint}>{enabled ? ON_HINT : OFF_HINT}</Text>
      </View>
      <Switch
        accessibilityLabel="Voice answers"
        value={enabled}
        onValueChange={() => void toggle()}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    minHeight: 48,
  },
  labels: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  hint: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
});
