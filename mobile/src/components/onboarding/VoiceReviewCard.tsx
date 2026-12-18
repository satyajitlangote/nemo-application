import { StyleSheet, Text, View } from "react-native";
import { useVoice } from "../../hooks/voice-context";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { Button } from "../Button";

/** What Nemo understood, with confirm, correct and re-ask controls. */
export function VoiceReviewCard() {
  const { understood, confirm, edit, askAgain } = useVoice();

  return (
    <View style={styles.block}>
      <View>
        <Text style={styles.caption}>I heard</Text>
        <Text style={styles.display}>{understood?.display ?? ""}</Text>
      </View>
      <Button label="Yes, that's right" onPress={confirm} />
      <View style={styles.actions}>
        <Button label="Edit" variant="secondary" onPress={edit} />
        <Button label="Ask again" variant="secondary" onPress={askAgain} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  actions: { flexDirection: "row", gap: spacing.sm },
  caption: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textMuted },
  display: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.lg, color: colors.text },
});
