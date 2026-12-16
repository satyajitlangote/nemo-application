import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback } from "react";
import type { OnboardingParamList } from "../navigation/types";
import type { SectionKey } from "../services/onboarding";
import { useOnboarding } from "./onboarding-context";

/** Back / Skip / Continue behaviour shared by every onboarding step. */
export function useStepFlow(section: SectionKey, continueTo: keyof OnboardingParamList) {
  const navigation = useNavigation<NativeStackNavigationProp<OnboardingParamList>>();
  const { persist, validateSection, reviewing } = useOnboarding();

  // Revisited from the review screen: one edit round-trip, then straight back.
  const moveOn = useCallback(() => {
    if (reviewing && navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate(continueTo);
  }, [reviewing, navigation, continueTo]);

  const onContinue = useCallback(async () => {
    if (!validateSection(section)) return;
    if (await persist(section, true)) moveOn();
  }, [validateSection, persist, section, moveOn]);

  const onSkip = useCallback(async () => {
    if (await persist(section, false)) moveOn();
  }, [persist, section, moveOn]);

  // Saves whatever is typed so far, keeping the section's completion status.
  const onBack = useCallback(async () => {
    await persist(section);
    if (navigation.canGoBack()) navigation.goBack();
  }, [persist, section, navigation]);

  return { onContinue, onSkip, onBack };
}
