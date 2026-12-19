import { DefaultTheme, NavigationContainer, Theme } from "@react-navigation/native";
import { AnimatedSplash } from "../components/AnimatedSplash";
import { SetupUnavailable } from "../components/onboarding/SetupUnavailable";
import { useAuth, type AuthStatus } from "../hooks/useAuth";
import { useOnboarding, type OnboardingStatus } from "../hooks/onboarding-context";
import { IntroScreen } from "../screens/IntroScreen";
import { colors } from "../theme/theme";
import { AppStack } from "./AppStack";
import { AuthStack } from "./AuthStack";
import { OnboardingStack } from "./OnboardingStack";
import {
  RoutingPhase,
  NotificationRouting,
  applyPendingNotificationRoute,
  navigationRef,
} from "./notificationRouting";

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

/** Where a tapped notification may be opened, given what the app knows yet. */
function routingPhase(
  status: AuthStatus,
  onboardingStatus: OnboardingStatus,
  needsOnboarding: boolean,
): RoutingPhase {
  if (status === "checking") {
    return "waiting";
  }
  if (status !== "signedIn") {
    return "signedOut";
  }
  if (onboardingStatus === "loading" || needsOnboarding) {
    return "waiting";
  }
  return "ready";
}

/**
 * Order matters: the splash covers the local flag read and the session check,
 * the intro runs exactly once, then guided onboarding gates the private app.
 */
export function RootNavigator() {
  const { status, introSeen } = useAuth();
  const { status: onboardingStatus, completedAt, reviewing } = useOnboarding();

  const needsOnboarding = status === "signedIn" && (completedAt === null || reviewing);
  const phase = routingPhase(status, onboardingStatus, needsOnboarding);

  if (status === "checking" || (status === "signedIn" && onboardingStatus === "loading")) {
    return <AnimatedSplash />;
  }

  if (!introSeen) {
    return <IntroScreen />;
  }

  if (status === "signedIn" && onboardingStatus === "error") {
    return <SetupUnavailable />;
  }

  return (
    <>
      <NavigationContainer
        ref={navigationRef}
        theme={navigationTheme}
        onReady={applyPendingNotificationRoute}
      >
        {status === "signedIn" ? (
          needsOnboarding ? (
            <OnboardingStack />
          ) : (
            <AppStack />
          )
        ) : (
          <AuthStack />
        )}
      </NavigationContainer>
      <NotificationRouting phase={phase} />
    </>
  );
}
