import { View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { stepStyles } from "../../components/onboarding/stepStyles";
import { CHALLENGES, CHALLENGE_OPTIONS } from "../../data/onboardingOptions";
import { reactionForChallenges } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import { asEnumList, type VoiceQuestion } from "../../services/voice";

const CHALLENGES_QUESTION: VoiceQuestion = {
  section: "challenges",
  field: "challenges",
  kind: "multi",
  prompt: "What gets in the way? Say none if nothing applies.",
  options: CHALLENGE_OPTIONS,
};

export function ChallengesScreen() {
  const { form, errors, updateSection } = useOnboarding();

  const questions: VoiceQuestion[] = [CHALLENGES_QUESTION];

  const applyAnswer: ApplyAnswer = (field, answer) => {
    if (field !== "challenges") return;
    updateSection("challenges", (current) => ({
      ...current,
      challenges: asEnumList(answer, CHALLENGES),
    }));
  };

  useVoiceQuestions("challenges", questions, applyAnswer);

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
