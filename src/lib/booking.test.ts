import { describe, expect, test } from "vitest";
import {
  buildDirectWhatsAppUrl,
  buildWhatsAppBookingUrl,
  MAX_BOOKING_NAME_LENGTH,
  validateBookingInput,
} from "./booking";

describe("booking logic", () => {
  test("rejects empty or whitespace-only name with pt-BR error", () => {
    expect(
      validateBookingInput({
        name: "   ",
        modalidadeId: "personalizado",
        shiftId: "manha",
      }),
    ).toEqual({
      ok: false,
      error: "Informe seu nome para continuar.",
    });
  });

  test("trims valid name and returns ok", () => {
    expect(
      validateBookingInput({
        name: "  Marina Costa  ",
        modalidadeId: "funcional",
        shiftId: "tarde",
      }),
    ).toEqual({
      ok: true,
      trimmedName: "Marina Costa",
    });
  });

  test("builds encoded WhatsApp URL with Portuguese accents and weekday shift", () => {
    const url = buildWhatsAppBookingUrl({
      name: "  João D'Ávila  ",
      modalidadeId: "musculacao",
      shiftId: "noite",
    });

    expect(url.startsWith("https://wa.me/5522981321069?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toBe(
      "Oi! Meu nome é João D'Ávila e quero agendar uma aula experimental grátis de Musculação no turno da noite.",
    );
  });

  test("uses natural Saturday phrasing without awkward weekday preposition", () => {
    const url = buildWhatsAppBookingUrl({
      name: "Conceição",
      modalidadeId: "integrado",
      shiftId: "sabado",
    });

    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toBe(
      "Oi! Meu nome é Conceição e quero agendar uma aula experimental grátis de Treinamento Integrado no sábado de manhã.",
    );
    expect(decoded).not.toContain("turno da Sábado");
  });

  test("builds direct WhatsApp URL with default greeting", () => {
    const url = buildDirectWhatsAppUrl();
    expect(url.startsWith("https://wa.me/5522981321069?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    expect(decoded).toContain("VIP Training");
  });

  test("collapses repeated whitespace and rejects names over MAX_BOOKING_NAME_LENGTH", () => {
    expect(
      validateBookingInput({
        name: "  Sam   Lee \t Jr. ",
        modalidadeId: "personalizado",
        shiftId: "manha",
      }),
    ).toEqual({ ok: true, trimmedName: "Sam Lee Jr." });

    expect(
      validateBookingInput({
        name: "A".repeat(MAX_BOOKING_NAME_LENGTH + 1),
        modalidadeId: "personalizado",
        shiftId: "manha",
      }),
    ).toEqual({
      ok: false,
      error: `Use no máximo ${MAX_BOOKING_NAME_LENGTH} caracteres no nome.`,
    });
  });
});
