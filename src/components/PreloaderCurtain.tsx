import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
} from "../lib/gsapSetup";
import { BrandMark } from "./BrandMark";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface PreloaderCurtainProps {
  reducedMotion?: boolean;
  onComplete?: () => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function PreloaderCurtain({
  reducedMotion: reducedMotionProp,
  onComplete,
}: PreloaderCurtainProps) {
  const { reducedMotion: contextReducedMotion } = useSmoothScroll();
  const skip =
    (reducedMotionProp ?? contextReducedMotion) || !isBrowserVisualRuntime();
  // Start false so SSR prerendered HTML matches client hydration 1:1 without blocking initial content.
  const [visible, setVisible] = useState(false);
  const curtainRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const hasPlayedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useIsomorphicLayoutEffect(() => {
    if (hasPlayedRef.current) return;
    if (skip) {
      hasPlayedRef.current = true;
      onCompleteRef.current?.();
      return;
    }
    setVisible(true);
  }, [skip]);

  useEffect(() => {
    if (!visible || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    ensureGsapRegistered();
    const curtain = curtainRef.current;
    if (!curtain) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
          onCompleteRef.current?.();
        },
      });

      tl.fromTo(
        markRef.current,
        { yPercent: 20, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.34, ease: "power3.out" },
      )
        .fromTo(
          progressRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.38, ease: "power3.inOut" },
          0.08,
        )
        .to(
          markRef.current,
          { yPercent: -20, autoAlpha: 0, duration: 0.24, ease: "power3.in" },
          0.44,
        )
        .to(
          curtain,
          { yPercent: -100, duration: 0.56, ease: "power4.inOut" },
          0.48,
        );
    }, curtainRef);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--surface-crimson)] px-6 text-[var(--ink-primary)]"
    >
      <div ref={markRef} className="flex flex-col items-center gap-5">
        <BrandMark variant="monochrome" showMonogram className="scale-125" />
        <div className="h-[2px] w-40 overflow-hidden bg-black/25">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[var(--ink-primary)]"
          />
        </div>
      </div>
    </div>
  );
}
