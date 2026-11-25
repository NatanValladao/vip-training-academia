import Lenis from "lenis";
import {
  createContext,
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  ensureGsapRegistered,
  gsap,
  isReducedMotionPreferred,
  ScrollTrigger,
} from "../lib/gsapSetup";
import { createLenisGsapBridge } from "../lib/lenisController";

export interface SmoothScrollApi {
  stopScroll: () => void;
  startScroll: () => void;
  scrollTo: (target: string | number | HTMLElement) => void;
  velocityRef: MutableRefObject<number>;
}

const fallbackVelocityRef: MutableRefObject<number> = { current: 0 };

const SmoothScrollContext = createContext<SmoothScrollApi>({
  stopScroll: () => {},
  startScroll: () => {},
  scrollTo: () => {},
  velocityRef: fallbackVelocityRef,
});

export function useSmoothScroll(): SmoothScrollApi {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef<number>(0);
  const lockCountRef = useRef<number>(0);

  useEffect(() => {
    ensureGsapRegistered();
    const reducedMotion = isReducedMotionPreferred();

    const bridge = createLenisGsapBridge<Lenis>({
      reducedMotion,
      createLenis: () =>
        new Lenis({
          autoRaf: false,
          lerp: 0.08,
          smoothWheel: true,
          wheelMultiplier: 0.92,
          anchors: true,
          respectReducedMotion: true,
        }),
      ticker: gsap.ticker,
      onScrollTriggerUpdate: (instance) => {
        velocityRef.current = instance.velocity;
        ScrollTrigger.update();
      },
    });

    lenisRef.current = bridge.lenis;

    const handleRefresh = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("load", handleRefresh);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(handleRefresh);
    }

    return () => {
      window.removeEventListener("load", handleRefresh);
      lenisRef.current = null;
      velocityRef.current = 0;
      bridge.destroy();
    };
  }, []);

  const stopScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      lenisRef.current?.stop();
    }
  }, []);

  const startScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      lenisRef.current?.start();
    }
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.15 });
      return;
    }
    if (typeof target === "string") {
      const el = document.querySelector(target);
      el?.scrollIntoView();
    } else if (typeof target === "number") {
      window.scrollTo({ top: target });
    } else {
      target.scrollIntoView();
    }
  }, []);

  const api = useMemo<SmoothScrollApi>(
    () => ({ stopScroll, startScroll, scrollTo, velocityRef }),
    [stopScroll, startScroll, scrollTo],
  );

  return (
    <SmoothScrollContext.Provider value={api}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
