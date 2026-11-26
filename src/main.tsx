import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./styles/theme.css";
import { App } from "./App";

const container = document.getElementById("root")!;

async function mount() {
  if (import.meta.env.DEV) {
    const { DevBreakUiRoot } = await import("./dev/BreakUiToggle");
    createRoot(container).render(
      <StrictMode>
        <DevBreakUiRoot />
      </StrictMode>,
    );
    return;
  }

  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );

  // Hydrate build-time prerendered HTML cleanly; fall back to client mount if empty.
  if (container.firstElementChild) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}

void mount();
