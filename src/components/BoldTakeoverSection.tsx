import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { GYM } from "../data/gym";

export function BoldTakeoverSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Non-overlapping vertical stretch windows prevent TREINO and FORTE from colliding mid-scroll.
  const treinoScaleY = useTransform(scrollYProgress, [0.06, 0.38], [1, 1.32]);
  const scriptY = useTransform(scrollYProgress, [0.1, 0.56], [10, -14]);
  const forteScaleY = useTransform(scrollYProgress, [0.52, 0.86], [1.26, 1]);

  return (
    <section
      ref={sectionRef}
      aria-label="Treino forte na VIP Training"
      className="relative overflow-hidden bg-[var(--surface-crimson)] text-[var(--ink-obsidian)]"
    >
      {/* Crimson display typography stage */}
      <div
        data-dock-band="crimson"
        className="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-10 px-4 py-16 sm:min-h-[82svh] sm:justify-between sm:gap-16 sm:px-8 sm:py-24"
      >
        <div className="relative flex w-full flex-col items-center">
          <motion.span
            style={
              shouldReduceMotion
                ? undefined
                : { scaleY: treinoScaleY, transformOrigin: "50% 0%" }
            }
            className="font-display block select-none text-center text-[clamp(5.6rem,22vw,18rem)] font-black leading-[0.78] tracking-[-0.03em] text-[var(--ink-obsidian)]"
          >
            TREINO
          </motion.span>

          <motion.span
            style={shouldReduceMotion ? undefined : { y: scriptY }}
            className="font-script pointer-events-none relative z-10 -mt-6 -rotate-6 select-none text-[clamp(3.4rem,11vw,8.5rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_6px_24px_rgba(9,9,11,0.35)] sm:-mt-12"
          >
            Vem
          </motion.span>
        </div>

        <motion.span
          style={
            shouldReduceMotion
              ? undefined
              : { scaleY: forteScaleY, transformOrigin: "50% 100%" }
          }
          className="font-display block select-none text-center text-[clamp(5.2rem,20vw,16.5rem)] font-black leading-[0.78] tracking-[-0.03em] text-[var(--ink-obsidian)]"
        >
          FORTE
        </motion.span>
      </div>

      {/* Full-bleed dark athletic exit bridges crimson back to obsidian */}
      <div
        data-dock-band="obsidian"
        className="relative h-[44svh] min-h-[260px] w-full overflow-hidden sm:h-[56svh]"
      >
        <img
          src={GYM.images.takeoverBleed.src}
          alt={GYM.images.takeoverBleed.alt}
          loading="lazy"
          className="h-full w-full object-cover object-center"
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
