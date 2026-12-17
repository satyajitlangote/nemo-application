import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { StatementFlow } from "../components/statement/StatementFlow";
import { useStatementImport } from "../hooks/useStatementImport";
import { AppStackScreenProps } from "../navigation/types";
import { spacing } from "../theme/theme";

type Props = AppStackScreenProps<"StatementImport">;

/** The Money tab's PDF import: pick, review the rows, save into the ledger. */
export function StatementImportScreen({ navigation }: Props) {
  const imp = useStatementImport();
  const reviewing = imp.phase === "review" || imp.phase === "saving";

  const footer = reviewing ? (
    <Button
      label={imp.rows.length === 0 ? "Save transactions" : `Save ${imp.rows.length} transactions`}
      onPress={imp.save}
      loading={imp.phase === "saving"}
      disabled={imp.rows.length === 0}
    />
  ) : null;

  return (
    <Screen scroll padded={false} footer={footer}>
      <BlueHeader
        title="Import statement"
        amountLabel="PDF in, reviewed rows out"
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      />

      <View style={styles.content}>
        <StatementFlow imp={imp} onDone={() => navigation.goBack()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
});
