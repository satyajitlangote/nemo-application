import { Ionicons } from "@expo/vector-icons";
import { ComponentProps, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, fontSizes, fontWeights, radius, spacing, touchTarget } from "../theme/theme";

// React Native 0.88 gives TextInput its own instance type, so we ask the
// component for the exact ref type instead of guessing.
type TextInputRef = ComponentProps<typeof TextInput>["ref"];

type InputProps = TextInputProps & {
  label: string;
  /** Validation message from the form. Shows red text under the field. */
  error?: string;
  ref?: TextInputRef;
};

export function Input({ label, error, ref, secureTextEntry, ...inputProps }: InputProps) {
  // secureTextEntry means "this is a password field"; hidden drives the toggle.
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.field}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.textFaint}
          secureTextEntry={isPassword ? hidden : false}
          style={[styles.input, isPassword && styles.inputWithToggle, error ? styles.inputError : null]}
          {...inputProps}
        />

        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden((current) => !current)}
            style={styles.toggle}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.textMuted },
  field: { position: "relative" },
  input: {
    minHeight: touchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  inputWithToggle: { paddingRight: touchTarget + spacing.sm },
  inputError: { borderColor: colors.expense },
  // 48dp target so the toggle meets the touch-size rule.
  toggle: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  error: { fontSize: fontSizes.xs, color: colors.expense },
});
