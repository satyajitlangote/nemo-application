import { MoneyFieldList } from "../../components/onboarding/MoneyFieldList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { reactionForFinancial } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import type { VoiceQuestion } from "../../services/voice";
import type { FinancialForm } from "../../validation/onboardingSchemas";

const FINANCIAL_FIELDS: { key: keyof FinancialForm; label: string; prompt: string }[] = [
  {
    key: "currentSavings",
    label: "Current savings",
    prompt: "How much do you have saved right now?",
  },
  { key: "existingDebt", label: "Existing debt", prompt: "How much debt do you have right now?" },
  {
    key: "monthlyRepayment",
    label: "Monthly debt repayment",
    prompt: "How much do you repay towards debt each month?",
  },
  {
    key: "otherCommitments",
    label: "Other monthly commitments",
    prompt: "How much do you commit to other things each month?",
  },
];

const FINANCIAL_KEYS = FINANCIAL_FIELDS.map((entry) => entry.key);

export function FinancialScreen() {
  const { form, errors, updateSection } = useOnboarding();

  const questions: VoiceQuestion[] = FINANCIAL_FIELDS.map((entry) => ({
    section: "financial",
    field: entry.key,
    kind: "money",
    prompt: entry.prompt,
    options: [],
  }));

  const applyAnswer: ApplyAnswer = (field, answer) => {
    if (typeof answer !== "string") return;
    const key = FINANCIAL_KEYS.find((financialKey) => financialKey === field);
    if (!key) return;
    updateSection("financial", (current) => ({ ...current, [key]: answer }));
  };

  useVoiceQuestions("financial", questions, applyAnswer);

  return (
    <StepScreen
      step={4}
      title="Savings & debt"
      section="financial"
      reaction={reactionForFinancial(form.financial)}
      continueTo="Goals"
    >
      <MoneyFieldList
        fields={FINANCIAL_FIELDS}
        values={form.financial}
        errors={errors}
        onChange={(key, text) =>
          updateSection("financial", (current) => ({ ...current, [key]: text }))
        }
      />
    </StepScreen>
  );
}
