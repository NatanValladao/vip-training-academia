import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ExperienceSection } from "./ExperienceSection";
import { HeroSection } from "./HeroSection";

describe("HeroSection and ExperienceSection", () => {
  test("renders main H1 headline and triggers onOpenBooking from elliptical CTA", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    render(<HeroSection onOpenBooking={onOpenBooking} />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /sua melhor versão começa aqui/i,
      }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /agendar aula grátis/i }),
    );
    expect(onOpenBooking).toHaveBeenCalledTimes(1);
  });

  test("switches between Slide 1 and Slide 2 via 2-bar controls and displays crimson ticker ribbon", async () => {
    const user = userEvent.setup();
    render(<HeroSection onOpenBooking={vi.fn()} />);

    const slide2Button = screen.getByRole("button", { name: /slide 2/i });
    await user.click(slide2Button);

    expect(slide2Button).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/rua josé carlos boareto, 50/i)).toBeInTheDocument();
    expect(screen.getAllByText(/treine todo dia/i).length).toBeGreaterThan(0);

    // WCAG 2.2.2 visible pause/play control swaps accessible label without aria-pressed
    const pauseButton = screen.getByRole("button", {
      name: /pausar apresentação da capa/i,
    });
    expect(pauseButton).not.toHaveAttribute("aria-pressed");
    await user.click(pauseButton);
    expect(
      screen.getByRole("button", { name: /retomar apresentação da capa/i }),
    ).not.toHaveAttribute("aria-pressed");
  });

  test("prioritizes LCP hero-1 WebP/JPG with explicit dimensions, defers Slide 2, and observes visibility", async () => {
    let observerCallback:
      | ((entries: Array<{ isIntersecting: boolean }>) => void)
      | null = null;
    const observe = vi.fn();
    const disconnect = vi.fn();
    const OriginalIO = window.IntersectionObserver;

    class MockIntersectionObserver {
      constructor(cb: (entries: Array<{ isIntersecting: boolean }>) => void) {
        observerCallback = cb;
      }
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    try {
      const { container } = render(<HeroSection onOpenBooking={vi.fn()} />);

      const lcpImg = container.querySelector('img[src="/images/hero-1.jpg"]');
      expect(lcpImg).toBeInTheDocument();
      expect(lcpImg).toHaveAttribute("fetchpriority", "high");
      expect(lcpImg).toHaveAttribute("width", "1800");
      expect(lcpImg).toHaveAttribute("height", "1200");
      expect(
        container.querySelector('source[srcset="/images/hero-1.webp"][type="image/webp"]'),
      ).toBeInTheDocument();
      expect(container.querySelector('img[src="/images/hero-2.jpg"]')).toBeNull();
      expect(observe).toHaveBeenCalledTimes(1);
      expect(observerCallback).not.toBeNull();
    } finally {
      vi.stubGlobal("IntersectionObserver", OriginalIO);
    }
  });

  test("renders ExperienceSection with Nova fase lockup, 4 pillars, and working booking & WhatsApp actions", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    render(<ExperienceSection onOpenBooking={onOpenBooking} />);

    expect(screen.getByText(/nova fase/i)).toBeInTheDocument();
    expect(screen.getByText("Treinamento Personalizado")).toBeInTheDocument();
    expect(screen.getByText("Musculação & Funcional")).toBeInTheDocument();
    expect(
      screen.getByText("Acompanhamento no App Tecnofit"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Wellhub (Gympass) e TotalPass"),
    ).toBeInTheDocument();

    const whatsappLink = screen.getByRole("link", {
      name: /falar no whatsapp/i,
    });
    expect(whatsappLink).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/5522981321069"),
    );

    await user.click(
      screen.getByRole("button", { name: /agendar aula experimental/i }),
    );
    expect(onOpenBooking).toHaveBeenCalledTimes(1);
  });
});
