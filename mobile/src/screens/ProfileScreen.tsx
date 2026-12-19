import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { FormActions } from "../components/money/FormActions";
import { Input } from "../components/Input";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { FinancialFields } from "../components/settings/FinancialFields";
import { FREQUENCY_OPTIONS } from "../data/incomeFrequency";
import { useAsync } from "../hooks/useAsync";
import { useAuth } from "../hooks/useAuth";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import { updateProfile } from "../services/auth";
import type { IncomeFrequency } from "../services/incomeSources";
import { fetchFinancialProfile, saveFinancialProfile } from "../services/profile";
import { paiseToInputValue } from "../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";
import { ProfileFormValues, profileSchema } from "../validation/profileSchemas";

type Props = AppStackScreenProps<"Profile">;

/** Paise to the rupee box; unknown is blank, never zero. */
function toRupeesInput(paise: number | null): string {
  return paise === null ? "" : paiseToInputValue(paise);
}

function toFrequency(value: string): IncomeFrequency {
  const match = FREQUENCY_OPTIONS.find((option) => option.value === value);
  return match?.value ?? "MONTHLY";
}

/** View and edit the account name plus the monthly income/expense estimate. */
export function ProfileScreen({ navigation }: Props) {
  const { user, updateUserName } = useAuth();
  const profileState = useAsync(() => fetchFinancialProfile(), []);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState, reset } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", income: "", expense: "", frequency: "MONTHLY" },
  });

  // Fill the money fields once the server answers; a later reload keeps
  // whatever the user is typing rather than overwriting it.
  useEffect(() => {
    const profile = profileState.data;
    if (!profile) {
      return;
    }
    reset((current) => ({
      ...current,
      income: toRupeesInput(profile.monthlyIncomePaise),
      expense: toRupeesInput(profile.monthlyExpensePaise),
      frequency: toFrequency(profile.incomeFrequency),
    }));
  }, [profileState.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await saveFinancialProfile({
        monthlyIncome: values.income === "" ? null : Number(values.income),
        monthlyExpense: values.expense === "" ? null : Number(values.expense),
        incomeFrequency: values.frequency,
      });
      if (values.name !== user?.name) {
        const updated = await updateProfile({ name: values.name });
        updateUserName(updated.name);
      }
      navigation.goBack();
    } catch (cause: unknown) {
      setFormError(readErrorMessage(cause));
    }
  });

  const errorMessage = formError ?? profileState.error;

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <FormActions saveLabel="Save profile" saving={formState.isSubmitting} onSave={onSubmit} />
      }
    >
      <BlueHeader title="Profile" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <Text style={styles.section}>Account</Text>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <Input
              label="Name"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              autoCapitalize="words"
            />
          )}
        />
        <View style={styles.emailBlock}>
          <Text style={styles.emailLabel}>Email</Text>
          <Text style={styles.email}>{user?.email ?? ""}</Text>
          <Text style={styles.hint}>Your email is how you sign in and can’t be changed here.</Text>
        </View>

        <FinancialFields control={control} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  section: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginTop: spacing.sm,
  },
  emailBlock: { gap: 2 },
  emailLabel: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textMuted },
  email: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  hint: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});
