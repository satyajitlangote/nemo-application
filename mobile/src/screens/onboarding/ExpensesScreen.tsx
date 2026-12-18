import { MoneyFieldList } from "../../components/onboarding/MoneyFieldList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { reactionForExpenses } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import { useVoiceQuestions, type ApplyAnswer } from "../../hooks/voice-context";
import type { VoiceQuestion } from "../../services/voice";
import type { ExpensesForm } from "../../validation/onboardingSchemas";

// Every fixed category except Debt Repayment, which the financial step asks.
const EXPENSE_FIELDS: { key: keyof ExpensesForm; label: string }[] = [
  { key: "housing", label: "Housing (rent or EMI)" },
  { key: "groceries", label: "Groceries" },
  { key: "transportation", label: "Transportation" },
  { key: "utilities", label: "Utilities" },
  { key: "shopping", label: "Shopping" },
  { key: "entertainment", label: "Entertainment" },
  { key: "subscriptions", label: "Subscriptions" },
  { key: "healthcare", label: "Healthcare" },
  { key: "other", label: "Other" },
];

const EXPENSE_KEYS = EXPENSE_FIELDS.map((entry) => entry.key);

export function ExpensesScreen() {
  const { form, errors, updateSection } = useOnboarding();

  const questions: VoiceQuestion[] = EXPENSE_FIELDS.map((entry) => ({
    section: "expenses",
    field: entry.key,
    kind: "money",
    prompt: `How much do you spend on ${entry.label} each month?`,
    options: [],
  }));

  const applyAnswer: ApplyAnswer = (field, answer) => {
    if (typeof answer !== "string") return;
    const key = EXPENSE_KEYS.find((expenseKey) => expenseKey === field);
    if (!key) return;
    updateSection("expenses", (current) => ({ ...current, [key]: answer }));
  };

  useVoiceQuestions("expenses", questions, applyAnswer);

  return (
    <StepScreen
      step={3}
      title="Monthly expenses"
      section="expenses"
      reaction={reactionForExpenses(form.expenses)}
      continueTo="Financial"
    >
      <MoneyFieldList
        fields={EXPENSE_FIELDS}
        values={form.expenses}
        errors={errors}
        onChange={(key, text) =>
          updateSection("expenses", (current) => ({ ...current, [key]: text }))
        }
      />
    </StepScreen>
  );
}
