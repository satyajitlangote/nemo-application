import { DefaultTheme, NavigationContainer, Theme } from "@react-navigation/native";
import { Loading } from "../components/Loading";
import { useAuth } from "../hooks/useAuth";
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

export function RootNavigator() {
  const { status } = useAuth();

  if (status === "checking") {
    return <Loading message="Opening Nemo…" />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === "signedIn" ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
