import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AddExpenseScreen } from "../screens/AddExpenseScreen";
import { BudgetFormScreen } from "../screens/BudgetFormScreen";
import { GoalDetailScreen } from "../screens/GoalDetailScreen";
import { GoalFormScreen } from "../screens/GoalFormScreen";
import { GoalsScreen } from "../screens/GoalsScreen";
import { IncomeSourceScreen } from "../screens/IncomeSourceScreen";
import { StatisticsScreen } from "../screens/StatisticsScreen";
import { StatementImportScreen } from "../screens/StatementImportScreen";
import { UiKitScreen } from "../screens/UiKitScreen";
import { MainTabs } from "./MainTabs";
import { AppStackParamList } from "./types";

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Statistics" component={StatisticsScreen} />
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen
        name="IncomeSource"
        component={IncomeSourceScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen
        name="BudgetForm"
        component={BudgetFormScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="Goals" component={GoalsScreen} />
      <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
      <Stack.Screen
        name="GoalForm"
        component={GoalFormScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen
        name="StatementImport"
        component={StatementImportScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="UiKit" component={UiKitScreen} />
    </Stack.Navigator>
  );
}
