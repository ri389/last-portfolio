import { ImageResponse } from "next/og";
import { fullName, profile } from "@/content/profile";
import { colors } from "@/design/tokens";

export const ogSize = { width: 1200, height: 630 };

/** Shared Open Graph card, in the portfolio's palette. */
export function renderOg({
  eyebrow,
  title,
  subtitle,
  accent = colors.cyan,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: `radial-gradient(circle at 85% 15%, ${accent}33, transparent 45%), ${colors.bg}`,
          color: colors.ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, color: accent, fontSize: 28 }}>
          <div style={{ width: 48, height: 2, background: accent }} />
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 36, color: colors.body, maxWidth: 950 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: colors.muted }}>
          <span>{fullName}</span>
          <span>
            {profile.title} · {profile.city}
          </span>
        </div>
      </div>
    ),
    ogSize,
  );
}
