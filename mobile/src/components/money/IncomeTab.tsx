import { StyleSheet, View } from "react-native";
import { fetchIncomeSources, type IncomeSourceDto } from "../../services/incomeSources";
import { useAsync } from "../../hooks/useAsync";
import { useDataVersion } from "../../hooks/data-version-context";
import { spacing } from "../../theme/theme";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { Skeleton } from "../Skeleton";
import { IncomeSourceRow } from "./IncomeSourceRow";

type IncomeTabProps = {
  onAdd: () => void;
  onEdit: (source: IncomeSourceDto) => void;
};

/** The recurring income sources behind the Money screen's Income tab. */
export function IncomeTab({ onAdd, onEdit }: IncomeTabProps) {
  const { version } = useDataVersion();
  const { data, loading, error, reload } = useAsync(() => fetchIncomeSources(), [version]);

  if (error) {
    return (
      <ErrorState
        title="Couldn't load income"
        message={error}
        actionLabel="Try again"
        onAction={reload}
      />
    );
  }

  if (loading) {
    return (
      <View style={styles.stack}>
        {[0, 1].map((row) => (
          <Skeleton key={row} height={76} />
        ))}
      </View>
    );
  }

  const sources = data ?? [];
  if (sources.length === 0) {
    return (
      <EmptyState
        icon="cash-outline"
        title="No income sources yet"
        message="Add your salary or freelance work so the dashboard can estimate your month."
        actionLabel="Add income source"
        onAction={onAdd}
      />
    );
  }

  return (
    <View style={styles.stack}>
      {sources.map((source) => (
        <IncomeSourceRow key={source.id} source={source} onPress={() => onEdit(source)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
});
