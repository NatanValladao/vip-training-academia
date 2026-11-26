import { type RefObject, useEffect, useRef, useState } from "react";
import { useSmoothScroll } from "../components/SmoothScrollProvider";
import { isBrowserVisualRuntime } from "./gsapSetup";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface OverlayLockOptions {
  open: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusOnClose?: boolean;
}

/**
 * Custom-overlay modality lock (used by FloatingDock's bottom monolith where native <dialog>
 * cannot stay fused to the bottom dock bar). Uses `inert` on background landmarks instead of
 * mutating `body.style.overflow` so the root scrollbar never shifts layout.
 */
export function useOverlayLock({
  open,
  containerRef,
  onClose,
  initialFocusRef,
  restoreFocusOnClose = false,
}: OverlayLockOptions): void {
  const { stopScroll, startScroll } = useSmoothScroll();
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement as HTMLElement | null;
    const backgroundRegions = Array.from(
      document.querySelectorAll<HTMLElement>("main, footer"),
    ).filter((el) => !containerRef.current?.contains(el));
    const previousInert = backgroundRegions.map((el) => Boolean(el.inert));
    backgroundRegions.forEach((el) => {
      el.inert = true;
    });

    stopScroll();
    initialFocusRef?.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && containerRef.current) {
        const focusables =
          containerRef.current.querySelectorAll<HTMLElement>(
            FOCUSABLE_SELECTOR,
          );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        // Pull focus back inside overlay if an inner view swap unmounted the previously focused element.
        if (!active || !containerRef.current.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      backgroundRegions.forEach((el, index) => {
        el.inert = previousInert[index];
      });
      startScroll();
      if (restoreFocusOnClose) {
        openerRef.current?.focus();
      }
    };
  }, [
    open,
    containerRef,
    initialFocusRef,
    restoreFocusOnClose,
    stopScroll,
    startScroll,
  ]);
}

export function useDelayedUnmount(open: boolean, exitMs: number): boolean {
  const [keepingMounted, setKeepingMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setKeepingMounted(true);
      return;
    }

    if (exitMs <= 0 || !isBrowserVisualRuntime()) {
      setKeepingMounted(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setKeepingMounted(false);
    }, exitMs);

    return () => window.clearTimeout(timer);
  }, [open, exitMs]);

  return open || keepingMounted;
}
