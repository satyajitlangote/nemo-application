import * as Notifications from "expo-notifications";
import type { NotificationResponse } from "expo-notifications";
import { AndroidImportance } from "expo-notifications";

// One Android channel per reminder kind, so any of them can be muted from
// system settings without touching the rest.

export const BUDGET_CHANNEL = "nemo-budgets";
export const GOAL_CHANNEL = "nemo-goals";
export const SUMMARY_CHANNEL = "nemo-summary";
export const ALERT_CHANNEL = "nemo-alerts";

export type NotificationRoute = "budgets" | "goals" | "statistics";

type ChannelSpec = {
  id: string;
  name: string;
  importance: AndroidImportance;
  vibration: number[];
};

const CHANNELS: ChannelSpec[] = [
  {
    id: BUDGET_CHANNEL,
    name: "Budget reminders",
    importance: AndroidImportance.DEFAULT,
    vibration: [0, 200],
  },
  {
    id: GOAL_CHANNEL,
    name: "Savings goal reminders",
    importance: AndroidImportance.DEFAULT,
    vibration: [0, 200],
  },
  {
    id: SUMMARY_CHANNEL,
    name: "Monthly summary",
    importance: AndroidImportance.DEFAULT,
    vibration: [0, 200],
  },
  {
    id: ALERT_CHANNEL,
    name: "Spending alerts",
    importance: AndroidImportance.MAX,
    vibration: [0, 300, 200, 300],
  },
];

// Foreground deliveries are shown as banners instead of being silently stored.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function createChannels(): Promise<void> {
  for (const channel of CHANNELS) {
    await Notifications.setNotificationChannelAsync(channel.id, {
      name: channel.name,
      importance: channel.importance,
      vibrationPattern: channel.vibration,
      lightColor: "#2866FB",
    });
  }
}

/**
 * Creates every channel first (Android 13 shows the permission prompt only
 * when one exists), then asks for permission once. Returns whether delivery
 * is allowed; a denial is remembered by the OS, not treated as an error.
 */
export async function ensureNotificationsReady(): Promise<boolean> {
  await createChannels();
  const { status } = await Notifications.getPermissionsAsync();
  if (status === "granted") {
    return true;
  }
  const request = await Notifications.requestPermissionsAsync();
  return request.status === "granted";
}

/** Immediate alert fired the moment a budget crosses its limit. */
export async function sendSpendingAlert(category: string, limitLabel: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${category} budget exceeded`,
      body: `You've crossed your ${limitLabel} limit this month. Open budgets to take a look.`,
      data: { route: "budgets" },
    },
    trigger: { channelId: ALERT_CHANNEL },
  });
}

/** Stops every future reminder; delivered banners are left alone. */
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Maps a tap to the screen it belongs to; anything else is ignored. */
export function routeFromResponse(
  response: NotificationResponse | null | undefined,
): NotificationRoute | null {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
    return null;
  }
  const data = response.notification.request.content.data;
  const route: unknown = data ? data.route : null;
  return route === "budgets" || route === "goals" || route === "statistics" ? route : null;
}
