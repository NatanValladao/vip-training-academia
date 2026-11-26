import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

export interface FaqSectionProps {
  onOpenBooking: () => void;
}

function getOpenQuestionWidth(): string {
  if (typeof window === "undefined") return "78%";
  return window.innerWidth < 640 ? "88%" : "78%";
}

export function FaqSection({ onOpenBooking }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(
    () => GYM.faqs[0]?.id ?? null,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const prevOpenIdRef = useRef<string | null>(GYM.faqs[0]?.id ?? null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const questionRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const bubbleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const avatarRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const { reducedMotion } = useSmoothScroll();

  // Keep openId synced when dev /break-ui swaps fixture datasets.
  const firstFaqId = GYM.faqs[0]?.id ?? null;
  useEffect(() => {
    if (openId && !GYM.faqs.some((item) => item.id === openId)) {
      setOpenId(firstFaqId);
      prevOpenIdRef.current = firstFaqId;
    }
  }, [firstFaqId, openId]);

  // Section header scroll reveal
  useEffect(() => {
    ensureGsapRegistered();
    if (reducedMotion || !isBrowserVisualRuntime() || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia(sectionRef);
    mm.add("all", () => {
      const header = sectionRef.current?.querySelector(".faq-header");
      if (header) {
        gsap.fromTo(
          header,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power4.out",
            scrollTrigger: {
              trigger: header,
              start: "top 92%",
              toggleActions: REVEAL_TOGGLE_ACTIONS,
            },
          },
        );
      }
    });

    return () => mm.revert();
  }, [reducedMotion]);

  // Apply initial DOM open/closed geometry without animating on first mount
  useEffect(() => {
    const openWidth = getOpenQuestionWidth();
    for (const item of GYM.faqs) {
      const isOpen = item.id === openId;
      const qEl = questionRefs.current[item.id];
      const panelEl = panelRefs.current[item.id];
      const bubbleEl = bubbleRefs.current[item.id];
      const avatarEl = avatarRefs.current[item.id];

      if (qEl) {
        gsap.set(qEl, {
          width: isOpen ? openWidth : "100%",
          scaleX: 1,
          scaleY: 1,
        });
      }
      if (panelEl) {
        gsap.set(panelEl, {
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        });
      }
      if (bubbleEl) {
        gsap.set(bubbleEl, {
          opacity: isOpen ? 1 : 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          transformOrigin: "100% 100%",
        });
      }
      if (avatarEl) {
        gsap.set(avatarEl, {
          opacity: isOpen ? 1 : 0,
          scale: isOpen ? 1 : 0.72,
          rotation: 0,
          transformOrigin: "50% 50%",
        });
      }
    }
    // Only snap initial layout when reducedMotion or dataset changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstFaqId, reducedMotion]);

  // Motion-graphics open/close choreography (anticipation + squash & stretch + elastic follow-through)
  useEffect(() => {
    const prevId = prevOpenIdRef.current;
    prevOpenIdRef.current = openId;
    if (prevId === openId) return;

    const openWidth = getOpenQuestionWidth();
    const shouldAnimate = !reducedMotion && isBrowserVisualRuntime();
    if (shouldAnimate) {
      ensureGsapRegistered();
    }

    // 1. Collapse previously open item with BoldTakeover smash physics (no particles):
    // anticipation coil -> power4.in slam shut -> crush squash + decaying micro-rumble -> elastic settle.
    if (prevId) {
      const rowEl = rowRefs.current[prevId];
      const qEl = questionRefs.current[prevId];
      const panelEl = panelRefs.current[prevId];
      const bubbleEl = bubbleRefs.current[prevId];
      const avatarEl = avatarRefs.current[prevId];

      if (shouldAnimate) {
        gsap.killTweensOf(
          [rowEl, qEl, panelEl, bubbleEl, avatarEl].filter(Boolean),
        );
        if (rowEl) {
          gsap.set(rowEl, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 50%" });
        }

        const closeTl = gsap.timeline();

        // Phase 1: ANTICIPATION — question and reply coil slightly apart to build tension
        closeTl.addLabel("anticipation", 0);
        if (qEl) {
          closeTl.to(
            qEl,
            {
              y: -4,
              scaleX: 1.02,
              scaleY: 0.92,
              rotation: -0.6,
              duration: 0.1,
              ease: "power2.inOut",
              transformOrigin: "0% 100%",
            },
            "anticipation",
          );
        }
        if (bubbleEl) {
          closeTl.to(
            bubbleEl,
            {
              y: 6,
              scaleX: 1.035,
              scaleY: 0.91,
              duration: 0.1,
              ease: "power2.inOut",
              transformOrigin: "100% 0%",
            },
            "anticipation",
          );
        }
        if (avatarEl) {
          closeTl.to(
            avatarEl,
            {
              y: 5,
              scale: 1.12,
              rotation: 10,
              duration: 0.1,
              ease: "power2.inOut",
            },
            "anticipation",
          );
        }

        // Phase 2: ACCELERATION + STRETCH — violent exponential power4.in slam into the closed seam
        closeTl.addLabel("launch", 0.1);
        if (qEl) {
          closeTl.to(
            qEl,
            {
              width: "100%",
              y: 3,
              scaleX: 0.96,
              scaleY: 1.14,
              rotation: 0,
              duration: 0.11,
              ease: "power4.in",
            },
            "launch",
          );
        }
        if (bubbleEl) {
          closeTl.to(
            bubbleEl,
            {
              y: -14,
              scaleX: 0.84,
              scaleY: 1.24,
              opacity: 0,
              duration: 0.11,
              ease: "power4.in",
            },
            "launch",
          );
        }
        if (avatarEl) {
          closeTl.to(
            avatarEl,
            {
              y: -12,
              scale: 0.65,
              rotation: -18,
              opacity: 0,
              duration: 0.1,
              ease: "power4.in",
            },
            "launch",
          );
        }
        if (panelEl) {
          closeTl.to(
            panelEl,
            {
              height: 0,
              opacity: 0,
              duration: 0.11,
              ease: "power4.in",
            },
            "launch",
          );
        }

        // Phase 3: IMPACT — exaggerated crush squash + decaying micro-rumble on row
        closeTl.addLabel("impact", 0.21);
        if (qEl) {
          closeTl.to(
            qEl,
            {
              y: 0,
              scaleX: 1.045,
              scaleY: 0.84,
              duration: 0.06,
              ease: "power4.out",
            },
            "impact",
          );
        }
        if (rowEl) {
          closeTl.to(
            rowEl,
            {
              keyframes: [
                { x: -5, y: 3, rotation: -0.45, duration: 0.036 },
                { x: 5.5, y: -3, rotation: 0.45, duration: 0.038 },
                { x: -3.5, y: -2, rotation: -0.28, duration: 0.04 },
                { x: 2.5, y: 2, rotation: 0.18, duration: 0.042 },
                { x: -1, y: 1, rotation: -0.06, duration: 0.044 },
                { x: 0, y: 0, rotation: 0, duration: 0.046 },
              ],
              ease: "none",
              clearProps: "transform",
            },
            "impact",
          );
        }

        // Phase 4: FOLLOW-THROUGH & ELASTIC SETTLE
        closeTl.addLabel("rebound", "impact+=0.06");
        if (qEl) {
          closeTl
            .to(
              qEl,
              {
                scaleX: 0.982,
                scaleY: 1.06,
                duration: 0.08,
                ease: "power2.out",
              },
              "rebound",
            )
            .to(
              qEl,
              {
                scaleX: 1,
                scaleY: 1,
                y: 0,
                rotation: 0,
                duration: 0.42,
                ease: "elastic.out(0.95, 0.38)",
                clearProps: "transform",
              },
              "rebound+=0.08",
            );
        }
      } else {
        if (qEl) qEl.style.width = "100%";
        if (panelEl) {
          panelEl.style.height = "0px";
          panelEl.style.opacity = "0";
        }
        if (bubbleEl) bubbleEl.style.opacity = "0";
        if (avatarEl) avatarEl.style.opacity = "0";
      }
    }

    // 2. Expand newly active item with anticipation, squash & stretch, and elastic settle
    if (openId) {
      const rowEl = rowRefs.current[openId];
      const qEl = questionRefs.current[openId];
      const panelEl = panelRefs.current[openId];
      const bubbleEl = bubbleRefs.current[openId];
      const avatarEl = avatarRefs.current[openId];

      if (shouldAnimate) {
        gsap.killTweensOf(
          [rowEl, qEl, panelEl, bubbleEl, avatarEl].filter(Boolean),
        );
        if (rowEl) {
          gsap.set(rowEl, { x: 0, y: 0, rotation: 0 });
        }
        const tl = gsap.timeline();

        if (qEl) {
          // Anticipation press-coil then snappy width contraction + elastic settle
          tl.to(
            qEl,
            {
              y: 0,
              rotation: 0,
              scaleX: 1.012,
              scaleY: 0.955,
              duration: 0.055,
              ease: "power2.in",
              transformOrigin: "0% 50%",
            },
            0,
          )
            .to(
              qEl,
              {
                width: openWidth,
                scaleX: 0.985,
                scaleY: 1.028,
                duration: 0.2,
                ease: "power4.out",
              },
              0.055,
            )
            .to(
              qEl,
              {
                scaleX: 1,
                scaleY: 1,
                duration: 0.34,
                ease: "elastic.out(0.85, 0.48)",
              },
              0.24,
            );
        }

        if (panelEl) {
          tl.to(
            panelEl,
            {
              height: "auto",
              opacity: 1,
              duration: 0.26,
              ease: "power3.out",
              clearProps: "height",
            },
            0.04,
          );
        }

        if (bubbleEl) {
          // Reply bubble launches stretched from bottom-right tail, squashes on arrival, settles elastically
          tl.fromTo(
            bubbleEl,
            {
              opacity: 0,
              y: 12,
              scaleX: 0.91,
              scaleY: 1.07,
              transformOrigin: "100% 100%",
            },
            {
              opacity: 1,
              y: -2,
              scaleX: 1.024,
              scaleY: 0.978,
              duration: 0.16,
              ease: "power4.out",
            },
            0.06,
          ).to(
            bubbleEl,
            {
              y: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 0.34,
              ease: "elastic.out(0.8, 0.46)",
            },
            0.22,
          );
        }

        if (avatarEl) {
          // VT crimson badge pops in with follow-through (never from scale 0)
          tl.fromTo(
            avatarEl,
            {
              opacity: 0,
              y: 8,
              scale: 0.68,
              rotation: -14,
              transformOrigin: "50% 50%",
            },
            {
              opacity: 1,
              y: -2,
              scale: 1.13,
              rotation: 5,
              duration: 0.14,
              ease: "power3.out",
            },
            0.095,
          ).to(
            avatarEl,
            {
              y: 0,
              scale: 1,
              rotation: 0,
              duration: 0.32,
              ease: "elastic.out(0.92, 0.44)",
            },
            0.235,
          );
        }
      } else {
        if (qEl) qEl.style.width = openWidth;
        if (panelEl) {
          panelEl.style.height = "auto";
          panelEl.style.opacity = "1";
        }
        if (bubbleEl) bubbleEl.style.opacity = "1";
        if (avatarEl) avatarEl.style.opacity = "1";
      }
    }
  }, [openId, reducedMotion]);

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      id="duvidas"
      data-dock-band="obsidian"
      className="relative overflow-x-clip border-t border-[var(--border-hairline)] bg-[var(--surface-obsidian)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <div className="faq-header">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent-crimson)]">
            Perguntas frequentes
          </p>
          <h2
            id="duvidas-heading"
            className="font-display mt-3 text-[clamp(3.2rem,8.5vw,6.2rem)] font-black leading-[0.98] text-[var(--ink-primary)]"
          >
            O QUE VOCÊ PODE PERGUNTAR
          </h2>
        </div>

        {GYM.faqs.length === 0 ? (
          <div className="mt-10 border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-6 py-10 text-center text-sm text-[var(--ink-secondary)]">
            Dúvidas frequentes em atualização. Fale direto com nossa equipe pelo
            WhatsApp.
          </div>
        ) : (
          <div className="mt-10 space-y-3.5 sm:mt-12 sm:space-y-4">
            {GYM.faqs.map((item) => {
              const isOpen = openId === item.id;
              const buttonId = `faq-btn-${item.id}`;
              const panelId = `faq-panel-${item.id}`;

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[item.id] = el;
                  }}
                  className="min-w-0"
                >
                  <h3 className="m-0">
                    <button
                      ref={(el) => {
                        questionRefs.current[item.id] = el;
                      }}
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(item.id)}
                      style={{
                        width: isOpen ? undefined : "100%",
                      }}
                      className={`faq-question-btn pressable block max-w-full cursor-pointer rounded-t-[1.35rem] rounded-br-[1.35rem] rounded-bl-[2px] border px-5 py-4 text-left text-sm font-semibold leading-snug transition-[background-color,border-color,color] duration-200 ease-[var(--ease-out)] [overflow-wrap:anywhere] sm:px-7 sm:py-5 sm:text-base ${
                        isOpen
                          ? "w-[88%] border-[var(--accent-crimson)] bg-[var(--surface-obsidian)] text-[var(--ink-primary)] sm:w-[78%]"
                          : "w-full border-white/10 bg-[var(--surface-elevated)] text-[var(--ink-primary)]/90"
                      }`}
                    >
                      {item.question}
                    </button>
                  </h3>

                  {/* Keep every answer in the DOM so build-time pre-rendered HTML exposes full Q&A to SEO/AI */}
                  <div
                    ref={(el) => {
                      panelRefs.current[item.id] = el;
                    }}
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    style={{
                      height: isOpen ? "auto" : 0,
                      opacity: isOpen ? 1 : 0,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-end justify-end gap-2.5 pt-2.5 sm:gap-3">
                      <div
                        ref={(el) => {
                          bubbleRefs.current[item.id] = el;
                        }}
                        className="min-w-0 max-w-[85%] rounded-t-[1.35rem] rounded-bl-[1.35rem] rounded-br-[2px] border border-white/20 bg-[var(--surface-elevated)]/90 px-5 py-4 sm:max-w-[78%] sm:px-7 sm:py-5"
                      >
                        <p className="text-sm leading-relaxed text-[#e2e2e8] [overflow-wrap:anywhere] sm:text-[15px]">
                          {item.answer}
                        </p>
                      </div>

                      <span
                        ref={(el) => {
                          avatarRefs.current[item.id] = el;
                        }}
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-crimson)] text-[var(--ink-primary)] shadow-[0_6px_18px_rgba(212,10,24,0.35)] sm:h-12 sm:w-12"
                      >
                        <svg
                          viewBox="0 0 48 48"
                          className="h-6 w-6 sm:h-7 sm:w-7"
                          fill="none"
                        >
                          <path
                            d="M9 13H17.5L23.5 31L29.5 13H38L26.8 38H20.2L9 13Z"
                            fill="currentColor"
                          />
                          <path
                            d="M16 10H32V14H26.4V24H21.6V14H16V10Z"
                            fill="currentColor"
                            fillOpacity="0.88"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quiet direct-WhatsApp fallback strip */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              Ainda ficou alguma dúvida?
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              Atendimento direto pelo WhatsApp ou agendamento online da aula
              grátis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={buildDirectWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
            >
              <span className="tabular-nums min-w-0 [overflow-wrap:anywhere]">
                WhatsApp {GYM.whatsappDisplay}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            <KineticButton
              onClick={onOpenBooking}
              className="cursor-pointer rounded-full bg-[var(--surface-crimson)] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
            >
              Agendar aula grátis
            </KineticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
