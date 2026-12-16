import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { useAuth } from "../hooks/useAuth";
import { AuthStackParamList } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import { colors, fontSizes, fontWeights, spacing } from "../theme/theme";
import { RegisterFormValues, registerSchema } from "../validation/authSchemas";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signUp(values);
    } catch (cause) {
      setFormError(readErrorMessage(cause));
    }
  });

  return (
    <Screen
      scroll
      footer={
        <View style={styles.footer}>
          <Button label="Create account" onPress={onSubmit} loading={formState.isSubmitting} />
          <Button label="I already have an account" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
      }
    >
      <View style={styles.hero}>
        <Text style={styles.headline}>Let’s set you up</Text>
        <Text style={styles.tagline}>Two minutes, then Nemo does the maths.</Text>
      </View>

      {formError ? <InlineError message={formError} /> : null}

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label="Name"
            placeholder="How should Nemo greet you?"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            autoComplete="name"
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <Input
            label="Email"
            placeholder="you@example.com"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <Input
            label="Password"
            placeholder="At least 8 characters"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            secureTextEntry
            autoComplete="password-new"
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, marginTop: spacing.xxl, marginBottom: spacing.lg },
  headline: { fontSize: fontSizes.xxl, fontWeight: fontWeights.bold, color: colors.text },
  tagline: { fontSize: fontSizes.md, color: colors.textMuted },
  footer: { gap: spacing.sm },
});
