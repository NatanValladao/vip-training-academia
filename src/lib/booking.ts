import { GYM, type ModalidadeId, type ShiftId } from "../data/gym";

export const MAX_BOOKING_NAME_LENGTH = 100;

export interface BookingInput {
  name: string;
  modalidadeId: ModalidadeId;
  shiftId: ShiftId;
}

export type BookingValidationResult =
  | { ok: true; trimmedName: string }
  | { ok: false; error: string };

function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function validateBookingInput(
  input: BookingInput,
): BookingValidationResult {
  const trimmedName = normalizeName(input.name);
  if (!trimmedName) {
    return {
      ok: false,
      error: "Informe seu nome para continuar.",
    };
  }
  if (trimmedName.length > MAX_BOOKING_NAME_LENGTH) {
    return {
      ok: false,
      error: `Use no máximo ${MAX_BOOKING_NAME_LENGTH} caracteres no nome.`,
    };
  }
  return { ok: true, trimmedName };
}

export function buildBookingMessage(input: BookingInput): string {
  const trimmedName = normalizeName(input.name);
  const modalidade = GYM.modalidades.find(
    (item) => item.id === input.modalidadeId,
  )?.name;
  const shiftPhrase = GYM.shifts.find(
    (item) => item.id === input.shiftId,
  )?.whatsappPhrase;

  const details = [
    modalidade ? `de ${modalidade}` : "",
    shiftPhrase ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return `Oi! Meu nome é ${trimmedName} e quero agendar uma aula experimental grátis${details ? ` ${details}` : ""}.`;
}

export function buildWhatsAppBookingUrl(input: BookingInput): string {
  const message = buildBookingMessage(input);
  return `https://wa.me/${GYM.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppUrl(
  message = "Oi! Vi o site da VIP Training em Cordeiro e gostaria de saber mais sobre horários e planos.",
): string {
  return `https://wa.me/${GYM.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
