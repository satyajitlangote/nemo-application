import { StyleSheet, Text, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { AppStackScreenProps } from "../navigation/types";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";

type Props = AppStackScreenProps<"Privacy">;

type PrivacySection = { title: string; items: string[] };

// Written from the code, not from intentions: these are the exact flows
// that move data (chat-prompt, gemini statement parse, voice-gemini).
const SECTIONS: PrivacySection[] = [
  {
    title: "Stored on this phone",
    items: [
      "Your sign-in session, kept in the phone's secure keychain",
      "Your notification switches and whether you've seen the intro",
    ],
  },
  {
    title: "Stored on Nemo's server",
    items: [
      "Your account: name, email and password (saved only as a one-way hash)",
      "Your onboarding answers and monthly income and expense estimates",
      "Your income sources, transactions, budgets and savings goals",
      "Bank statements you upload and the rows parsed from them",
      "Your chat conversations with Nemo",
    ],
  },
  {
    title: "Sent to Gemini - only inside these features",
    items: [
      "Chat: your question, up to 12 recent chat messages, and a snapshot of the current month - totals, spending by category, budgets, savings goals, your income and expense estimates, and the transactions relevant to your question including their notes",
      "Statement import: the statement's text while rows are being parsed",
      "Voice answers: the audio you record plus the onboarding question it answers; the model only returns the interpreted answer",
    ],
  },
  {
    title: "Never sent to Gemini",
    items: [
      "Your password, sign-in session or notification switches",
      "Your name or email",
      "Anything while you're offline or outside chat, statement import and voice",
    ],
  },
];

/** What Nemo stores, where, and exactly what reaches Gemini - and when. */
export function PrivacyScreen({ navigation }: Props) {
  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader title="Privacy & data" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Text style={styles.intro}>
          Nemo keeps your money data to answer you and nothing else. Here is the full picture.
        </Text>

        {SECTIONS.map((section) => (
          <Card key={section.title}>
            <Text style={styles.title}>{section.title}</Text>
            {section.items.map((item) => (
              <View key={item} style={styles.itemRow}>
                <Text style={styles.bullet}>{"\u2022"}</Text>
                <Text style={styles.item}>{item}</Text>
              </View>
            ))}
          </Card>
        ))}

        <Text style={styles.footnote}>
          Deleting your account in Settings removes everything above in one step.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  intro: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  itemRow: { flexDirection: "row", gap: spacing.sm, paddingVertical: spacing.xs },
  bullet: { color: colors.primary, fontSize: fontSizes.sm, lineHeight: 20 },
  item: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.text,
    lineHeight: 20,
  },
  footnote: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textAlign: "center",
  },
});
