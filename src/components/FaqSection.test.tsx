import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { DEMO_GYM, GYM } from "../data/gym";
import { FaqSection } from "./FaqSection";

describe("FaqSection", () => {
  test("opens Item 0 by default, switches exclusively between items, and collapses when clicking the open item", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    render(<FaqSection onOpenBooking={onOpenBooking} />);

    expect(
      screen.getByRole("heading", { level: 2, name: /o que você pode perguntar/i }),
    ).toBeInTheDocument();

    const firstBtn = screen.getByRole("button", {
      name: /wellhub \(gympass\) e totalpass/i,
    });
    const secondBtn = screen.getByRole("button", {
      name: /aula experimental grátis/i,
    });

    expect(firstBtn).toHaveAttribute("aria-expanded", "true");
    expect(secondBtn).toHaveAttribute("aria-expanded", "false");

    // All answers remain in DOM for SSR/SEO crawlers
    expect(screen.getByText(/Rua José Carlos Boareto, 50, no Centro/i)).toBeInTheDocument();

    // Opening second item closes first (exclusive)
    await user.click(secondBtn);
    expect(secondBtn).toHaveAttribute("aria-expanded", "true");
    expect(firstBtn).toHaveAttribute("aria-expanded", "false");

    // Clicking the already-open item collapses it cleanly
    await user.click(secondBtn);
    expect(secondBtn).toHaveAttribute("aria-expanded", "false");

    // Bottom CTA works
    await user.click(
      screen.getByRole("button", { name: /^agendar aula grátis$/i }),
    );
    expect(onOpenBooking).toHaveBeenCalledTimes(1);
  });

  test("renders clean empty-state notice when GYM.faqs is empty", () => {
    try {
      GYM.faqs = [];
      render(<FaqSection onOpenBooking={vi.fn()} />);
      expect(
        screen.getByText(/dúvidas frequentes em atualização/i),
      ).toBeInTheDocument();
    } finally {
      Object.assign(GYM, DEMO_GYM);
    }
  });
});
