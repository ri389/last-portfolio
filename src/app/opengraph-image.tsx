import { fullName, profile } from "@/content/profile";
import { ogSize, renderOg } from "@/lib/og";

export const alt = `${fullName} — ${profile.title}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg({ eyebrow: "descente dans la stack", title: fullName, subtitle: profile.summary });
}
