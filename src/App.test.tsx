import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import { App } from "./App";

describe("App full assembly", () => {
  test("contains skip-to-content link and all 6 section anchors", () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole("link", { name: /pular para o conteúdo/i }),
    ).toHaveAttribute("href", "#conteudo");

    for (const id of [
      "inicio",
      "experiencia",
      "modalidades",
      "app",
      "contato",
    ]) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument();
    }
    expect(
      container.querySelectorAll('[data-dock-band="crimson"]').length,
    ).toBe(2);
  });

  test("clicking a Modalidade card opens BookingModal with that exact modality selected", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", { name: /treinamento integrado/i }),
    );

    expect(
      screen.getByRole("dialog", { name: /agendar aula experimental/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Treinamento Integrado" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("opening BookingModal from inside the bottom-up drawer closes the drawer cleanly", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    const nav = screen.getByRole("navigation", {
      name: /navegação principal/i,
    });
    const drawerCta = nav.querySelector("button");
    expect(drawerCta).not.toBeNull();
    await user.click(drawerCta!);

    expect(
      screen.getByRole("dialog", { name: /agendar aula experimental/i }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("navigation", { name: /navegação principal/i }),
      ).not.toBeInTheDocument();
    });
  });
});
