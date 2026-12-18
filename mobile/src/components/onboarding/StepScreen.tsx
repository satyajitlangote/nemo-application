import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ReactNode } from "react";
import { View } from "react-native";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useStepFlow } from "../../hooks/useStepFlow";
import type { OnboardingParamList } from "../../navigation/types";
import type { SectionKey } from "../../services/onboarding";
import { OnboardingHeader } from "./OnboardingHeader";
import { ReactionBubble } from "./ReactionBubble";
import { StepFooter } from "./StepFooter";
import { VoiceControls } from "./VoiceControls";
import { Screen } from "../Screen";
import { stepStyles } from "./stepStyles";

export const TOTAL_STEPS = 7;

type StepScreenProps = {
  step: number;
  title: string;
  section: SectionKey;
  reaction: string;
  continueTo: keyof OnboardingParamList;
  /** Optional steps offer no Skip. */
  skippable?: boolean;
  children: ReactNode;
};

/** Header + Nemo reaction + step content + wired footer, for every step. */
export function StepScreen({
  step,
  title,
  section,
  reaction,
  continueTo,
  skippable = true,
  children,
}: StepScreenProps) {
  const { saveError } = useOnboarding();
  const { onContinue, onSkip, onBack } = useStepFlow(section, continueTo);
  const navigation = useNavigation<NativeStackNavigationProp<OnboardingParamList>>();

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <StepFooter
          onContinue={onContinue}
          onSkip={skippable ? onSkip : undefined}
          saveError={saveError}
        />
      }
    >
      <OnboardingHeader
        step={step}
        total={TOTAL_STEPS}
        title={title}
        onBack={navigation.canGoBack() ? onBack : undefined}
      />
      <View style={stepStyles.stepContent}>
        <ReactionBubble text={reaction} />
        <VoiceControls />
        {children}
      </View>
    </Screen>
  );
}
