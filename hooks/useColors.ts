import colors from "@/constants/colors";

/**
 * Returns the DarkHorse AI dark theme design tokens.
 * This app always uses the dark theme regardless of system preference.
 */
export function useColors() {
  return { ...colors.light, radius: colors.radius };
}
