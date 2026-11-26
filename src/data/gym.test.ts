import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { GYM } from "./gym";

describe("GYM domain data contract", () => {
  test("exposes exactly the 4 glossary modalities", () => {
    expect(GYM.modalidades.map((m) => m.name)).toEqual([
      "Treinamento Personalizado",
      "Musculação",
      "Treinamento Funcional",
      "Treinamento Integrado",
    ]);
  });

  test("contains real external links and zero placeholder # URLs", () => {
    const urls = [
      GYM.instagramUrl,
      GYM.tecnofitUrl,
      GYM.mapsUrl,
      `https://wa.me/${GYM.whatsappNumber}`,
    ];
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\//);
      expect(url).not.toBe("#");
    }
    expect(GYM.benefits).toEqual(["Wellhub (Gympass)", "TotalPass"]);
  });

  test("verifies every local image path and WebP variant in GYM exists on disk with explicit dimensions and pt-BR alt", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const allImages = [
      ...GYM.images.hero,
      ...GYM.images.experience,
      GYM.images.takeoverBleed,
      GYM.images.appBackdrop,
      ...GYM.images.socials,
      ...GYM.modalidades.map((m) => ({
        src: m.image,
        webp: m.webp,
        width: m.width,
        height: m.height,
        alt: m.alt,
      })),
    ];

    expect(allImages.length).toBe(18);

    for (const img of allImages) {
      expect(img.alt.trim().length).toBeGreaterThan(8);
      expect(img.width).toBeGreaterThan(100);
      expect(img.height).toBeGreaterThan(100);
      for (const rel of [img.src, img.webp]) {
        expect(rel.startsWith("/images/")).toBe(true);
        const filePath = path.join(publicDir, rel.replace(/^\//, ""));
        expect(fs.existsSync(filePath), `Missing image file: ${filePath}`).toBe(
          true,
        );
        expect(
          fs.statSync(filePath).size,
          `Empty image file: ${filePath}`,
        ).toBeGreaterThan(1024);
      }
    }
  });
});
