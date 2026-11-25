import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GYM, type ModalidadeId } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import { type BandSurface, resolveDockTheme } from "../lib/dockTheme";
import { BrandMark } from "./BrandMark";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface FloatingDockProps {
  activeBandSurface: BandSurface;
  onOpenBooking: () => void;
  onSelectModalidade?: (id: ModalidadeId) => void;
}

const NAV_LINKS = [
  { href: "#inicio", label: "Início" },
  { href: "#experiencia", label: "A Experiência" },
  { href: "#modalidades", label: "Modalidades", hasSubmenu: true },
  { href: "#app", label: "App & Benefícios" },
  { href: "#contato", label: "Localização & Horários" },
] as const;

// Phive menu-grid exponential ease-out & symmetric retract curves
const EASE_EXPO_OUT: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_RETRACT: [number, number, number, number] = [0.77, 0, 0.175, 1];

// 8 stacked cells top-to-bottom; bottom-most row closest to dock animates first
const TOTAL_STACK_ROWS = 8;

function bottomUpDelay(rowIndex: number, reduce: boolean): number {
  if (reduce) return 0;
  return 0.055 + (TOTAL_STACK_ROWS - 1 - rowIndex) * 0.036;
}

export function FloatingDock({
  activeBandSurface,
  onOpenBooking,
  onSelectModalidade,
}: FloatingDockProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const [submenuVisited, setSubmenuVisited] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const firstDrawerActionRef = useRef<HTMLButtonElement>(null);
  const {
    reducedMotion: shouldReduceMotion,
    toggleReducedMotion,
    stopScroll,
    startScroll,
    scrollTo,
  } = useSmoothScroll();

  const dockSurface = resolveDockTheme(activeBandSurface);
  const isCrimsonDock = dockSurface === "crimson";
  // When open, unify dock bar with the dark obsidian monolith stack above (matching Phive's open state)
  const renderCrimsonBar = isCrimsonDock && !drawerOpen;

  useEffect(() => {
    if (!drawerOpen) {
      setSubmenuOpen(false);
      setSubmenuVisited(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stopScroll();
    firstDrawerActionRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      startScroll();
    };
  }, [drawerOpen, stopScroll, startScroll]);

  const closeDrawer = (restoreFocus = false) => {
    setDrawerOpen(false);
    setSubmenuOpen(false);
    setSubmenuVisited(false);
    if (restoreFocus) {
      menuButtonRef.current?.focus();
    }
  };

  const handleOpenBookingFromDrawer = () => {
    // Move focus to the persistent menu trigger before drawer unmounts so BookingModal restores cleanly on close.
    menuButtonRef.current?.focus();
    closeDrawer(false);
    onOpenBooking();
  };

  const handleOpenBookingFromDock = () => {
    if (drawerOpen) closeDrawer(false);
    onOpenBooking();
  };

  const handlePickModalidadeFromSubmenu = (id: ModalidadeId) => {
    menuButtonRef.current?.focus();
    closeDrawer(false);
    if (onSelectModalidade) {
      onSelectModalidade(id);
    } else {
      scrollTo("#modalidades");
    }
  };

  const textMaskTransition = (rowIndex: number) =>
    shouldReduceMotion
      ? { duration: 0.14 }
      : {
          duration: 0.44,
          delay: bottomUpDelay(rowIndex, false),
          ease: EASE_EXPO_OUT,
        };

  const dividerTransition = (rowIndex: number) =>
    shouldReduceMotion
      ? { duration: 0.12 }
      : {
          duration: 0.36,
          delay: bottomUpDelay(rowIndex, false),
          ease: EASE_EXPO_OUT,
        };

  return (
    <div
      className="fixed inset-x-0 bottom-4 z-40 flex flex-col-reverse items-center px-3 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* Dock sits first in DOM order so Tab naturally flows forward into the opened drawer */}
      <motion.div
        data-testid="floating-dock"
        data-dock-surface={dockSurface}
        initial={false}
        animate={
          shouldReduceMotion
            ? { scaleY: 1 }
            : drawerOpen
              ? { scaleY: [1, 0.91, 1.03, 1] }
              : { scaleY: [1, 0.95, 1] }
        }
        transition={{
          duration: shouldReduceMotion ? 0 : drawerOpen ? 0.36 : 0.24,
          ease: EASE_EXPO_OUT,
        }}
        style={{ transformOrigin: "50% 100%" }}
        className={`relative z-10 flex h-[54px] w-full max-w-[340px] items-stretch border shadow-[0_14px_36px_rgba(0,0,0,0.55)] transition-[background-color,color,border-color] duration-250 ease-[var(--ease-expo-out)] pointer-events-auto ${
          renderCrimsonBar
            ? "border-white/15 bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
            : "border-white/15 bg-[var(--surface-obsidian)] text-[var(--ink-primary)]"
        }`}
      >
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-controls="navegacao-principal"
          aria-label={drawerOpen ? "Fechar menu" : "Abrir menu"}
          className={`pressable flex w-[70px] shrink-0 cursor-pointer flex-col items-center justify-center border-r ${
            renderCrimsonBar
              ? "border-black/20 hover:bg-black/15"
              : "border-white/12 hover:bg-white/[0.06]"
          }`}
        >
          {/* Phive-style wide two-bar architectural burger morphing into wide X */}
          <span className="relative flex h-5 w-7 items-center justify-center" aria-hidden="true">
            <span
              className="absolute block h-[1.75px] w-7 bg-current transition-transform duration-300 ease-[var(--ease-expo-out)]"
              style={{
                transform: drawerOpen
                  ? "translateY(0px) rotate(26deg)"
                  : "translateY(-4px) rotate(0deg)",
              }}
            />
            <span
              className="absolute block h-[1.75px] w-7 bg-current transition-transform duration-300 ease-[var(--ease-expo-out)]"
              style={{
                transform: drawerOpen
                  ? "translateY(0px) rotate(-26deg)"
                  : "translateY(4px) rotate(0deg)",
              }}
            />
          </span>
        </button>

        <a
          href="#inicio"
          aria-label="Voltar ao início — VIP Training Academia"
          onClick={(event) => {
            event.preventDefault();
            closeDrawer(false);
            scrollTo("#inicio");
          }}
          className="flex flex-1 items-center justify-center px-3 focus-visible:outline-offset-[-3px]"
        >
          <BrandMark variant={renderCrimsonBar ? "monochrome" : "brand"} />
        </a>

        <button
          type="button"
          onClick={handleOpenBookingFromDock}
          className={`pressable flex w-[96px] shrink-0 cursor-pointer items-center justify-center border-l px-3 text-[11px] font-bold uppercase tracking-[0.12em] ${
            renderCrimsonBar
              ? "border-black/25 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:bg-[#1a1a22]"
              : "border-white/12 bg-[var(--surface-crimson)] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
          }`}
        >
          Agendar
        </button>
      </motion.div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="dock-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.14 : 0.36,
                ease: EASE_EXPO_OUT,
              }}
              onClick={() => closeDrawer(true)}
              aria-hidden="true"
              className="fixed inset-0 bg-black/72 backdrop-blur-[2px] pointer-events-auto"
            />

            {/* Flush 0px-seam monolith column unfurling upward directly out of the bottom dock */}
            <motion.nav
              ref={drawerRef}
              key="dock-drawer"
              id="navegacao-principal"
              data-lenis-prevent
              aria-label="Navegação principal"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : {
                      clipPath: "inset(100% 0% 0% 0%)",
                      y: 18,
                      opacity: 0.92,
                    }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1, transition: { duration: 0.16 } }
                  : {
                      clipPath: "inset(0% 0% 0% 0%)",
                      y: 0,
                      opacity: 1,
                      transition: { duration: 0.48, ease: EASE_EXPO_OUT },
                    }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0.14 } }
                  : {
                      clipPath: "inset(100% 0% 0% 0%)",
                      y: 14,
                      opacity: 0,
                      transition: { duration: 0.3, ease: EASE_RETRACT },
                    }
              }
              style={{ transformOrigin: "50% 100%" }}
              className="relative z-10 w-full max-w-[340px] overflow-hidden border border-b-0 border-white/15 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] shadow-[0_-24px_64px_rgba(0,0,0,0.75)] pointer-events-auto"
            >
              {/* Row 0: Slim top city strip (mirrors Phive's slim top header bar) */}
              <div className="relative flex items-center justify-center gap-3 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                <span className="overflow-hidden">
                  <motion.span
                    className="inline-block"
                    initial={shouldReduceMotion ? { opacity: 0 } : { y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { y: "75%", opacity: 0 }}
                    transition={textMaskTransition(0)}
                  >
                    {GYM.city} · SEG A SÁB
                  </motion.span>
                </span>
                <motion.span
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={dividerTransition(0)}
                  style={{ transformOrigin: "50% 50%" }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
                />
              </div>

              {/* Row 1: Highlighted full-bleed CTA band (mirrors Phive's JOIN PHIVE cell; first <button> in DOM) */}
              <div className="relative">
                <button
                  ref={firstDrawerActionRef}
                  type="button"
                  onClick={handleOpenBookingFromDrawer}
                  className="pressable block w-full cursor-pointer bg-[#24070a] px-5 py-3.5 text-center font-display text-[1.75rem] font-extrabold uppercase leading-none tracking-[0.02em] text-[#ff5c66] transition-[background-color,color] duration-150 hover:bg-[var(--surface-crimson)] hover:text-[var(--ink-primary)]"
                >
                  <span className="inline-block overflow-hidden align-top">
                    <motion.span
                      className="inline-block"
                      initial={shouldReduceMotion ? { opacity: 0 } : { y: "115%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { y: "75%", opacity: 0 }}
                      transition={textMaskTransition(1)}
                    >
                      Agendar Aula Experimental
                    </motion.span>
                  </span>
                </button>
                <motion.span
                  aria-hidden="true"
                  initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={dividerTransition(1)}
                  style={{ transformOrigin: "50% 50%" }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
                />
              </div>

              {/* Rows 2..6: Main centered condensed links + Phive-style second-level Modalidades panel */}
              <div className="relative overflow-hidden">
                <AnimatePresence mode="wait">
                  {!submenuOpen ? (
                    <motion.ul
                      key="nav-level-1"
                      initial={
                        !submenuVisited
                          ? false
                          : shouldReduceMotion
                            ? { opacity: 0 }
                            : { x: "-24%", opacity: 0 }
                      }
                      animate={{ x: "0%", opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { x: "-24%", opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0.12 : 0.28,
                        ease: EASE_EXPO_OUT,
                      }}
                    >
                      {NAV_LINKS.map((item, idx) => {
                        const rowIndex = idx + 2;
                        const hasSubmenu = "hasSubmenu" in item && item.hasSubmenu;

                        return (
                          <li key={item.href} className="relative">
                            <div className="flex items-stretch">
                              <a
                                href={item.href}
                                onClick={(event) => {
                                  event.preventDefault();
                                  closeDrawer(false);
                                  scrollTo(item.href);
                                }}
                                className={`flex flex-1 items-center justify-center px-4 py-3.5 text-center font-display text-[1.6rem] font-extrabold uppercase leading-none tracking-[0.01em] text-[var(--ink-primary)] transition-[color,background-color] duration-150 hover:bg-white/[0.04] hover:text-[var(--accent-crimson)] ${
                                  hasSubmenu ? "pl-[52px]" : ""
                                }`}
                              >
                                <span className="inline-block overflow-hidden align-top">
                                  <motion.span
                                    className="inline-block"
                                    initial={
                                      shouldReduceMotion
                                        ? { opacity: 0 }
                                        : { y: "115%", opacity: 0 }
                                    }
                                    animate={{ y: "0%", opacity: 1 }}
                                    exit={
                                      shouldReduceMotion
                                        ? { opacity: 0 }
                                        : { y: "75%", opacity: 0 }
                                    }
                                    transition={textMaskTransition(rowIndex)}
                                  >
                                    {item.label}
                                  </motion.span>
                                </span>
                              </a>

                              {hasSubmenu && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSubmenuVisited(true);
                                    setSubmenuOpen(true);
                                  }}
                                  aria-label="Ver modalidades no menu"
                                  className="pressable flex w-[52px] shrink-0 cursor-pointer items-center justify-center border-l border-white/12 text-[var(--ink-primary)] transition-[color,background-color] duration-150 hover:bg-white/[0.06] hover:text-[var(--accent-crimson)]"
                                >
                                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>

                            <motion.span
                              aria-hidden="true"
                              initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={dividerTransition(rowIndex)}
                              style={{ transformOrigin: "50% 50%" }}
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
                            />
                          </li>
                        );
                      })}
                    </motion.ul>
                  ) : (
                    <motion.div
                      key="nav-level-2"
                      initial={shouldReduceMotion ? { opacity: 0 } : { x: "32%", opacity: 0 }}
                      animate={{ x: "0%", opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { x: "32%", opacity: 0 }}
                      transition={{
                        duration: shouldReduceMotion ? 0.12 : 0.3,
                        ease: EASE_EXPO_OUT,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSubmenuOpen(false)}
                        className="pressable flex w-full cursor-pointer items-center justify-between border-b border-white/12 bg-white/[0.03] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:bg-white/[0.06] hover:text-[var(--ink-primary)]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          Voltar
                        </span>
                        <span className="text-[var(--accent-crimson)]">Modalidades</span>
                      </button>

                      <ul className="divide-y divide-white/12 border-b border-white/12">
                        {GYM.modalidades.map((mod, idx) => (
                          <li key={mod.id}>
                            <button
                              type="button"
                              onClick={() => handlePickModalidadeFromSubmenu(mod.id)}
                              className="pressable flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition-[color,background-color] duration-150 hover:bg-white/[0.04] hover:text-[var(--accent-crimson)]"
                            >
                              <span className="overflow-hidden">
                                <motion.span
                                  className="inline-block font-display text-[1.45rem] font-extrabold uppercase leading-none tracking-[0.01em]"
                                  initial={
                                    shouldReduceMotion
                                      ? { opacity: 0 }
                                      : { y: "100%", opacity: 0 }
                                  }
                                  animate={{ y: "0%", opacity: 1 }}
                                  transition={{
                                    duration: shouldReduceMotion ? 0.12 : 0.34,
                                    delay: shouldReduceMotion ? 0 : idx * 0.04,
                                    ease: EASE_EXPO_OUT,
                                  }}
                                >
                                  {mod.name}
                                </motion.span>
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                                {mod.tag}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Row 7: Compact motion toggle + direct WhatsApp / Instagram strip flush above dock */}
              <div className="bg-[var(--surface-elevated)]">
                <div className="flex items-center justify-between border-b border-white/12 px-4 py-2.5">
                  <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
                    Animações da página
                  </span>
                  <button
                    type="button"
                    aria-pressed={shouldReduceMotion}
                    onClick={toggleReducedMotion}
                    className={`pressable cursor-pointer border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                      shouldReduceMotion
                        ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                        : "border-white/20 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/45"
                    }`}
                  >
                    Reduzir movimento
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-[11px] text-[var(--ink-secondary)]">
                  <a
                    href={buildDirectWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tabular-nums font-medium text-[var(--ink-primary)] hover:underline"
                  >
                    WhatsApp {GYM.whatsappDisplay}
                  </a>
                  <a
                    href={GYM.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--ink-primary)] hover:underline"
                  >
                    {GYM.instagramHandle}
                  </a>
                </div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
