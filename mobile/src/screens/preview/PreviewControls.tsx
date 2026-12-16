import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { EmptyState } from "../../components/EmptyState";
import { ErrorState } from "../../components/ErrorState";
import { InlineError } from "../../components/InlineError";
import { Input } from "../../components/Input";
import { SectionHeader } from "../../components/SectionHeader";
import { Skeleton } from "../../components/Skeleton";
import { spacing } from "../../theme/theme";

/** Buttons, inputs, badges and the loading / empty / error states. */
export function PreviewControls() {
  const [text, setText] = useState("");

  return (
    <View style={styles.section}>
      <SectionHeader title="Button" />
      <View style={styles.stack}>
        <Button label="Primary action" onPress={() => undefined} />
        <Button label="Secondary action" variant="secondary" onPress={() => undefined} />
        <Button label="Danger action" variant="danger" onPress={() => undefined} />
        <Button label="Loading" onPress={() => undefined} loading />
        <Button label="Disabled" onPress={() => undefined} disabled />
      </View>

      <SectionHeader title="Input" />
      <Input
        label="Amount"
        placeholder="0.00"
        value={text}
        onChangeText={setText}
        keyboardType="decimal-pad"
      />
      <Input label="Description" placeholder="With an error" value="" error="This field is required" />

      <SectionHeader title="Badge" />
      <View style={styles.badgeRow}>
        <Badge label="Estimate" tone="estimate" />
        <Badge label="Confirmed" tone="income" />
        <Badge label="Over budget" tone="expense" />
        <Badge label="Neutral" />
      </View>

      <SectionHeader title="Card · Skeleton" />
      <Card>
        <Skeleton height={14} width="60%" />
        <Skeleton height={22} />
        <Skeleton height={12} width="40%" />
      </Card>

      <SectionHeader title="InlineError" />
      <InlineError message="Could not reach the server. Pull to try again." />

      <SectionHeader title="EmptyState" />
      <EmptyState
        icon="receipt-outline"
        title="Nothing here yet"
        message="Transactions you add will appear in this list."
        actionLabel="Add a transaction"
        onAction={() => undefined}
      />

      <SectionHeader title="ErrorState" />
      <ErrorState
        title="That did not load"
        message="Something went wrong on our side."
        actionLabel="Try again"
        onAction={() => undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  stack: { gap: spacing.sm },
  badgeRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
});
