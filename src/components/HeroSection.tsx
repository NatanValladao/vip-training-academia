import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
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
  const [slide2Loaded, setSlide2Loaded] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const mediaParallaxRef = useRef<HTMLDivElement>(null);
  const ribbonTrackRef = useRef<HTMLDivElement>(null);
  const { reducedMotion, velocityRef } = useSmoothScroll();

  useEffect(() => {
    if (activeSlide === 1) {
      setSlide2Loaded(true);
    }
  }, [activeSlide]);

  // Pause auto-advance and Slide 2 60fps ticker whenever the Hero scrolls off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      hoverPaused ||
      userPaused ||
      !inView ||
      reducedMotion ||
      !isBrowserVisualRuntime()
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 7500);
    return () => window.clearInterval(timer);
  }, [hoverPaused, userPaused, inView, reducedMotion]);

  // Choreographed Hero entrance + scroll media depth parallax
  useEffect(() => {
    ensureGsapRegistered();
    if (!ready || reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      if (mediaParallaxRef.current) {
        gsap.fromTo(
          mediaParallaxRef.current,
          { scale: 1.09 },
          { scale: 1, duration: 1.15, ease: "power3.out" },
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
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.09,
            clearProps: "transform",
          },
        );
      }

      const supports = sectionRef.current?.querySelectorAll(".hero-support");
      if (supports && supports.length > 0) {
        gsap.fromTo(
          supports,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.075,
            delay: 0.2,
            clearProps: "transform",
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  // Velocity-reactive GSAP infinite ticker ribbon on Slide 2 (only while Hero is visible & unpaused)
  useEffect(() => {
    if (
      activeSlide !== 1 ||
      userPaused ||
      !inView ||
      reducedMotion ||
      !isBrowserVisualRuntime()
    ) {
      return;
    }
    const track = ribbonTrackRef.current;
    if (!track) return;

    ensureGsapRegistered();
    const marqueeTween = gsap.to(track, {
      xPercent: -50,
      duration: 20,
      repeat: -1,
      ease: "none",
    });
    // Start 100 loops ahead so upward-scroll negative timeScale never hits totalTime 0 and stalls.
    marqueeTween.totalTime(2000);

    const scaleTo = gsap.quickTo(marqueeTween, "timeScale", {
      duration: 0.45,
      ease: "power3.out",
    });

    const syncVelocity = () => {
      const v = velocityRef.current;
      const boost = Math.max(-1.8, Math.min(2.2, v * 0.08));
      scaleTo(1 + boost);
    };

    gsap.ticker.add(syncVelocity);

    return () => {
      gsap.ticker.remove(syncVelocity);
      marqueeTween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  }, [activeSlide, userPaused, inView, reducedMotion, velocityRef]);

  const slide1 = GYM.images.hero[0];
  const slide2 = GYM.images.hero[1];
  const photoTransitionClass = reducedMotion
    ? "transition-opacity duration-150 ease-[var(--ease-out)]"
    : "transition-[opacity,transform] duration-[700ms] ease-[var(--ease-out)]";

  return (
    <section
      ref={sectionRef}
      id="inicio"
      data-dock-band="obsidian"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHoverPaused(false);
        }
      }}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[var(--surface-obsidian)] pb-24 pt-16 sm:pt-20"
    >
      {/* Full-bleed dark editorial photography background with subtle opacity + scale crossfade */}
      <div
        ref={mediaParallaxRef}
        className="pointer-events-none absolute inset-0"
      >
        <picture key={slide1.src}>
          <source srcSet={slide1.webp} type="image/webp" />
          <img
            src={slide1.src}
            alt={slide1.alt}
            width={slide1.width}
            height={slide1.height}
            fetchPriority="high"
            onLoad={(e) => {
              e.currentTarget.style.display = "";
            }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className={`absolute inset-0 h-full w-full object-cover object-center ${photoTransitionClass} ${
              activeSlide === 0
                ? "scale-100 opacity-100"
                : reducedMotion
                  ? "opacity-0"
                  : "scale-[1.03] opacity-0"
            }`}
          />
        </picture>
        {(activeSlide === 1 || slide2Loaded) && (
          <picture key={slide2.src}>
            <source srcSet={slide2.webp} type="image/webp" />
            <img
              src={slide2.src}
              alt={slide2.alt}
              width={slide2.width}
              height={slide2.height}
              fetchPriority="low"
              loading="lazy"
              onLoad={(e) => {
                e.currentTarget.style.display = "";
              }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className={`hero-fade-in absolute inset-0 h-full w-full object-cover object-center ${photoTransitionClass} ${
                activeSlide === 1
                  ? "scale-100 opacity-100"
                  : reducedMotion
                    ? "opacity-0"
                    : "scale-[1.03] opacity-0"
              }`}
            />
          </picture>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-500 ease-[var(--ease-out)]"
          style={{
            background:
              activeSlide === 0
                ? "linear-gradient(180deg, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.62) 48%, rgba(9,9,11,0.92) 100%)"
                : "linear-gradient(180deg, rgba(9,9,11,0.45) 0%, rgba(9,9,11,0.5) 55%, rgba(9,9,11,0.94) 100%)",
          }}
        />
      </div>

      {/* Foreground slide content in flex-1 flow so 320px and 200% zoom never collide with controls */}
      <div className="relative z-10 flex w-full flex-1 flex-col justify-center">
        {activeSlide === 0 ? (
          <div
            key="hero-slide-0"
            className={`${slide2Loaded ? "hero-slide-enter " : ""}forced-colors-plate mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8`}
          >
            <h1
              aria-label="SUA MELHOR VERSÃO COMEÇA AQUI"
              className="font-display flex max-w-[14ch] flex-col items-center text-balance text-[clamp(3.6rem,11.5vw,9.6rem)] font-black leading-[0.86] text-[var(--ink-primary)]"
            >
              {HERO_LINES.map((line) => (
                <span key={line} className="motion-mask block">
                  <span className="hero-line-inner block">{line}</span>
                </span>
              ))}
            </h1>

            <p className="hero-support mt-6 max-w-xl text-sm font-medium tracking-[0.03em] text-[var(--ink-primary)]/90 sm:text-base">
              Treinamento personalizado, musculação e funcional
              {GYM.city ? ` em ${GYM.city}` : ""} · Seg a Sáb
            </p>

            <div className="hero-support mt-8 flex flex-col items-center gap-4 sm:mt-10">
              <KineticButton
                onClick={onOpenBooking}
                magneticStrength={0.12}
                icon={
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--accent-crimson)]"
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
                className="inline-flex max-w-full items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)] hover:underline"
              >
                <span className="tabular-nums min-w-0 [overflow-wrap:anywhere]">
                  WhatsApp {GYM.whatsappDisplay}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div
            key="hero-slide-1"
            className="hero-slide-enter flex w-full flex-col justify-center"
          >
            <h1 className="sr-only">
              VIP Training Academia — Treine todo dia em Cordeiro, RJ
            </h1>

            {/* Signature crimson velocity-reactive kinetic ticker ribbon */}
            <div className="w-full overflow-hidden border-y border-black/25 bg-[var(--surface-crimson)] py-3.5 text-[var(--ink-obsidian)] sm:py-5">
              <div ref={ribbonTrackRef} className="flex w-max">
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

            <div className="forced-colors-plate mx-auto mt-10 flex w-full max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-end sm:px-8">
              <div className="min-w-0 max-w-md">
                <p className="font-display text-3xl font-extrabold leading-[0.95] text-[var(--ink-primary)] [overflow-wrap:anywhere] sm:text-5xl">
                  {GYM.address || GYM.brandName}
                </p>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  {GYM.city ? `${GYM.city} · Seg a Sáb. ` : ""}Musculação,
                  funcional e acompanhamento individual.
                </p>
              </div>

              <KineticButton
                onClick={onOpenBooking}
                magneticStrength={0.12}
                icon={
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--accent-crimson)]"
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
      </div>

      {/* 2-bar slide switcher + visible WCAG 2.2.2 Pause/Play control in normal flow above dock */}
      <div
        role="group"
        aria-label="Alternar destaque da capa"
        className="relative z-20 mt-8 flex items-center justify-center gap-3 px-5"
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

        <button
          type="button"
          onClick={() => setUserPaused((prev) => !prev)}
          aria-label={
            userPaused
              ? "Retomar apresentação da capa"
              : "Pausar apresentação da capa"
          }
          className="group ml-1 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-[var(--ink-primary)] hover:text-[var(--accent-crimson)]"
        >
          <span className="pressable inline-flex h-7 w-7 items-center justify-center border border-white/30 bg-[var(--surface-obsidian)]/75 group-hover:border-white/65">
            {userPaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </section>
  );
}
