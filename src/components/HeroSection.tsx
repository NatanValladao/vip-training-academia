import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import {
  ensureGsapRegistered,
  gsap,
  isReducedMotionPreferred,
  useGSAP,
} from "../lib/gsapSetup";
import { KineticButton } from "./KineticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface HeroSectionProps {
  onOpenBooking: () => void;
  ready?: boolean;
}

const RIBBON_TEXT = "TREINE TODO DIA · CORDEIRO RJ · VIP TRAINING · ";
const HERO_LINES = ["SUA MELHOR", "VERSÃO", "COMEÇA AQUI"] as const;

export function HeroSection({ onOpenBooking, ready = true }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const mediaParallaxRef = useRef<HTMLDivElement>(null);
  const ribbonTrackRef = useRef<HTMLDivElement>(null);
  const { velocityRef } = useSmoothScroll();

  useEffect(() => {
    if (paused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 7500);
    return () => window.clearInterval(timer);
  }, [paused, shouldReduceMotion]);

  // Choreographed Hero entrance + scroll media depth parallax
  useGSAP(
    () => {
      ensureGsapRegistered();
      if (!ready || isReducedMotionPreferred()) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (mediaParallaxRef.current) {
          gsap.fromTo(
            mediaParallaxRef.current,
            { scale: 1.09 },
            { scale: 1, duration: 1.25, ease: "power3.out" },
          );

          gsap.to(mediaParallaxRef.current, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        const lines = sectionRef.current?.querySelectorAll(".hero-line-inner");
        if (lines && lines.length > 0) {
          gsap.fromTo(
            lines,
            { yPercent: 108, opacity: 0.01 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.95,
              ease: "power4.out",
              stagger: 0.095,
              clearProps: "transform",
            },
          );
        }

        const supports = sectionRef.current?.querySelectorAll(".hero-support");
        if (supports && supports.length > 0) {
          gsap.fromTo(
            supports,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              stagger: 0.08,
              delay: 0.24,
              clearProps: "transform",
            },
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [ready] },
  );

  // Velocity-reactive GSAP infinite ticker ribbon on Slide 2
  useEffect(() => {
    if (activeSlide !== 1 || isReducedMotionPreferred()) return;
    const track = ribbonTrackRef.current;
    if (!track) return;

    ensureGsapRegistered();
    const marqueeTween = gsap.to(track, {
      xPercent: -50,
      duration: 20,
      repeat: -1,
      ease: "none",
    });

    const scaleTo = gsap.quickTo(marqueeTween, "timeScale", {
      duration: 0.45,
      ease: "power3.out",
    });

    const syncVelocity = () => {
      const v = velocityRef.current;
      const boost = Math.max(-2.2, Math.min(2.2, v * 0.08));
      scaleTo(1 + boost);
    };

    gsap.ticker.add(syncVelocity);

    return () => {
      gsap.ticker.remove(syncVelocity);
      marqueeTween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [activeSlide, velocityRef]);

  const activePhoto = GYM.images.hero[activeSlide];

  return (
    <section
      ref={sectionRef}
      id="inicio"
      data-dock-band="obsidian"
      aria-label="Apresentação VIP Training Academia"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[var(--surface-obsidian)] pb-28 pt-16"
    >
      {/* Full-bleed dark editorial photography background with GSAP scroll depth */}
      <div
        ref={mediaParallaxRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={activePhoto.src}
            src={activePhoto.src}
            alt={activePhoto.alt}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.15 : 0.65,
              ease: [0.23, 1, 0.32, 1],
            }}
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
          <h1
            aria-label="SUA MELHOR VERSÃO COMEÇA AQUI"
            className="font-display flex max-w-[14ch] flex-col items-center text-balance text-[clamp(4rem,11.5vw,9.6rem)] font-black leading-[0.86] text-[var(--ink-primary)]"
          >
            {HERO_LINES.map((line) => (
              <span key={line} className="motion-mask block">
                <span className="hero-line-inner block will-change-transform">
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="hero-support mt-6 max-w-xl text-sm font-medium tracking-[0.03em] text-[var(--ink-primary)]/90 sm:text-base">
            Treinamento personalizado, musculação e funcional em {GYM.city} · Seg
            a Sáb
          </p>

          <div className="hero-support mt-10 flex flex-col items-center gap-4">
            <KineticButton
              onClick={onOpenBooking}
              magneticStrength={0.12}
              icon={
                <ArrowUpRight
                  className="h-4 w-4 text-[var(--accent-crimson)]"
                  aria-hidden="true"
                />
              }
              className="cursor-pointer border-b border-[var(--ink-primary)]/45 bg-transparent px-1 py-2 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink-primary)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)]"
            >
              Agendar aula grátis
            </KineticButton>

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

          {/* Signature crimson velocity-reactive kinetic ticker ribbon */}
          <div className="w-full overflow-hidden border-y border-black/25 bg-[var(--surface-crimson)] py-3.5 text-[var(--ink-obsidian)] sm:py-5">
            <div
              ref={ribbonTrackRef}
              className="flex w-max will-change-transform"
            >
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

            <KineticButton
              onClick={onOpenBooking}
              magneticStrength={0.12}
              icon={
                <ArrowUpRight
                  className="h-4 w-4 text-[var(--accent-crimson)]"
                  aria-hidden="true"
                />
              }
              className="shrink-0 cursor-pointer border-b border-[var(--ink-primary)]/45 bg-transparent px-1 py-2 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink-primary)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)]"
            >
              Agendar aula grátis
            </KineticButton>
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
              className="group cursor-pointer py-4"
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
