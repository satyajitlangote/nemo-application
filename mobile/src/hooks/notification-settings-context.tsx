import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Alert } from "react-native";
import {
  ReminderSettings,
  ReminderToggle,
  consumeFirstPermissionAsk,
  readReminderSettings,
  writeReminderSettings,
} from "../services/notificationSettings";
import { ensureNotificationsReady, cancelAllReminders } from "../services/notifications";
import { syncScheduledReminders } from "../services/reminderSchedule";
import { useAuth } from "./useAuth";

type NotificationSettingsValue = {
  settings: ReminderSettings;
  /** Turns one switch on or off, asking permission first when enabling. */
  setToggle: (toggle: ReminderToggle, enabled: boolean) => Promise<void>;
};

const NotificationSettingsContext = createContext<NotificationSettingsValue | null>(null);

const BLOCKED_MESSAGE =
  "Nemo can't show notifications. Allow them for Nemo in your phone's settings, then try again.";

/**
 * Owns the four reminder switches: loads them once, keeps the Android
 * schedule in step with every change, and asks for permission the first
 * time a signed-in user could receive something.
 */
export function NotificationSettingsProvider({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const [settings, setSettings] = useState<ReminderSettings>({
    budget: true,
    goal: true,
    summary: true,
    alert: true,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readReminderSettings().then((stored) => {
      if (!cancelled) {
        setSettings(stored);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Signed out means nothing may fire; signed in means the schedule follows
  // the stored switches. Reschedule only after the switches are known, then
  // after every toggle. A failed sync is swallowed; the next toggle retries.
  useEffect(() => {
    if (!loaded) {
      return;
    }
    if (status !== "signedIn") {
      cancelAllReminders().catch(() => undefined);
      return;
    }
    syncScheduledReminders(settings).catch(() => undefined);
  }, [loaded, status, settings]);

  const setToggle = useCallback(async (toggle: ReminderToggle, enabled: boolean) => {
    if (enabled) {
      const granted = await ensureNotificationsReady();
      if (!granted) {
        Alert.alert("Notifications are off", BLOCKED_MESSAGE);
        return;
      }
    }
    setSettings((current) => {
      const next = { ...current, [toggle]: enabled };
      void writeReminderSettings(next);
      return next;
    });
  }, []);

  // One permission prompt per install, only once a signed-in user has at
  // least one reminder that could fire.
  useEffect(() => {
    if (!loaded || status !== "signedIn") {
      return;
    }
    let cancelled = false;
    async function askOnce() {
      if (!Object.values(settings).some(Boolean)) {
        return;
      }
      const firstAsk = await consumeFirstPermissionAsk();
      if (!firstAsk || cancelled) {
        return;
      }
      await ensureNotificationsReady();
    }
    void askOnce();
    return () => {
      cancelled = true;
    };
  }, [loaded, status, settings]);

  const value = useMemo(() => ({ settings, setToggle }), [settings, setToggle]);

  return (
    <NotificationSettingsContext.Provider value={value}>
      {children}
    </NotificationSettingsContext.Provider>
  );
}

export function useNotificationSettings(): NotificationSettingsValue {
  const value = useContext(NotificationSettingsContext);
  if (!value) {
    throw new Error("useNotificationSettings must be used inside a NotificationSettingsProvider.");
  }
  return value;
}
