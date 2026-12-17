import { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import type { MonthSummary } from "../../services/money";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import { BalanceCard } from "../BalanceCard";
import { BlueHeader } from "../BlueHeader";

type HomeSummaryHeaderProps = {
  /** Null while the month summary is still loading. */
  summary: MonthSummary | null;
  /** The signed-in name; greeted with its first word only. */
  userName: string;
  /** Extra white cards under the balance, e.g. the month's stat row. */
  children?: ReactNode;
};

/** "Good morning, Meera" - first name only, chosen by the hour. */
function greetingFor(userName: string): string {
  const firstName = userName.split(" ")[0] || "there";
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${firstName}`;
  if (hour < 17) return `Good afternoon, ${firstName}`;
  return `Good evening, ${firstName}`;
}

/** The balance hint: the server's Actual/Estimate flag, or none while loading. */
function balanceHintFor(summary: MonthSummary | null): string | undefined {
  if (!summary) return undefined;
  return summary.availableBalanceIsEstimate ? "Estimate" : "Actual";
}

/** The blue dashboard header: greeting, available balance and slot content. */
export function HomeSummaryHeader({ summary, userName, children }: HomeSummaryHeaderProps) {
  const balanceAmount = summary ? formatInrWhole(summary.availableBalancePaise) : "—";
  const balanceHint = balanceHintFor(summary);

  return (
    <BlueHeader>
      <Text style={styles.greeting}>{greetingFor(userName)}</Text>
      <BalanceCard label="My available balance" amount={balanceAmount} hint={balanceHint} />
      {children}
    </BlueHeader>
  );
}

const styles = StyleSheet.create({
  greeting: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.md,
    color: colors.textOnPrimary,
    opacity: 0.92,
    marginBottom: spacing.md,
  },
});
