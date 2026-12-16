import { Ionicons } from "@expo/vector-icons";
import { ComponentType } from "react";
import { Text, View } from "react-native";
import { ProgressRing } from "../ProgressRing";
import { colors } from "../../theme/theme";
import { slideArtStyles as styles } from "./SlideArtworks.styles";

export type SlideVariant = "overview" | "budgets" | "assistant";

/**
 * Illustrations for the intro slides, drawn from the same primitives as the
 * real screens. Swap these for <Image> once artwork exists in assets/nemo.
 */
export const ART: Record<SlideVariant, ComponentType> = {
  overview: OverviewArt,
  budgets: BudgetsArt,
  assistant: AssistantArt,
};

function OverviewArt() {
  return (
    <View style={styles.stack}>
      <View style={styles.balanceCard}>
        <View style={styles.avatar} />
        <View style={styles.balanceText}>
          <View style={styles.lineShort} />
          <View style={styles.lineAmount} />
        </View>
      </View>

      <View style={styles.statRow}>
        <View style={styles.statCard}>
          <View style={[styles.line, { backgroundColor: colors.income }]} />
          <View style={styles.lineAmountSmall} />
        </View>
        <View style={styles.statCard}>
          <View style={[styles.line, { backgroundColor: colors.expense }]} />
          <View style={styles.lineAmountSmall} />
        </View>
      </View>
    </View>
  );
}

function BudgetsArt() {
  return (
    <View style={styles.stack}>
      <View style={styles.ringCard}>
        <ProgressRing progress={0.68} size={96} strokeWidth={10}>
          <Text style={styles.ringValue}>68%</Text>
        </ProgressRing>
        <View style={styles.ringLegend}>
          <View style={styles.line} />
          <View style={styles.lineShort} />
        </View>
      </View>

      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: "72%", backgroundColor: colors.primary }]} />
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: "41%", backgroundColor: colors.income }]} />
      </View>
    </View>
  );
}

function AssistantArt() {
  return (
    <View style={styles.stack}>
      <View style={[styles.bubble, styles.bubbleIncoming]}>
        <View style={styles.line} />
        <View style={styles.lineShort} />
      </View>

      <View style={[styles.bubble, styles.bubbleOutgoing]}>
        <View style={[styles.line, { backgroundColor: "rgba(255,255,255,0.75)" }]} />
        <View style={[styles.lineShort, { backgroundColor: "rgba(255,255,255,0.5)" }]} />
      </View>

      <View style={styles.sparkRow}>
        <View style={styles.spark}>
          <Ionicons name="sparkles" size={18} color={colors.primary} />
        </View>
        <Text style={styles.sparkLabel}>Nemo</Text>
      </View>
    </View>
  );
}
