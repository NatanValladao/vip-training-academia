import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { BoldTakeoverSection } from "./BoldTakeoverSection";
import { ModalidadesSection } from "./ModalidadesSection";

describe("BoldTakeoverSection and ModalidadesSection", () => {
  test("renders BoldTakeoverSection with TREINO, Vem, and FORTE on crimson band", () => {
    const { container } = render(<BoldTakeoverSection />);
    const section = container.querySelector("section");
    expect(section).toHaveAttribute("data-dock-band", "crimson");
    expect(screen.getByText("TREINO")).toBeInTheDocument();
    expect(screen.getByText("Vem")).toBeInTheDocument();
    expect(screen.getByText("FORTE")).toBeInTheDocument();
  });

  test("renders all 4 glossary Modalidades with category tags and calls onSelectModalidade with exact id", async () => {
    const user = userEvent.setup();
    const onSelectModalidade = vi.fn();
    render(<ModalidadesSection onSelectModalidade={onSelectModalidade} />);

    expect(
      screen.getByRole("heading", { level: 2, name: /modalidades/i }),
    ).toBeInTheDocument();

    const expected: Array<[string, string, string]> = [
      ["Treinamento Personalizado", "EXCLUSIVO", "personalizado"],
      ["Musculação", "FORÇA", "musculacao"],
      ["Treinamento Funcional", "PERFORMANCE", "funcional"],
      ["Treinamento Integrado", "CONDICIONAMENTO", "integrado"],
    ];

    for (const [name, tag, id] of expected) {
      expect(screen.getByText(tag)).toBeInTheDocument();
      const cardButton = screen.getByRole("button", {
        name: new RegExp(name, "i"),
      });
      await user.click(cardButton);
      expect(onSelectModalidade).toHaveBeenLastCalledWith(id);
    }

    expect(onSelectModalidade).toHaveBeenCalledTimes(4);
  });
});
