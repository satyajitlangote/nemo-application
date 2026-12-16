import { StyleSheet, View } from "react-native";
import { radius, spacing } from "../../theme/theme";
import { ART, type SlideVariant } from "./SlideArtworks";

export type { SlideVariant };

/** Translucent canvas that frames whichever slide illustration is active. */
export function SlideArt({ variant }: { variant: SlideVariant }) {
  const Art = ART[variant];
  return (
    <View style={styles.canvas}>
      <Art />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: 260,
    height: 240,
    borderRadius: radius.header,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
});
