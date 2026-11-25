import { useRef } from "react";
import { GYM } from "../data/gym";
import {
  ensureGsapRegistered,
  gsap,
  isReducedMotionPreferred,
  useGSAP,
} from "../lib/gsapSetup";

export function BoldTakeoverSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const treinoRef = useRef<HTMLSpanElement>(null);
  const vemRef = useRef<HTMLSpanElement>(null);
  const forteRef = useRef<HTMLSpanElement>(null);
  const bleedWrapRef = useRef<HTMLDivElement>(null);
  const bleedImgRef = useRef<HTMLImageElement>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (isReducedMotionPreferred()) return;

      const mm = gsap.matchMedia();

      // Desktop: Phive-style scroll-pinned kinetic stretch & handoff
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          if (
            !pinStageRef.current ||
            !treinoRef.current ||
            !vemRef.current ||
            !forteRef.current
          ) {
            return;
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinStageRef.current,
              start: "top top",
              end: "+=140%",
              scrub: 1.05,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.fromTo(
            treinoRef.current,
            { scaleY: 1, yPercent: 0, opacity: 1 },
            {
              scaleY: 2.05,
              transformOrigin: "50% 0%",
              ease: "none",
              duration: 0.45,
            },
            0,
          )
            .fromTo(
              vemRef.current,
              { yPercent: 18, rotation: -6 },
              { yPercent: -42, rotation: -2, ease: "none", duration: 0.55 },
              0,
            )
            .to(
              treinoRef.current,
              {
                scaleY: 0.9,
                yPercent: -35,
                opacity: 0.08,
                ease: "none",
                duration: 0.35,
              },
              0.46,
            )
            .fromTo(
              forteRef.current,
              { yPercent: 34, scaleY: 1.48 },
              {
                yPercent: 0,
                scaleY: 1,
                transformOrigin: "50% 100%",
                ease: "none",
                duration: 0.52,
              },
              0.42,
            );
        },
      );

      // Clip-path curtain + subtle scale settle on the dark gym photo bleed
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!bleedWrapRef.current || !bleedImgRef.current) return;

        gsap.fromTo(
          bleedImgRef.current,
          { scale: 1.14, yPercent: -6 },
          {
            scale: 1,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: bleedWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Treino forte na VIP Training"
      className="relative overflow-x-clip bg-[var(--surface-crimson)] text-[var(--ink-obsidian)]"
    >
      {/* Crimson display typography stage (pinned on desktop, compact on mobile) */}
      <div
        ref={pinStageRef}
        data-dock-band="crimson"
        className="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-10 px-4 py-16 sm:px-8 lg:min-h-[100svh] lg:justify-between lg:gap-8 lg:py-20"
      >
        <div className="relative flex w-full flex-col items-center">
          <span
            ref={treinoRef}
            className="font-display block select-none text-center text-[clamp(5.6rem,22vw,18rem)] font-black leading-[0.78] tracking-[-0.03em] text-[var(--ink-obsidian)] will-change-transform"
          >
            TREINO
          </span>

          <span
            ref={vemRef}
            className="font-script pointer-events-none relative z-10 -mt-6 -rotate-6 select-none text-[clamp(3.4rem,11vw,8.5rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_6px_24px_rgba(9,9,11,0.35)] will-change-transform sm:-mt-12"
          >
            Vem
          </span>
        </div>

        <span
          ref={forteRef}
          className="font-display block select-none text-center text-[clamp(5.2rem,20vw,16.5rem)] font-black leading-[0.78] tracking-[-0.03em] text-[var(--ink-obsidian)] will-change-transform"
        >
          FORTE
        </span>
      </div>

      {/* Full-bleed dark athletic exit bridges crimson back to obsidian */}
      <div
        ref={bleedWrapRef}
        data-dock-band="obsidian"
        className="relative h-[44svh] min-h-[260px] w-full overflow-hidden sm:h-[58svh]"
      >
        <img
          ref={bleedImgRef}
          src={GYM.images.takeoverBleed.src}
          alt={GYM.images.takeoverBleed.alt}
          loading="lazy"
          className="h-full w-full object-cover object-center will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(212,10,24,0.42) 0%, rgba(9,9,11,0.28) 38%, rgba(9,9,11,1) 100%)",
          }}
        />
      </div>
    </section>
  );
}
