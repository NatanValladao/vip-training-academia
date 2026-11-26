import { Activity, ArrowUpRight, Dumbbell, Flame, UserCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { GYM, type Modalidade, type ModalidadeId } from "../data/gym";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
  REVEAL_TOGGLE_ACTIONS,
} from "../lib/gsapSetup";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface ModalidadesSectionProps {
  onSelectModalidade: (id: ModalidadeId) => void;
}

const TITLE_CHARS = "MODALIDADES".split("");

function ModalidadeIcon({ icon }: { icon: Modalidade["icon"] }) {
  const iconProps = {
    className: "h-5 w-5 text-[var(--ink-primary)]",
    strokeWidth: 1.75,
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "user-check":
      return <UserCheck {...iconProps} />;
    case "dumbbell":
      return <Dumbbell {...iconProps} />;
    case "flame":
      return <Flame {...iconProps} />;
    case "activity":
      return <Activity {...iconProps} />;
  }
}

export function ModalidadesSection({
  onSelectModalidade,
}: ModalidadesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = useSmoothScroll();

  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia(sectionRef);

    mm.add("all", () => {
      // Phive rolling-title character-by-character wave reveal
      const chars = gsap.utils.toArray<HTMLElement>(".mod-title-char");
      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { yPercent: 112, scaleY: 1.35, opacity: 0.01 },
          {
            yPercent: 0,
            scaleY: 1,
            opacity: 1,
            duration: 0.85,
            stagger: 0.032,
            ease: "power4.out",
            transformOrigin: "50% 100%",
            scrollTrigger: {
              trigger: ".mod-title-wrap",
              start: "top 90%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }

      const echo = sectionRef.current?.querySelector(".mod-title-echo");
      if (echo) {
        gsap.fromTo(
          echo,
          { scaleY: 1.06, yPercent: 0 },
          {
            scaleY: 1.18,
            yPercent: -5,
            ease: "none",
            scrollTrigger: {
              trigger: ".mod-title-wrap",
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          },
        );
      }

      // Clip-path curtain reveals on each portrait card
      const cards = gsap.utils.toArray<HTMLElement>(".mod-card");
      cards.forEach((card) => {
        const media = card.querySelector(".mod-card-media");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 92%",
            toggleActions: REVEAL_TOGGLE_ACTIONS,
          },
        });

        tl.fromTo(
          card,
          { clipPath: "inset(0 0 18% 0)", opacity: 0.01 },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            duration: 0.95,
            ease: "power4.out",
            clearProps: "clipPath",
          },
        );

        if (media) {
          tl.fromTo(
            media,
            { scale: 1.12 },
            { scale: 1.04, duration: 1.1, ease: "power3.out" },
            0,
          );
        }
      });
    });

    // Desktop dual-speed staggered portrait column parallax (Phive Classes gallery depth)
    mm.add("(min-width: 768px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".mod-card");
      cards.forEach((card, index) => {
        const media = card.querySelector(".mod-card-media");
        if (index % 2 === 1) {
          gsap.fromTo(
            card,
            { y: 46 },
            {
              y: -46,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.15,
                invalidateOnRefresh: true,
              },
            },
          );
        }
        if (media) {
          gsap.fromTo(
            media,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="modalidades"
      data-dock-band="obsidian"
      className="relative bg-[var(--surface-obsidian)] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Rolling condensed character-split header anchored cleanly above the gallery */}
        <div className="mod-title-wrap relative z-10 mx-auto max-w-3xl text-center">
          <div className="relative inline-block">
            <span
              aria-hidden="true"
              className="mod-title-echo font-display pointer-events-none absolute inset-x-0 -top-2 select-none text-[clamp(3.4rem,13.5vw,12rem)] font-black leading-[0.82] text-[var(--accent-crimson)]/15"
              style={{ transform: "scaleY(1.22)" }}
            >
              MODALIDADES
            </span>
            <h2
              id="modalidades-heading"
              aria-label="MODALIDADES"
              className="font-display relative inline-flex text-[clamp(3.4rem,13.5vw,12rem)] font-black leading-[0.82] text-[var(--accent-crimson)]"
            >
              {TITLE_CHARS.map((char, index) => (
                <span
                  key={`${char}-${index}`}
                  aria-hidden="true"
                  className="motion-mask"
                >
                  <span className="mod-title-char inline-block">
                    {char}
                  </span>
                </span>
              ))}
            </h2>
          </div>

          <p className="mx-auto mt-5 max-w-md text-sm font-medium uppercase tracking-[0.06em] text-[var(--ink-secondary)] sm:text-base">
            {GYM.modalidades.length === 0
              ? "Nenhuma modalidade disponível no momento."
              : GYM.modalidades.length === 1
                ? `1 formato de treino montado para a sua rotina${GYM.city ? ` em ${GYM.city}` : ""}.`
                : `${GYM.modalidades.length === 4 ? "Quatro" : GYM.modalidades.length} formatos de treino montados para a sua rotina${GYM.city ? ` em ${GYM.city}` : ""}.`}
          </p>
        </div>

        {/* Staggered asymmetric 2:3 semantic article portrait cards with dual-speed parallax */}
        {GYM.modalidades.length === 0 ? (
          <div className="mx-auto mt-14 max-w-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-12 text-center text-sm text-[var(--ink-secondary)]">
            Modalidades em atualização. Fale conosco pelo WhatsApp para conferir
            a grade de treinos.
          </div>
        ) : (
          <div
            className={`relative z-20 mt-14 grid grid-cols-1 gap-6 lg:mt-20 ${
              GYM.modalidades.length === 1
                ? "mx-auto max-w-xl"
                : "md:grid-cols-2 md:gap-x-10 md:gap-y-12"
            }`}
          >
            {GYM.modalidades.map((item, index) => (
              <article
                key={item.id}
                className={`mod-card group pressable hover-lift relative flex min-h-[420px] w-full flex-col justify-end overflow-x-clip border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-left has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-[var(--ink-primary)] sm:min-h-[540px] md:aspect-[2/3] ${
                  GYM.modalidades.length > 1 && index % 2 === 1
                    ? "md:mt-24"
                    : ""
                }`}
              >
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <picture key={item.image}>
                    <source srcSet={item.webp} type="image/webp" />
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      onLoad={(e) => {
                        e.currentTarget.style.display = "";
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="mod-card-media hover-zoom-img absolute inset-0 h-full w-full object-cover object-center"
                    />
                  </picture>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(9,9,11,0.08) 18%, rgba(9,9,11,0.74) 64%, rgba(9,9,11,0.97) 100%)",
                    }}
                  />
                </div>

                <div className="forced-colors-plate relative z-10 flex min-w-0 flex-col gap-3 p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/25 bg-[var(--surface-obsidian)]/75">
                      <ModalidadeIcon icon={item.icon} />
                    </span>
                    <span className="min-w-0 max-w-full rounded-full border border-white/30 bg-[var(--surface-obsidian)]/75 px-3.5 py-1 text-right text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="font-display min-w-0 text-4xl font-black leading-[0.9] text-[var(--ink-primary)] [overflow-wrap:anywhere] sm:text-5xl">
                    <button
                      type="button"
                      onClick={() => onSelectModalidade(item.id)}
                      className="max-w-full cursor-pointer text-left [overflow-wrap:anywhere] after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {item.name}
                    </button>
                  </h3>

                  {item.summary.trim() && (
                    <p className="line-clamp-3 max-w-[44ch] min-w-0 text-sm leading-relaxed text-[#e2e2e8] [overflow-wrap:anywhere]">
                      {item.summary}
                    </p>
                  )}

                  <span
                    aria-hidden="true"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] transition-colors duration-150 group-hover:text-[var(--accent-crimson)]"
                  >
                    <span>Agendar aula grátis</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson)]" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
