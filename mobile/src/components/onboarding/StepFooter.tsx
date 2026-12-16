import { StyleSheet, Text, View } from "react-native";
import { Button } from "../Button";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

type StepFooterProps = {
  onContinue: () => void;
  onSkip?: () => void;
  /** Shown when a save failed, so nothing typed is silently lost. */
  saveError?: string | null;
};

/** Skip (optional) + Continue, plus any save warning, pinned under the step. */
export function StepFooter({ onContinue, onSkip, saveError }: StepFooterProps) {
  return (
    <View style={styles.wrap}>
      {saveError ? <Text style={styles.saveError}>{saveError}</Text> : null}
      <View style={styles.row}>
        {onSkip ? <Button label="Skip" variant="secondary" onPress={onSkip} /> : null}
        <Button label="Continue" onPress={onContinue} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: "row", gap: spacing.md },
  saveError: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
    textAlign: "center",
  },
});
