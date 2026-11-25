import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GYM } from "../data/gym";
import { buildDirectWhatsAppUrl } from "../lib/booking";
import { type BandSurface, resolveDockTheme } from "../lib/dockTheme";
import { BrandMark } from "./BrandMark";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface FloatingDockProps {
  activeBandSurface: BandSurface;
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { href: "#inicio", label: "Início" },
  { href: "#experiencia", label: "A Experiência" },
  { href: "#modalidades", label: "Modalidades" },
  { href: "#app", label: "App & Benefícios" },
  { href: "#contato", label: "Localização & Horários" },
] as const;

export function FloatingDock({
  activeBandSurface,
  onOpenBooking,
}: FloatingDockProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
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

  useEffect(() => {
    if (!drawerOpen) return;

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

  const handleOpenBookingFromDrawer = () => {
    // Move focus to the persistent menu trigger before drawer unmounts so BookingModal restores cleanly on close.
    menuButtonRef.current?.focus();
    setDrawerOpen(false);
    onOpenBooking();
  };

  const handleOpenBookingFromDock = () => {
    if (drawerOpen) setDrawerOpen(false);
    onOpenBooking();
  };

  return (
    <div
      className="fixed inset-x-0 bottom-4 z-40 flex flex-col-reverse items-center px-3 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* Dock sits first in DOM order so Tab naturally flows forward into the opened drawer */}
      <div
        data-testid="floating-dock"
        data-dock-surface={dockSurface}
        className={`relative z-10 flex h-[54px] w-full max-w-[360px] items-stretch border shadow-[0_14px_36px_rgba(0,0,0,0.5)] transition-[background-color,color,border-color] duration-200 ease-[var(--ease-out)] pointer-events-auto ${
          isCrimsonDock
            ? "border-white/15 bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
            : "border-[var(--border-hairline)] bg-[var(--surface-obsidian)] text-[var(--ink-primary)]"
        }`}
      >
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-controls="navegacao-principal"
          aria-label={drawerOpen ? "Fechar menu" : "Abrir menu"}
          className={`pressable flex w-[68px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] border-r ${
            isCrimsonDock
              ? "border-black/20 hover:bg-black/15"
              : "border-[var(--border-hairline)] hover:bg-white/[0.06]"
          }`}
        >
          <span
            aria-hidden="true"
            className="block h-[2px] w-5 bg-current transition-transform duration-200 ease-[var(--ease-out)]"
            style={{
              transform: drawerOpen
                ? "translateY(3.5px) rotate(45deg)"
                : "none",
            }}
          />
          <span
            aria-hidden="true"
            className="block h-[2px] w-5 bg-current transition-transform duration-200 ease-[var(--ease-out)]"
            style={{
              transform: drawerOpen
                ? "translateY(-3.5px) rotate(-45deg)"
                : "none",
            }}
          />
        </button>

        <a
          href="#inicio"
          aria-label="Voltar ao início — VIP Training Academia"
          onClick={(event) => {
            event.preventDefault();
            setDrawerOpen(false);
            scrollTo("#inicio");
          }}
          className="flex flex-1 items-center justify-center px-3 focus-visible:outline-offset-[-3px]"
        >
          <BrandMark variant={isCrimsonDock ? "monochrome" : "brand"} />
        </a>

        <button
          type="button"
          onClick={handleOpenBookingFromDock}
          className={`pressable flex w-[98px] shrink-0 cursor-pointer items-center justify-center border-l px-3 text-[11px] font-bold uppercase tracking-[0.12em] ${
            isCrimsonDock
              ? "border-black/25 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:bg-[#1a1a22]"
              : "border-[var(--border-hairline)] bg-[var(--surface-crimson)] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
          }`}
        >
          Agendar
        </button>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="dock-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              onClick={() => {
                setDrawerOpen(false);
                menuButtonRef.current?.focus();
              }}
              aria-hidden="true"
              className="fixed inset-0 bg-black/60 pointer-events-auto"
            />
            <motion.nav
              ref={drawerRef}
              key="dock-drawer"
              id="navegacao-principal"
              data-lenis-prevent
              aria-label="Navegação principal"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.97 }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
              }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0.14 } }
                  : {
                      opacity: 0,
                      y: 8,
                      scale: 0.98,
                      transition: { duration: 0.17, ease: [0.23, 1, 0.32, 1] },
                    }
              }
              style={{ transformOrigin: "bottom center" }}
              className="relative z-10 mb-2 w-full max-w-[360px] border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] shadow-[0_24px_56px_rgba(0,0,0,0.65)] pointer-events-auto"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
                <BrandMark variant="brand" showMonogram />
                <span className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                  {GYM.city}
                </span>
              </div>

              <div className="border-b border-[var(--border-hairline)] p-4">
                <button
                  ref={firstDrawerActionRef}
                  type="button"
                  onClick={handleOpenBookingFromDrawer}
                  className="pressable w-full cursor-pointer rounded-full bg-[var(--surface-crimson)] px-5 py-3 text-center text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
                >
                  Agendar Aula Experimental
                </button>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        event.preventDefault();
                        setDrawerOpen(false);
                        scrollTo(item.href);
                      }}
                      className="flex items-center justify-between px-5 py-3.5 font-display text-2xl font-bold tracking-[0.01em] text-[var(--ink-primary)] transition-[color,background-color] duration-150 hover:bg-white/[0.04] hover:text-[var(--accent-crimson)]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-[var(--border-hairline)] px-5 py-3">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  Animações da página
                </span>
                <button
                  type="button"
                  aria-pressed={shouldReduceMotion}
                  onClick={toggleReducedMotion}
                  className={`pressable cursor-pointer rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${
                    shouldReduceMotion
                      ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/40"
                  }`}
                >
                  Reduzir movimento
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--surface-obsidian)] px-5 py-3 text-xs text-[var(--ink-secondary)]">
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
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
