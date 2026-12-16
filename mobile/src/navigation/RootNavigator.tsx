import { DefaultTheme, NavigationContainer, Theme } from "@react-navigation/native";
import { AnimatedSplash } from "../components/AnimatedSplash";
import { useAuth } from "../hooks/useAuth";
import { IntroScreen } from "../screens/IntroScreen";
import { ProfileSetupScreen } from "../screens/ProfileSetupScreen";
import { colors } from "../theme/theme";
import { AppStack } from "./AppStack";
import { AuthStack } from "./AuthStack";

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primary,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

/**
 * Order matters: the splash covers the local flag read and the session check,
 * the intro runs exactly once, and profile setup gates the private app.
 */
export function RootNavigator() {
  const { status, introSeen, needsProfileSetup } = useAuth();

  if (status === "checking") {
    return <AnimatedSplash />;
  }

  if (!introSeen) {
    return <IntroScreen />;
  }

  if (status === "signedIn" && needsProfileSetup) {
    return <ProfileSetupScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === "signedIn" ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
