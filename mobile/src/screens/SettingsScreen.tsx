import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { BlueHeader } from "../components/BlueHeader";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { DeleteAccountRow } from "../components/settings/DeleteAccountRow";
import { LoadSampleDataRow } from "../components/settings/LoadSampleDataRow";
import { NotificationSettingsCard } from "../components/settings/NotificationSettingsCard";
import { isDemoAccount } from "../services/demo";
import { useAuth } from "../hooks/useAuth";
import { useOnboarding } from "../hooks/onboarding-context";
import { TabScreenProps } from "../navigation/types";
import { colors, fontFamilies, fontSizes, spacing, touchTarget } from "../theme/theme";

type Props = TabScreenProps<"Settings">;

export function SettingsScreen({ navigation }: Props) {
  const { user, signOut } = useAuth();
  const { reopen } = useOnboarding();

  const confirmSignOut = () => {
    Alert.alert("Sign out?", "You will need your email and password to come back.", [
      { text: "Stay", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void signOut() },
    ]);
  };

  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader title="Settings" />

      <View style={styles.content}>
        <Card>
          <Text style={styles.name}>{user?.name ?? "Signed in"}</Text>
          <Text style={styles.email}>{user?.email ?? ""}</Text>
        </Card>

        <Card style={styles.rows}>
          <SettingRow
            icon="person-outline"
            label="Profile"
            onPress={() => navigation.navigate("Profile")}
          />
          <SettingRow
            icon="chatbubbles-outline"
            label="Chat history"
            onPress={() => navigation.navigate("ChatHistory")}
          />
          <SettingRow
            icon="lock-closed-outline"
            label="Change password"
            onPress={() => navigation.navigate("Password")}
          />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Privacy & data"
            onPress={() => navigation.navigate("Privacy")}
          />
          <SettingRow icon="list-outline" label="Review your setup" onPress={reopen} />
          <SettingRow icon="cash-outline" label="Currency" value="INR" />
          <SettingRow
            icon="color-palette-outline"
            label="UI kit preview"
            onPress={() => navigation.navigate("UiKit")}
          />
        </Card>

        <NotificationSettingsCard />

        {isDemoAccount(user?.email) ? <LoadSampleDataRow /> : null}

        <DeleteAccountRow />

        <Button label="Sign out" variant="danger" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}

type SettingRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
};

function SettingRow({ icon, label, value, onPress }: SettingRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  name: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.lg, color: colors.text },
  email: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
  rows: { padding: 0, gap: 0 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowPressed: { backgroundColor: colors.surfaceAlt },
  rowLabel: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  rowValue: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textFaint },
});
