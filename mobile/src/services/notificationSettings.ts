import AsyncStorage from "@react-native-async-storage/async-storage";

// The four on/off switches behind Settings → Notifications. Stored locally so
// the schedule survives restarts without waiting on the API.

export type ReminderToggle = "budget" | "goal" | "summary" | "alert";

export type ReminderSettings = Record<ReminderToggle, boolean>;

const SETTINGS_KEY = "nemo.notificationSettings";
const ASKED_KEY = "nemo.notifications.asked";

const DEFAULT_SETTINGS: ReminderSettings = {
  budget: true,
  goal: true,
  summary: true,
  alert: true,
};

function mergeStored(value: string | null): ReminderSettings {
  if (!value) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const stored = JSON.parse(value) as Partial<ReminderSettings>;
    return { ...DEFAULT_SETTINGS, ...stored };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function readReminderSettings(): Promise<ReminderSettings> {
  const value = await AsyncStorage.getItem(SETTINGS_KEY);
  return mergeStored(value);
}

export async function writeReminderSettings(settings: ReminderSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/** True the first time the app asks for notification permission. */
export async function consumeFirstPermissionAsk(): Promise<boolean> {
  const asked = await AsyncStorage.getItem(ASKED_KEY);
  if (asked === "true") {
    return false;
  }
  await AsyncStorage.setItem(ASKED_KEY, "true");
  return true;
}
