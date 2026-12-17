import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Input } from "../components/Input";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { FormActions } from "../components/money/FormActions";
import { IncomeSourceOptions } from "../components/money/IncomeSourceOptions";
import { useDeleteWithConfirm } from "../hooks/useDeleteWithConfirm";
import { useMoneyMutations } from "../hooks/useMoneyMutations";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import type { IncomeSourceInput } from "../services/incomeSources";
import { paiseToInputValue } from "../theme/format";
import { spacing } from "../theme/theme";
import { IncomeSourceFormValues, incomeSourceSchema } from "../validation/incomeSourceSchemas";

type Props = AppStackScreenProps<"IncomeSource">;

/** Adds a recurring income source, or edits and deletes an existing one. */
export function IncomeSourceScreen({ navigation, route }: Props) {
  const editing = route.params?.incomeSource;
  const { createIncomeSource, updateIncomeSource, removeIncomeSource } = useMoneyMutations();
  const { deleting, error: deleteError, confirmDelete } = useDeleteWithConfirm(() =>
    navigation.goBack(),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const errorMessage = formError ?? deleteError;

  const { control, handleSubmit, setValue, formState } = useForm<IncomeSourceFormValues>({
    resolver: zodResolver(incomeSourceSchema),
    defaultValues: {
      name: editing?.name ?? "",
      amount: editing ? paiseToInputValue(editing.amountPaise) : "",
      frequency: editing?.frequency,
      isPrimary: editing?.isPrimary ?? false,
    },
  });

  const frequency = useWatch({ control, name: "frequency" });
  const isPrimary = useWatch({ control, name: "isPrimary" });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const input: IncomeSourceInput = {
      name: values.name.trim(),
      amount: Number(values.amount),
      frequency: values.frequency,
      isPrimary: values.isPrimary ?? false,
    };
    try {
      if (editing) await updateIncomeSource(editing.id, input);
      else await createIncomeSource(input);
      navigation.goBack();
    } catch (cause: unknown) {
      setFormError(readErrorMessage(cause));
    }
  });

  const confirmSourceDelete = () => {
    if (!editing) return;
    confirmDelete(
      "Delete income source?",
      `This removes ${editing.name} from your dashboard.`,
      () => removeIncomeSource(editing.id),
    );
  };

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <FormActions
          saveLabel={editing ? "Save changes" : "Save income source"}
          saving={formState.isSubmitting}
          onSave={onSubmit}
          onDelete={editing ? confirmSourceDelete : undefined}
          deleting={deleting}
        />
      }
    >
      <BlueHeader
        title={editing ? "Edit income source" : "Add income source"}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <Input
              label="Source"
              placeholder="Salary, freelance, rent..."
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
              label="Amount"
              placeholder="0.00"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              keyboardType="decimal-pad"
            />
          )}
        />

        <IncomeSourceOptions
          frequency={frequency}
          frequencyError={formState.errors.frequency?.message}
          isPrimary={Boolean(isPrimary)}
          onFrequencyChange={(value) => setValue("frequency", value, { shouldValidate: true })}
          onPrimaryChange={(value) => setValue("isPrimary", value, { shouldValidate: true })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
});
