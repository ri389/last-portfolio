"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { t } from "@/i18n";
import { decideMode, probeEnvironment, writePreference } from "./capabilities";

/** On /rapide: a way back to the 3D home, shown only when the browser can run it. */
let canRunCache: boolean | undefined;
/** WebGL is probed once per page load; false on the server (link hidden until hydration). */
const canRun3d = () =>
  (canRunCache ??= decideMode({ ...probeEnvironment(), preference: "immersive" }).mode === "immersive");
const noop = () => () => {};

export function ImmersiveLink() {
  const canRun = useSyncExternalStore(noop, canRun3d, () => false);

  if (!canRun) return null;
  return (
    <Link
      href="/"
      onClick={() => writePreference("immersive")}
      className="fixed right-4 bottom-4 z-40 inline-flex min-h-touch items-center rounded-full border border-line bg-bg/80 px-4 text-sm text-ink no-underline backdrop-blur-md hover:border-accent"
    >
      {t.nav.immersive}
    </Link>
  );
}
