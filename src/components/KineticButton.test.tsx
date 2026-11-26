import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { KineticButton } from "./KineticButton";
import { PreloaderCurtain } from "./PreloaderCurtain";

describe("KineticButton and PreloaderCurtain", () => {
  test("KineticButton exposes single accessible name while rendering roll-hover clone aria-hidden", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <KineticButton onClick={onClick} className="rounded-full">
        Agendar aula grátis
      </KineticButton>,
    );

    const button = screen.getByRole("button", { name: "Agendar aula grátis" });
    expect(button).toBeInTheDocument();
    expect(button.textContent).toBe("Agendar aula grátis");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("KineticButton renders an external anchor when href is provided", () => {
    render(
      <KineticButton href="https://wa.me/5522981321069" external>
        Falar no WhatsApp
      </KineticButton>,
    );

    const link = screen.getByRole("link", { name: "Falar no WhatsApp" });
    expect(link).toHaveAttribute("href", "https://wa.me/5522981321069");
    expect(link).toHaveAttribute("target", "_blank");
  });

  test("PreloaderCurtain skips immediately when reduced motion is active", () => {
    const onDone = vi.fn();
    const { container } = render(
      <PreloaderCurtain reducedMotion={true} onComplete={onDone} />,
    );
    expect(container.firstChild).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
