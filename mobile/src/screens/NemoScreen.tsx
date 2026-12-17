import { StyleSheet, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { EmptyState } from "../components/EmptyState";
import { Screen } from "../components/Screen";
import { colors, spacing } from "../theme/theme";

/** The centre tab: where the assistant lives once Gemini is wired in. */
export function NemoScreen() {
  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader title="Nemo" amountLabel="Ask anything about your money" />

      <View style={styles.content}>
        <EmptyState
          icon="sparkles"
          title="The assistant is not ready yet"
          message="Nemo will explain the numbers we show you. It never invents amounts of its own."
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxxl,
    backgroundColor: colors.background,
  },
});
