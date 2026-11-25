import { GYM, type ModalidadeId, type ShiftId } from "../data/gym";

export interface BookingInput {
  name: string;
  modalidadeId: ModalidadeId;
  shiftId: ShiftId;
}

export type BookingValidationResult =
  | { ok: true; trimmedName: string }
  | { ok: false; error: string };

export function validateBookingInput(
  input: BookingInput,
): BookingValidationResult {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    return {
      ok: false,
      error: "Informe seu nome para continuar.",
    };
  }
  return { ok: true, trimmedName };
}

export function buildBookingMessage(input: BookingInput): string {
  const trimmedName = input.name.trim();
  const modalidade =
    GYM.modalidades.find((item) => item.id === input.modalidadeId)?.name ??
    "Treinamento Personalizado";
  const shiftPhrase =
    GYM.shifts.find((item) => item.id === input.shiftId)?.whatsappPhrase ??
    "no turno da manhã";

  return `Oi! Meu nome é ${trimmedName} e quero agendar uma aula experimental grátis de ${modalidade} ${shiftPhrase}.`;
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
