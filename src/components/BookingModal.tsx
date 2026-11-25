import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { GYM, type ModalidadeId, type ShiftId } from "../data/gym";
import {
  buildBookingMessage,
  buildWhatsAppBookingUrl,
  validateBookingInput,
} from "../lib/booking";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface BookingModalProps {
  open: boolean;
  initialModalidade: ModalidadeId;
  onClose: () => void;
}

export function BookingModal({
  open,
  initialModalidade,
  onClose,
}: BookingModalProps) {
  const [name, setName] = useState("");
  const [modalidadeId, setModalidadeId] =
    useState<ModalidadeId>(initialModalidade);
  const [shiftId, setShiftId] = useState<ShiftId>("manha");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    url: string;
    message: string;
  } | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { stopScroll, startScroll } = useSmoothScroll();

  useEffect(() => {
    if (open) {
      setModalidadeId(initialModalidade);
      setError(null);
      setSubmitted(null);
    }
  }, [open, initialModalidade]);

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stopScroll();

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      startScroll();
      openerRef.current?.focus();
    };
  }, [open, onClose, stopScroll, startScroll]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateBookingInput({ name, modalidadeId, shiftId });
    if (!validation.ok) {
      setError(validation.error);
      nameInputRef.current?.focus();
      return;
    }

    setError(null);
    const input = {
      name: validation.trimmedName,
      modalidadeId,
      shiftId,
    };
    const url = buildWhatsAppBookingUrl(input);
    const message = buildBookingMessage(input);

    window.open(url, "_blank", "noopener,noreferrer");
    setSubmitted({ url, message });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            key="booking-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/85"
          />

          <motion.div
            key="booking-panel"
            ref={dialogRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0.14 } }
                : {
                    opacity: 0,
                    scale: 0.96,
                    transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] },
                  }
            }
            style={{ transformOrigin: "center" }}
            className="relative z-10 max-h-[92svh] w-full max-w-lg overflow-y-auto border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 text-[var(--ink-primary)] shadow-[0_32px_80px_rgba(0,0,0,0.85)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="booking-modal-title"
                  className="font-display text-4xl font-black leading-[0.88] text-[var(--ink-primary)] sm:text-5xl"
                >
                  AGENDAR AULA EXPERIMENTAL
                </h2>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Escolha a modalidade e o turno. Abrimos o WhatsApp da equipe
                  com a mensagem pronta.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela de agendamento"
                className="pressable shrink-0 cursor-pointer border border-[var(--border-hairline)] p-2 text-[var(--ink-secondary)] hover:border-white/40 hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-7 space-y-5">
                <div className="border border-[var(--border-hairline)] bg-[var(--surface-obsidian)] p-5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-crimson)]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Mensagem pronta</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-primary)]">
                    “{submitted.message}”
                  </p>
                </div>

                <a
                  href={submitted.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-crimson)] px-6 py-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
                >
                  <span>Abrir WhatsApp agora</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="w-full cursor-pointer text-center text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
                >
                  Alterar dados do agendamento
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]"
                  >
                    Seu nome
                  </label>
                  <input
                    ref={nameInputRef}
                    id="booking-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Como prefere ser chamado"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (error) setError(null);
                    }}
                    aria-invalid={error ? "true" : "false"}
                    aria-describedby={error ? "booking-name-error" : undefined}
                    className="mt-2 w-full border border-[var(--border-hairline)] bg-[var(--surface-obsidian)] px-4 py-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/80 focus:border-[var(--accent-crimson)] focus:outline-none"
                  />
                  {error && (
                    <p
                      id="booking-name-error"
                      role="alert"
                      className="mt-2 text-xs font-semibold text-[var(--accent-crimson)]"
                    >
                      {error}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                    Modalidade
                  </legend>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {GYM.modalidades.map((item) => {
                      const active = modalidadeId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setModalidadeId(item.id)}
                          className={`pressable cursor-pointer border px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-[0.06em] ${
                            active
                              ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                              : "border-[var(--border-hairline)] bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/40"
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                    Melhor turno
                  </legend>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {GYM.shifts.map((shift) => {
                      const active = shiftId === shift.id;
                      return (
                        <button
                          key={shift.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setShiftId(shift.id)}
                          className={`tabular-nums pressable cursor-pointer border px-3 py-2.5 text-center text-xs font-semibold ${
                            active
                              ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                              : "border-[var(--border-hairline)] bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/40"
                          }`}
                        >
                          {shift.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  className="pressable inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--surface-crimson)] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
                >
                  <span>Continuar no WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--ink-secondary)]">
              <span>Prefere agendar direto pelo sistema?</span>
              <a
                href={GYM.tecnofitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
              >
                <span>Abrir Tecnofit</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
