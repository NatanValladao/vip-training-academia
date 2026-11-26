import { useEffect, useState } from "react";
import { App } from "../App";
import { GYM } from "../data/gym";
import {
  BREAK_UI_FIXTURES,
  type BreakUiMode,
  parseBreakUiMode,
} from "../data/gym.worstCase";

const MODES: ReadonlyArray<{ id: BreakUiMode; label: string }> = [
  { id: "demo", label: "Demo data" },
  { id: "worst", label: "Worst case" },
  { id: "empty", label: "Empty" },
  { id: "one", label: "One" },
  { id: "many", label: "Many (12)" },
];

function applyFixture(mode: BreakUiMode): void {
  Object.assign(GYM, BREAK_UI_FIXTURES[mode]);
}

// Apply URL-selected dataset synchronously before App first mounts so reloads keep exact state.
const initialMode =
  typeof window !== "undefined" ? parseBreakUiMode(window.location.search) : "demo";
applyFixture(initialMode);

export function DevBreakUiRoot() {
  const [mode, setMode] = useState<BreakUiMode>(initialMode);
  const [rtl, setRtl] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("dir") === "rtl",
  );

  useEffect(() => {
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    return () => {
      document.documentElement.dir = "ltr";
    };
  }, [rtl]);

  const selectMode = (next: BreakUiMode) => {
    applyFixture(next);
    setMode(next);

    const url = new URL(window.location.href);
    if (next === "demo") {
      url.searchParams.delete("data");
    } else {
      url.searchParams.set("data", next);
    }
    window.history.replaceState(null, "", url.toString());
  };

  const toggleRtl = () => {
    const next = !rtl;
    setRtl(next);
    const url = new URL(window.location.href);
    if (next) {
      url.searchParams.set("dir", "rtl");
    } else {
      url.searchParams.delete("dir");
    }
    window.history.replaceState(null, "", url.toString());
  };

  return (
    <>
      <App />

      {/* Plain dev-only dataset switcher anchored top-center, clear of FloatingDock at bottom-center */}
      <aside
        aria-label="Break UI fixture switcher"
        style={{
          position: "fixed",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100,
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
          padding: 3,
          borderRadius: 9999,
          backgroundColor: "rgba(229, 231, 235, 0.96)",
          border: "1px solid rgba(17, 24, 39, 0.16)",
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.28)",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          fontSize: 12,
          lineHeight: 1,
          color: "#111827",
          maxWidth: "calc(100vw - 16px)",
          overflowX: "auto",
          whiteSpace: "nowrap",
        }}
      >
        {MODES.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectMode(item.id)}
              aria-pressed={active}
              style={{
                border: "none",
                borderRadius: 9999,
                padding: "6px 10px",
                cursor: "pointer",
                fontWeight: active ? 600 : 500,
                backgroundColor: active ? "#ffffff" : "transparent",
                color: active ? "#111827" : "#4b5563",
                boxShadow: active ? "0 1px 2px rgba(0, 0, 0, 0.12)" : "none",
              }}
            >
              {item.label}
            </button>
          );
        })}

        <span
          aria-hidden="true"
          style={{
            width: 1,
            height: 16,
            backgroundColor: "rgba(17, 24, 39, 0.16)",
            margin: "0 3px",
            flexShrink: 0,
          }}
        />

        <button
          type="button"
          onClick={toggleRtl}
          aria-pressed={rtl}
          style={{
            border: "none",
            borderRadius: 9999,
            padding: "6px 9px",
            cursor: "pointer",
            fontWeight: rtl ? 600 : 500,
            backgroundColor: rtl ? "#ffffff" : "transparent",
            color: rtl ? "#111827" : "#4b5563",
            boxShadow: rtl ? "0 1px 2px rgba(0, 0, 0, 0.12)" : "none",
          }}
        >
          RTL
        </button>
      </aside>
    </>
  );
}
