import { StyleSheet, View } from "react-native";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { Button } from "../../components/Button";
import { StatementFlow } from "../../components/statement/StatementFlow";
import { useStatementImport } from "../../hooks/useStatementImport";
import { STATEMENT_REACTION } from "../../data/onboardingReactions";
import { spacing } from "../../theme/theme";

/** Optional final step: import a PDF statement, or continue without one. */
export function StatementScreen() {
  const imp = useStatementImport();
  const reviewing = imp.phase === "review" || imp.phase === "saving";

  return (
    <StepScreen
      step={7}
      title="Bank statement (optional)"
      section="statement"
      reaction={STATEMENT_REACTION}
      continueTo="Review"
      skippable={false}
    >
      <StatementFlow imp={imp} />
      {reviewing ? (
        <View style={styles.saveRow}>
          <Button
            label={
              imp.rows.length === 0 ? "Save transactions" : `Save ${imp.rows.length} transactions`
            }
            onPress={imp.save}
            loading={imp.phase === "saving"}
            disabled={imp.rows.length === 0}
          />
        </View>
      ) : null}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  saveRow: {
    marginTop: spacing.md,
  },
});
