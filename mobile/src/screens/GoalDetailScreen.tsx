import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { ErrorState } from "../components/ErrorState";
import { FormActions } from "../components/money/FormActions";
import { AddContributionForm } from "../components/goals/AddContributionForm";
import { ContributionList } from "../components/goals/ContributionList";
import { GoalCelebration } from "../components/goals/GoalCelebration";
import { GoalSummaryCard } from "../components/goals/GoalSummaryCard";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { Skeleton } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { useDataVersion } from "../hooks/data-version-context";
import { useDeleteWithConfirm } from "../hooks/useDeleteWithConfirm";
import { useGoalMutations } from "../hooks/useGoalMutations";
import { AppStackScreenProps } from "../navigation/types";
import { fetchGoal, type ContributionDto } from "../services/goals";
import { formatInr } from "../theme/format";
import { spacing } from "../theme/theme";

type Props = AppStackScreenProps<"GoalDetail">;

/** One goal: its figures, contributions, edit/delete, and the celebration. */
export function GoalDetailScreen({ navigation, route }: Props) {
  const { goalId } = route.params;
  const { version } = useDataVersion();
  const { data: goal, loading, error, reload } = useAsync(() => fetchGoal(goalId), [goalId, version]);
  const { addContribution, removeContribution, removeGoal } = useGoalMutations();
  const goalDelete = useDeleteWithConfirm(() => navigation.goBack());
  const contributionDelete = useDeleteWithConfirm(() => undefined);
  const [celebrating, setCelebrating] = useState(false);

  const errorMessage = goalDelete.error ?? contributionDelete.error;

  /** Celebrates only when this contribution is the one that completes it. */
  const handleContribution = async (amount: number) => {
    const wasComplete = goal?.completed ?? false;
    const updated = await addContribution(goalId, { amount });
    if (updated.completed && !wasComplete) setCelebrating(true);
  };

  const confirmContributionRemove = (entry: ContributionDto) => {
    if (!goal) return;
    contributionDelete.confirmDelete(
      "Remove contribution?",
      `This takes ${formatInr(entry.amountPaise)} out of ${goal.name}.`,
      () => removeContribution(entry.id),
    );
  };

  const confirmGoalDelete = () => {
    if (!goal) return;
    goalDelete.confirmDelete(
      "Delete goal?",
      `This removes ${goal.name} and every contribution to it.`,
      () => removeGoal(goalId),
    );
  };

  if (error) {
    return (
      <Screen padded={false} edges={["top", "left", "right"]}>
        <BlueHeader title="Goal" onBack={() => navigation.goBack()} />
        <ErrorState title="Couldn't load this goal" message={error} actionLabel="Try again" onAction={reload} />
      </Screen>
    );
  }

  if (loading || !goal) {
    return (
      <Screen padded={false} edges={["top", "left", "right"]}>
        <BlueHeader title="Goal" onBack={() => navigation.goBack()} />
        <View style={styles.content}>
          <Skeleton height={180} />
          <Skeleton height={120} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      overlay={
        celebrating ? <GoalCelebration goalName={goal.name} onDone={() => setCelebrating(false)} /> : null
      }
      footer={
        celebrating ? undefined : (
          <FormActions
            saveLabel="Edit goal"
            saving={false}
            onSave={() => navigation.navigate("GoalForm", { goal })}
            onDelete={confirmGoalDelete}
            deleting={goalDelete.deleting}
          />
        )
      }
    >
      <BlueHeader title={goal.name} onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        <GoalSummaryCard goal={goal} />
        {goal.completed ? null : <AddContributionForm onAdd={handleContribution} />}
        <ContributionList
          contributions={goal.contributions}
          removing={contributionDelete.deleting}
          onRemove={confirmContributionRemove}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
});
