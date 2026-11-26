import { ArrowUpRight, Check, X } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { GYM, type ModalidadeId, type ShiftId } from "../data/gym";
import {
  buildBookingMessage,
  buildWhatsAppBookingUrl,
  MAX_BOOKING_NAME_LENGTH,
  validateBookingInput,
} from "../lib/booking";
import { isBrowserVisualRuntime } from "../lib/gsapSetup";
import { useSmoothScroll } from "./SmoothScrollProvider";

export interface BookingModalProps {
  open: boolean;
  initialModalidade: ModalidadeId;
  onClose: () => void;
}

let cachedDisplayTransitionSupport: boolean | undefined;

// Firefox 129+ parses `transition-behavior: allow-discrete` without transitioning `display` (bug 1882408).
function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    !isBrowserVisualRuntime() ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    isBrowserVisualRuntime() &&
    Boolean(window.CSS?.supports?.("overlay", "auto")) &&
    canTransitionDisplay()
  );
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

  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const whatsappLinkRef = useRef<HTMLAnchorElement>(null);
  const scrollLockedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const { stopScroll, startScroll } = useSmoothScroll();

  const closeTopLayer = useCallback(async (dialog: HTMLDialogElement) => {
    if (!dialog.open) return;

    if (isBrowserVisualRuntime() && !supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations?.({ subtree: true }) ?? [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise<void>((resolve) => window.setTimeout(resolve, 260)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    if (dialog.open) {
      dialog.close();
    }
  }, []);

  // Sync React `open` state with native <dialog>.showModal() / close() and Lenis scroll lock
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute("data-closing");
      setModalidadeId(initialModalidade);
      setError(null);
      setSubmitted(null);

      if (!dialog.open) {
        dialog.showModal();
      }
      if (!scrollLockedRef.current) {
        scrollLockedRef.current = true;
        stopScroll();
      }
      nameInputRef.current?.focus();
    } else if (dialog.open) {
      void closeTopLayer(dialog);
    }
  }, [open, initialModalidade, stopScroll, closeTopLayer]);

  // Release Lenis scroll lock on native `close` or component unmount; sync React parent
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      dialog.removeAttribute("data-closing");
      if (scrollLockedRef.current) {
        scrollLockedRef.current = false;
        startScroll();
      }
      onCloseRef.current();
    };

    const handleCancel = (event: Event) => {
      if (isBrowserVisualRuntime() && !supportsTopLayerExit()) {
        event.preventDefault();
        void closeTopLayer(dialog);
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);

    // Safari fallback where `closedby="any"` is unsupported: require press AND release outside rect.
    let cleanupLightDismiss: (() => void) | undefined;
    if (
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void closeTopLayer(dialog);
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
      cleanupLightDismiss?.();
      if (scrollLockedRef.current) {
        scrollLockedRef.current = false;
        startScroll();
      }
    };
  }, [startScroll, closeTopLayer]);

  // Move focus onto confirmation action after submit, or back to input when editing
  useEffect(() => {
    if (!open) return;
    if (submitted) {
      whatsappLinkRef.current?.focus();
    } else {
      nameInputRef.current?.focus();
    }
  }, [open, submitted]);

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

  const handleDismiss = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      void closeTopLayer(dialog);
    } else {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-modal-title"
      data-lenis-prevent
      {...({ closedby: "any" } as Record<string, string>)}
      className="booking-dialog m-auto max-h-[92svh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto border border-white/25 bg-[var(--surface-elevated)] p-6 text-[var(--ink-primary)] shadow-[0_32px_80px_rgba(0,0,0,0.85)] sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            id="booking-modal-title"
            className="font-display text-4xl font-black leading-[0.88] text-[var(--ink-primary)] sm:text-5xl"
          >
            AGENDAR AULA EXPERIMENTAL
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Escolha a modalidade e o turno. Abrimos o WhatsApp da equipe com a
            mensagem pronta.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Fechar janela de agendamento"
          className="pressable flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center border border-white/30 text-[var(--ink-secondary)] hover:border-white/60 hover:text-[var(--ink-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {submitted ? (
        <div className="mt-7 space-y-5">
          <div className="border border-white/25 bg-[var(--surface-obsidian)] p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-crimson)]">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Mensagem pronta</span>
            </div>
            <p
              dir="auto"
              className="mt-3 text-sm leading-relaxed text-[var(--ink-primary)] [overflow-wrap:anywhere]"
            >
              “{submitted.message}”
            </p>
          </div>

          <a
            ref={whatsappLinkRef}
            href={submitted.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--surface-crimson)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
          >
            <span>Abrir WhatsApp agora</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="min-h-11 w-full cursor-pointer text-center text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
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
              Seu nome <span aria-hidden="true">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="booking-name"
              name="name"
              type="text"
              required
              autoFocus
              maxLength={MAX_BOOKING_NAME_LENGTH}
              autoComplete="name"
              enterKeyHint="send"
              placeholder="Como prefere ser chamado"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? "true" : "false"}
              aria-describedby={error ? "booking-name-error" : undefined}
              className="mt-2 min-h-12 w-full border border-white/45 bg-[var(--surface-obsidian)] px-4 py-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/80 focus:border-[var(--accent-crimson)]"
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

          {GYM.modalidades.length > 0 && (
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                Modalidade
              </legend>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GYM.modalidades.map((item) => {
                  const active = modalidadeId === item.id;
                  const radioId = `booking-mod-${item.id}`;
                  return (
                    <label
                      key={item.id}
                      htmlFor={radioId}
                      className={`pressable forced-colors-option relative flex min-h-11 min-w-0 cursor-pointer items-center border px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-[0.06em] [overflow-wrap:anywhere] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ink-primary)] ${
                        active
                          ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                          : "border-white/35 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/65"
                      }`}
                    >
                      <input
                        id={radioId}
                        type="radio"
                        name="modalidade"
                        value={item.id}
                        checked={active}
                        onChange={() => setModalidadeId(item.id)}
                        className="sr-only"
                      />
                      <span className="min-w-0">{item.name}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {GYM.shifts.length > 0 && (
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                Melhor turno
              </legend>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {GYM.shifts.map((shift) => {
                  const active = shiftId === shift.id;
                  const radioId = `booking-shift-${shift.id}`;
                  return (
                    <label
                      key={shift.id}
                      htmlFor={radioId}
                      className={`tabular-nums pressable forced-colors-option relative flex min-h-11 min-w-0 cursor-pointer items-center justify-center border px-3 py-2.5 text-center text-xs font-semibold [overflow-wrap:anywhere] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ink-primary)] ${
                        active
                          ? "border-[var(--surface-crimson)] bg-[var(--surface-crimson)] text-[var(--ink-primary)]"
                          : "border-white/35 bg-[var(--surface-obsidian)] text-[var(--ink-primary)] hover:border-white/65"
                      }`}
                    >
                      <input
                        id={radioId}
                        type="radio"
                        name="shift"
                        value={shift.id}
                        checked={active}
                        onChange={() => setShiftId(shift.id)}
                        className="sr-only"
                      />
                      <span className="min-w-0">{shift.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          <button
            type="submit"
            className="pressable inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--surface-crimson)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--surface-crimson-deep)]"
          >
            <span>Continuar no WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-4 text-xs text-[var(--ink-secondary)]">
        <span>Prefere agendar direto pelo sistema?</span>
        <a
          href={GYM.tecnofitUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1 font-bold uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent-crimson)] hover:underline"
        >
          <span>Abrir Tecnofit</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </dialog>
  );
}
