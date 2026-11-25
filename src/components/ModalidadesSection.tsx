import { Activity, ArrowUpRight, Dumbbell, Flame, UserCheck } from "lucide-react";
import { useRef } from "react";
import { GYM, type Modalidade, type ModalidadeId } from "../data/gym";
import {
  ensureGsapRegistered,
  gsap,
  isReducedMotionPreferred,
  useGSAP,
} from "../lib/gsapSetup";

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

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (isReducedMotionPreferred()) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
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
                start: "top 84%",
                once: true,
              },
            },
          );
        }

        const echo = sectionRef.current?.querySelector(".mod-title-echo");
        if (echo) {
          gsap.fromTo(
            echo,
            { scaleY: 1.12, yPercent: 0 },
            {
              scaleY: 1.52,
              yPercent: -14,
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
              start: "top 86%",
              once: true,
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
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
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
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="modalidades"
      data-dock-band="obsidian"
      aria-labelledby="modalidades-heading"
      className="relative bg-[var(--surface-obsidian)] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Rolling condensed character-split header anchored cleanly above the gallery */}
        <div className="mod-title-wrap relative z-10 mx-auto max-w-3xl text-center">
          <div className="relative inline-block">
            <span
              aria-hidden="true"
              className="mod-title-echo font-display pointer-events-none absolute inset-x-0 -top-2 select-none text-[clamp(3.4rem,13.5vw,12rem)] font-black leading-[0.82] text-[var(--accent-crimson)]/15 will-change-transform"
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
                  <span className="mod-title-char inline-block will-change-transform">
                    {char}
                  </span>
                </span>
              ))}
            </h2>
          </div>

          <p className="mx-auto mt-5 max-w-md text-sm font-medium uppercase tracking-[0.06em] text-[var(--ink-secondary)] sm:text-base">
            Quatro formatos de treino montados para a sua rotina em Cordeiro.
          </p>
        </div>

        {/* Staggered asymmetric 2:3 semantic article portrait cards with dual-speed parallax */}
        <div className="relative z-20 mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:mt-20">
          {GYM.modalidades.map((item, index) => (
            <article
              key={item.id}
              className={`mod-card group pressable hover-lift relative flex aspect-[2/3] w-full flex-col justify-end overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-left will-change-transform has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-[var(--ink-primary)] ${
                index % 2 === 1 ? "md:mt-24" : ""
              }`}
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="mod-card-media hover-zoom-img absolute inset-0 h-full w-full object-cover object-center will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,9,11,0.08) 18%, rgba(9,9,11,0.74) 64%, rgba(9,9,11,0.97) 100%)",
                }}
              />

              <div className="relative z-10 flex flex-col gap-3 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-white/25 bg-[var(--surface-obsidian)]/75">
                    <ModalidadeIcon icon={item.icon} />
                  </span>
                  <span className="rounded-full border border-white/30 bg-[var(--surface-obsidian)]/75 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                    {item.tag}
                  </span>
                </div>

                <h3 className="font-display text-4xl font-black leading-[0.9] text-[var(--ink-primary)] sm:text-5xl">
                  <button
                    type="button"
                    onClick={() => onSelectModalidade(item.id)}
                    className="cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {item.name}
                  </button>
                </h3>

                <p className="max-w-[44ch] text-sm leading-relaxed text-[#e2e2e8]">
                  {item.summary}
                </p>

                <span
                  aria-hidden="true"
                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] transition-colors duration-150 group-hover:text-[var(--accent-crimson)]"
                >
                  <span>Agendar aula grátis</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-crimson)]" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
