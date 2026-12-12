/**
 * Design tokens — single source of truth for colours, type and the layer palette.
 * CSS custom properties are generated from these values (see `cssVariables`),
 * and the 3D scenes import them directly. Values come from docs/prototype.
 */

export const colors = {
  bg: "#0B1426",
  ink: "#E6EDF7",
  muted: "#93A3BD",
  body: "#C3CFE2",
  cyan: "#22D3EE",
  cyanLight: "#67E8F9",
  sky: "#5EB8F5",
  violet: "#A78BFA",
  violetLight: "#E9D5FF",
  card: "rgba(8, 13, 28, 0.8)",
  line: "rgba(148, 163, 184, 0.2)",
  onAccent: "#04121A",
  danger: "#FCA5A5",
  success: "#67E8F9",
  // Project status colours (readable on `bg`).
  statusLive: "#4ADE80",
  statusProgress: "#FBBF24",
  statusUpcoming: "#93A3BD",
} as const;

export const fonts = {
  sans: '"Space Grotesk", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
} as const;

/** Background and accent per layer, from surface (00) to the bottom (05). */
export const layerPalette = [
  { bg: "#0B1426", accent: "#22D3EE" },
  { bg: "#0A1A33", accent: "#22D3EE" },
  { bg: "#071126", accent: "#5EB8F5" },
  { bg: "#0F0A24", accent: "#A78BFA" },
  { bg: "#05060C", accent: "#A78BFA" },
  { bg: "#070A14", accent: "#22D3EE" },
] as const;

export type LayerIndex = 0 | 1 | 2 | 3 | 4 | 5;

export const radii = { card: "16px", pill: "999px", field: "10px" } as const;

/** Minimum interactive target size (WCAG 2.5.5). */
export const touchTarget = "44px";

/** CSS custom properties generated from the tokens, injected once in the root layout. */
export function cssVariables(): string {
  const vars: Record<string, string> = {
    "--bg": colors.bg,
    "--ink": colors.ink,
    "--muted": colors.muted,
    "--body": colors.body,
    "--cyan": colors.cyan,
    "--cyan-light": colors.cyanLight,
    "--violet": colors.violet,
    "--card": colors.card,
    "--line": colors.line,
    "--on-accent": colors.onAccent,
    "--danger": colors.danger,
    "--success": colors.success,
    "--status-live": colors.statusLive,
    "--status-progress": colors.statusProgress,
    "--status-upcoming": colors.statusUpcoming,
    "--accent": colors.cyan,
    "--radius-card": radii.card,
    "--radius-field": radii.field,
    "--touch": touchTarget,
  };
  return `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`;
}
