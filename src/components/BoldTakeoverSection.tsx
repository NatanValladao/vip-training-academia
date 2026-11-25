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

  const treinoScaleY = useTransform(scrollYProgress, [0.06, 0.5], [1, 1.72]);
  const scriptY = useTransform(scrollYProgress, [0.1, 0.6], [14, -22]);
  const forteScaleY = useTransform(scrollYProgress, [0.38, 0.82], [1.38, 1]);

  return (
    <section
      ref={sectionRef}
      data-dock-band="crimson"
      aria-label="Treino forte na VIP Training"
      className="relative overflow-hidden bg-[var(--surface-crimson)] text-[var(--ink-obsidian)]"
    >
      {/* Top kinetic stretch stage */}
      <div className="mx-auto flex min-h-[78svh] max-w-[1440px] flex-col items-center justify-between px-4 pt-20 pb-14 sm:min-h-[96svh] sm:px-8 sm:pt-28">
        <div className="relative flex w-full flex-col items-center">
          <motion.span
            style={
              shouldReduceMotion
                ? undefined
                : { scaleY: treinoScaleY, transformOrigin: "50% 0%" }
            }
            className="font-display block select-none text-center text-[clamp(6.2rem,24vw,20rem)] font-black leading-[0.76] tracking-[-0.03em] text-[var(--ink-obsidian)]"
          >
            TREINO
          </motion.span>

          <motion.span
            style={shouldReduceMotion ? undefined : { y: scriptY }}
            className="font-script pointer-events-none relative z-10 -mt-8 -rotate-6 select-none text-[clamp(3.8rem,12vw,9.5rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_6px_24px_rgba(9,9,11,0.35)] sm:-mt-16"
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
          className="font-display mt-16 block select-none text-center text-[clamp(5.6rem,21vw,17.5rem)] font-black leading-[0.78] tracking-[-0.03em] text-[var(--ink-obsidian)] sm:mt-28"
        >
          FORTE
        </motion.span>
      </div>

      {/* Full-bleed atmospheric photo exit bridging crimson back to obsidian */}
      <div className="relative h-[46svh] min-h-[280px] w-full overflow-hidden sm:h-[58svh]">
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
              "linear-gradient(180deg, rgba(212,10,24,0.42) 0%, rgba(9,9,11,0.22) 40%, rgba(9,9,11,1) 100%)",
          }}
        />
      </div>
    </section>
  );
}
