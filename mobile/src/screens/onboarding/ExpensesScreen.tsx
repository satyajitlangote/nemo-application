import { MoneyFieldList } from "../../components/onboarding/MoneyFieldList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { reactionForExpenses } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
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

export function ExpensesScreen() {
  const { form, errors, updateSection } = useOnboarding();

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
