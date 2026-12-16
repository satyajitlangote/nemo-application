import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BottomBar } from "../components/BottomBar";
import { AssistantScreen } from "../screens/AssistantScreen";
import { BudgetsScreen } from "../screens/BudgetsScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { MoneyScreen } from "../screens/MoneyScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <BottomBar
          activeName={props.state.routes[props.state.index]?.name ?? ""}
          onSelect={(name) => props.navigation.navigate(name)}
        />
      )}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Money" component={MoneyScreen} />
      <Tab.Screen name="Assistant" component={AssistantScreen} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
