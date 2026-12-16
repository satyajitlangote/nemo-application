import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { BlueHeader } from "../components/BlueHeader";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { ProfileSetupFields } from "../components/onboarding/ProfileSetupFields";
import { useAuth } from "../hooks/useAuth";
import { readErrorMessage } from "../services/api";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";
import { ProfileSetupFormValues, profileSetupSchema } from "../validation/authSchemas";

/** One short screen after signup so month totals have something to fall back on. */
export function ProfileSetupScreen() {
  const { user, saveSetup, signOut } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, setValue, formState } = useForm<ProfileSetupFormValues>({
    resolver: zodResolver(profileSetupSchema),
    mode: "onTouched",
    defaultValues: {
      name: user?.name ?? "",
      monthlyIncome: "",
      monthlyExpense: "",
      incomeFrequency: "MONTHLY",
    },
  });

  const selectedFrequency = useWatch({ control, name: "incomeFrequency" });

  const changeFrequency = (value: ProfileSetupFormValues["incomeFrequency"]) => {
    setValue("incomeFrequency", value, { shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await saveSetup({
        name: values.name.trim(),
        monthlyIncome: Number(values.monthlyIncome),
        monthlyExpense: Number(values.monthlyExpense),
        incomeFrequency: values.incomeFrequency,
      });
    } catch (cause) {
      setFormError(readErrorMessage(cause));
    }
  });

  const confirmSignOut = () => {
    Alert.alert("Sign out?", "You can finish setup after signing back in.", [
      { text: "Stay", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void signOut() },
    ]);
  };

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <View style={styles.footer}>
          <Button label="Save and continue" onPress={onSubmit} loading={formState.isSubmitting} />
          <Button label="Sign out" variant="secondary" onPress={confirmSignOut} />
        </View>
      }
    >
      <BlueHeader
        title="Set up your profile"
        amountLabel={`Welcome${user?.name ? `, ${user.name}` : ""}`}
        amount="Two quick questions"
      >
        <Text style={styles.explain}>
          These figures are only a starting point. Once you add real transactions Nemo uses those
          instead, and labels anything estimated.
        </Text>
      </BlueHeader>

      <View style={styles.content}>
        {formError ? <InlineError message={formError} /> : null}

        <ProfileSetupFields
          control={control}
          frequency={selectedFrequency}
          onFrequencyChange={changeFrequency}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  explain: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textOnPrimary,
    opacity: 0.9,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  footer: { gap: spacing.sm },
});
