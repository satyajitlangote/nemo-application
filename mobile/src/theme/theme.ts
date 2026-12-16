// The Nemo UI kit tokens (Prompt 1A). Every screen and component reads its
// colour, type, spacing, radius and shadow values from here.

export const colors = {
  background: "#F5F6F8",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF2F9",
  border: "#E3E8F2",

  text: "#101828",
  textMuted: "#667085",
  textFaint: "#98A2B3",
  textOnPrimary: "#FFFFFF",

  primary: "#2866FB",
  primaryDark: "#0B3C9C",
  primarySoft: "#E7EDFF",

  income: "#12B76A",
  incomeSoft: "#E4F7EC",
  expense: "#F04438",
  expenseSoft: "#FEECEB",
  warning: "#F5A524",
  warningSoft: "#FFF4E0",
} as const;

export const fontFamilies = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semibold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
} as const;

export const fontWeights = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  card: 16,
  header: 24,
  pill: 999,
} as const;

/** Every tappable thing is at least this tall or wide. */
export const touchTarget = 48;

// Soft card shadow. Android has no blur radius, so elevation stands in.
export const shadows = {
  soft: {
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const theme = {
  colors,
  fontFamilies,
  fontSizes,
  fontWeights,
  spacing,
  radius,
  shadows,
  touchTarget,
};
