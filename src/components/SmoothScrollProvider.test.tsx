import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { FloatingDock } from "./FloatingDock";
import { SmoothScrollProvider, useSmoothScroll } from "./SmoothScrollProvider";

let activeScrollTarget: string | number | HTMLElement | null = null;
let lenisStopped = false;

vi.mock("../lib/gsapSetup", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/gsapSetup")>();
  return {
    ...actual,
    isBrowserVisualRuntime: () => true,
  };
});

vi.mock("lenis", () => {
  class MockLenis {
    velocity = 0;
    on() {
      return () => {};
    }
    raf() {}
    stop() {
      lenisStopped = true;
      activeScrollTarget = null;
    }
    start() {
      if (!lenisStopped) return;
      // Mirrors Lenis internal `internalStart() { this.reset(); this.isStopped = false; }`
      activeScrollTarget = null;
      lenisStopped = false;
    }
    scrollTo(
      target: string | number | HTMLElement,
      opts?: { force?: boolean },
    ) {
      if (lenisStopped && !opts?.force) return;
      activeScrollTarget = target;
    }
    destroy() {}
  }
  return { default: MockLenis };
});

function ScrollToProbe() {
  const { scrollTo } = useSmoothScroll();
  return (
    <button type="button" onClick={() => scrollTo("#contato")}>
      Ir direto
    </button>
  );
}

describe("SmoothScrollProvider nav scroll lifecycle", () => {
  test("clicking a link inside open FloatingDock scrolls AFTER overlay cleanup calls lenis.start() instead of being wiped by reset()", async () => {
    activeScrollTarget = null;
    lenisStopped = false;
    const user = userEvent.setup();

    render(
      <SmoothScrollProvider>
        <FloatingDock activeBandSurface="obsidian" onOpenBooking={vi.fn()} />
        <ScrollToProbe />
      </SmoothScrollProvider>,
    );

    await user.click(screen.getByRole("button", { name: /abrir menu/i }));
    expect(lenisStopped).toBe(true);

    await user.click(screen.getByRole("link", { name: /^modalidades$/i }));

    await waitFor(() => {
      expect(lenisStopped).toBe(false);
    });
    expect(document.body.style.overflow).toBe("");
    expect(activeScrollTarget).toBe("#modalidades");
  });

  test("scrollTo scrolls immediately when no overlay lock is active", async () => {
    activeScrollTarget = null;
    lenisStopped = false;
    const user = userEvent.setup();

    render(
      <SmoothScrollProvider>
        <ScrollToProbe />
      </SmoothScrollProvider>,
    );

    await user.click(screen.getByRole("button", { name: /ir direto/i }));
    expect(activeScrollTarget).toBe("#contato");
  });
});
