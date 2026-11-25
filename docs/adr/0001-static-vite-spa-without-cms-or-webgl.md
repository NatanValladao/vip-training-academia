# Static Vite SPA without CMS or WebGL

The reference site (`phive.pt/en`) runs on Nuxt, Sanity CMS, Three.js, and Rive for a four-city gym chain with dozens of group classes. Because VIP Training Academia is a single-location studio being pitched with a ready-to-publish landing page, we chose a static Vite + React + TypeScript + Tailwind CSS app with lightweight CSS and Motion animations instead.

## Considered Options

- **Static Vite + React + TypeScript + Tailwind CSS (chosen)**: Fastest path to editorial motion craft, zero backend or CMS maintenance, deploys anywhere as static assets, and keeps editable gym details in one typed data file.
- **Nuxt/Next.js + headless CMS + WebGL**: Mirrors Phive's full stack, but introduces server/CMS dependencies, WebGL bundle weight, and operational overhead unjustified for a single-location landing page.

## Consequences

- Gym hours, address, links, and photo assets are updated via code/config rather than a CMS dashboard until the client requests self-service editing.
- Scroll choreography and kinetic typography rely on CSS transforms, SVG masks, and lightweight Motion springs instead of Three.js/Rive canvases.
