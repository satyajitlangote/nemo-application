import * as Notifications from "expo-notifications";
import type { ReminderSettings, ReminderToggle } from "./notificationSettings";
import {
  BUDGET_CHANNEL,
  GOAL_CHANNEL,
  NotificationRoute,
  SUMMARY_CHANNEL,
  cancelAllReminders,
} from "./notifications";

// The three repeating reminders: one per day, one per week, one per month.
// Each carries its own channel and the screen its tap should open.

type ScheduledKind = Exclude<ReminderToggle, "alert">;

const SCHEDULED_KINDS: ScheduledKind[] = ["budget", "goal", "summary"];

const REMINDER_CONTENT: Record<
  ScheduledKind,
  { title: string; body: string; route: NotificationRoute }
> = {
  budget: {
    title: "Budget check-in",
    body: "How is this month's spending going? Review your budgets.",
    route: "budgets",
  },
  goal: {
    title: "Savings goal nudge",
    body: "A small contribution today keeps your goal on track.",
    route: "goals",
  },
  summary: {
    title: "Monthly summary ready",
    body: "See how last month went in your statistics.",
    route: "statistics",
  },
};

const REMINDER_TRIGGERS: Record<ScheduledKind, Notifications.NotificationTriggerInput> = {
  budget: {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: 19,
    minute: 0,
    channelId: BUDGET_CHANNEL,
  },
  goal: {
    type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
    weekday: 1,
    hour: 10,
    minute: 0,
    channelId: GOAL_CHANNEL,
  },
  summary: {
    type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
    day: 1,
    hour: 9,
    minute: 0,
    channelId: SUMMARY_CHANNEL,
  },
};

async function scheduleReminder(kind: ScheduledKind): Promise<void> {
  const content = REMINDER_CONTENT[kind];
  await Notifications.scheduleNotificationAsync({
    identifier: `nemo-reminder-${kind}`,
    content: { title: content.title, body: content.body, data: { route: content.route } },
    trigger: REMINDER_TRIGGERS[kind],
  });
}

/** Replaces the whole schedule so only the enabled reminders remain. */
export async function syncScheduledReminders(settings: ReminderSettings): Promise<void> {
  await cancelAllReminders();
  for (const kind of SCHEDULED_KINDS) {
    if (settings[kind]) {
      await scheduleReminder(kind);
    }
  }
}
