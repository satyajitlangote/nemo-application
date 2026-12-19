import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BudgetView } from "../services/budgets";
import type { GoalDto } from "../services/goals";
import type { IncomeSourceDto } from "../services/incomeSources";
import type { TransactionDto } from "../services/transactions";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Money: undefined;
  Nemo: undefined;
  Budgets: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Statistics: undefined;
  /** The list passes the row it wants edited; the button adds a new one. */
  AddExpense: { transaction?: TransactionDto } | undefined;
  /** Same shape: edit the tapped source, or add one when params are absent. */
  IncomeSource: { incomeSource?: IncomeSourceDto } | undefined;
  /** Budgets list: the tapped budget to edit, or none to add one. */
  BudgetForm: { budget?: BudgetView } | undefined;
  Goals: undefined;
  /** One goal's detail, fetched fresh by id. */
  GoalDetail: { goalId: string };
  /** Goal form: the goal to edit, or none to create one. */
  GoalForm: { goal?: GoalDto } | undefined;
  /** PDF bank-statement import: pick a file, review rows, save. */
  StatementImport: undefined;
  /** Settings: view and edit name plus financial information. */
  Profile: undefined;
  /** Settings: prove the current password, then set a new one. */
  Password: undefined;
  /** Settings: what is stored and exactly what reaches Gemini. */
  Privacy: undefined;
  /** Settings: manage or clear the whole chat history. */
  ChatHistory: undefined;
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
