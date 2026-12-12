import type { ProjectStatus } from "@/content/schema";
import { t } from "@/i18n";

const dot: Record<ProjectStatus, string> = {
  live: "bg-status-live",
  "in-progress": "bg-status-progress",
  upcoming: "bg-status-upcoming",
};

const text: Record<ProjectStatus, string> = {
  live: "text-status-live",
  "in-progress": "text-status-progress",
  upcoming: "text-status-upcoming",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-1 font-mono text-xs ${text[status]}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${dot[status]}`} />
      {t.status[status]}
    </span>
  );
}
