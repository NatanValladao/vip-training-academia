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
  useState,
} from "react";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
  ScrollTrigger,
} from "../lib/gsapSetup";
import {
  createLenisGsapBridge,
  type LenisBridge,
  scrollNativeTo,
} from "../lib/lenisController";

const STORAGE_KEY = "vip-reduce-motion";

function readInitialReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export interface SmoothScrollApi {
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  stopScroll: () => void;
  startScroll: () => void;
  scrollTo: (target: string | number | HTMLElement) => void;
  velocityRef: MutableRefObject<number>;
}

const fallbackVelocityRef: MutableRefObject<number> = { current: 0 };

const SmoothScrollContext = createContext<SmoothScrollApi>({
  reducedMotion: false,
  toggleReducedMotion: () => {},
  stopScroll: () => {},
  startScroll: () => {},
  scrollTo: scrollNativeTo,
  velocityRef: fallbackVelocityRef,
});

export function useSmoothScroll(): SmoothScrollApi {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    readInitialReducedMotion,
  );
  const bridgeRef = useRef<LenisBridge<Lenis> | null>(null);
  const velocityRef = useRef<number>(0);
  const lockCountRef = useRef<number>(0);
  const pendingScrollTargetRef = useRef<string | number | HTMLElement | null>(
    null,
  );

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion
      ? "true"
      : "false";
    try {
      window.localStorage.setItem(STORAGE_KEY, String(reducedMotion));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }, [reducedMotion]);

  useEffect(() => {
    ensureGsapRegistered();
    const shouldSkipLenis = reducedMotion || !isBrowserVisualRuntime();

    const bridge = createLenisGsapBridge<Lenis>({
      reducedMotion: shouldSkipLenis,
      createLenis: () =>
        new Lenis({
          autoRaf: false,
          lerp: 0.08,
          smoothWheel: true,
          wheelMultiplier: 0.92,
          // Explicit in-site "Reduzir movimento" toggle controls motion so Windows taskbar settings don't kill page animations.
          respectReducedMotion: false,
        }),
      ticker: gsap.ticker,
      onScrollTriggerUpdate: (instance) => {
        velocityRef.current = instance.velocity;
        ScrollTrigger.update();
      },
    });

    bridgeRef.current = bridge;
    if (bridge.lenis && lockCountRef.current > 0) {
      bridge.lenis.stop();
    }

    const handleRefresh = () => {
      if (!disposed) ScrollTrigger.refresh();
    };

    let disposed = false;
    const rafRefreshId = window.requestAnimationFrame(handleRefresh);
    window.addEventListener("load", handleRefresh);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(handleRefresh);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafRefreshId);
      window.removeEventListener("load", handleRefresh);
      bridgeRef.current = null;
      velocityRef.current = 0;
      bridge.destroy();
    };
  }, [reducedMotion]);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
  }, []);

  const stopScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      bridgeRef.current?.lenis?.stop();
    }
  }, []);

  const startScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      bridgeRef.current?.lenis?.start();
      // Run any scroll requested while an overlay was closing AFTER lenis.start() (which resets animations).
      const pending = pendingScrollTargetRef.current;
      pendingScrollTargetRef.current = null;
      if (pending !== null) {
        if (bridgeRef.current) {
          bridgeRef.current.scrollTo(pending);
        } else {
          scrollNativeTo(pending);
        }
      }
    }
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    if (lockCountRef.current > 0) {
      pendingScrollTargetRef.current = target;
      return;
    }
    if (bridgeRef.current) {
      bridgeRef.current.scrollTo(target);
      return;
    }
    scrollNativeTo(target);
  }, []);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      reducedMotion,
      toggleReducedMotion,
      stopScroll,
      startScroll,
      scrollTo,
      velocityRef,
    }),
    [reducedMotion, toggleReducedMotion, stopScroll, startScroll, scrollTo],
  );

  return (
    <SmoothScrollContext.Provider value={api}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
