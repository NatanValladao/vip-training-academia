import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { GYM, type ModalidadeId } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import { type BandSurface, resolveDockTheme } from "../lib/dockTheme";
import { useDelayedUnmount, useOverlayLock } from "../lib/useOverlayLock";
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
  { href: "#duvidas", label: "Dúvidas" },
  { href: "#contato", label: "Localização & Horários" },
] as const;

// 9 stacked cells top-to-bottom; bottom-most row closest to dock animates immediately
const TOTAL_STACK_ROWS = 9;

function rowDelayStyle(rowIndex: number, reduce: boolean): CSSProperties {
  const ms = reduce ? 0 : (TOTAL_STACK_ROWS - 1 - rowIndex) * 15;
  return { ["--row-delay" as string]: `${ms}ms` };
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
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const submenuButtonRef = useRef<HTMLButtonElement>(null);
  const {
    reducedMotion: shouldReduceMotion,
    toggleReducedMotion,
    scrollTo,
  } = useSmoothScroll();

  const dockSurface = resolveDockTheme(activeBandSurface);
  const isCrimsonDock = dockSurface === "crimson";
  // When open, unify dock bar with the dark obsidian monolith stack above (matching Phive's open state)
  const renderCrimsonBar = isCrimsonDock && !drawerOpen;
  const drawerMounted = useDelayedUnmount(
    drawerOpen,
    shouldReduceMotion ? 0 : 170,
  );

  const closeDrawer = useCallback((restoreFocus = false) => {
    setDrawerOpen(false);
    setSubmenuOpen(false);
    setSubmenuVisited(false);
    if (restoreFocus) {
      menuButtonRef.current?.focus();
    }
  }, []);

  useOverlayLock({
    open: drawerOpen,
    containerRef: drawerRef,
    onClose: () => closeDrawer(true),
    initialFocusRef: firstDrawerActionRef,
  });

  useEffect(() => {
    if (!drawerOpen) {
      setSubmenuOpen(false);
      setSubmenuVisited(false);
      return;
    }

    // Keep focus inside the drawer when swapping between level-1 and Modalidades submenu
    if (submenuOpen) {
      backButtonRef.current?.focus();
    } else if (submenuVisited) {
      submenuButtonRef.current?.focus();
    }
  }, [drawerOpen, submenuOpen, submenuVisited]);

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

  const animState = drawerOpen ? "open" : "closing";

  return (
    <div
      className="fixed inset-x-0 bottom-4 z-40 flex flex-col-reverse items-center px-3 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* Dock sits first in DOM order so Tab naturally flows forward into the opened drawer */}
      <div
        data-testid="floating-dock"
        data-dock-surface={dockSurface}
        className={`relative z-10 flex h-[54px] w-full max-w-[340px] items-stretch border shadow-[0_14px_36px_rgba(0,0,0,0.55)] transition-[background-color,color,border-color] duration-150 ease-[var(--ease-expo-out)] pointer-events-auto ${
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
          {/* Phive-style wide two-bar architectural burger morphing crisply into wide X */}
          <span
            className="relative flex h-5 w-7 items-center justify-center"
            aria-hidden="true"
          >
            <span
              className="absolute block h-[1.75px] w-7 bg-current transition-transform duration-150 ease-[var(--ease-expo-out)]"
              style={{
                transform: drawerOpen
                  ? "translateY(0px) rotate(26deg)"
                  : "translateY(-4px) rotate(0deg)",
              }}
            />
            <span
              className="absolute block h-[1.75px] w-7 bg-current transition-transform duration-150 ease-[var(--ease-expo-out)]"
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
      </div>

      {drawerMounted && (
        <>
          <div
            data-state={animState}
            onClick={() => closeDrawer(true)}
            aria-hidden="true"
            className="overlay-backdrop fixed inset-0 overflow-hidden overscroll-contain bg-black/72 backdrop-blur-[2px] pointer-events-auto"
          />

          {/* Flush 0px-seam monolith column snapping straight up out of the bottom dock */}
          <nav
            ref={drawerRef}
            id="navegacao-principal"
            data-state={animState}
            data-lenis-prevent
            aria-label="Principal"
            className="dock-monolith relative z-10 max-h-[calc(100svh-88px)] w-full max-w-[340px] overflow-x-hidden overflow-y-auto overscroll-contain border border-b-0 border-white/15 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] shadow-[0_-24px_64px_rgba(0,0,0,0.75)] pointer-events-auto"
          >
            {/* Row 0: Slim top city strip (mirrors Phive's slim top header bar) */}
            <div className="relative flex items-center justify-center gap-3 px-4 py-2.5 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              <span className="overflow-hidden">
                <span
                  style={rowDelayStyle(0, shouldReduceMotion)}
                  className="dock-row-text inline-block"
                >
                  {GYM.city ? `${GYM.city} · SEG A SÁB` : "SEG A SÁB"}
                </span>
              </span>
              <span
                aria-hidden="true"
                style={rowDelayStyle(0, shouldReduceMotion)}
                className="dock-divider pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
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
                  <span
                    style={rowDelayStyle(1, shouldReduceMotion)}
                    className="dock-row-text inline-block"
                  >
                    Agendar Aula Experimental
                  </span>
                </span>
              </button>
              <span
                aria-hidden="true"
                style={rowDelayStyle(1, shouldReduceMotion)}
                className="dock-divider pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
              />
            </div>

            {/* Rows 2..6: Main centered condensed links + Phive-style second-level Modalidades panel */}
            <div className="relative overflow-hidden">
              {!submenuOpen ? (
                <ul className={submenuVisited ? "dock-slide-in-left" : ""}>
                  {NAV_LINKS.map((item, idx) => {
                    const rowIndex = idx + 2;
                    const hasSubmenu =
                      "hasSubmenu" in item &&
                      item.hasSubmenu &&
                      GYM.modalidades.length > 0;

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
                              <span
                                style={rowDelayStyle(
                                  rowIndex,
                                  shouldReduceMotion,
                                )}
                                className="dock-row-text inline-block"
                              >
                                {item.label}
                              </span>
                            </span>
                          </a>

                          {hasSubmenu && (
                            <button
                              ref={submenuButtonRef}
                              type="button"
                              onClick={() => {
                                setSubmenuVisited(true);
                                setSubmenuOpen(true);
                              }}
                              aria-label="Ver modalidades no menu"
                              className="pressable flex w-[52px] shrink-0 cursor-pointer items-center justify-center border-l border-white/12 text-[var(--ink-primary)] transition-[color,background-color] duration-150 hover:bg-white/[0.06] hover:text-[var(--accent-crimson)]"
                            >
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>

                        <span
                          aria-hidden="true"
                          style={rowDelayStyle(rowIndex, shouldReduceMotion)}
                          className="dock-divider pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12"
                        />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="dock-slide-in-right">
                  <button
                    ref={backButtonRef}
                    type="button"
                    onClick={() => setSubmenuOpen(false)}
                    className="pressable flex w-full cursor-pointer items-center justify-between border-b border-white/12 bg-white/[0.03] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:bg-white/[0.06] hover:text-[var(--ink-primary)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Voltar
                    </span>
                    <span className="text-[var(--accent-crimson)]">
                      Modalidades
                    </span>
                  </button>

                  <ul className="divide-y divide-white/12 border-b border-white/12">
                    {GYM.modalidades.map((mod, idx) => (
                      <li key={mod.id}>
                        <button
                          type="button"
                          onClick={() => handlePickModalidadeFromSubmenu(mod.id)}
                          className="pressable flex w-full cursor-pointer items-start justify-between gap-3 px-5 py-3.5 text-left transition-[color,background-color] duration-150 hover:bg-white/[0.04] hover:text-[var(--accent-crimson)]"
                        >
                          <span className="min-w-0 flex-1 overflow-hidden">
                            <span
                              style={{
                                ["--row-delay" as string]: shouldReduceMotion
                                  ? "0ms"
                                  : `${idx * 18}ms`,
                              }}
                              className="dock-row-text inline-block max-w-full font-display text-[1.45rem] font-extrabold uppercase leading-none tracking-[0.01em] [overflow-wrap:anywhere]"
                            >
                              {mod.name}
                            </span>
                          </span>
                          <span className="max-w-[42%] shrink-0 pt-0.5 text-right text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-secondary)] [overflow-wrap:anywhere]">
                            {mod.tag}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 text-[11px] text-[var(--ink-secondary)]">
                <a
                  href={buildDirectWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tabular-nums min-w-0 font-medium text-[var(--ink-primary)] [overflow-wrap:anywhere] hover:underline"
                >
                  WhatsApp {GYM.whatsappDisplay}
                </a>
                {GYM.instagramHandle && (
                  <a
                    href={GYM.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 [overflow-wrap:anywhere] hover:text-[var(--ink-primary)] hover:underline"
                  >
                    {GYM.instagramHandle}
                  </a>
                )}
              </div>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
