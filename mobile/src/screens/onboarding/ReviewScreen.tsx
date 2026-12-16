import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { REVIEW_SECTIONS, summarizeSection, type ReviewStatus } from "../../data/onboardingReview";
import { useOnboarding } from "../../hooks/onboarding-context";
import type { OnboardingParamList } from "../../navigation/types";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

const STATUS_LABELS: Record<ReviewStatus, string> = {
  done: "Done",
  partial: "In progress",
  empty: "Not answered",
};

const STATUS_COLORS: Record<ReviewStatus, string> = {
  done: colors.income,
  partial: colors.warning,
  empty: colors.textFaint,
};

/** One place to see every answer, fix any step, and finish setup. */
export function ReviewScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<OnboardingParamList>>();
  const { form, completedSections, saveError, finish, exitReview, reviewing } = useOnboarding();

  const finishSetup = async () => {
    await finish();
  };

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <View style={styles.footer}>
          {saveError ? <Text style={styles.saveError}>{saveError}</Text> : null}
          <Button label="Finish setup" onPress={() => void finishSetup()} />
          {reviewing ? <Button label="Back to settings" variant="secondary" onPress={exitReview} /> : null}
        </View>
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Review your setup</Text>
        <Text style={styles.subtitle}>
          Tap any row to edit it. Nothing here is set in stone — you can revisit this from Settings
          any time.
        </Text>
      </View>

      <View style={styles.list}>
        {REVIEW_SECTIONS.map(({ key, title, route }) => {
          const summary = summarizeSection(key, form, completedSections.includes(key));
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${title}`}
              onPress={() => navigation.navigate(route)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.rowText}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowTitle}>{title}</Text>
                  <Text style={[styles.status, { color: STATUS_COLORS[summary.status] }]}>
                    {STATUS_LABELS[summary.status]}
                  </Text>
                </View>
                <Text style={styles.rowSummary} numberOfLines={2}>
                  {summary.text}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textFaint} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    color: colors.textOnPrimary,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.9,
    lineHeight: 20,
  },
  list: { padding: spacing.lg, gap: spacing.md },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  rowText: { flex: 1, gap: spacing.xs },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  status: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
  },
  rowSummary: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  footer: { gap: spacing.sm },
  saveError: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
    textAlign: "center",
  },
});
