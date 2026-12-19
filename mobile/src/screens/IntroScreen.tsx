import { useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import { LinearGradient } from "expo-linear-gradient";
import { LinearGradient } from "expo-linear-gradient";
import { Button } from "../components/Button";
import { SlideArt } from "../components/onboarding/SlideArt";
import { INTRO_SLIDES } from "../data/introSlides";
import { useAuth } from "../hooks/useAuth";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../theme/theme";

const FALLBACK_PAGER_HEIGHT = 420;

/** Three swipeable intro slides, shown once before the sign-in screens. */
export function IntroScreen() {
  const { completeIntro } = useAuth();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const [pagerHeight, setPagerHeight] = useState(FALLBACK_PAGER_HEIGHT);

  const isLast = index === INTRO_SLIDES.length - 1;

  const goTo = (next: number) => {
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next >= 0 && next < INTRO_SLIDES.length) setIndex(next);
  };

  const handleAdvance = () => {
    if (isLast) void completeIntro();
    else goTo(index + 1);
  };

  return (
    <LinearGradient colors={["#3B7BFF", colors.primaryDark]} style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <Text style={styles.brand}>Nemo</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip introduction"
            onPress={() => void completeIntro()}
            style={styles.skip}
            hitSlop={8}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleMomentumEnd}
          onLayout={(event) => setPagerHeight(event.nativeEvent.layout.height)}
          contentContainerStyle={{ width: width * INTRO_SLIDES.length }}
        >
          {INTRO_SLIDES.map((slide) => (
            <View key={slide.variant} style={[styles.slide, { width, height: pagerHeight }]}>
              <SlideArt variant={slide.variant} />
              <View style={styles.copy}>
                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.body}>{slide.body}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {INTRO_SLIDES.map((slide, position) => (
              <View
                key={slide.variant}
                style={[styles.dot, position === index && styles.dotActive]}
                accessibilityLabel={`Slide ${position + 1} of ${INTRO_SLIDES.length}`}
              />
            ))}
          </View>

          <Button
            label={isLast ? "Get started" : "Next"}
            variant="secondary"
            onPress={handleAdvance}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  safe: { flex: 1 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    minHeight: touchTarget,
  },
  brand: { fontFamily: fontFamilies.bold, fontSize: fontSizes.lg, color: colors.textOnPrimary },
  skip: { minHeight: touchTarget, justifyContent: "center", paddingHorizontal: spacing.sm },
  skipText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.9,
  },
  slide: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  copy: { gap: spacing.sm, alignItems: "center" },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    color: colors.textOnPrimary,
    textAlign: "center",
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.88,
    textAlign: "center",
    lineHeight: 22,
  },
  footer: { gap: spacing.xl, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  dots: { flexDirection: "row", alignSelf: "center", gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.4)" },
  dotActive: { width: 24, backgroundColor: colors.textOnPrimary, borderRadius: radius.pill },
});
