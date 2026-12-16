import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { STATEMENT_REACTION } from "../../data/onboardingReactions";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

function announcePlaceholder() {
  Alert.alert("Coming soon", "Bank statement upload arrives with the next milestone.");
}

/** Optional final step: a placeholder until statement parsing is built. */
export function StatementScreen() {
  return (
    <StepScreen
      step={7}
      title="Bank statement (optional)"
      section="statement"
      reaction={STATEMENT_REACTION}
      continueTo="Review"
      skippable={false}
    >
      <View style={styles.card}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Upload a bank statement"
          onPress={announcePlaceholder}
          style={({ pressed }) => [styles.upload, pressed && styles.pressed]}
        >
          <Ionicons name="cloud-upload-outline" size={28} color={colors.primary} />
          <Text style={styles.uploadTitle}>Upload a statement</Text>
          <Text style={styles.uploadHint}>PDF or CSV — coming soon</Text>
        </Pressable>
        <Text style={styles.note}>
          You can skip this entirely. Nemo works from your answers alone, and nothing is uploaded
          until this button goes live.
        </Text>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  upload: {
    minHeight: touchTarget * 2,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.primary,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.lg,
  },
  pressed: { opacity: 0.7 },
  uploadTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.md,
    color: colors.primaryDark,
  },
  uploadHint: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  note: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textFaint,
    lineHeight: 18,
  },
});
