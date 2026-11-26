import { describe, expect, test } from "vitest";
import { DEMO_GYM } from "../data/gym";
import {
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredDataGraph,
  DEFAULT_SITE_URL,
  resolveSiteUrl,
} from "./seo";

describe("SEO and structured data builders", () => {
  test("normalizes VITE_SITE_URL trailing slashes and falls back to default", () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("   ")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("https://meusite.vercel.app///")).toBe(
      "https://meusite.vercel.app",
    );
  });

  test("builds valid ExerciseGym + FAQPage JSON-LD graph matching DEMO_GYM facts", () => {
    const graph = buildStructuredDataGraph("https://viptraining.example.com/");
    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(2);

    const gym = graph["@graph"][0] as Record<string, unknown>;
    expect(gym["@type"]).toBe("ExerciseGym");
    expect(gym.name).toBe(DEMO_GYM.brandName);
    expect(gym.alternateName).toBe("TX Personal");
    expect(gym.url).toBe("https://viptraining.example.com/");
    expect((gym.address as Record<string, string>).streetAddress).toContain(
      "Centro",
    );

    const faq = graph["@graph"][1] as {
      "@type": string;
      mainEntity: Array<{ name: string }>;
    };
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(DEMO_GYM.faqs.length);
  });

  test("generates wildcard robots.txt, canonical sitemap.xml, and llms.txt with Centro address", () => {
    const robots = buildRobotsTxt("https://demo.example.com");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://demo.example.com/sitemap.xml");

    const sitemap = buildSitemapXml("https://demo.example.com", "2026-11-26");
    expect(sitemap).toContain("<loc>https://demo.example.com/</loc>");
    expect(sitemap).toContain("<lastmod>2026-11-26</lastmod>");

    const llms = buildLlmsTxt("https://demo.example.com");
    expect(llms).toContain("Centro");
    expect(llms).toContain("TX Personal");
    expect(llms).toContain("Wellhub (Gympass)");
    expect(llms).not.toContain("Loteamento Cesinha");
  });
});
