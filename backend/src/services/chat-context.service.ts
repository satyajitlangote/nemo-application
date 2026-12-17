import { currentUtcMonth } from "../lib/month.js";
import { prisma } from "../lib/prisma.js";
import { loadGoals, type GoalContext } from "./ai-context.service.js";
import {
  getMonthSummary,
  listBudgets,
  type BudgetView,
  type MonthSummaryView,
} from "./summary.service.js";
import { listTransactions, type TransactionDto } from "./transaction.service.js";

// Words that describe the question rather than name the thing asked about.
const STOP_WORDS = new Set([
  "about",
  "again",
  "balance",
  "budget",
  "could",
  "every",
  "from",
  "have",
  "help",
  "into",
  "much",
  "month",
  "money",
  "please",
  "really",
  "should",
  "spend",
  "spent",
  "spending",
  "than",
  "that",
  "their",
  "there",
  "these",
  "they",
  "this",
  "those",
  "what",
  "when",
  "where",
  "which",
  "with",
  "would",
  "your",
]);
const MIN_WORD_LENGTH = 4;
const TRANSACTION_LIMIT = 8;

/** Onboarding money figures; null fields mean the user told us nothing. */
export type ChatProfile = {
  monthlyIncomePaise: number | null;
  monthlyExpensePaise: number | null;
  incomeFrequency: string;
};

/** What "can I afford this?" means, decided by the server in whole paise. */
export type AffordCheck = {
  description: string;
  month: string;
  amountPaise: number;
  availablePaise: number;
  afterPaise: number;
  canAfford: boolean;
  availableIsEstimate: boolean;
};

export type ChatContext = {
  month: string;
  profile: ChatProfile | null;
  totals: MonthSummaryView;
  budgets: BudgetView[];
  goals: GoalContext[];
  transactions: TransactionDto[];
};

/** The most specific word in the question that is not just a filler word. */
function searchWord(message: string): string | undefined {
  const words = message.toLowerCase().split(/[^a-z0-9]+/);
  return words.find((word) => word.length >= MIN_WORD_LENGTH && !STOP_WORDS.has(word));
}

/**
 * Transactions matching what the user asked about; when no word fits or the
 * search finds nothing, the latest rows so the answer still quotes real data.
 */
async function loadRelevantTransactions(
  userId: string,
  message: string,
): Promise<TransactionDto[]> {
  const word = searchWord(message);
  const latest = { page: 1, pageSize: TRANSACTION_LIMIT };
  const found = await listTransactions(userId, word ? { ...latest, q: word } : latest);
  if (found.items.length > 0 || !word) return found.items;
  return (await listTransactions(userId, latest)).items;
}

/**
 * Everything the assistant may say about now: profile, this month's totals,
 * budgets, goals and the transactions relevant to the question, read fresh
 * from the database on every turn.
 */
export async function buildChatContext(userId: string, message: string): Promise<ChatContext> {
  const month = currentUtcMonth();
  const [profile, totals, budgets, goals, transactions] = await Promise.all([
    prisma.financialProfile.findFirst({ where: { userId } }),
    getMonthSummary(userId, month),
    listBudgets(userId, month),
    loadGoals(userId),
    loadRelevantTransactions(userId, message),
  ]);

  return {
    month,
    profile: profile
      ? {
          monthlyIncomePaise: profile.monthlyIncomePaise,
          monthlyExpensePaise: profile.monthlyExpensePaise,
          incomeFrequency: profile.incomeFrequency,
        }
      : null,
    totals,
    budgets: budgets.budgets,
    goals,
    transactions,
  };
}

/** Rules-based follow-ups: the questions this month's data can actually answer. */
export function suggestQuestions(context: ChatContext): string[] {
  const suggestions: string[] = [];
  const strained = context.budgets.find((budget) => budget.status !== "OK");
  if (strained) suggestions.push(`How am I doing on ${strained.category}?`);
  const openGoal = context.goals.find((goal) => !goal.completed);
  if (openGoal) suggestions.push(`Am I on track for ${openGoal.name}?`);
  const emptyMonth = context.totals.incomePaise === 0 && context.totals.expensePaise === 0;
  if (emptyMonth) suggestions.push("How do I start tracking my spending?");
  else if (context.totals.incomeIsEstimate) suggestions.push("Is my income estimate right?");
  suggestions.push("How much is left this month?");
  suggestions.push("Where did I spend the most?");
  return [...new Set(suggestions)].slice(0, 4);
}
