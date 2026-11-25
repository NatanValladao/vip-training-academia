export type BandSurface = "obsidian" | "crimson";
export type DockSurface = "crimson" | "obsidian";

export function resolveDockTheme(activeBandSurface: BandSurface): DockSurface {
  return activeBandSurface === "crimson" ? "obsidian" : "crimson";
}
