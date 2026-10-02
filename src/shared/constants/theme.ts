/**
 * Single source of truth for the visual identity.
 * Colours are sampled from the NourishGo logo: the dominant forest green
 * of the pin and the orange of its tip. `themeToCssVariables` publishes
 * these values as CSS variables which Tailwind maps in globals.css.
 */
export const THEME = {
  colors: {
    brand: {
      50: "#EEF7F1",
      100: "#D6ECDD",
      200: "#AED9BD",
      300: "#7CBF95",
      400: "#46A06A",
      500: "#1B7F45",
      600: "#0B5E2E", // logo green – dominant
      700: "#0A4D27",
      800: "#083D1F",
      900: "#062C17",
      950: "#031A0D",
    },
    accent: {
      50: "#FFF5EA",
      100: "#FFE7CC",
      200: "#FFCB94",
      300: "#FFAE5C",
      400: "#F99A3A",
      500: "#F28C28", // logo orange
      600: "#D9721A",
      700: "#B35912",
    },
    ink: "#10231A",
    cream: "#FBFAF4",
    sand: "#F3EFE4",
  },
  shadows: {
    card: "0 18px 40px -18px rgba(11, 94, 46, 0.35)",
    pill: "0 2px 10px rgba(16, 35, 26, 0.10)",
  },
} as const;

export function themeToCssVariables(): string {
  const { colors, shadows } = THEME;
  const vars: string[] = [];
  for (const [shade, value] of Object.entries(colors.brand)) vars.push(`--brand-${shade}:${value}`);
  for (const [shade, value] of Object.entries(colors.accent)) vars.push(`--accent-${shade}:${value}`);
  vars.push(`--ink:${colors.ink}`, `--cream:${colors.cream}`, `--sand:${colors.sand}`);
  vars.push(`--shadow-card-value:${shadows.card}`, `--shadow-pill-value:${shadows.pill}`);
  return `:root{${vars.join(";")}}`;
}
