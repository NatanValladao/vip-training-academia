import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
  REVEAL_TOGGLE_ACTIONS,
} from "../lib/gsapSetup";
import { KineticButton } from "./KineticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface ExperienceSectionProps {
  onOpenBooking: () => void;
}

const DESKTOP_GRID_PLACEMENTS = [
  "lg:col-start-1 lg:col-span-3 lg:row-start-1 aspect-[4/5]",
  "lg:col-start-8 lg:col-span-3 lg:row-start-1 lg:mt-16 aspect-[3/2]",
  "lg:col-start-1 lg:col-span-3 lg:row-start-2 lg:mt-10 aspect-[3/2]",
  "lg:col-start-9 lg:col-span-2 lg:row-start-2 lg:mt-20 aspect-[3/4]",
  "lg:col-start-1 lg:col-span-3 lg:row-start-3 aspect-[3/4]",
  "lg:col-start-8 lg:col-span-3 lg:row-start-3 lg:mt-12 aspect-[3/4]",
] as const;

const PARALLAX_OFFSETS = [-44, 52, -58, 42, -48, 56] as const;

export function ExperienceSection({ onOpenBooking }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add("all", () => {
      const statement = sectionRef.current?.querySelector(".exp-statement");
      if (statement) {
        gsap.fromTo(
          statement,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power4.out",
            scrollTrigger: {
              trigger: statement,
              start: "top 95%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }

      const lockup = sectionRef.current?.querySelector(".exp-lockup");
      if (lockup) {
        gsap.fromTo(
          lockup,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power4.out",
            scrollTrigger: {
              trigger: lockup,
              start: "top 92%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }

      // Phive-style clip-path curtain reveal + inner image zoom settle
      const figures = gsap.utils.toArray<HTMLElement>(".exp-photo-frame");
      figures.forEach((figure) => {
        const img = figure.querySelector("img");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: figure,
            start: "top 92%",
            toggleActions: REVEAL_TOGGLE_ACTIONS,
          },
        });

        tl.fromTo(
          figure,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            duration: 1.0,
            ease: "power4.out",
            clearProps: "clipPath",
          },
        );

        if (img) {
          tl.fromTo(
            img,
            { scale: 1.12 },
            { scale: 1, duration: 1.1, ease: "power3.out" },
            0,
          );
        }
      });

      const pillars = gsap.utils.toArray<HTMLElement>(".exp-pillar-item");
      if (pillars.length > 0) {
        gsap.fromTo(
          pillars,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.065,
            scrollTrigger: {
              trigger: pillars[0],
              start: "top 95%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }
    });

    // Desktop-only multi-speed sparse photo parallax (Phive Clubs signature depth)
    mm.add("(min-width: 1024px)", () => {
      const figures = gsap.utils.toArray<HTMLElement>(".exp-photo-frame");
      figures.forEach((figure, index) => {
        const offset = PARALLAX_OFFSETS[index] ?? 40;
        gsap.fromTo(
          figure,
          { y: offset },
          {
            y: -offset,
            ease: "none",
            scrollTrigger: {
              trigger: figure,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.15,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="experiencia"
      data-dock-band="obsidian"
      className="relative bg-[var(--surface-obsidian)] pt-24 pb-20 sm:pt-32 sm:pb-28"
    >
      {/* Opening bold editorial statement */}
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <p className="exp-statement text-balance text-lg font-semibold uppercase leading-snug tracking-[0.04em] text-[var(--accent-crimson)] sm:text-2xl">
          Nova gestão em Cordeiro. Acompanhamento de perto em cada série, do
          primeiro treino à evolução real.
        </p>
      </div>

      {/* Sparse asymmetrical 10-column editorial photo grid + sticky center lockup */}
      <div className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-24 sm:px-8">
        {/* Sticky center lockup on desktop with obsidian backdrop protection against scrolling photos */}
        <div className="exp-lockup relative z-20 mx-auto max-w-xl py-6 text-center lg:sticky lg:top-[22vh] lg:bg-[var(--surface-obsidian)]/90 lg:px-8 lg:py-8">
          <div className="relative inline-block">
            <h2
              id="experiencia-heading"
              className="font-display text-[clamp(4.4rem,10vw,8.6rem)] font-black leading-[0.84] text-[var(--accent-crimson)]"
            >
              VIP TRAINING
            </h2>
            <span className="font-script pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 -rotate-3 whitespace-nowrap text-[clamp(2.5rem,5.2vw,4.5rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)]">
              Nova fase
            </span>
          </div>

          <p className="mx-auto mt-8 max-w-lg text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            A antiga TX Personal virou VIP Training Academia. Estrutura
            organizada em Cordeiro para quem prefere correção técnica de verdade
            em vez de fichas largadas na prancheta.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <KineticButton
              onClick={onOpenBooking}
              className="cursor-pointer rounded-full bg-[var(--surface-crimson)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
            >
              Agendar Aula Experimental
            </KineticButton>

            <KineticButton
              href={buildDirectWhatsAppUrl()}
              external
              icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
              className="inline-flex items-center rounded-full border border-white/30 bg-[var(--surface-obsidian)]/85 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:border-white hover:bg-white hover:text-[var(--ink-obsidian)]"
            >
              Falar no WhatsApp
            </KineticButton>
          </div>
        </div>

        {/* Sparse 10-column photo cadence behind sticky lockup on desktop, 2-col mosaic on mobile */}
        {GYM.images.experience.length > 0 && (
          <div
            className={`mt-12 grid grid-cols-2 gap-4 lg:grid-cols-10 lg:gap-5 ${
              GYM.images.experience.length >= 2 ? "lg:-mt-72" : ""
            }`}
          >
            {GYM.images.experience.map((photo, index) => (
              <figure
                key={photo.src}
                className={`exp-photo-frame group overflow-hidden bg-[var(--surface-elevated)] ${
                  DESKTOP_GRID_PLACEMENTS[index] ?? "aspect-[4/5]"
                } ${index % 2 === 1 ? "mt-6 lg:mt-0" : ""}`}
              >
                <picture key={photo.src}>
                  <source srcSet={photo.webp} type="image/webp" />
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    onLoad={(e) => {
                      e.currentTarget.style.display = "";
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="hover-zoom-img h-full w-full object-cover opacity-85 brightness-90"
                  />
                </picture>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Hairline-divided architectural pillars strip */}
      {GYM.pillars.length > 0 && (
        <div className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28 sm:px-8">
          <ul
            className={`grid grid-cols-1 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] ${
              GYM.pillars.length === 1
                ? ""
                : "sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
            }`}
          >
            {GYM.pillars.map((pillar) => (
              <li
                key={pillar}
                className="exp-pillar-item flex min-w-0 items-center justify-center px-5 py-6 text-center sm:border-b sm:border-[var(--border-hairline)] lg:border-b-0"
              >
                <span className="font-display max-w-full text-2xl font-extrabold leading-none tracking-[0.01em] text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                  {pillar}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
