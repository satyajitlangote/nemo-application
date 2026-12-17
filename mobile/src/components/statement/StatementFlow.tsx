import { StyleSheet, View } from "react-native";
import type { StatementImport } from "../../hooks/useStatementImport";
import { spacing } from "../../theme/theme";
import { Button } from "../Button";
import { EmptyState } from "../EmptyState";
import { InlineError } from "../InlineError";
import { Skeleton } from "../Skeleton";
import { StatementFileCard } from "./StatementFileCard";
import { StatementPicker } from "./StatementPicker";
import { StatementRowCard } from "./StatementRowCard";
import { StatementTotals } from "./StatementTotals";

type StatementFlowProps = {
  imp: StatementImport;
  /** Shown after a successful save when the caller has somewhere to go. */
  onDone?: () => void;
};

/** Everything between "choose a PDF" and "saved", stage by stage. */
export function StatementFlow({ imp, onDone }: StatementFlowProps) {
  return (
    <View style={styles.stack}>
      {imp.error ? <InlineError message={imp.error} /> : null}
      <FlowStage imp={imp} onDone={onDone} />
    </View>
  );
}

function FlowStage({ imp, onDone }: StatementFlowProps) {
  if (imp.phase === "empty") {
    return (
      <View style={styles.stack}>
        <StatementPicker onPick={imp.pickFile} />
        <EmptyState
          icon="shield-checkmark-outline"
          title="Nothing is uploaded until you choose"
          message="Nemo reads the PDF, shows every row it found, and saves only when you confirm."
        />
      </View>
    );
  }

  if (imp.phase === "ready" || imp.phase === "reading") {
    if (!imp.file) return null;
    return (
      <View style={styles.stack}>
        <StatementFileCard
          name={imp.file.name}
          size={imp.file.size}
          pageCount={imp.pageCount}
          busy={imp.phase === "reading" || imp.pageCount === null}
          onRead={imp.readRows}
          onRemove={imp.clearFile}
        />
        {imp.phase === "reading" ? <Skeleton height={72} /> : null}
      </View>
    );
  }

  if (imp.phase === "saved") {
    return (
      <View style={styles.stack}>
        <EmptyState
          icon="checkmark-circle-outline"
          title={`Saved ${imp.savedCount ?? 0} transactions`}
          message="They are in your Money tab now, ready to edit like any other entry."
        />
        {onDone ? (
          <Button label="Done" onPress={onDone} />
        ) : (
          <Button label="Import another statement" variant="secondary" onPress={imp.clearFile} />
        )}
      </View>
    );
  }

  return <ReviewStage imp={imp} />;
}

function ReviewStage({ imp }: { imp: StatementImport }) {
  return (
    <View style={styles.stack}>
      <StatementTotals totals={imp.totals} />
      <Button label="Choose a different file" variant="secondary" onPress={imp.clearFile} />
      {imp.rows.length === 0 ? (
        <EmptyState
          icon="file-tray-outline"
          title="No rows to review"
          message="This statement had no readable transactions. Try another export."
        />
      ) : (
        imp.rows.map((row, index) => (
          <StatementRowCard
            key={row.id}
            row={row}
            duplicate={imp.duplicates[index] ?? false}
            onChange={(patch) => imp.updateRow(row.id, patch)}
            onRemove={() => imp.removeRow(row.id)}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
});
