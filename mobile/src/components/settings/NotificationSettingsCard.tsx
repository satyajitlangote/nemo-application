import { StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "../Card";
import { useNotificationSettings } from "../../hooks/notification-settings-context";
import type { ReminderToggle } from "../../services/notificationSettings";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

type RowSpec = {
  toggle: ReminderToggle;
  title: string;
  hint: string;
};

const ROWS: RowSpec[] = [
  {
    toggle: "budget",
    title: "Budget reminders",
    hint: "A daily evening check-in on your budgets.",
  },
  {
    toggle: "goal",
    title: "Savings goal reminders",
    hint: "A weekly nudge to keep your goals moving.",
  },
  {
    toggle: "summary",
    title: "Monthly summary",
    hint: "A reminder on the 1st to review last month.",
  },
  {
    toggle: "alert",
    title: "Spending alerts",
    hint: "Warn me the moment a budget crosses its limit.",
  },
];

/** The four on/off switches behind Settings → Notifications. */
export function NotificationSettingsCard() {
  const { settings, setToggle } = useNotificationSettings();

  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Reminders</Text>
      {ROWS.map((row) => (
        <View key={row.toggle} style={styles.row}>
          <View style={styles.labels}>
            <Text style={styles.title}>{row.title}</Text>
            <Text style={styles.hint}>{row.hint}</Text>
          </View>
          <Switch
            accessibilityLabel={row.title}
            value={settings[row.toggle]}
            onValueChange={(enabled) => void setToggle(row.toggle, enabled)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  heading: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  labels: { flex: 1, gap: 2 },
  title: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.text },
  hint: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textMuted },
});
