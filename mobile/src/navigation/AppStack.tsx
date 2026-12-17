import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AddExpenseScreen } from "../screens/AddExpenseScreen";
import { IncomeSourceScreen } from "../screens/IncomeSourceScreen";
import { StatisticsScreen } from "../screens/StatisticsScreen";
import { UiKitScreen } from "../screens/UiKitScreen";
import { MainTabs } from "./MainTabs";
import { AppStackParamList } from "./types";

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Statistics" component={StatisticsScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ presentation: "modal" }} />
      <Stack.Screen
        name="IncomeSource"
        component={IncomeSourceScreen}
        options={{ presentation: "modal" }}
      />
      <Stack.Screen name="UiKit" component={UiKitScreen} />
    </Stack.Navigator>
  );
}
