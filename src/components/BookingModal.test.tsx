import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { BookingModal } from "./BookingModal";

describe("BookingModal", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.style.overflow = "";
  });

  test("shows inline pt-BR validation error and does not open WhatsApp on whitespace-only name", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);

    render(
      <BookingModal
        open={true}
        initialModalidade="personalizado"
        onClose={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/seu nome/i), "   ");
    await user.click(
      screen.getByRole("button", { name: /continuar no whatsapp/i }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Informe seu nome para continuar.",
    );
    expect(openSpy).not.toHaveBeenCalled();
  });

  test("opens encoded WhatsApp URL on valid submit and keeps direct fallback link when popup is blocked", async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);

    render(
      <BookingModal
        open={true}
        initialModalidade="funcional"
        onClose={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("radio", { name: "Treinamento Funcional" }),
    ).toBeChecked();

    await user.type(screen.getByLabelText(/seu nome/i), "João D'Ávila");
    await user.click(screen.getByRole("radio", { name: /sábado/i }));
    await user.click(
      screen.getByRole("button", { name: /continuar no whatsapp/i }),
    );

    expect(openSpy).toHaveBeenCalledTimes(1);
    const openedUrl = String(openSpy.mock.calls[0][0]);
    expect(openedUrl).toMatch(/^https:\/\/wa\.me\/5522981321069\?text=/);
    expect(decodeURIComponent(openedUrl.split("?text=")[1])).toBe(
      "Oi! Meu nome é João D'Ávila e quero agendar uma aula experimental grátis de Treinamento Funcional no sábado de manhã.",
    );

    const fallbackLink = screen.getByRole("link", {
      name: /abrir whatsapp agora/i,
    });
    expect(fallbackLink).toHaveAttribute("href", openedUrl);

    // Focus must stay inside the native <dialog> after form swaps onto confirmation view
    const dialog = screen.getByRole("dialog", {
      name: /agendar aula experimental/i,
    });
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(fallbackLink).toHaveFocus();
  });

  test("opens native top-layer <dialog> without locking body overflow and closes on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { unmount } = render(
      <BookingModal
        open={true}
        initialModalidade="musculacao"
        onClose={onClose}
      />,
    );

    const dialog = screen.getByRole("dialog", {
      name: /agendar aula experimental/i,
    });
    expect(dialog).toHaveAttribute("open");
    expect(document.body.style.overflow).toBe("");

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  test("exposes secondary Tecnofit link with real href", () => {
    render(
      <BookingModal
        open={true}
        initialModalidade="personalizado"
        onClose={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("link", { name: /abrir tecnofit/i }),
    ).toHaveAttribute(
      "href",
      "https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810",
    );
  });
});
