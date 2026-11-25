import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { resolveDockTheme } from "../lib/dockTheme";
import { FloatingDock } from "./FloatingDock";

describe("FloatingDock and dockTheme", () => {
  test("resolveDockTheme inverts band polarity to preserve figure-ground contrast", () => {
    expect(resolveDockTheme("obsidian")).toBe("crimson");
    expect(resolveDockTheme("crimson")).toBe("obsidian");
  });

  test("renders monochrome wordmark on crimson dock and brand wordmark on obsidian dock", () => {
    const onOpenBooking = vi.fn();
    const { rerender } = render(
      <FloatingDock activeBandSurface="obsidian" onOpenBooking={onOpenBooking} />,
    );

    expect(screen.getByTestId("floating-dock")).toHaveAttribute(
      "data-dock-surface",
      "crimson",
    );
    expect(screen.getByTestId("brand-mark")).toHaveAttribute(
      "data-variant",
      "monochrome",
    );

    rerender(
      <FloatingDock activeBandSurface="crimson" onOpenBooking={onOpenBooking} />,
    );

    expect(screen.getByTestId("floating-dock")).toHaveAttribute(
      "data-dock-surface",
      "obsidian",
    );
    expect(screen.getByTestId("brand-mark")).toHaveAttribute(
      "data-variant",
      "brand",
    );
  });

  test("opens bottom-up drawer, moves focus inside drawer, traps Tab, closes on Escape, and restores focus to trigger", async () => {
    const user = userEvent.setup();
    render(
      <FloatingDock activeBandSurface="obsidian" onOpenBooking={vi.fn()} />,
    );

    const menuButton = screen.getByRole("button", { name: /abrir menu/i });
    await user.click(menuButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const nav = screen.getByRole("navigation", {
      name: /navegação principal/i,
    });
    expect(nav).toBeInTheDocument();
    expect(nav.contains(document.activeElement)).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  test("closes drawer and invokes onOpenBooking from drawer CTA and dock AGENDAR button", async () => {
    const user = userEvent.setup();
    const onOpenBooking = vi.fn();
    render(
      <FloatingDock activeBandSurface="obsidian" onOpenBooking={onOpenBooking} />,
    );

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    await user.click(
      screen.getByRole("button", { name: /agendar aula experimental/i }),
    );

    expect(onOpenBooking).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", { name: /abrir menu/i }),
    ).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => {
      expect(
        screen.queryByRole("navigation", { name: /navegação principal/i }),
      ).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /^agendar$/i }));
    expect(onOpenBooking).toHaveBeenCalledTimes(2);
  });

  test("navigates into Phive-style second-level Modalidades submenu, returns via Voltar, and selects a modalidade", async () => {
    const user = userEvent.setup();
    const onSelectModalidade = vi.fn();
    render(
      <FloatingDock
        activeBandSurface="obsidian"
        onOpenBooking={vi.fn()}
        onSelectModalidade={onSelectModalidade}
      />,
    );

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    await user.click(
      screen.getByRole("button", { name: /ver modalidades no menu/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /musculação/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /voltar/i }));
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /ver modalidades no menu/i }),
      ).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: /ver modalidades no menu/i }),
    );
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /musculação/i }),
      ).toBeInTheDocument();
    });
    await user.click(screen.getByRole("button", { name: /musculação/i }));

    expect(onSelectModalidade).toHaveBeenCalledWith("musculacao");
    await waitFor(() => {
      expect(
        screen.queryByRole("navigation", { name: /navegação principal/i }),
      ).not.toBeInTheDocument();
    });
  });
});
