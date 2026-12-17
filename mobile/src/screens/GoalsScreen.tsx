import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { GoalRow } from "../components/goals/GoalRow";
import { Screen } from "../components/Screen";
import { Skeleton } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { useDataVersion } from "../hooks/data-version-context";
import { AppStackScreenProps } from "../navigation/types";
import { fetchGoals } from "../services/goals";
import { colors, spacing, touchTarget } from "../theme/theme";

type Props = AppStackScreenProps<"Goals">;

/** Every savings goal, fresh from the API, with an add action in the header. */
export function GoalsScreen({ navigation }: Props) {
  const { version } = useDataVersion();
  const { data: goals, loading, error, reload } = useAsync(fetchGoals, [version]);

  const openGoal = (goalId: string) => navigation.navigate("GoalDetail", { goalId });

  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader
        title="Savings goals"
        onBack={() => navigation.goBack()}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create a goal"
            onPress={() => navigation.navigate("GoalForm")}
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={26} color={colors.textOnPrimary} />
          </Pressable>
        }
      />

      <View style={styles.content}>
        {error ? (
          <ErrorState
            title="Couldn't load goals"
            message={error}
            actionLabel="Try again"
            onAction={reload}
          />
        ) : null}

        {!error && loading ? (
          [0, 1, 2].map((row) => <Skeleton key={row} height={104} />)
        ) : null}

        {!error && !loading && goals?.length === 0 ? (
          <EmptyState
            icon="flag-outline"
            title="No goals yet"
            message="Name what you're saving for and Nemo will track every contribution."
            actionLabel="Create a goal"
            onAction={() => navigation.navigate("GoalForm")}
          />
        ) : null}

        {!error && !loading && goals?.length ? (
          goals.map((goal) => <GoalRow key={goal.id} goal={goal} onPress={() => openGoal(goal.id)} />)
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  add: { alignItems: "center", justifyContent: "center", width: touchTarget, height: touchTarget },
  pressed: { opacity: 0.6 },
});
