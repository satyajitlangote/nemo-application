import { MoneyFieldList } from "../../components/onboarding/MoneyFieldList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { reactionForFinancial } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";
import type { FinancialForm } from "../../validation/onboardingSchemas";

const FINANCIAL_FIELDS: { key: keyof FinancialForm; label: string }[] = [
  { key: "currentSavings", label: "Current savings" },
  { key: "existingDebt", label: "Existing debt" },
  { key: "monthlyRepayment", label: "Monthly debt repayment" },
  { key: "otherCommitments", label: "Other monthly commitments" },
];

export function FinancialScreen() {
  const { form, errors, updateSection } = useOnboarding();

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
