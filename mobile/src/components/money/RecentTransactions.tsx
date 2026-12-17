import { StyleSheet, View } from "react-native";
import { toTransactionRowView } from "../../data/transactionView";
import type { TransactionList } from "../../hooks/useTransactionList";
import type { TransactionDto } from "../../services/transactions";
import { spacing } from "../../theme/theme";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { Skeleton } from "../Skeleton";
import { TransactionRow } from "../TransactionRow";

type RecentTransactionsProps = {
  list: TransactionList;
  onEdit: (transaction: TransactionDto) => void;
};

/** The dashboard's short transaction list, with its loading and failure states. */
export function RecentTransactions({ list, onEdit }: RecentTransactionsProps) {
  const { items, loading, error, reload } = list;

  if (error && items.length === 0) {
    return (
      <ErrorState
        title="Couldn't load transactions"
        message={error}
        actionLabel="Try again"
        onAction={reload}
      />
    );
  }

  if (loading && items.length === 0) {
    return (
      <View style={styles.stack}>
        {[0, 1].map((row) => (
          <Skeleton key={row} height={76} />
        ))}
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="receipt-outline"
        title="No transactions yet"
        message="Expenses you add will show up here."
      />
    );
  }

  return (
    <View style={styles.stack}>
      {items.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          {...toTransactionRowView(transaction)}
          onPress={() => onEdit(transaction)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
});
