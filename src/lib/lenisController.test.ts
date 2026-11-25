import { describe, expect, test, vi } from "vitest";
import { createLenisGsapBridge } from "./lenisController";

describe("createLenisGsapBridge", () => {
  test("skips Lenis creation when reduced motion is enabled", () => {
    const createLenis = vi.fn();
    const tickerAdd = vi.fn();
    const tickerRemove = vi.fn();
    const lagSmoothing = vi.fn();
    const scrollTriggerUpdate = vi.fn();

    const bridge = createLenisGsapBridge({
      reducedMotion: true,
      createLenis,
      ticker: {
        add: tickerAdd,
        remove: tickerRemove,
        lagSmoothing,
      },
      onScrollTriggerUpdate: scrollTriggerUpdate,
    });

    expect(bridge.lenis).toBeNull();
    expect(createLenis).not.toHaveBeenCalled();
    expect(tickerAdd).not.toHaveBeenCalled();
    bridge.destroy();
  });

  test("binds Lenis to a single GSAP ticker (seconds->ms), syncs ScrollTrigger, and tears down cleanly", () => {
    const unsubscribe = vi.fn();
    const on = vi.fn(() => unsubscribe);
    const raf = vi.fn();
    const stop = vi.fn();
    const start = vi.fn();
    const destroy = vi.fn();
    const scrollTo = vi.fn();
    const fakeLenis = { on, raf, stop, start, scrollTo, destroy, velocity: 0 };

    let registeredTick: ((time: number) => void) | undefined;
    const tickerAdd = vi.fn((cb: (time: number) => void) => {
      registeredTick = cb;
    });
    const tickerRemove = vi.fn();
    const lagSmoothing = vi.fn();
    const scrollTriggerUpdate = vi.fn();

    const bridge = createLenisGsapBridge({
      reducedMotion: false,
      createLenis: () => fakeLenis,
      ticker: {
        add: tickerAdd,
        remove: tickerRemove,
        lagSmoothing,
      },
      onScrollTriggerUpdate: scrollTriggerUpdate,
    });

    expect(bridge.lenis).toBe(fakeLenis);
    expect(on).toHaveBeenCalledWith("scroll", scrollTriggerUpdate);
    expect(lagSmoothing).toHaveBeenCalledWith(0);
    expect(tickerAdd).toHaveBeenCalledTimes(1);

    // GSAP ticker passes seconds; Lenis expects milliseconds
    registeredTick?.(1.5);
    expect(raf).toHaveBeenCalledWith(1500);

    bridge.destroy();
    expect(tickerRemove).toHaveBeenCalledWith(registeredTick);
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  test("scrollTo forces Lenis scroll even when Lenis is currently stopped by a closing overlay", () => {
    let isStopped = false;
    let scrolledTarget: string | number | HTMLElement | null = null;

    const fakeLenis = {
      on: vi.fn(() => vi.fn()),
      raf: vi.fn(),
      stop: vi.fn(() => {
        isStopped = true;
      }),
      start: vi.fn(() => {
        isStopped = false;
      }),
      scrollTo: vi.fn(
        (
          target: string | number | HTMLElement,
          opts?: { duration?: number; force?: boolean },
        ) => {
          // Mirrors Lenis internal guard: `if (this.isStopped && !force) return;`
          if (isStopped && !opts?.force) return;
          scrolledTarget = target;
        },
      ),
      destroy: vi.fn(),
      velocity: 0,
    };

    const bridge = createLenisGsapBridge({
      reducedMotion: false,
      createLenis: () => fakeLenis,
      ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
      onScrollTriggerUpdate: vi.fn(),
    });

    fakeLenis.stop();
    bridge.scrollTo("#modalidades");

    expect(scrolledTarget).toBe("#modalidades");
    expect(fakeLenis.scrollTo).toHaveBeenCalledWith("#modalidades", {
      duration: 1.15,
      force: true,
    });
  });
});
