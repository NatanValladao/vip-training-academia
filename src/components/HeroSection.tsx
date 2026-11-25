import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";

export interface HeroSectionProps {
  onOpenBooking: () => void;
}

const RIBBON_TEXT = "TREINE TODO DIA · CORDEIRO RJ · VIP TRAINING · ";

export function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 7500);
    return () => window.clearInterval(timer);
  }, [paused, shouldReduceMotion]);

  const activePhoto = GYM.images.hero[activeSlide];

  return (
    <section
      id="inicio"
      data-dock-band="obsidian"
      aria-label="Apresentação VIP Training Academia"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[var(--surface-obsidian)] pb-28 pt-16"
    >
      {/* Full-bleed dark editorial photography background */}
      <div className="pointer-events-none absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={activePhoto.src}
            src={activePhoto.src}
            alt={activePhoto.alt}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              activeSlide === 0
                ? "linear-gradient(180deg, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.62) 48%, rgba(9,9,11,0.92) 100%)"
                : "linear-gradient(180deg, rgba(9,9,11,0.45) 0%, rgba(9,9,11,0.5) 55%, rgba(9,9,11,0.94) 100%)",
          }}
        />
      </div>

      {/* Foreground slide content */}
      {activeSlide === 0 ? (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8">
          <h1 className="font-display max-w-[14ch] text-balance text-[clamp(4rem,11.5vw,9.6rem)] font-black leading-[0.86] text-[var(--ink-primary)]">
            SUA MELHOR VERSÃO COMEÇA AQUI
          </h1>

          <p className="mt-6 max-w-xl text-sm font-medium tracking-[0.03em] text-[var(--ink-primary)]/90 sm:text-base">
            Treinamento personalizado, musculação e funcional em {GYM.city} · Seg
            a Sáb
          </p>

          <div className="mt-10 flex flex-col items-center gap-5">
            <button
              type="button"
              onClick={onOpenBooking}
              className="pressable cursor-pointer rounded-[100%] border border-[var(--ink-primary)]/85 bg-[var(--surface-obsidian)]/45 px-10 py-5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-primary)] hover:border-[var(--surface-crimson)] hover:bg-[var(--surface-crimson)] sm:px-12 sm:py-6"
            >
              Agendar aula grátis
            </button>

            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)] hover:underline"
            >
              <span className="tabular-nums">
                WhatsApp {GYM.whatsappDisplay}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex w-full flex-col justify-center">
          <h1 className="sr-only">
            VIP Training Academia — Treine todo dia em Cordeiro, RJ
          </h1>

          {/* Signature crimson kinetic ticker ribbon */}
          <div
            aria-label="Treine todo dia em Cordeiro, RJ"
            className="w-full overflow-hidden border-y border-black/25 bg-[var(--surface-crimson)] py-3.5 text-[var(--ink-obsidian)] sm:py-5"
          >
            <div className="marquee-track">
              <div className="flex shrink-0 items-center">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span
                    key={`a-${index}`}
                    className="font-display whitespace-nowrap px-3 text-[clamp(3.2rem,8.5vw,7rem)] font-black leading-[0.88] text-[var(--ink-obsidian)]"
                  >
                    {RIBBON_TEXT}
                  </span>
                ))}
              </div>
              <div className="flex shrink-0 items-center" aria-hidden="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span
                    key={`b-${index}`}
                    className="font-display whitespace-nowrap px-3 text-[clamp(3.2rem,8.5vw,7rem)] font-black leading-[0.88] text-[var(--ink-obsidian)]"
                  >
                    {RIBBON_TEXT}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mx-auto mt-10 flex w-full max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-end sm:px-8">
            <div className="max-w-md">
              <p className="font-display text-3xl font-extrabold leading-[0.95] text-[var(--ink-primary)] sm:text-5xl">
                RUA JOSÉ CARLOS BOARETO, 50 · SEG A SÁB
              </p>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Loteamento Cesinha, {GYM.city}. Musculação, funcional e
                acompanhamento individual.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenBooking}
              className="pressable shrink-0 cursor-pointer rounded-[100%] border border-[var(--ink-primary)]/85 bg-[var(--surface-obsidian)]/60 px-10 py-5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-primary)] hover:border-[var(--surface-crimson)] hover:bg-[var(--surface-crimson)]"
            >
              Agendar aula grátis
            </button>
          </div>
        </div>
      )}

      {/* Phive-style 2-bar bottom slide switcher cleared cleanly above the floating dock */}
      <div
        role="group"
        aria-label="Alternar destaque da capa"
        className="absolute inset-x-0 bottom-24 z-20 flex items-center justify-center gap-3 px-5"
      >
        {([0, 1] as const).map((slideIndex) => {
          const isActive = activeSlide === slideIndex;
          return (
            <button
              key={slideIndex}
              type="button"
              aria-label={`Slide ${slideIndex + 1}`}
              aria-pressed={isActive}
              onClick={() => setActiveSlide(slideIndex)}
              className="group cursor-pointer py-3"
            >
              <span
                className={`block h-[3px] w-14 transition-[background-color,transform] duration-200 ease-[var(--ease-out)] sm:w-20 ${
                  isActive
                    ? "bg-[var(--accent-crimson)]"
                    : "bg-white/30 group-hover:bg-white/60"
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
