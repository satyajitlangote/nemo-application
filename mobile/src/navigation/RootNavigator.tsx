import { DefaultTheme, NavigationContainer, Theme } from "@react-navigation/native";
import { AnimatedSplash } from "../components/AnimatedSplash";
import { SetupUnavailable } from "../components/onboarding/SetupUnavailable";
import { useAuth } from "../hooks/useAuth";
import { useOnboarding } from "../hooks/onboarding-context";
import { IntroScreen } from "../screens/IntroScreen";
import { colors } from "../theme/theme";
import { AppStack } from "./AppStack";
import { AuthStack } from "./AuthStack";
import { OnboardingStack } from "./OnboardingStack";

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
 * the intro runs exactly once, then guided onboarding gates the private app.
 */
export function RootNavigator() {
  const { status, introSeen } = useAuth();
  const { status: onboardingStatus, completedAt, reviewing } = useOnboarding();

  if (status === "checking" || (status === "signedIn" && onboardingStatus === "loading")) {
    return <AnimatedSplash />;
  }

  if (!introSeen) {
    return <IntroScreen />;
  }

  if (status === "signedIn" && onboardingStatus === "error") {
    return <SetupUnavailable />;
  }

  const needsOnboarding = status === "signedIn" && (completedAt === null || reviewing);

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === "signedIn" ? (
        needsOnboarding ? <OnboardingStack /> : <AppStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
