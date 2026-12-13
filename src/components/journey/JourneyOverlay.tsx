"use client";

import Link from "next/link";
import { layers } from "@/content/layers";
import { t } from "@/i18n";
import { useJourney } from "./store";

const pad = (n: number) => String(n).padStart(2, "0");

/** Depth gauge (also the menu), transit label, scroll hint, loading status and mode toggle. */
export function JourneyOverlay({
  goTo,
  enterImmersive,
}: {
  goTo: (station: number) => void;
  enterImmersive: () => void;
}) {
  const { mode, reason, station, dwelling, segment, loading } = useJourney((s) => s);

  if (mode === "checking") return null;

  if (mode === "quick") {
    if (reason === "no-webgl") return null;
    return (
      <button
        type="button"
        onClick={enterImmersive}
        className="fixed right-4 bottom-4 z-40 min-h-touch rounded-full border border-line bg-bg/80 px-4 text-sm text-ink backdrop-blur-md hover:border-accent"
      >
        {t.nav.immersive}
      </button>
    );
  }

  const next = Math.min(layers.length - 1, segment + 1);
  const transit = !dwelling && (station > 0 || segment > 0);

  return (
    <>
      <nav
        aria-label={t.journey.gauge}
        className="fixed z-40 flex items-center max-[900px]:bottom-3 max-[900px]:left-1/2 max-[900px]:-translate-x-1/2 max-[900px]:rounded-full max-[900px]:border max-[900px]:border-line max-[900px]:bg-[rgba(8,13,26,0.85)] max-[900px]:pr-2 max-[900px]:pl-3.5 min-[901px]:top-1/2 min-[901px]:right-[max(2vw,16px)] min-[901px]:-translate-y-1/2 min-[901px]:flex-col min-[901px]:items-end"
      >
        <p id="journey-depth" className="m-0 font-mono text-xs whitespace-nowrap text-muted max-[900px]:mr-1 min-[901px]:mb-2.5" aria-hidden="true">
          −0 m
        </p>
        <ol className="relative m-0 flex list-none p-0 min-[901px]:flex-col min-[901px]:before:absolute min-[901px]:before:top-[22px] min-[901px]:before:right-[21px] min-[901px]:before:bottom-[22px] min-[901px]:before:w-px min-[901px]:before:bg-line">
          {layers.map((layer) => {
            const on = layer.index === station;
            return (
              <li key={layer.id}>
                <button
                  type="button"
                  onClick={() => goTo(layer.index)}
                  aria-current={on ? "step" : undefined}
                  aria-label={`${pad(layer.index)} ${layer.label}`}
                  className={`flex min-h-touch cursor-pointer items-center justify-end gap-3 rounded-lg px-2 font-mono text-xs min-[901px]:pr-3.5 min-[901px]:pl-2 ${on ? "text-ink" : "text-muted"}`}
                >
                  <span className="max-[900px]:hidden">
                    {pad(layer.index)} {layer.label}
                  </span>
                  <i
                    aria-hidden="true"
                    className={`relative size-[9px] flex-none rounded-full border transition-all duration-300 ${on ? "scale-140 border-accent bg-accent" : "border-muted bg-bg"}`}
                  />
                </button>
              </li>
            );
          })}
        </ol>
        {/* A real page, so the browser's Back button returns to the 3D. */}
        <Link
          href="/rapide"
          className="inline-flex min-h-touch items-center rounded-full px-2 font-mono text-xs text-muted underline underline-offset-4 hover:text-ink min-[901px]:mt-3"
        >
          {t.nav.quick}
        </Link>
      </nav>

      <p aria-hidden="true" className={`pointer-events-none fixed bottom-[34px] left-1/2 z-30 -translate-x-1/2 font-mono text-[13px] whitespace-nowrap text-accent transition-opacity duration-400 max-[900px]:bottom-[76px] ${transit ? "opacity-100" : "opacity-0"}`}>
        {next === layers.length - 1 ? "vers le bout du tunnel →" : `${t.journey.transit} layer ${pad(next)} — ${layers[next]?.label}`}
      </p>

      <p aria-hidden="true" className={`pointer-events-none fixed bottom-[30px] left-1/2 z-30 -translate-x-1/2 animate-bounce font-mono text-[13px] text-muted transition-opacity duration-500 max-[900px]:hidden ${station === 0 && dwelling ? "opacity-100" : "opacity-0"}`}>
        {t.journey.scrollHint}
      </p>

      {loading < 1 ? (
        <div role="status" className="fixed bottom-4 left-4 z-40 flex items-center gap-3 rounded-full border border-line bg-bg/80 px-4 py-2 font-mono text-xs text-muted backdrop-blur-md max-[900px]:top-[76px] max-[900px]:bottom-auto">
          <span>{t.journey.loading}</span>
          <span className="h-1 w-20 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <span className="block h-full bg-accent transition-[width] duration-300" style={{ width: `${Math.round(loading * 100)}%` }} />
          </span>
          <span>{Math.round(loading * 100)} %</span>
        </div>
      ) : null}
    </>
  );
}
