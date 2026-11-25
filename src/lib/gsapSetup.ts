import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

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
  gsap.registerPlugin(ScrollTrigger, useGSAP);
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

export { gsap, ScrollTrigger, useGSAP };
