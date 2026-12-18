import { Text, View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { TextField } from "../../components/onboarding/TextField";
import { stepStyles } from "../../components/onboarding/stepStyles";
import {
  AGE_RANGE_OPTIONS,
  EMPLOYMENT_OPTIONS,
  AGE_RANGES,
  EMPLOYMENT_STATUSES,
  type EmploymentStatus,
} from "../../data/onboardingOptions";
import { reactionForPersonal } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import { asEnumValue, type VoiceQuestion } from "../../services/voice";

// Occupation only matters when there is a job to occupy it.
const WORKING_STATUSES: EmploymentStatus[] = ["EMPLOYED", "SELF_EMPLOYED"];

const OCCUPATION_QUESTION: VoiceQuestion = {
  section: "personal",
  field: "occupation",
  kind: "text",
  prompt: "What do you do for work?",
  options: [],
};

export function PersonalScreen() {
  const { form, errors, updateSection } = useOnboarding();
  const personal = form.personal;
  const showsOccupation =
    personal.employmentStatus !== null && WORKING_STATUSES.includes(personal.employmentStatus);

  const questions: VoiceQuestion[] = [
    { section: "personal", field: "name", kind: "text", prompt: "What is your name?", options: [] },
    {
      section: "personal",
      field: "ageRange",
      kind: "choice",
      prompt: "How old are you?",
      options: AGE_RANGE_OPTIONS,
    },
    {
      section: "personal",
      field: "employmentStatus",
      kind: "choice",
      prompt: "What is your employment status?",
      options: EMPLOYMENT_OPTIONS,
    },
    ...(showsOccupation ? [OCCUPATION_QUESTION] : []),
  ];

  const applyAnswer: ApplyAnswer = (field, answer) => {
    updateSection("personal", (current) => {
      if (field === "name" && typeof answer === "string") return { ...current, name: answer };
      if (field === "ageRange")
        return { ...current, ageRange: asEnumValue(String(answer), AGE_RANGES) };
      if (field === "employmentStatus") {
        return { ...current, employmentStatus: asEnumValue(String(answer), EMPLOYMENT_STATUSES) };
      }
      if (field === "occupation" && typeof answer === "string") {
        return { ...current, occupation: answer };
      }
      return current;
    });
  };

  useVoiceQuestions("personal", questions, applyAnswer);

  return (
    <StepScreen
      step={1}
      title="About you"
      section="personal"
      reaction={reactionForPersonal(personal)}
      continueTo="Income"
    >
      <View style={stepStyles.card}>
        <TextField
          label="Your name"
          placeholder="e.g. Asha Rao"
          value={personal.name}
          error={errors.name}
          autoCapitalize="words"
          onChangeText={(text) =>
            updateSection("personal", (current) => ({ ...current, name: text }))
          }
        />

        <View>
          <Text style={stepStyles.fieldLabel}>Age range</Text>
          <ChoiceList
            options={AGE_RANGE_OPTIONS}
            selected={personal.ageRange ? [personal.ageRange] : []}
            error={errors.ageRange}
            onSelect={(values) =>
              updateSection("personal", (current) => ({ ...current, ageRange: values[0] ?? null }))
            }
          />
        </View>

        <View>
          <Text style={stepStyles.fieldLabel}>Employment status</Text>
          <ChoiceList
            options={EMPLOYMENT_OPTIONS}
            selected={personal.employmentStatus ? [personal.employmentStatus] : []}
            error={errors.employmentStatus}
            onSelect={(values) =>
              updateSection("personal", (current) => ({
                ...current,
                employmentStatus: values[0] ?? null,
              }))
            }
          />
        </View>

        {showsOccupation ? (
          <TextField
            label="Occupation"
            placeholder="e.g. Designer"
            value={personal.occupation}
            error={errors.occupation}
            onChangeText={(text) =>
              updateSection("personal", (current) => ({ ...current, occupation: text }))
            }
          />
        ) : null}
      </View>
    </StepScreen>
  );
}
