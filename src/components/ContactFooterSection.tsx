import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { GYM, type SocialBadge } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import {
  ensureGsapRegistered,
  gsap,
  isBrowserVisualRuntime,
  isFinePointer,
  REVEAL_TOGGLE_ACTIONS,
} from "../lib/gsapSetup";
import { KineticButton } from "./KineticButton";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface ContactFooterSectionProps {
  onOpenBooking: () => void;
}

export function ContactFooterSection({
  onOpenBooking,
}: ContactFooterSectionProps) {
  const footerRef = useRef<HTMLElement>(null);
  const { reducedMotion, scrollTo } = useSmoothScroll();

  const socialBadges: SocialBadge[] = [
    {
      code: "IG",
      label: `Instagram ${GYM.instagramHandle}`,
      href: GYM.instagramUrl,
      image: GYM.images.socials[0],
    },
    {
      code: "WA",
      label: `WhatsApp ${GYM.whatsappDisplay}`,
      href: buildDirectWhatsAppUrl(),
      image: GYM.images.socials[1],
    },
    {
      code: "TF",
      label: "Agendamento online no Tecnofit",
      href: GYM.tecnofitUrl,
      image: GYM.images.socials[2],
    },
    {
      code: "MAP",
      label: "Ver endereço da VIP Training no Google Maps",
      href: GYM.mapsUrl,
      image: GYM.images.socials[3],
    },
  ];

  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !footerRef.current) {
      return;
    }

    const mm = gsap.matchMedia(footerRef);

    mm.add("all", () => {
      const headline = footerRef.current?.querySelector(".footer-hero-lockup");
      if (headline) {
        gsap.fromTo(
          headline,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power4.out",
            scrollTrigger: {
              trigger: headline,
              start: "top 92%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }

      const circles = gsap.utils.toArray<HTMLElement>(".footer-social-badge");
      if (circles.length > 0) {
        gsap.fromTo(
          circles,
          { y: 30, scale: 0.94, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: "power4.out",
            clearProps: "scale",
            scrollTrigger: {
              trigger: circles[0],
              start: "top 92%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }
    });

    // Subtle alternating circular depth on desktop
    mm.add("(min-width: 640px)", () => {
      const circles = gsap.utils.toArray<HTMLElement>(".footer-social-badge");
      circles.forEach((circle, index) => {
        const delta = index % 2 === 0 ? -18 : 22;
        gsap.fromTo(
          circle,
          { y: delta },
          {
            y: -delta,
            ease: "none",
            scrollTrigger: {
              trigger: circle,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.15,
            },
          },
        );
      });
    });

    const cleanups: Array<() => void> = [];
    if (isFinePointer()) {
      const circles = Array.from(
        footerRef.current.querySelectorAll<HTMLElement>(".footer-social-badge"),
      );
      circles.forEach((circle) => {
        const xTo = gsap.quickTo(circle, "x", {
          duration: 0.4,
          ease: "power3.out",
        });
        const onMove = (event: PointerEvent) => {
          const rect = circle.getBoundingClientRect();
          const rawX = (event.clientX - rect.left - rect.width / 2) * 0.14;
          xTo(Math.max(-10, Math.min(10, rawX)));
        };
        const onLeave = () => xTo(0);
        circle.addEventListener("pointermove", onMove);
        circle.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          circle.removeEventListener("pointermove", onMove);
          circle.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <footer ref={footerRef} id="contato" className="relative">
      {/* Top obsidian utility strip: real Cordeiro address, hours, and WhatsApp */}
      <div
        data-dock-band="obsidian"
        className="border-t border-[var(--border-hairline)] bg-[var(--surface-obsidian)] py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-5 sm:px-8 md:grid-cols-3 md:gap-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-crimson)]">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Onde estamos</span>
            </div>
            {GYM.address && (
              <p className="mt-3 text-base font-semibold leading-snug text-[var(--ink-primary)] [overflow-wrap:anywhere]">
                {GYM.address}
              </p>
            )}
            {(GYM.city || GYM.cep) && (
              <p className="mt-1 text-sm text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                {[GYM.city, GYM.cep].filter(Boolean).join(" · ")}
              </p>
            )}
            <a
              href={GYM.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex max-w-full items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
            >
              <span className="min-w-0">Abrir no Google Maps</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-crimson)]">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Horários</span>
            </div>
            {GYM.hours.length > 0 ? (
              <dl className="mt-3 space-y-2 text-sm">
                {GYM.hours.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-1.5"
                  >
                    <dt className="min-w-0 text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                      {row.days}
                    </dt>
                    <dd className="tabular-nums max-w-[55%] shrink-0 text-right font-semibold text-[var(--ink-primary)]">
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                Horários sob consulta pelo WhatsApp.
              </p>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-crimson)]">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Atendimento</span>
            </div>
            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="tabular-nums mt-3 block font-display text-4xl font-black leading-none text-[var(--ink-primary)] [overflow-wrap:anywhere] hover:text-[var(--accent-crimson)]"
            >
              {GYM.whatsappDisplay}
            </a>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Dúvidas sobre horários, planos presenciais e aula experimental
              direto pelo WhatsApp.
            </p>
            {GYM.instagramHandle && (
              <a
                href={GYM.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex max-w-full items-center gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {GYM.instagramHandle}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Full-bleed crimson takeover footer (Phive's iconic yellow footer in VIP crimson) */}
      <div
        data-dock-band="crimson"
        className="bg-[var(--surface-crimson)] pt-20 pb-32 text-[var(--ink-primary)] sm:pt-28 sm:pb-36"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="footer-hero-lockup flex flex-col items-center text-center">
            <div className="relative inline-block">
              <p className="font-display text-[clamp(3.6rem,9.5vw,8.6rem)] font-black leading-[0.84] text-[var(--ink-obsidian)]">
                # VIP TRAINING CORDEIRO
              </p>
              <span className="font-script pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 -rotate-3 text-[clamp(2.8rem,6.5vw,5.4rem)] leading-none text-[var(--ink-primary)] drop-shadow-[0_4px_18px_rgba(9,9,11,0.35)]">
                Siga
              </span>
            </div>

            <KineticButton
              onClick={onOpenBooking}
              magneticStrength={0.16}
              className="mt-12 cursor-pointer rounded-full bg-[var(--surface-obsidian)] px-8 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[#191920]"
            >
              Agendar aula grátis
            </KineticButton>
          </div>

          {/* 4 staggered circular photo badges (IG, WA, TF, MAP) */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 place-items-center gap-6 sm:mt-20 sm:grid-cols-4 sm:gap-8">
            {socialBadges.map((badge, index) => (
              <a
                key={badge.code}
                href={badge.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={badge.label}
                className={`footer-social-badge hover-circle-zoom pressable group relative flex aspect-square w-full max-w-[172px] items-center justify-center overflow-hidden rounded-full border-2 border-black/30 bg-[var(--surface-obsidian)] ${
                  index % 2 === 1 ? "sm:mt-10" : ""
                }`}
              >
                <picture key={badge.image.src}>
                  <source srcSet={badge.image.webp} type="image/webp" />
                  <img
                    src={badge.image.src}
                    alt={badge.image.alt}
                    width={badge.image.width}
                    height={badge.image.height}
                    loading="lazy"
                    onLoad={(e) => {
                      e.currentTarget.style.display = "";
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="absolute inset-0 h-full w-full object-cover opacity-70 transition-opacity duration-200 group-hover:opacity-90"
                  />
                </picture>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black/35"
                />
                <span className="font-display relative z-10 text-5xl font-black leading-none text-[var(--ink-primary)]">
                  {badge.code}
                </span>
              </a>
            ))}
          </div>

          <p className="font-display mx-auto mt-16 max-w-3xl text-center text-[clamp(2.8rem,6vw,4.8rem)] font-black leading-[0.88] text-[var(--ink-obsidian)] sm:mt-20">
            ACOMPANHE A NOVA FASE EM CORDEIRO
          </p>

          {/* Bottom hairline legal/channel bar with AA-compliant #F4F4F6 text on #D40A18 */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-crimson-ink)] pt-6 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-primary)] sm:flex-row">
            <span className="min-w-0 text-center sm:text-left">
              © 2026 {[GYM.brandName, GYM.city].filter(Boolean).join(" · ")}
            </span>

            <nav
              aria-label="Canais e atalhos"
              className="flex flex-wrap items-center justify-center gap-5"
            >
              <a
                href={GYM.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Instagram
              </a>
              <a
                href={buildDirectWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                WhatsApp
              </a>
              <a
                href={GYM.tecnofitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Tecnofit
              </a>
              <a
                href={GYM.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Mapa
              </a>
              <a
                href="#inicio"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#inicio");
                }}
                className="hover:underline"
              >
                Topo
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
