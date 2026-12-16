import { useEffect } from "react";
import { DimensionValue, StyleSheet, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { colors, radius } from "../theme/theme";

type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  style?: ViewStyle;
};

/** A pulsing placeholder block shown while real content is loading. */
export function Skeleton({ width = "100%", height = 16, style }: SkeletonProps) {
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[styles.block, { width, height }, animatedStyle, style]} />;
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
  },
});
