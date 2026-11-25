import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AppBenefitsSection } from "./AppBenefitsSection";
import { ContactFooterSection } from "./ContactFooterSection";

describe("AppBenefitsSection and ContactFooterSection", () => {
  test("renders Tecnofit showcase, Wellhub and TotalPass badges, and live Tecnofit link", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    render(<AppBenefitsSection onOpenBooking={onOpenBooking} />);

    expect(
      screen.getByRole("heading", { level: 2, name: /seu treino no celular/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/\bunidade\b/i)).not.toBeInTheDocument();
    expect(screen.getByText("Wellhub (Gympass)")).toBeInTheDocument();
    expect(screen.getByText("TotalPass")).toBeInTheDocument();

    const tecnofitLink = screen.getByRole("link", {
      name: /agendar direto no tecnofit/i,
    });
    expect(tecnofitLink).toHaveAttribute(
      "href",
      "https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810",
    );

    await user.click(
      screen.getByRole("button", { name: /agendar aula experimental/i }),
    );
    expect(onOpenBooking).toHaveBeenCalledTimes(1);
  });

  test("renders Cordeiro address, tabular opening hours, WhatsApp, 4 circular badges, and zero dead # links", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    const { container } = render(
      <ContactFooterSection onOpenBooking={onOpenBooking} />,
    );

    expect(
      screen.getByText(/Rua José Carlos Boareto, 50/i),
    ).toBeInTheDocument();
    expect(screen.getByText("06h às 21h")).toBeInTheDocument();
    expect(screen.getByText("08h às 12h")).toBeInTheDocument();
    expect(screen.getByText("(22) 98132-1069")).toBeInTheDocument();

    for (const code of ["IG", "WA", "TF", "MAP"]) {
      expect(screen.getByText(code)).toBeInTheDocument();
    }

    const allLinks = container.querySelectorAll("a");
    expect(allLinks.length).toBeGreaterThanOrEqual(8);
    for (const link of allLinks) {
      const href = link.getAttribute("href");
      expect(href).toBeTruthy();
      expect(href).not.toBe("#");
    }

    const crimsonFooter = container.querySelector('[data-dock-band="crimson"]');
    expect(crimsonFooter).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /agendar aula grátis/i }),
    );
    expect(onOpenBooking).toHaveBeenCalledTimes(1);
  });
});
