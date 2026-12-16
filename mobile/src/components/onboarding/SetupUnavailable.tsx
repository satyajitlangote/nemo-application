import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useOnboarding } from "../../hooks/onboarding-context";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Button } from "../Button";

/** Full-screen fallback when the saved answers could not be loaded. */
export function SetupUnavailable() {
  const { retry } = useOnboarding();

  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Ionicons name="cloud-offline-outline" size={32} color={colors.primary} />
      </View>
      <Text style={styles.title}>We couldn’t load your setup</Text>
      <Text style={styles.message}>
        Your answers are safe — we just couldn’t reach Nemo. Check your connection and try again.
      </Text>
      <Button label="Try again" onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
    gap: spacing.lg,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    color: colors.text,
    textAlign: "center",
  },
  message: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
});
