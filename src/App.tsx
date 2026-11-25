import { useCallback, useEffect, useState } from "react";
import { AppBenefitsSection } from "./components/AppBenefitsSection";
import { BoldTakeoverSection } from "./components/BoldTakeoverSection";
import { BookingModal } from "./components/BookingModal";
import { ContactFooterSection } from "./components/ContactFooterSection";
import { ExperienceSection } from "./components/ExperienceSection";
import { FloatingDock } from "./components/FloatingDock";
import { HeroSection } from "./components/HeroSection";
import { ModalidadesSection } from "./components/ModalidadesSection";
import { PreloaderCurtain } from "./components/PreloaderCurtain";
import { SmoothScrollProvider } from "./components/SmoothScrollProvider";
import { type ModalidadeId } from "./data/gym";
import { isBrowserVisualRuntime } from "./lib/gsapSetup";
import { type BandSurface } from "./lib/dockTheme";

export function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedModalidade, setSelectedModalidade] =
    useState<ModalidadeId>("personalizado");
  const [activeBandSurface, setActiveBandSurface] =
    useState<BandSurface>("obsidian");
  const [introReady, setIntroReady] = useState(() => !isBrowserVisualRuntime());

  const openBooking = useCallback((modalidadeId?: ModalidadeId) => {
    if (modalidadeId) {
      setSelectedModalidade(modalidadeId);
    }
    setBookingOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  useEffect(() => {
    const bands = Array.from(
      document.querySelectorAll<HTMLElement>("[data-dock-band]"),
    );
    if (bands.length === 0) return;

    const resolveAtDock = () => {
      const probeY = window.innerHeight - 44;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          const surface = band.dataset.dockBand;
          if (surface === "crimson" || surface === "obsidian") {
            setActiveBandSurface(surface);
          }
          return;
        }
      }
    };

    resolveAtDock();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(resolveAtDock, {
        rootMargin: "-85% 0px -4% 0px",
        threshold: [0, 0.1, 0.5, 1],
      });
      for (const band of bands) observer.observe(band);
    }

    window.addEventListener("scroll", resolveAtDock, { passive: true });
    window.addEventListener("resize", resolveAtDock, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", resolveAtDock);
      window.removeEventListener("resize", resolveAtDock);
    };
  }, []);

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-[var(--surface-obsidian)] text-[var(--ink-primary)]">
        <PreloaderCurtain onComplete={() => setIntroReady(true)} />

        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[var(--surface-crimson)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-[0.1em] focus:text-[var(--ink-primary)]"
        >
          Pular para o conteúdo
        </a>

        <main id="conteudo">
          <HeroSection
            ready={introReady}
            onOpenBooking={() => openBooking()}
          />
          <ExperienceSection onOpenBooking={() => openBooking()} />
          <BoldTakeoverSection />
          <ModalidadesSection onSelectModalidade={(id) => openBooking(id)} />
          <AppBenefitsSection onOpenBooking={() => openBooking()} />
        </main>

        <ContactFooterSection onOpenBooking={() => openBooking()} />

        <FloatingDock
          activeBandSurface={activeBandSurface}
          onOpenBooking={() => openBooking()}
          onSelectModalidade={(id) => openBooking(id)}
        />

        <BookingModal
          open={bookingOpen}
          initialModalidade={selectedModalidade}
          onClose={closeBooking}
        />
      </div>
    </SmoothScrollProvider>
  );
}
