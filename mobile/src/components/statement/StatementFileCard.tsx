import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Button } from "../Button";

type StatementFileCardProps = {
  name: string;
  size: number;
  /** Pages the server found; null until the inspection answers. */
  pageCount: number | null;
  /** Inspection or parsing in flight: buttons wait instead of double-firing. */
  busy: boolean;
  onRead: () => void;
  onRemove: () => void;
};

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function pageCountLabel(pageCount: number | null): string {
  if (pageCount === null) return "Checking pages…";
  if (pageCount === 1) return "1 page";
  return `${pageCount} pages`;
}

/** The chosen file with its server-checked page count, before parsing. */
export function StatementFileCard({
  name,
  size,
  pageCount,
  busy,
  onRead,
  onRemove,
}: StatementFileCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.iconCircle}>
          <Ionicons name="document-text-outline" size={22} color={colors.primary} />
        </View>
        <View style={styles.meta}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.sub}>
            {formatFileSize(size)} · {pageCountLabel(pageCount)}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button label="Remove" variant="secondary" onPress={onRemove} disabled={busy} />
        </View>
        <View style={styles.action}>
          <Button label="Read transactions" onPress={onRead} loading={busy} disabled={busy} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  sub: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
