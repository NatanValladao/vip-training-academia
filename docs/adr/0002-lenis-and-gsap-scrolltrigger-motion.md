# Upgrade Motion Engine to Lenis + GSAP ScrollTrigger

Status: accepted (supersedes scroll choreography notes in ADR-0001; keeps CMS, backend, Three.js, and Rive omitted)

To reproduce `phive.pt/en`'s weighted inertial scrolling, scroll-pinned vertical typography stretch, multi-speed sparse photo parallax, character-split rolling headlines, and velocity-reactive ticker ribbon, we added `lenis`, `gsap`, and `@gsap/react` synchronized on a single `gsap.ticker` frame loop (`autoRaf: false`, `lagSmoothing(0)`, `ScrollTrigger.update` on Lenis scroll).

## Considered Options

- **Lenis + GSAP ScrollTrigger (`@gsap/react`) (chosen)**: Exact scroll transport and scrub-pin choreography used by the Phive reference, with built-in `gsap.matchMedia()` for responsive desktop pinning vs. compact mobile layout and full `prefers-reduced-motion: reduce` fallback.
- **Keeping CSS + lightweight `motion` `useScroll` only**: Smaller bundle, but lacks smooth inertial scroll transport, true scrubbed pin handoffs (`anticipatePin: 1`), and velocity-coupled ticker kinematics.

## Consequences

- `lenis/dist/lenis.css` owns smooth-scroll CSS (`scroll-behavior: auto !important`), replacing native CSS smooth scroll.
- Modals and drawers call `lenis.stop()` / `lenis.start()` and carry `data-lenis-prevent` so wheel inertia never scrolls the page behind open overlays.
- Under `prefers-reduced-motion: reduce` (or jsdom tests), Lenis is bypassed and GSAP triggers collapse cleanly so all content stays immediately readable.
