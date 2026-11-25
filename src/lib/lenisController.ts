export interface LenisLike {
  on: (event: "scroll", callback: (instance: LenisLike) => void) => () => void;
  raf: (timeMs: number) => void;
  stop: () => void;
  start: () => void;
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
  destroy: () => void;
}

export function createLenisGsapBridge<T extends LenisLike>(
  options: LenisBridgeOptions<T>,
): LenisBridge<T> {
  if (options.reducedMotion) {
    return {
      lenis: null,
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
    destroy: () => {
      options.ticker.remove(onTick);
      unsubscribeScroll();
      lenis.destroy();
    },
  };
}
