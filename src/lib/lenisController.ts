export interface LenisScrollToOptions {
  duration?: number;
  force?: boolean;
}

export interface LenisLike {
  on: (event: "scroll", callback: (instance: LenisLike) => void) => () => void;
  raf: (timeMs: number) => void;
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: LenisScrollToOptions,
  ) => void;
  destroy: () => void;
  velocity: number;
}

export interface GsapTickerLike {
  add: (callback: (timeSeconds: number) => void) => void;
  remove: (callback: (timeSeconds: number) => void) => void;
  lagSmoothing: (threshold: number) => void;
}

export interface LenisBridgeOptions<T extends LenisLike> {
  reducedMotion: boolean;
  createLenis: () => T;
  ticker: GsapTickerLike;
  onScrollTriggerUpdate: (instance: LenisLike) => void;
}

export interface LenisBridge<T extends LenisLike> {
  lenis: T | null;
  scrollTo: (target: string | number | HTMLElement) => void;
  destroy: () => void;
}

export function scrollNativeTo(target: string | number | HTMLElement): void {
  if (typeof target === "string") {
    document.querySelector(target)?.scrollIntoView();
  } else if (typeof target === "number") {
    window.scrollTo({ top: target });
  } else {
    target.scrollIntoView();
  }
}

export function createLenisGsapBridge<T extends LenisLike>(
  options: LenisBridgeOptions<T>,
): LenisBridge<T> {
  if (options.reducedMotion) {
    return {
      lenis: null,
      scrollTo: scrollNativeTo,
      destroy: () => {},
    };
  }

  const lenis = options.createLenis();
  const unsubscribeScroll = lenis.on("scroll", options.onScrollTriggerUpdate);
  const onTick = (timeSeconds: number) => {
    lenis.raf(timeSeconds * 1000);
  };

  options.ticker.add(onTick);
  options.ticker.lagSmoothing(0);

  return {
    lenis,
    scrollTo: (target) => {
      // `force: true` ensures anchor clicks from a closing drawer scroll even before cleanup calls `lenis.start()`.
      lenis.scrollTo(target, { duration: 1.15, force: true });
    },
    destroy: () => {
      options.ticker.remove(onTick);
      unsubscribeScroll();
      lenis.destroy();
    },
  };
}
