import * as icons from "simple-icons";

type SimpleIcon = { title: string; path: string; hex: string };

/** Official brand logo from simple-icons, rendered inline. Decorative: the name is always shown as text. */
export function BrandIcon({
  name,
  size = 16,
  className,
  brandColor = false,
}: {
  name: string;
  size?: number;
  className?: string;
  /** Use the brand's own colour instead of currentColor. */
  brandColor?: boolean;
}) {
  const icon = (icons as unknown as Record<string, SimpleIcon | undefined>)[name];
  if (!icon) return null;
  return (
    <svg
      role="presentation"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill={brandColor ? `#${icon.hex}` : "currentColor"}
    >
      <path d={icon.path} />
    </svg>
  );
}
