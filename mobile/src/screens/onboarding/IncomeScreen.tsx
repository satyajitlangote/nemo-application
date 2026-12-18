import { Text, View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { TextField } from "../../components/onboarding/TextField";
import { stepStyles } from "../../components/onboarding/stepStyles";
import {
  INCOME_SOURCE_OPTIONS,
  PAY_FREQUENCY_OPTIONS,
  PERIOD_OPTIONS,
  INCOME_SOURCES,
  PAY_FREQUENCIES,
  PERIODS,
} from "../../data/onboardingOptions";
import { reactionForIncome } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import { asEnumList, asEnumValue, type VoiceQuestion } from "../../services/voice";
import type { IncomeForm } from "../../validation/onboardingSchemas";

/** One question for this step; the section is always the income step. */
function incomeQuestion(
  field: string,
  kind: VoiceQuestion["kind"],
  prompt: string,
  options: VoiceQuestion["options"] = [],
): VoiceQuestion {
  return { section: "income", field, kind, prompt, options };
}

const INCOME_QUESTIONS: VoiceQuestion[] = [
  incomeQuestion("amount", "money", "How much do you earn?"),
  incomeQuestion("period", "choice", "Is that amount monthly or annual?", PERIOD_OPTIONS),
  incomeQuestion(
    "primarySource",
    "choice",
    "What is the main source of that income?",
    INCOME_SOURCE_OPTIONS,
  ),
  incomeQuestion(
    "additionalSources",
    "multi",
    "Any other sources of income? Say none if that is all.",
    INCOME_SOURCE_OPTIONS,
  ),
  incomeQuestion("payFrequency", "choice", "How often are you paid?", PAY_FREQUENCY_OPTIONS),
];

export function IncomeScreen() {
  const { form, errors, updateSection } = useOnboarding();
  const income = form.income;

  const applyAnswer: ApplyAnswer = (field, answer) => {
    const patch: Partial<IncomeForm> = {};
    if (field === "amount" && typeof answer === "string") patch.amount = answer;
    if (field === "period") patch.period = asEnumValue(String(answer), PERIODS);
    if (field === "primarySource") {
      patch.primarySource = asEnumValue(String(answer), INCOME_SOURCES);
    }
    if (field === "additionalSources") {
      patch.additionalSources = asEnumList(answer, INCOME_SOURCES);
    }
    if (field === "payFrequency") patch.payFrequency = asEnumValue(String(answer), PAY_FREQUENCIES);
    updateSection("income", (current) => ({ ...current, ...patch }));
  };

  useVoiceQuestions("income", INCOME_QUESTIONS, applyAnswer);

  return (
    <StepScreen
      step={2}
      title="Your income"
      section="income"
      reaction={reactionForIncome(income)}
      continueTo="Expenses"
    >
      <View style={stepStyles.card}>
        <TextField
          label="How much do you earn?"
          placeholder="e.g. 45000"
          value={income.amount}
          error={errors.amount}
          keyboardType="decimal-pad"
          hint="Leave blank if you're not sure."
          onChangeText={(text) =>
            updateSection("income", (current) => ({ ...current, amount: text }))
          }
        />

        <View>
          <Text style={stepStyles.fieldLabel}>That amount is</Text>
          <ChoiceList
            options={PERIOD_OPTIONS}
            selected={income.period ? [income.period] : []}
            error={errors.period}
            onSelect={(values) =>
              updateSection("income", (current) => ({ ...current, period: values[0] ?? null }))
            }
          />
        </View>

        <View>
          <Text style={stepStyles.fieldLabel}>Main source</Text>
          <ChoiceList
            options={INCOME_SOURCE_OPTIONS}
            selected={income.primarySource ? [income.primarySource] : []}
            error={errors.primarySource}
            onSelect={(values) =>
              updateSection("income", (current) => ({
                ...current,
                primarySource: values[0] ?? null,
              }))
            }
          />
        </View>

        <View>
          <Text style={stepStyles.fieldLabel}>Any other sources? (optional)</Text>
          <ChoiceList
            multi
            options={INCOME_SOURCE_OPTIONS}
            selected={income.additionalSources}
            onSelect={(values) =>
              updateSection("income", (current) => ({ ...current, additionalSources: values }))
            }
          />
        </View>

        <View>
          <Text style={stepStyles.fieldLabel}>How often are you paid?</Text>
          <ChoiceList
            options={PAY_FREQUENCY_OPTIONS}
            selected={income.payFrequency ? [income.payFrequency] : []}
            error={errors.payFrequency}
            onSelect={(values) =>
              updateSection("income", (current) => ({
                ...current,
                payFrequency: values[0] ?? null,
              }))
            }
          />
        </View>
      </View>
    </StepScreen>
  );
}
