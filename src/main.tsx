import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "lenis/dist/lenis.css";
import "./styles/theme.css";
import { App } from "./App";

const root = createRoot(document.getElementById("root")!);

async function mount() {
  if (import.meta.env.DEV) {
    const { DevBreakUiRoot } = await import("./dev/BreakUiToggle");
    root.render(
      <StrictMode>
        <DevBreakUiRoot />
      </StrictMode>,
    );
    return;
  }

  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void mount();
