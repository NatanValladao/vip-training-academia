import "@testing-library/jest-dom/vitest";

if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// Minimal HTMLDialogElement spec shim for jsdom (which omits UA styles and showModal/close/Esc)
if (typeof document !== "undefined" && typeof HTMLDialogElement !== "undefined") {
  const uaDialogStyle = document.createElement("style");
  uaDialogStyle.textContent = "dialog:not([open]) { display: none; }";
  document.head.appendChild(uaDialogStyle);

  const openerMap = new WeakMap<HTMLDialogElement, HTMLElement | null>();

  if (typeof HTMLDialogElement.prototype.showModal !== "function") {
    HTMLDialogElement.prototype.showModal = function showModal() {
      openerMap.set(this, document.activeElement as HTMLElement | null);
      this.setAttribute("open", "");
    };
  }

  if (typeof HTMLDialogElement.prototype.close !== "function") {
    HTMLDialogElement.prototype.close = function close(returnValue?: string) {
      if (returnValue !== undefined) this.returnValue = returnValue;
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
      openerMap.get(this)?.focus();
      openerMap.delete(this);
    };
  }

  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openDialogs = document.querySelectorAll<HTMLDialogElement>(
      "dialog[open]",
    );
    const topDialog = openDialogs[openDialogs.length - 1];
    if (!topDialog) return;
    const cancelEvent = new Event("cancel", { cancelable: true });
    if (topDialog.dispatchEvent(cancelEvent)) {
      topDialog.close();
    }
  });
}
