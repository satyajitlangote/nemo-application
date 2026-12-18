import { createNavigationContainerRef } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { NotificationRoute, routeFromResponse } from "../services/notifications";
import type { AppStackParamList } from "./types";

export const navigationRef = createNavigationContainerRef<AppStackParamList>();

/**
 * waiting   - the session or onboarding state is not settled yet; hold the tap.
 * signedOut - nothing to open into; the tap is dropped.
 * ready     - AppStack is live; open the tapped screen.
 */
export type RoutingPhase = "waiting" | "signedOut" | "ready";

let pendingRoute: NotificationRoute | null = null;

function openRoute(route: NotificationRoute): void {
  if (!navigationRef.isReady()) {
    // Cold start: the container has not finished mounting yet.
    pendingRoute = route;
    return;
  }
  pendingRoute = null;
  if (route === "budgets") {
    navigationRef.navigate("MainTabs", { screen: "Budgets" });
  } else if (route === "goals") {
    navigationRef.navigate("Goals");
  } else {
    navigationRef.navigate("Statistics");
  }
}

/** Applied from NavigationContainer.onReady for taps that arrived during boot. */
export function applyPendingNotificationRoute(): void {
  if (pendingRoute) {
    openRoute(pendingRoute);
  }
}

/**
 * Opens the screen a tapped notification points at, whether the tap happened
 * while the app was running or is what launched it from a closed state.
 * The response is cleared once decided so the same tap never fires twice.
 */
export function useNotificationRouting(phase: RoutingPhase): void {
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const route = routeFromResponse(lastResponse);
    if (!route || phase === "waiting") {
      return;
    }
    Notifications.clearLastNotificationResponse();
    if (phase === "ready") {
      openRoute(route);
    }
  }, [lastResponse, phase]);
}
