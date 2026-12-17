import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { FormActions } from "../components/money/FormActions";
import { GoalFields } from "../components/goals/GoalFields";
import { useGoalMutations } from "../hooks/useGoalMutations";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import { paiseToInputValue } from "../theme/format";
import { spacing } from "../theme/theme";
import { GoalFormValues, goalSchema } from "../validation/goalSchemas";

type Props = AppStackScreenProps<"GoalForm">;

/** Blank means "not set": create omits it, edit clears it with null. */
function readOptionalMonth(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/** Creates a goal, or edits an existing one's name, target and plan. */
export function GoalFormScreen({ navigation, route }: Props) {
  const editing = route.params?.goal;
  const { createGoal, updateGoal } = useGoalMutations();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: editing?.name ?? "",
      target: editing ? paiseToInputValue(editing.targetPaise) : "",
      targetMonth: editing?.targetMonth ?? "",
      monthly:
        editing?.monthlyPaise == null ? "" : paiseToInputValue(editing.monthlyPaise),
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const name = values.name.trim();
    const target = Number(values.target);
    const targetMonth = readOptionalMonth(values.targetMonth);
    const monthly = readOptionalMonth(values.monthly);
    try {
      if (editing) {
        const plan = monthly === null ? null : Number(monthly);
        await updateGoal(editing.id, { name, target, targetMonth, monthly: plan });
      } else {
        await createGoal({
          name,
          target,
          ...(targetMonth ? { targetMonth } : {}),
          ...(monthly ? { monthly: Number(monthly) } : {}),
        });
      }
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
          saveLabel={editing ? "Save changes" : "Save goal"}
          saving={formState.isSubmitting}
          onSave={onSubmit}
        />
      }
    >
      <BlueHeader title={editing ? "Edit goal" : "New goal"} onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {formError ? <InlineError message={formError} /> : null}
        <GoalFields control={control} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
});
