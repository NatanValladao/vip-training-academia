import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { GYM } from "../data/gym";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
  REVEAL_TOGGLE_ACTIONS,
} from "../lib/gsapSetup";
import { BrandMark } from "./BrandMark";
import { KineticButton } from "./KineticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface AppBenefitsSectionProps {
  onOpenBooking: () => void;
}

const SAMPLE_WORKOUT = [
  { exercise: "Supino inclinado com halter", sets: "4 × 10", rest: "75s" },
  { exercise: "Remada curvada com barra", sets: "4 × 10", rest: "75s" },
  { exercise: "Desenvolvimento militar", sets: "3 × 12", rest: "60s" },
  { exercise: "Core no cabo · anti-rotação", sets: "3 × 14", rest: "45s" },
] as const;

export function AppBenefitsSection({
  onOpenBooking,
}: AppBenefitsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add("all", () => {
      const copyItems = gsap.utils.toArray<HTMLElement>(".app-copy-reveal");
      if (copyItems.length > 0) {
        gsap.fromTo(
          copyItems,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "power4.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 88%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }

      const lines = gsap.utils.toArray<SVGLineElement>(".app-tension-line");
      if (lines.length > 0) {
        gsap.fromTo(
          lines,
          { strokeDasharray: 760, strokeDashoffset: 760 },
          {
            strokeDashoffset: 0,
            duration: 1.1,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".app-plinth",
              start: "top 88%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }
    });

    mm.add("(min-width: 1024px)", () => {
      const phone = sectionRef.current?.querySelector(".app-phone-card");
      const backdrop = sectionRef.current?.querySelector(".app-bg-img");

      if (phone) {
        gsap.fromTo(
          phone,
          { y: 28 },
          {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: ".app-plinth",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );
      }

      if (backdrop) {
        gsap.fromTo(
          backdrop,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: ".app-plinth",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          },
        );
      }
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="app"
      data-dock-band="obsidian"
      className="relative overflow-hidden border-t border-[var(--border-hairline)] py-24 sm:py-36"
      style={{
        background:
          "radial-gradient(75% 65% at 74% 78%, rgba(176, 7, 19, 0.24) 0%, #09090B 72%)",
      }}
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial copy column */}
        <div className="lg:col-span-5">
          <h2
            id="app-heading"
            className="app-copy-reveal font-display text-[clamp(3.8rem,7.8vw,6.8rem)] font-black leading-[0.86] text-[var(--accent-crimson)]"
          >
            SEU TREINO NO CELULAR
          </h2>

          <p className="app-copy-reveal mt-6 max-w-[46ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Sua ficha, o registro de cargas e o histórico de presença ficam
            reunidos no aplicativo Tecnofit. Você acompanha a evolução semanal
            direto no bolso e agenda a aula experimental em poucos toques.
          </p>

          {/* Corporate wellness benefits */}
          {GYM.benefits.length > 0 && (
            <div className="app-copy-reveal mt-8 border-y border-[var(--border-hairline)] py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                Benefícios corporativos aceitos
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {GYM.benefits.map((benefit) => (
                  <span
                    key={benefit}
                    className="inline-flex max-w-full items-start gap-2 border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink-primary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {benefit}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="app-copy-reveal mt-9 flex flex-wrap items-center gap-5">
            <KineticButton
              onClick={onOpenBooking}
              className="cursor-pointer rounded-full bg-[var(--surface-crimson)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
            >
              Agendar Aula Experimental
            </KineticButton>

            <a
              href={GYM.tecnofitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
            >
              <span className="min-w-0">Agendar direto no Tecnofit</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right sculptural dark backdrop + Tecnofit smartphone UI plinth */}
        <div className="relative lg:col-span-7">
          <div className="app-plinth relative overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:p-10 lg:p-12">
            <picture key={GYM.images.appBackdrop.src}>
              <source srcSet={GYM.images.appBackdrop.webp} type="image/webp" />
              <img
                src={GYM.images.appBackdrop.src}
                alt={GYM.images.appBackdrop.alt}
                width={GYM.images.appBackdrop.width}
                height={GYM.images.appBackdrop.height}
                loading="lazy"
                onLoad={(e) => {
                  e.currentTarget.style.display = "";
                }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="app-bg-img pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
              />
            </picture>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[var(--surface-obsidian)]/90 via-[var(--surface-obsidian)]/55 to-[var(--surface-crimson-deep)]/25"
            />

            {/* Crimson tension lines drawing on scroll (echoing Phive's taut yellow cords) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 420"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
              preserveAspectRatio="none"
            >
              <line
                className="app-tension-line"
                x1="-20"
                y1="95"
                x2="620"
                y2="290"
                stroke="#D40A18"
                strokeWidth="2"
              />
              <line
                className="app-tension-line"
                x1="-20"
                y1="330"
                x2="620"
                y2="125"
                stroke="#D40A18"
                strokeWidth="1.25"
                strokeOpacity="0.65"
              />
            </svg>

            {/* Realistic dark-mode smartphone showcase (rem max-width scales cleanly at 200% zoom) */}
            <div className="app-phone-card relative z-10 mx-auto w-full max-w-[21rem] border border-white/20 bg-[var(--surface-obsidian)] p-5 shadow-[0_28px_60px_rgba(0,0,0,0.75)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5">
                <BrandMark variant="brand" />
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                  Tecnofit
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-3xl font-black leading-none text-[var(--ink-primary)]">
                    TREINO A · FORÇA
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                    {GYM.city ? `Personalizado · ${GYM.city}` : "Personalizado"}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--surface-crimson)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)]">
                  Ativo
                </span>
              </div>

              <ul className="mt-5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {SAMPLE_WORKOUT.map((row) => (
                  <li
                    key={row.exercise}
                    className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-xs"
                  >
                    <span className="min-w-0 font-medium text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                      {row.exercise}
                    </span>
                    <span className="tabular-nums shrink-0 font-semibold text-[var(--ink-secondary)]">
                      {row.sets} · {row.rest}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
                <span className="min-w-0">Próxima aula experimental</span>
                <span className="tabular-nums min-w-0 text-right font-bold text-[var(--ink-primary)]">
                  Seg–Qui 06h–21h · Sáb 08h–12h
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
