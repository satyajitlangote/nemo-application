import { StyleSheet } from "react-native";
import { colors, fontFamilies, fontSizes, fontWeights, radius, spacing } from "../../theme/theme";

/** Shared building blocks for every onboarding step. */
export const stepStyles = StyleSheet.create({
  stepContent: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  fieldLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  errorText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
    marginTop: spacing.xs,
  },
  footnote: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textFaint,
    lineHeight: 18,
  },
  reactionRow: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  sectionTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  bold: { fontWeight: fontWeights.semibold },
});
