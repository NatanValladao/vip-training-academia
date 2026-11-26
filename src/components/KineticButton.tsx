import { type ReactNode, useEffect, useRef } from "react";
import { gsap, isFinePointer } from "../lib/gsapSetup";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface KineticButtonProps {
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  type?: "button" | "submit";
  magneticStrength?: number;
}

export function KineticButton({
  children,
  icon,
  className = "",
  onClick,
  href,
  external = false,
  type = "button",
  magneticStrength = 0.14,
}: KineticButtonProps) {
  const elRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion || !isFinePointer()) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" });

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const rawX = (event.clientX - rect.left - rect.width / 2) * magneticStrength;
      const rawY = (event.clientY - rect.top - rect.height / 2) * magneticStrength;
      xTo(Math.max(-8, Math.min(8, rawX)));
      yTo(Math.max(-8, Math.min(8, rawY)));
    };

    const handleLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);

    return () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      gsap.set(el, { clearProps: "x,y" });
    };
  }, [magneticStrength, reducedMotion]);

  const stringLabel = typeof children === "string" ? children : undefined;

  const innerContent = (
    <span className="roll-label inline-flex items-center justify-center gap-1.5">
      <span className="roll-label-primary inline-flex items-center gap-1.5">
        <span>{children}</span>
        {icon}
      </span>
      <span
        aria-hidden="true"
        className="roll-label-clone inline-flex items-center gap-1.5"
      >
        {/* Use CSS attr() for string labels so DOM/AI scrapers never read doubled CTA anchor text. */}
        {stringLabel ? (
          <span className="roll-label-clone-text" data-label={stringLabel} />
        ) : (
          <span>{children}</span>
        )}
        {icon}
      </span>
    </span>
  );

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onClick={onClick}
        className={`kinetic-trigger pressable ${className}`}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      className={`kinetic-trigger pressable ${className}`}
    >
      {innerContent}
    </button>
  );
}
