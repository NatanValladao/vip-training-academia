import { Activity, ArrowUpRight, Dumbbell, Flame, UserCheck } from "lucide-react";
import { GYM, type Modalidade, type ModalidadeId } from "../data/gym";

export interface ModalidadesSectionProps {
  onSelectModalidade: (id: ModalidadeId) => void;
}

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
  return (
    <section
      id="modalidades"
      data-dock-band="obsidian"
      aria-labelledby="modalidades-heading"
      className="relative bg-[var(--surface-obsidian)] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Sticky centered Phive-style rolling condensed title */}
        <div className="relative z-10 mx-auto max-w-3xl text-center lg:sticky lg:top-[18vh]">
          <div className="relative inline-block">
            <span
              aria-hidden="true"
              className="font-display pointer-events-none absolute inset-x-0 -top-2 select-none text-[clamp(4.4rem,14vw,12rem)] font-black leading-[0.82] text-[var(--accent-crimson)]/15"
              style={{ transform: "scaleY(1.22)" }}
            >
              MODALIDADES
            </span>
            <h2
              id="modalidades-heading"
              className="font-display relative text-[clamp(4.4rem,14vw,12rem)] font-black leading-[0.82] text-[var(--accent-crimson)]"
            >
              MODALIDADES
            </h2>
          </div>

          <p className="mx-auto mt-5 max-w-md text-sm font-medium uppercase tracking-[0.06em] text-[var(--ink-secondary)] sm:text-base">
            Quatro formatos de treino montados para a sua rotina em Cordeiro.
          </p>
        </div>

        {/* Staggered asymmetric 2:3 portrait gallery floating past pinned title */}
        <div className="relative z-20 mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:mt-20">
          {GYM.modalidades.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModalidade(item.id)}
              className={`group pressable hover-lift relative flex aspect-[2/3] w-full cursor-pointer flex-col justify-end overflow-hidden border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-left ${
                index % 2 === 1 ? "md:mt-24" : ""
              }`}
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="hover-zoom-img absolute inset-0 h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,9,11,0.08) 18%, rgba(9,9,11,0.72) 66%, rgba(9,9,11,0.96) 100%)",
                }}
              />

              <div className="relative z-10 flex flex-col gap-3 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-white/25 bg-[var(--surface-obsidian)]/70">
                    <ModalidadeIcon icon={item.icon} />
                  </span>
                  <span className="rounded-full border border-white/30 bg-[var(--surface-obsidian)]/70 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                    {item.tag}
                  </span>
                </div>

                <h3 className="font-display text-4xl font-black leading-[0.9] text-[var(--ink-primary)] sm:text-5xl">
                  {item.name}
                </h3>

                <p className="max-w-[44ch] text-sm leading-relaxed text-[#d9d9e0]">
                  {item.summary}
                </p>

                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-crimson)]">
                  <span>Agendar aula grátis</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
