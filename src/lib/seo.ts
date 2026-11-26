import { DEMO_GYM } from "../data/gym";

export const DEFAULT_SITE_URL = "https://viptrainingacademia.com.br";

export function resolveSiteUrl(raw?: string): string {
  const candidate = (raw ?? "").trim() || DEFAULT_SITE_URL;
  return candidate.replace(/\/+$/, "");
}

export function buildStructuredDataGraph(siteUrl: string) {
  const origin = resolveSiteUrl(siteUrl);

  const exerciseGym = {
    "@type": "ExerciseGym",
    "@id": `${origin}/#gym`,
    name: DEMO_GYM.brandName,
    alternateName: "TX Personal",
    description:
      "Academia no Centro de Cordeiro – RJ especializada em treinamento personalizado, musculação, treinamento funcional e treinamento integrado. Aceita Wellhub (Gympass) e TotalPass.",
    url: `${origin}/`,
    image: `${origin}/og-image.jpg`,
    telephone: "+55-22-98132-1069",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: DEMO_GYM.address,
      addressLocality: "Cordeiro",
      addressRegion: "RJ",
      postalCode: "28540-000",
      addressCountry: "BR",
    },
    areaServed: {
      "@type": "City",
      name: "Cordeiro, RJ",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "06:00",
        closes: "21:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Friday",
        opens: "06:00",
        closes: "20:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "08:00",
        closes: "12:00",
      },
    ],
    sameAs: [DEMO_GYM.instagramUrl, DEMO_GYM.tecnofitUrl],
    amenityFeature: [
      ...DEMO_GYM.benefits.map((name) => ({
        "@type": "LocationFeatureSpecification",
        name,
        value: true,
      })),
      {
        "@type": "LocationFeatureSpecification",
        name: "Acompanhamento no App Tecnofit",
        value: true,
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Modalidades de Treino",
      itemListElement: DEMO_GYM.modalidades.map((mod) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: mod.name,
          description: mod.summary,
        },
      })),
    },
  };

  // Semantic FAQPage context for AI search parsers matching visible FAQs (not for Google FAQ rich results, retired May 2026).
  const faqPage = {
    "@type": "FAQPage",
    "@id": `${origin}/#duvidas`,
    mainEntity: DEMO_GYM.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [exerciseGym, faqPage],
  };
}

export function buildRobotsTxt(siteUrl: string): string {
  const origin = resolveSiteUrl(siteUrl);
  return [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildSitemapXml(siteUrl: string, lastmod: string): string {
  const origin = resolveSiteUrl(siteUrl);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    "  <url>",
    `    <loc>${origin}/</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    "    <changefreq>monthly</changefreq>",
    "    <priority>1.0</priority>",
    "  </url>",
    "</urlset>",
    "",
  ].join("\n");
}

export function buildLlmsTxt(siteUrl: string): string {
  const origin = resolveSiteUrl(siteUrl);
  const hours = DEMO_GYM.hours.map((row) => `- ${row.days}: ${row.hours}`).join("\n");
  const modalities = DEMO_GYM.modalidades
    .map((m) => `- **${m.name}** (${m.tag}): ${m.summary}`)
    .join("\n");
  const faqs = DEMO_GYM.faqs
    .map((f) => `### ${f.question}\n${f.answer}`)
    .join("\n\n");

  return [
    `# ${DEMO_GYM.brandName}`,
    "",
    `> Academia no Centro de ${DEMO_GYM.city} (antiga TX Personal), focada em treinamento personalizado, musculação, treinamento funcional e treinamento integrado com acompanhamento no aplicativo Tecnofit.`,
    "",
    "## Informações principais",
    `- Site: ${origin}/`,
    `- Endereço: ${DEMO_GYM.address} · ${DEMO_GYM.city} · ${DEMO_GYM.cep}`,
    `- WhatsApp: ${DEMO_GYM.whatsappDisplay} (https://wa.me/${DEMO_GYM.whatsappNumber})`,
    `- Instagram: ${DEMO_GYM.instagramHandle} (${DEMO_GYM.instagramUrl})`,
    `- Agendamento online (Tecnofit): ${DEMO_GYM.tecnofitUrl}`,
    `- Benefícios aceitos: ${DEMO_GYM.benefits.join(", ")}`,
    "- Aula experimental: Grátis mediante agendamento pelo site, WhatsApp ou Tecnofit.",
    "- Planos e valores: Sob consulta via WhatsApp ou recepção (variam por modalidade e frequência).",
    "",
    "## Horários de funcionamento",
    hours,
    "",
    "## Modalidades",
    modalities,
    "",
    "## Perguntas frequentes",
    faqs,
    "",
  ].join("\n");
}
