import { View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { stepStyles } from "../../components/onboarding/stepStyles";
import { GOALS, GOAL_OPTIONS } from "../../data/onboardingOptions";
import { reactionForGoals } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import { asEnumList, type VoiceQuestion } from "../../services/voice";

const GOALS_QUESTION: VoiceQuestion = {
  section: "goals",
  field: "goals",
  kind: "multi",
  prompt: "What are you working towards? Say none if you have none.",
  options: GOAL_OPTIONS,
};

export function GoalsScreen() {
  const { form, errors, updateSection } = useOnboarding();

  const questions: VoiceQuestion[] = [GOALS_QUESTION];

  const applyAnswer: ApplyAnswer = (field, answer) => {
    if (field !== "goals") return;
    updateSection("goals", (current) => ({ ...current, goals: asEnumList(answer, GOALS) }));
  };

  useVoiceQuestions("goals", questions, applyAnswer);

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
          onSelect={(values) =>
            updateSection("goals", (current) => ({ ...current, goals: values }))
          }
        />
      </View>
    </StepScreen>
  );
}
