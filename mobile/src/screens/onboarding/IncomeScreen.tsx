import { Text, View } from "react-native";
import { ChoiceList } from "../../components/onboarding/ChoiceList";
import { StepScreen } from "../../components/onboarding/StepScreen";
import { TextField } from "../../components/onboarding/TextField";
import { stepStyles } from "../../components/onboarding/stepStyles";
import {
  INCOME_SOURCE_OPTIONS,
  PAY_FREQUENCY_OPTIONS,
  PERIOD_OPTIONS,
} from "../../data/onboardingOptions";
import { reactionForIncome } from "../../data/onboardingReactions";
import { useOnboarding } from "../../hooks/onboarding-context";

export function IncomeScreen() {
  const { form, errors, updateSection } = useOnboarding();
  const income = form.income;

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
          onChangeText={(text) => updateSection("income", (current) => ({ ...current, amount: text }))}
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
              updateSection("income", (current) => ({ ...current, primarySource: values[0] ?? null }))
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
              updateSection("income", (current) => ({ ...current, payFrequency: values[0] ?? null }))
            }
          />
        </View>
      </View>
    </StepScreen>
  );
}
