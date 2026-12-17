import { StyleSheet, Text, View } from "react-native";
import { Button } from "../Button";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { InlineError } from "../InlineError";
import { Skeleton } from "../Skeleton";
import { TransactionRow } from "../TransactionRow";
import type { TransactionList } from "../../hooks/useTransactionList";
import { toTransactionRowView } from "../../data/transactionView";
import type { TransactionDto } from "../../services/transactions";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";

type TransactionListBodyProps = {
  list: TransactionList;
  /** True when search or filters are narrowing the list (drives empty copy). */
  filtered: boolean;
  onEdit: (transaction: TransactionDto) => void;
};

/** Loading, error, empty and paged states of the expense list. */
export function TransactionListBody({ list, filtered, onEdit }: TransactionListBodyProps) {
  const { items, total, loading, loadingMore, error, hasMore, loadMore, reload } = list;

  if (error && items.length === 0) {
    return (
      <ErrorState
        title="Couldn't load expenses"
        message={error}
        actionLabel="Try again"
        onAction={reload}
      />
    );
  }

  if (loading && items.length === 0) {
    return (
      <View style={styles.stack}>
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} height={76} />
        ))}
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="receipt-outline"
        title={filtered ? "No expenses match" : "No expenses yet"}
        message={
          filtered
            ? "Try a different search, category or period."
            : "Add one with the round button and it will show up here."
        }
      />
    );
  }

  return (
    <View style={styles.stack}>
      <Text style={styles.count}>
        {total} {total === 1 ? "expense" : "expenses"}
      </Text>

      {items.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          {...toTransactionRowView(transaction)}
          onPress={() => onEdit(transaction)}
        />
      ))}

      {error ? <InlineError message={error} /> : null}

      {hasMore ? (
        <Button
          label="Load more"
          variant="secondary"
          loading={loadingMore}
          onPress={() => void loadMore()}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  count: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});
