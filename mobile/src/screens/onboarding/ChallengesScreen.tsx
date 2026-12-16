import { View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { stepStyles } from "../../components/onboarding/stepStyles";
import { CHALLENGE_OPTIONS } from "../../data/onboardingOptions";
import { reactionForChallenges } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";

export function ChallengesScreen() {
  const { form, errors, updateSection } = useOnboarding();

  return (
    <StepScreen
      step={6}
      title="What gets in the way?"
      section="challenges"
      reaction={reactionForChallenges(form.challenges)}
      continueTo="Statement"
    >
      <View style={stepStyles.card}>
        <ChoiceList
          multi
          options={CHALLENGE_OPTIONS}
          selected={form.challenges.challenges}
          error={errors.challenges}
          onSelect={(values) =>
            updateSection("challenges", (current) => ({ ...current, challenges: values }))
          }
        />
      </View>
    </StepScreen>
  );
}
