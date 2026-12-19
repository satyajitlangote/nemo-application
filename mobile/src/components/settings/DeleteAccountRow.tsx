import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../Button";
import { Input } from "../Input";
import { InlineError } from "../InlineError";
import { useAuth } from "../../hooks/useAuth";
import { readErrorMessage } from "../../services/api";
import { deleteAccount } from "../../services/auth";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

/**
 * The account destroyer: a danger row that opens a confirmation which only
 * completes with the password. Success reuses sign-out, so the session,
 * scheduled reminders and local state are cleaned up the same way.
 */
export function DeleteAccountRow() {
  const { signOut } = useAuth();
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    setVisible(false);
    setPassword("");
    setError(null);
  };

  const open = () => {
    setVisible(true);
    setPassword("");
    setError(null);
  };

  const confirmDelete = async () => {
    if (password.length === 0) {
      setError("Enter your password to confirm");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deleteAccount({ password });
      close();
      await signOut();
    } catch (cause: unknown) {
      setError(readErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete account"
        onPress={open}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <Ionicons name="trash-outline" size={20} color={colors.expense} />
        <Text style={styles.rowLabel}>Delete account</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.title}>Delete your account?</Text>
            <Text style={styles.body}>
              This permanently removes your profile, transactions, budgets, goals, statements and
              chat history. This can’t be undone.
            </Text>

            {error ? <InlineError message={error} /> : null}

            <Input
              label="Confirm your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              placeholder="Your password"
            />

            <View style={styles.actions}>
              <Button label="Cancel" variant="secondary" onPress={close} disabled={busy} />
              <Button
                label="Delete"
                variant="danger"
                onPress={() => void confirmDelete()}
                loading={busy}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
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
    color: colors.expense,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 24, 40, 0.45)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.lg, color: colors.text },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    lineHeight: 20,
  },
  actions: { flexDirection: "row", gap: spacing.sm },
});
