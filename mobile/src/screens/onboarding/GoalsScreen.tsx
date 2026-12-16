import { View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { stepStyles } from "../../components/onboarding/stepStyles";
import { GOAL_OPTIONS } from "../../data/onboardingOptions";
import { reactionForGoals } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";

export function GoalsScreen() {
  const { form, errors, updateSection } = useOnboarding();

  return (
    <StepScreen
      step={5}
      title="What are you working towards?"
      section="goals"
      reaction={reactionForGoals(form.goals)}
      continueTo="Challenges"
    >
      <View style={stepStyles.card}>
        <ChoiceList
          multi
          options={GOAL_OPTIONS}
          selected={form.goals.goals}
          error={errors.goals}
          onSelect={(values) => updateSection("goals", (current) => ({ ...current, goals: values }))}
        />
      </View>
    </StepScreen>
  );
}
