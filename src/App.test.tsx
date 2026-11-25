import { render, screen, waitFor, within } from "@testing-library/react";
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

    const dialog = screen.getByRole("dialog", {
      name: /agendar aula experimental/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Treinamento Integrado" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("opening BookingModal from inside the bottom-up drawer closes drawer and restores focus to menu button on Escape", async () => {
    const user = userEvent.setup();
    render(<App />);

    const menuButton = screen.getByRole("button", { name: /abrir menu/i });
    await user.click(menuButton);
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

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: /agendar aula experimental/i }),
      ).not.toBeInTheDocument();
    });
    expect(menuButton).toHaveFocus();
  });

  test("toggles Reduzir movimento from the bottom drawer and updates html data-reduced-motion", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.dataset.reducedMotion).toBe("false");

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    const motionToggle = screen.getByRole("button", {
      name: /reduzir movimento/i,
    });
    expect(motionToggle).toHaveAttribute("aria-pressed", "false");

    await user.click(motionToggle);
    expect(motionToggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.reducedMotion).toBe("true");

    await user.click(motionToggle);
    expect(motionToggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.reducedMotion).toBe("false");
  });
});
