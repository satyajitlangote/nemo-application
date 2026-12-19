import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { FormActions } from "../components/money/FormActions";
import { Input } from "../components/Input";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import { changePassword } from "../services/auth";
import { spacing } from "../theme/theme";
import { PasswordChangeValues, passwordChangeSchema } from "../validation/profileSchemas";

type Props = AppStackScreenProps<"Password">;

/** Change the password: prove the current one, then set a new one. */
export function PasswordScreen({ navigation }: Props) {
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      navigation.goBack();
    } catch (cause: unknown) {
      setFormError(readErrorMessage(cause));
    }
  });

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <FormActions
          saveLabel="Update password"
          saving={formState.isSubmitting}
          onSave={onSubmit}
        />
      }
    >
      <BlueHeader title="Change password" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {formError ? <InlineError message={formError} /> : null}

        <Controller
          control={control}
          name="currentPassword"
          render={({ field, fieldState }) => (
            <Input
              label="Current password"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              secureTextEntry
              autoCapitalize="none"
            />
          )}
        />
        <Controller
          control={control}
          name="newPassword"
          render={({ field, fieldState }) => (
            <Input
              label="New password"
              placeholder="At least 8 characters"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              secureTextEntry
              autoCapitalize="none"
            />
          )}
        />
        <Controller
          control={control}
          name="confirm"
          render={({ field, fieldState }) => (
            <Input
              label="Confirm new password"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              secureTextEntry
              autoCapitalize="none"
            />
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
});
