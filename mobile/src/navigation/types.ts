import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Money: undefined;
  Assistant: undefined;
  Budgets: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Statistics: undefined;
  AddExpense: undefined;
  UiKit: undefined;
};

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>;

export type OnboardingParamList = {
  Personal: undefined;
  Income: undefined;
  Expenses: undefined;
  Financial: undefined;
  Goals: undefined;
  Challenges: undefined;
  Statement: undefined;
  Review: undefined;
};

/** Lets a tab screen push a screen that lives on the stack above the tabs. */
export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>;

