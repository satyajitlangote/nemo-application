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
import { LoginFormValues, loginSchema } from "../validation/authSchemas";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { signIn, sessionNotice, dismissNotice } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    dismissNotice();
    try {
      await signIn(values);
    } catch (cause) {
      setFormError(readErrorMessage(cause));
    }
  });

  // An expired token is explained once, above the form, instead of silently
  // bouncing the user back to this screen.
  const notice = sessionNotice ?? formError;

  return (
    <Screen
      scroll
      footer={
        <View style={styles.footer}>
          <Button label="Sign in" onPress={onSubmit} loading={formState.isSubmitting} />
          <Button
            label="Create an account"
            variant="secondary"
            onPress={() => navigation.navigate("Register")}
          />
        </View>
      }
    >
      <View style={styles.hero}>
        <Text style={styles.brand}>Nemo</Text>
        <Text style={styles.headline}>Welcome back</Text>
        <Text style={styles.tagline}>Your money, explained in plain English.</Text>
      </View>

      {notice ? <InlineError message={notice} /> : null}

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
            placeholder="Your password"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            secureTextEntry
            autoComplete="password"
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, marginTop: spacing.xxl, marginBottom: spacing.lg },
  brand: { fontSize: fontSizes.xl, fontWeight: fontWeights.bold, color: colors.primary },
  headline: { fontSize: fontSizes.display, fontWeight: fontWeights.bold, color: colors.text },
  tagline: { fontSize: fontSizes.md, color: colors.textMuted },
  footer: { gap: spacing.sm },
});
