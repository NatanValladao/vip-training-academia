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

  test("opens bottom-up drawer, marks background inert without overflow lock, traps Tab, closes on Escape, and restores focus", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <main>Conteúdo principal</main>
        <FloatingDock activeBandSurface="obsidian" onOpenBooking={vi.fn()} />
      </>,
    );
    const main = container.querySelector("main")!;

    const menuButton = screen.getByRole("button", { name: /abrir menu/i });
    await user.click(menuButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const nav = screen.getByRole("navigation", {
      name: /^principal$/i,
    });
    expect(nav).toBeInTheDocument();
    expect(nav.contains(document.activeElement)).toBe(true);
    expect(main.inert).toBe(true);
    expect(document.body.style.overflow).toBe("");

    await user.keyboard("{Escape}");

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
    expect(main.inert).toBe(false);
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
        screen.queryByRole("navigation", { name: /^principal$/i }),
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
        screen.queryByRole("navigation", { name: /^principal$/i }),
      ).not.toBeInTheDocument();
    });
  });

  test("keeps focus inside nav drawer when switching to Modalidades submenu and traps Tab if focus falls outside", async () => {
    const user = userEvent.setup();
    render(
      <FloatingDock activeBandSurface="obsidian" onOpenBooking={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    const nav = screen.getByRole("navigation", {
      name: /^principal$/i,
    });

    await user.click(
      screen.getByRole("button", { name: /ver modalidades no menu/i }),
    );
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /voltar/i }),
      ).toBeInTheDocument();
    });
    expect(nav.contains(document.activeElement)).toBe(true);

    // Simulate focus dropping outside overlay (e.g. unmounted trigger) and verify Tab pulls it back in
    (document.activeElement as HTMLElement | null)?.blur();
    expect(nav.contains(document.activeElement)).toBe(false);
    await user.keyboard("{Tab}");
    expect(nav.contains(document.activeElement)).toBe(true);
  });

  test("clicking a section link inside the open drawer closes drawer and scrolls to target anchor", async () => {
    const user = userEvent.setup();
    const scrollIntoViewSpy = vi.fn();
    const target = document.createElement("section");
    target.id = "modalidades";
    target.scrollIntoView = scrollIntoViewSpy;
    document.body.appendChild(target);

    try {
      render(
        <FloatingDock activeBandSurface="obsidian" onOpenBooking={vi.fn()} />,
      );

      await user.click(screen.getByRole("button", { name: /abrir menu/i }));
      await user.click(screen.getByRole("link", { name: /^modalidades$/i }));

      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1);
      await waitFor(() => {
        expect(
          screen.queryByRole("navigation", { name: /^principal$/i }),
        ).not.toBeInTheDocument();
      });
    } finally {
      target.remove();
    }
  });
});
