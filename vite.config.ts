import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command, isSsrBuild }) => ({
  plugins: [
    react(),
    tailwindcss(),
    // Resolve %SITE_URL% in dev server so canonical/OG placeholders never appear raw during local preview.
    {
      name: "site-url-dev-html",
      transformIndexHtml(html) {
        if (command !== "serve") return html;
        const siteUrl = (
          process.env.VITE_SITE_URL?.trim() ||
          "https://viptrainingacademia.com.br"
        ).replace(/\/+$/, "");
        return html.replaceAll("%SITE_URL%", siteUrl);
      },
    },
  ],
  build: isSsrBuild
    ? undefined
    : {
        rollupOptions: {
          output: {
            manualChunks: {
              "react-vendor": ["react", "react-dom", "react-dom/client"],
              "motion-vendor": ["gsap", "lenis"],
            },
          },
        },
      },
}));
