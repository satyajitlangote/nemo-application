import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "../Button";
import { Input } from "../Input";
import { InlineError } from "../InlineError";
import { SectionHeader } from "../SectionHeader";
import { readErrorMessage } from "../../services/api";
import { spacing } from "../../theme/theme";

type AddContributionFormProps = {
  /** Adds the rupee amount and resolves once the API accepted it. */
  onAdd: (amount: number) => Promise<void>;
};

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

/** Inline "put money aside" box shown on a goal's detail screen. */
export function AddContributionForm({ onAdd }: AddContributionFormProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const submit = async () => {
    const value = amount.trim();
    if (!AMOUNT_PATTERN.test(value)) {
      setError("Enter an amount like 5000");
      return;
    }
    setError(null);
    setAdding(true);
    try {
      await onAdd(Number(value));
      setAmount("");
    } catch (cause: unknown) {
      setError(readErrorMessage(cause));
    } finally {
      setAdding(false);
    }
  };

  return (
    <View style={styles.card}>
      <SectionHeader title="Add a contribution" />
      {error ? <InlineError message={error} /> : null}
      <Input
        label="Amount"
        placeholder="0"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
      />
      <Button label="Add money" onPress={() => void submit()} loading={adding} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
});
