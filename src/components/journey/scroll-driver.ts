import { progressForStation, stationState, STATION_COUNT, type Stops } from "./journey-math";
import { journey, scroll } from "./store";

export interface ScrollDriver {
  /** Travels to a stop; `immediate` jumps there (restoring a position, not a user action). */
  goTo(station: number, options?: { immediate?: boolean }): void;
  destroy(): void;
}

/**
 * Maps native scroll over the spacer to journey progress (GSAP ScrollTrigger),
 * smoothed by Lenis. Native scroll is kept, so keyboard, anchors and assistive tech still work.
 */
export async function startScrollDriver(stops: Stops, { smooth }: { smooth: boolean }): Promise<ScrollDriver> {
  const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
    import("lenis"),
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const lenis = smooth ? new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 }) : null;
  const tick = (time: number) => lenis?.raf(time * 1000);
  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }

  const update = (progress: number) => {
    scroll.progress = progress;
    const s = stationState(progress, stops);
    journey.set({ station: s.nearest, dwelling: s.dwelling, segment: s.k });
  };

  const trigger = ScrollTrigger.create({
    trigger: ".journey-spacer",
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => update(self.progress),
  });
  update(trigger.progress);

  return {
    goTo(station, options) {
      const target = trigger.start + (trigger.end - trigger.start) * progressForStation(station);
      const distance = Math.abs(station - journey.get().station);
      if (lenis) lenis.scrollTo(target, options?.immediate ? { immediate: true } : { duration: 2.2 + distance * 0.4 });
      else window.scrollTo({ top: target, behavior: "auto" });
    },
    destroy() {
      trigger.kill();
      if (lenis) {
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
    },
  };
}

export { STATION_COUNT };
