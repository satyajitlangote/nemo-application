import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { VoiceProvider } from "../hooks/voice-context";
import { useOnboarding } from "../hooks/onboarding-context";
import { ChallengesScreen } from "../screens/onboarding/ChallengesScreen";
import { ExpensesScreen } from "../screens/onboarding/ExpensesScreen";
import { FinancialScreen } from "../screens/onboarding/FinancialScreen";
import { GoalsScreen } from "../screens/onboarding/GoalsScreen";
import { IncomeScreen } from "../screens/onboarding/IncomeScreen";
import { PersonalScreen } from "../screens/onboarding/PersonalScreen";
import { ReviewScreen } from "../screens/onboarding/ReviewScreen";
import { StatementScreen } from "../screens/onboarding/StatementScreen";
import type { OnboardingParamList } from "./types";

const Stack = createNativeStackNavigator<OnboardingParamList>();

/** The guided flow. Reopened from Settings, it starts on the review screen. */
export function OnboardingStack() {
  const { reviewing } = useOnboarding();

  return (
    <VoiceProvider>
      <Stack.Navigator
        initialRouteName={reviewing ? "Review" : "Personal"}
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        <Stack.Screen name="Personal" component={PersonalScreen} />
        <Stack.Screen name="Income" component={IncomeScreen} />
        <Stack.Screen name="Expenses" component={ExpensesScreen} />
        <Stack.Screen name="Financial" component={FinancialScreen} />
        <Stack.Screen name="Goals" component={GoalsScreen} />
        <Stack.Screen name="Challenges" component={ChallengesScreen} />
        <Stack.Screen name="Statement" component={StatementScreen} />
        <Stack.Screen name="Review" component={ReviewScreen} />
      </Stack.Navigator>
    </VoiceProvider>
  );
}
