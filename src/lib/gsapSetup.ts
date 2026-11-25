import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

// Avoid ScrollTrigger `once: true`, which splices `_triggers` mid-refresh when re-enabling motion while scrolled down.
export const REVEAL_TOGGLE_ACTIONS = "play complete none none";

export function isBrowserVisualRuntime(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return !/jsdom/i.test(window.navigator?.userAgent ?? "");
}

export function ensureGsapRegistered(): boolean {
  if (registered) return true;
  if (!isBrowserVisualRuntime()) {
    return false;
  }
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
  return true;
}

ensureGsapRegistered();

export function isFinePointer(): boolean {
  if (!isBrowserVisualRuntime()) {
    return false;
  }
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export { gsap, ScrollTrigger };
