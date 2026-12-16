import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../theme/theme";

type ScreenProps = {
  children: ReactNode;
  /** Set true for forms and long lists so the keyboard never hides the inputs. */
  scroll?: boolean;
  /** Horizontal padding on the scroll content. Off for full-bleed headers. */
  padded?: boolean;
  /** Pinned to the bottom, e.g. a primary action button. */
  footer?: ReactNode;
  /** Floating layer, e.g. the round add button. */
  overlay?: ReactNode;
  edges?: readonly Edge[];
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  footer,
  overlay,
  edges = ["top", "left", "right", "bottom"],
}: ScreenProps) {
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[padded ? styles.padded : null]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.plain}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {content}
        {overlay ? <View style={styles.overlay} pointerEvents="box-none">{overlay}</View> : null}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  plain: { flex: 1 },
  padded: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  overlay: { ...StyleSheet.absoluteFill },
  footer: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
