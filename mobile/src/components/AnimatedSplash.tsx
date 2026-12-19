import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
// import { LinearGradient } from "expo-linear-gradient";
import { LinearGradient } from "expo-linear-gradient";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

/** Shown while fonts load and the stored session is checked on launch. */
export function AnimatedSplash() {
  const markScale = useSharedValue(0.6);
  const markOpacity = useSharedValue(0);
  const wordmarkOpacity = useSharedValue(0);
  const wordmarkShift = useSharedValue(16);
  const taglineOpacity = useSharedValue(0);
  const barProgress = useSharedValue(0.25);

  useEffect(() => {
    markOpacity.value = withTiming(1, { duration: 420 });
    markScale.value = withSequence(
      withTiming(1.08, { duration: 420, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 260 }),
    );
    wordmarkOpacity.value = withDelay(320, withTiming(1, { duration: 380 }));
    wordmarkShift.value = withDelay(320, withTiming(0, { duration: 380, easing: Easing.out(Easing.cubic) }));
    taglineOpacity.value = withDelay(620, withTiming(1, { duration: 380 }));
    barProgress.value = withDelay(
      400,
      withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true),
    );
  }, [markOpacity, markScale, wordmarkOpacity, wordmarkShift, taglineOpacity, barProgress]);

  const markStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{ scale: markScale.value }],
  }));
  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: wordmarkOpacity.value,
    transform: [{ translateY: wordmarkShift.value }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.value }));
  const barStyle = useAnimatedStyle(() => ({ width: `${barProgress.value * 100}%` }));

  return (
    <LinearGradient colors={["#3B7BFF", colors.primaryDark]} style={styles.screen}>
      <Animated.View style={[styles.mark, markStyle]}>
        <Ionicons name="sparkles" size={44} color={colors.primary} />
      </Animated.View>

      <Animated.Text style={[styles.wordmark, wordmarkStyle]}>Nemo</Animated.Text>
      <Animated.Text style={[styles.tagline, taglineStyle]}>Your money, in plain English</Animated.Text>

      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle]} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  mark: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
    ...shadows.soft,
  },
  wordmark: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.display,
    color: colors.textOnPrimary,
    letterSpacing: 1,
  },
  tagline: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.85,
  },
  track: {
    position: "absolute",
    bottom: 72,
    width: 160,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.textOnPrimary },
});
