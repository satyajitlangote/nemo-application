import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Input } from "../components/Input";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { CategoryPicker } from "../components/money/CategoryPicker";
import { FormActions } from "../components/money/FormActions";
import { isExpenseCategory } from "../constants/categories";
import { useDeleteWithConfirm } from "../hooks/useDeleteWithConfirm";
import { useMoneyMutations } from "../hooks/useMoneyMutations";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import type { ExpenseInput } from "../services/transactions";
import { formatInrWhole, paiseToInputValue, todayIso } from "../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";
import { AddExpenseFormValues, addExpenseSchema } from "../validation/transactionSchemas";

type Props = AppStackScreenProps<"AddExpense">;

/** Creates an expense, or edits and deletes one the list opened for editing. */
export function AddExpenseScreen({ navigation, route }: Props) {
  const editing = route.params?.transaction;
  const { createExpense, updateExpense, removeExpense } = useMoneyMutations();
  const { deleting, error: deleteError, confirmDelete } = useDeleteWithConfirm(() =>
    navigation.goBack(),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const errorMessage = formError ?? deleteError;

  const { control, handleSubmit, setValue, formState } = useForm<AddExpenseFormValues>({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: {
      amount: editing ? paiseToInputValue(editing.amountPaise) : "",
      description: editing?.note ?? "",
      category: editing && isExpenseCategory(editing.category) ? editing.category : "Other",
      date: editing?.occurredOn ?? todayIso(),
    },
  });

  const selectedCategory = useWatch({ control, name: "category" });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const input: ExpenseInput = {
      amount: Number(values.amount),
      category: values.category,
      date: values.date,
      description: values.description.trim(),
    };
    try {
      if (editing) await updateExpense(editing.id, input);
      else await createExpense(input);
      navigation.goBack();
    } catch (cause: unknown) {
      setFormError(readErrorMessage(cause));
    }
  });

  const confirmExpenseDelete = () => {
    if (!editing) return;
    confirmDelete(
      "Delete expense?",
      `This removes ${formatInrWhole(editing.amountPaise)} from your records.`,
      () => removeExpense(editing.id),
    );
  };

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <FormActions
          saveLabel={editing ? "Save changes" : "Save expense"}
          saving={formState.isSubmitting}
          onSave={onSubmit}
          onDelete={editing ? confirmExpenseDelete : undefined}
          deleting={deleting}
        />
      }
    >
      <BlueHeader title={editing ? "Edit expense" : "Add expense"} onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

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

        <Controller
          control={control}
          name="date"
          render={({ field, fieldState }) => (
            <View style={styles.dateField}>
              <Input
                label="Date"
                placeholder="YYYY-MM-DD"
                value={field.value}
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                ref={field.ref}
                error={fieldState.error?.message}
                autoCapitalize="none"
              />
              <Text style={styles.hint}>For example 2026-12-16</Text>
            </View>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <Input
              label="Description"
              placeholder="What was it for?"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
            />
          )}
        />

        <CategoryPicker
          value={selectedCategory}
          error={formState.errors.category?.message}
          onChange={(category) => setValue("category", category, { shouldValidate: true })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  dateField: { gap: spacing.xs },
  hint: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});
