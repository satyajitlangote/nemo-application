import { Ionicons } from "@expo/vector-icons";

// Sample data used by the screens until the API modules land. Money is in
// integer paise; the UI formats it as INR.

export type SampleIcon = keyof typeof Ionicons.glyphMap;

export type SampleGoal = {
  id: string;
  name: string;
  icon: SampleIcon;
  color: string;
  targetPaise: number;
  progress: number;
};

export type SampleTransaction = {
  id: string;
  category: string;
  description: string;
  icon: SampleIcon;
  color: string;
  amountPaise: number;
  isIncome: boolean;
};

export type SampleBudget = {
  id: string;
  name: string;
  icon: SampleIcon;
  color: string;
  spentPaise: number;
  limitPaise: number;
  /** Sent by the API: spent / limit, already clamped for display. */
  progress: number;
  /** Sent by the API: limit - spent. */
  remainingPaise: number;
};

export const sampleBalancePaise = 14250000;
export const sampleMonthSpendPaise = 3845000;
export const sampleIncomePaise = 8500000;
export const sampleExpensePaise = 4655000;
export const sampleIncomeCount = 4;
export const sampleExpenseCount = 12;

export const sampleGoals: SampleGoal[] = [
  { id: "g1", name: "Emergency fund", icon: "shield-checkmark", color: "#2866FB", targetPaise: 30000000, progress: 0.65 },
  { id: "g2", name: "New laptop", icon: "laptop", color: "#9B51E0", targetPaise: 9000000, progress: 0.4 },
  { id: "g3", name: "Holiday", icon: "airplane", color: "#00B8D9", targetPaise: 12000000, progress: 0.25 },
  { id: "g4", name: "New bike", icon: "bicycle", color: "#F5A524", targetPaise: 6000000, progress: 0.8 },
];

export const sampleTransactions: SampleTransaction[] = [
  { id: "t1", category: "Salary", description: "Acme Corp monthly pay", icon: "business", color: "#12B76A", amountPaise: 8500000, isIncome: true },
  { id: "t2", category: "Housing", description: "Rent for December", icon: "home", color: "#2866FB", amountPaise: 1800000, isIncome: false },
  { id: "t3", category: "Groceries", description: "Big Bazaar weekly shop", icon: "cart", color: "#12B76A", amountPaise: 234000, isIncome: false },
  { id: "t4", category: "Transportation", description: "Uber ride to office", icon: "car", color: "#F5A524", amountPaise: 42000, isIncome: false },
  { id: "t5", category: "Entertainment", description: "Netflix subscription", icon: "tv", color: "#9B51E0", amountPaise: 64900, isIncome: false },
];

export const sampleBudgets: SampleBudget[] = [
  { id: "b1", name: "Housing", icon: "home", color: "#2866FB", spentPaise: 1800000, limitPaise: 2000000, progress: 0.9, remainingPaise: 200000 },
  { id: "b2", name: "Groceries", icon: "cart", color: "#12B76A", spentPaise: 865000, limitPaise: 1000000, progress: 0.865, remainingPaise: 135000 },
  { id: "b3", name: "Transportation", icon: "car", color: "#F5A524", spentPaise: 320000, limitPaise: 500000, progress: 0.64, remainingPaise: 180000 },
  { id: "b4", name: "Entertainment", icon: "tv", color: "#9B51E0", spentPaise: 240000, limitPaise: 300000, progress: 0.8, remainingPaise: 60000 },
  { id: "b5", name: "Shopping", icon: "bag", color: "#F04438", spentPaise: 410000, limitPaise: 400000, progress: 1.025, remainingPaise: -10000 },
  { id: "b6", name: "Utilities", icon: "flash", color: "#00B8D9", spentPaise: 185000, limitPaise: 250000, progress: 0.74, remainingPaise: 65000 },
];

// Aggregate budget figures, exactly as the API will send them.
export const sampleBudgetSpentPaise = 3820000;
export const sampleBudgetLimitPaise = 4450000;
export const sampleBudgetProgress = 0.858;
export const sampleBudgetRemainingPaise = 630000;

export const sampleSpendLabels = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const sampleSpendValues = [12000, 18500, 15000, 22000, 19500, 31000, 24000, 27500, 26000];
export const sampleTotalSpendingPaise = 19550000;

export const sampleTopCategories = [
  { id: "c1", name: "Housing", icon: "home" as SampleIcon, color: "#2866FB", amountPaise: 1800000 },
  { id: "c2", name: "Groceries", icon: "cart" as SampleIcon, color: "#12B76A", amountPaise: 865000 },
  { id: "c3", name: "Shopping", icon: "bag" as SampleIcon, color: "#F04438", amountPaise: 410000 },
  { id: "c4", name: "Transport", icon: "car" as SampleIcon, color: "#F5A524", amountPaise: 320000 },
];
