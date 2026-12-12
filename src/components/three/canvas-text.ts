import { CanvasTexture, SRGBColorSpace, type WebGLRenderer } from "three";

/** Resolved font family from next/font CSS variables, usable in canvas 2D. */
export function fontFamily(kind: "sans" | "mono"): string {
  const variable = kind === "sans" ? "--font-space-grotesk" : "--font-jetbrains-mono";
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family || (kind === "sans" ? "system-ui, sans-serif" : "ui-monospace, monospace");
}

export const font = (weight: number, size: number, kind: "sans" | "mono" = "sans") =>
  `${weight} ${size}px ${fontFamily(kind)}`;

/** Texture drawn once with the 2D canvas API (labels, panels, glows). */
export function drawTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  renderer?: WebGLRenderer,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (renderer) texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

/** Word-wrapped text for canvas labels. */
export function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

/** Radial white dot used as the sprite for every particle system. */
export function dotTexture(): CanvasTexture {
  return drawTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.35, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
}
