import type { Tech } from "@/content/schema";
import { BrandIcon } from "./BrandIcon";

export function TechBadge({ item }: { item: Tech }) {
  return (
    <li className="group inline-flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 font-mono text-xs text-accent">
      {item.icon ? (
        <>
          <BrandIcon name={item.icon} className="group-hover:hidden" />
          <BrandIcon name={item.icon} brandColor className="hidden group-hover:block" />
        </>
      ) : null}
      <span className="text-ink">{item.name}</span>
    </li>
  );
}

export function TechList({ items, label }: { items: readonly Tech[]; label: string }) {
  if (items.length === 0) return null;
  return (
    <ul aria-label={label} className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {items.map((item) => (
        <TechBadge key={item.name} item={item} />
      ))}
    </ul>
  );
}
