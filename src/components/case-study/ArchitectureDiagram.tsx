/**
 * Architecture diagram for case studies, built in HTML so it stays readable by
 * screen readers and reflows on mobile (horizontal on wide screens, vertical below).
 *
 * <ArchitectureDiagram
 *   caption="Flux d'une requête"
 *   steps={[{ label: "Navigateur", detail: "Next.js" }, { label: "API" }, { label: "PostgreSQL" }]}
 * />
 */
export type DiagramStep = { label: string; detail?: string };

export function ArchitectureDiagram({ steps, caption }: { steps: DiagramStep[]; caption: string }) {
  return (
    <figure className="my-8">
      <ol className="m-0 flex list-none flex-col items-stretch gap-0 p-0 md:flex-row md:items-center">
        {steps.map((step, i) => (
          <li key={`${step.label}-${i}`} className="flex flex-col items-center md:flex-1 md:flex-row">
            <div className="glass w-full px-4 py-3 text-center">
              <p className="m-0 font-medium text-ink">{step.label}</p>
              {step.detail ? <p className="m-0 font-mono text-xs text-accent">{step.detail}</p> : null}
            </div>
            {i < steps.length - 1 ? (
              <span aria-hidden="true" className="px-2 py-1 font-mono text-accent">
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}
