import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DataVersionProvider } from "./src/hooks/data-version-context";
import { NotificationSettingsProvider } from "./src/hooks/notification-settings-context";
import { AuthProvider } from "./src/hooks/useAuth";
import { OnboardingProvider } from "./src/hooks/useOnboarding";
import { RootNavigator } from "./src/navigation/RootNavigator";

export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <NotificationSettingsProvider>
            <OnboardingProvider>
              <DataVersionProvider>
                <StatusBar style="light" />
                <RootNavigator />
              </DataVersionProvider>
            </OnboardingProvider>
          </NotificationSettingsProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
