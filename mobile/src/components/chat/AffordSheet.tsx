import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import type { AffordRequest } from "../../services/chat";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { affordFormSchema, type AffordFormValues } from "../../validation/chatSchemas";
import { Button } from "../Button";
import { InlineError } from "../InlineError";
import { Input } from "../Input";

type AffordSheetProps = {
  visible: boolean;
  submitting: boolean;
  /** Why the last check failed, so it can be retried without retyping. */
  error?: string | null;
  onClose: () => void;
  onConfirm: (request: AffordRequest) => void;
};

/** Bottom sheet asking what the purchase is and what it costs, then hands both to the server. */
export function AffordSheet({ visible, submitting, error, onClose, onConfirm }: AffordSheetProps) {
  const { control, handleSubmit, reset } = useForm<AffordFormValues>({
    resolver: zodResolver(affordFormSchema),
    defaultValues: { description: "", amount: "" },
  });

  // Each opening asks about a fresh purchase, never the previous one.
  useEffect(() => {
    if (visible) reset({ description: "", amount: "" });
  }, [visible, reset]);

  const submit = handleSubmit((values) => {
    onConfirm({ description: values.description.trim(), amount: Number(values.amount) });
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Can I afford this?</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <Text style={styles.hint}>
            Nemo checks the price against this month&apos;s money on the server and shows the maths.
          </Text>

          <Controller
            control={control}
            name="description"
            render={({ field, fieldState }) => (
              <Input
                label="What is it?"
                placeholder="Headphones"
                value={field.value}
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                ref={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="amount"
            render={({ field, fieldState }) => (
              <Input
                label="Price (₹)"
                placeholder="2500"
                value={field.value}
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                ref={field.ref}
                error={fieldState.error?.message}
                keyboardType="decimal-pad"
              />
            )}
          />

          <Button label="Check" onPress={submit} loading={submitting} />

          {error ? <InlineError message={error} /> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 24, 40, 0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.header,
    borderTopRightRadius: radius.header,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    color: colors.text,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.6,
  },
});
