import type { Ionicons } from "@expo/vector-icons";

// Each goal gets a stable icon and colour from its id, so the same goal
// looks the same on the home strip, the list and the detail screen.

type GoalVisual = { icon: keyof typeof Ionicons.glyphMap; color: string };

const GOAL_VISUALS: GoalVisual[] = [
  { icon: "shield-checkmark", color: "#2866FB" },
  { icon: "laptop", color: "#9B51E0" },
  { icon: "airplane", color: "#00B8D9" },
  { icon: "bicycle", color: "#F5A524" },
  { icon: "home", color: "#12B76A" },
];

/** Picks by adding the id's character codes, so it never flickers. */
export function goalVisualFor(id: string): GoalVisual {
  const hash = id.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
  return GOAL_VISUALS[hash % GOAL_VISUALS.length];
}
