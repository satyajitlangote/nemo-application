import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { useBumpedMutation } from "../../hooks/useBumpedMutation";
import { readErrorMessage } from "../../services/api";
import { loadSampleData, type SampleDataCounts } from "../../services/demo";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

/**
 * The demo account's data button: confirms first, asks the server to
 * replace the money rows with the sample set, then bumps the shared data
 * version so every money screen refetches what it shows.
 */
export function LoadSampleDataRow() {
  const [busy, setBusy] = useState(false);
  const runBumped = useBumpedMutation();

  const runLoad = async () => {
    setBusy(true);
    try {
      const counts = await runBumped(loadSampleData);
      Alert.alert("Sample data loaded", summaryFor(counts));
    } catch (cause: unknown) {
      Alert.alert("Couldn't load sample data", readErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const confirmLoad = () => {
    Alert.alert(
      "Load sample data?",
      "This replaces your transactions, budgets and goals with a demo dataset. Your chats and settings stay.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Load", onPress: () => void runLoad() },
      ],
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Load sample data"
      accessibilityState={{ busy }}
      onPress={confirmLoad}
      disabled={busy}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
      <Text style={styles.rowLabel}>{busy ? "Loading sample data…" : "Load sample data"}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

function summaryFor(counts: SampleDataCounts): string {
  return (
    [
      `${counts.transactions} transactions`,
      `${counts.budgets} budgets`,
      `${counts.goals} goals`,
      `${counts.incomeSources} income sources`,
    ].join(", ") + ". Open the Home tab to see them."
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowPressed: { opacity: 0.7 },
  rowLabel: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
});
