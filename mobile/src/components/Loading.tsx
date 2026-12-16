import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fontWeights, spacing } from "../theme/theme";

type LoadingProps = {
  message?: string;
};

export function Loading({ message = "Loading…" }: LoadingProps) {
  return (
    <View style={styles.wrapper}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  message: { fontSize: fontSizes.sm, color: colors.textMuted, fontWeight: fontWeights.medium },
});
