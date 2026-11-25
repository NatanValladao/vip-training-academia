import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { BoldTakeoverSection } from "./BoldTakeoverSection";
import { ModalidadesSection } from "./ModalidadesSection";

describe("BoldTakeoverSection and ModalidadesSection", () => {
  test("renders BoldTakeoverSection with crimson typography band and obsidian bleed exit", () => {
    const { container } = render(<BoldTakeoverSection />);
    expect(
      container.querySelector('[data-dock-band="crimson"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-dock-band="obsidian"]'),
    ).toBeInTheDocument();
    expect(screen.getByText("TREINO")).toBeInTheDocument();
    expect(screen.getByText("Vem")).toBeInTheDocument();
    expect(screen.getByText("FORTE")).toBeInTheDocument();

    const particlesSvg = screen.getByTestId("impact-particles-svg");
    expect(particlesSvg).toHaveAttribute("aria-hidden", "true");
    expect(particlesSvg.querySelectorAll(".impact-particle").length).toBe(22);
  });

  test("renders all 4 glossary Modalidades as semantic articles with h3 headings and calls onSelectModalidade", async () => {
    const user = userEvent.setup();
    const onSelectModalidade = vi.fn();
    const { container } = render(
      <ModalidadesSection onSelectModalidade={onSelectModalidade} />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: /modalidades/i }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("article").length).toBe(4);
    expect(container.querySelector("button h3")).toBeNull();

    const expected: Array<[string, string, string]> = [
      ["Treinamento Personalizado", "EXCLUSIVO", "personalizado"],
      ["Musculação", "FORÇA", "musculacao"],
      ["Treinamento Funcional", "PERFORMANCE", "funcional"],
      ["Treinamento Integrado", "CONDICIONAMENTO", "integrado"],
    ];

    for (const [name, tag, id] of expected) {
      expect(screen.getByText(tag)).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 3, name }),
      ).toBeInTheDocument();
      const cardButton = screen.getByRole("button", { name });
      await user.click(cardButton);
      expect(onSelectModalidade).toHaveBeenLastCalledWith(id);
    }

    expect(onSelectModalidade).toHaveBeenCalledTimes(4);
  });
});
