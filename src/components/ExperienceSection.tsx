import { ArrowUpRight } from "lucide-react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";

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

export function ExperienceSection({ onOpenBooking }: ExperienceSectionProps) {
  return (
    <section
      id="experiencia"
      data-dock-band="obsidian"
      aria-labelledby="experiencia-heading"
      className="relative bg-[var(--surface-obsidian)] pt-24 pb-20 sm:pt-32 sm:pb-28"
    >
      {/* Opening bold editorial statement */}
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <p className="text-balance text-lg font-semibold uppercase leading-snug tracking-[0.04em] text-[var(--accent-crimson)] sm:text-2xl">
          Nova gestão em Cordeiro. Acompanhamento de perto em cada série, do
          primeiro treino à evolução real.
        </p>
      </div>

      {/* Sparse asymmetrical 10-column editorial photo grid + sticky center lockup */}
      <div className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-24 sm:px-8">
        {/* Sticky center lockup on desktop with obsidian backdrop protection against scrolling photos */}
        <div className="relative z-20 mx-auto max-w-xl py-6 text-center lg:sticky lg:top-[22vh] lg:bg-[var(--surface-obsidian)]/90 lg:px-8 lg:py-8">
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
            <button
              type="button"
              onClick={onOpenBooking}
              className="pressable cursor-pointer rounded-full bg-[var(--surface-crimson)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
            >
              Agendar Aula Experimental
            </button>

            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[var(--surface-obsidian)]/85 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:border-white hover:bg-white hover:text-[var(--ink-obsidian)]"
            >
              <span>Falar no WhatsApp</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Sparse 10-column photo cadence behind sticky lockup on desktop, 2-col mosaic on mobile */}
        <div className="mt-12 grid grid-cols-2 gap-4 lg:-mt-72 lg:grid-cols-10 lg:gap-5">
          {GYM.images.experience.map((photo, index) => (
            <figure
              key={photo.src}
              className={`group overflow-hidden bg-[var(--surface-elevated)] ${
                DESKTOP_GRID_PLACEMENTS[index] ?? "aspect-[4/5]"
              } ${index % 2 === 1 ? "mt-6 lg:mt-0" : ""}`}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="hover-zoom-img h-full w-full object-cover opacity-85 brightness-90"
              />
            </figure>
          ))}
        </div>
      </div>

      {/* Hairline-divided 4-pillar architectural strip */}
      <div className="mx-auto mt-20 max-w-6xl px-5 sm:mt-28 sm:px-8">
        <ul className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {GYM.pillars.map((pillar) => (
            <li
              key={pillar}
              className="flex items-center justify-center px-5 py-6 text-center sm:border-b sm:border-[var(--border-hairline)] lg:border-b-0"
            >
              <span className="font-display text-2xl font-extrabold leading-none tracking-[0.01em] text-[var(--ink-primary)]">
                {pillar}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
