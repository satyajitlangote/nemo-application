import AsyncStorage from "@react-native-async-storage/async-storage";

const INTRO_KEY = "nemo.introSeen";

/** Whether the intro slides have already been shown on this device. */
export async function readIntroSeen(): Promise<boolean> {
  const value = await AsyncStorage.getItem(INTRO_KEY);
  return value === "true";
}

export async function writeIntroSeen(): Promise<void> {
  await AsyncStorage.setItem(INTRO_KEY, "true");
}
