import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { CategoryPicker } from "../components/money/CategoryPicker";
import { Input } from "../components/Input";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { FormActions } from "../components/money/FormActions";
import { isExpenseCategory, type ExpenseCategory } from "../constants/categories";
import { useDeleteWithConfirm } from "../hooks/useDeleteWithConfirm";
import { useMoneyMutations } from "../hooks/useMoneyMutations";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import { paiseToInputValue } from "../theme/format";
import { spacing } from "../theme/theme";
import { BudgetFormValues, budgetSchema } from "../validation/budgetSchemas";

type Props = AppStackScreenProps<"BudgetForm">;

/** The category picked by the form: the edited row's, else the safe default. */
function initialCategory(category: string | undefined): ExpenseCategory {
  if (category && isExpenseCategory(category)) return category;
  return "Other";
}

/** Adds a category budget for this month, or edits and deletes an existing one. */
export function BudgetFormScreen({ navigation, route }: Props) {
  const editing = route.params?.budget;
  const { createBudget, updateBudget, removeBudget } = useMoneyMutations();
  const { deleting, error: deleteError, confirmDelete } = useDeleteWithConfirm(() =>
    navigation.goBack(),
  );
  const [formError, setFormError] = useState<string | null>(null);
  const errorMessage = formError ?? deleteError;

  const { control, handleSubmit, formState } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: initialCategory(editing?.category),
      limit: editing ? paiseToInputValue(editing.limitPaise) : "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const input = { category: values.category, limit: Number(values.limit) };
    try {
      if (editing) await updateBudget(editing.id, input);
      else await createBudget(input);
      navigation.goBack();
    } catch (cause: unknown) {
      setFormError(readErrorMessage(cause));
    }
  });

  const confirmBudgetDelete = () => {
    if (!editing) return;
    confirmDelete(
      "Delete budget?",
      `This removes the ${editing.category} limit for this month.`,
      () => removeBudget(editing.id),
    );
  };

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <FormActions
          saveLabel={editing ? "Save changes" : "Save budget"}
          saving={formState.isSubmitting}
          onSave={onSubmit}
          onDelete={editing ? confirmBudgetDelete : undefined}
          deleting={deleting}
        />
      }
    >
      <BlueHeader
        title={editing ? "Edit budget" : "Add budget"}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <Controller
          control={control}
          name="category"
          render={({ field, fieldState }) => (
            <CategoryPicker
              value={field.value}
              error={fieldState.error?.message}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="limit"
          render={({ field, fieldState }) => (
            <Input
              label="Monthly limit"
              placeholder="0"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              ref={field.ref}
              error={fieldState.error?.message}
              keyboardType="decimal-pad"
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
