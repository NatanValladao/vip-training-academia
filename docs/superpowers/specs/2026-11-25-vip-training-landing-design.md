# VIP Training Academia — Landing Page Design Specification

**Date:** 2026-11-25
**Client / Subject:** VIP Training Academia (`@viptrainingacademia_`, Cordeiro – RJ)
**Inspiration Reference:** `https://phive.pt/en`
**Domain Language:** See [GLOSSARY.md](../../../GLOSSARY.md)
**Architecture Decision:** See [ADR-0001](../../adr/0001-static-vite-spa-without-cms-or-webgl.md)

---

## 1. Intent & Why

This landing page is built as a **ready-to-publish production site** for **VIP Training Academia** (Cordeiro – RJ) to pitch and sell directly to the gym's new management.

VIP Training just rebranded from **TX Personal** under new management, has only two Instagram posts, no website, and a Tecnofit booking page that still displays the legacy burgundy `TX` logo. Delivering a sharp, live-ready editorial site right now gives the owners an immediate flagship presence that matches their new identity and turns local Instagram/WhatsApp traffic into booked **Aulas Experimentais**.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **High-impact editorial differentiation:** Translate `phive.pt/en`'s unmistakable poster-like layout rhythm, kinetic typography, negative-space photo pacing, and adaptive floating bottom dock into VIP Training's own obsidian-black, crimson-red, and cool-silver visual world.
- **Frictionless local conversion:** Drive every call to action into two concrete actions: **Agendamento Rápido** (in-page modal -> pre-filled **Atendimento WhatsApp** to `(22) 98132-1069`, with **Tecnofit** as a secondary option) and direct **Atendimento WhatsApp**.
- **Pitch-ready honesty:** Ship 100% live-ready pt-BR copy following `zero-lero` (zero AI clichés, zero placeholder "demo" banners, zero invented prices, zero invented amenities like swimming pools or spinning classes).
- **5-minute post-sale handoff:** Keep every real-world gym detail (hours, address, phone, Tecnofit URL, Wellhub/TotalPass flags, photography paths) centralized in one typed file (`src/data/gym.ts`) so real Cordeiro photos and any post-rebrand operational tweaks swap in minutes.

### Non-Goals
- No CMS, database, authentication, member portal, or backend API.
- No pricing tables or invented membership tiers (omitted intentionally to match Phive's boutique positioning and because prices are not public).
- No individual trainer bios or portraits (no photo permissions/assets exist).
- No multi-unit / multi-city club routing or ambient audio player.
- No Three.js WebGL scenes or Rive canvas bundles.

### Anti-Goals (Failure even if technically working)
- Looking like a generic dark-mode fitness template (uniform 3-column icon-card grids, glowing neon borders, gradient text, stock corporate slogans).
- Keeping Phive's `#FFE000` yellow palette or shipping unverified claims (fake testimonials, fake ratings, fake classes, fake prices).
- Copying AI-slop Portuguese ("não é apenas uma academia, é uma experiência", "jornada", "proporcionando", "conta com", "faz toda a diferença", "no mundo atual").
- Broken external image links or unplayable animations on mobile/reduced-motion devices.

---

## 3. Approaches Considered

1. **Static Vite + React + TypeScript + Tailwind CSS + lightweight Motion/CSS (Chosen)**
   - *Trade-off:* Zero CMS dashboard for the gym owner to self-edit copy without a developer, and no Three.js/Rive canvases.
   - *Why chosen:* Fastest path to Phive-grade kinetic typography, smooth scroll choreography, and Emil-level interaction polish; zero backend maintenance; deploys statically anywhere in seconds; ideal for a single-location pitch site.
2. **Nuxt / Next.js + Headless CMS + Three.js + Rive (Phive's stack)**
   - *Trade-off:* Matches Phive's exact runtime tooling, but introduces CMS setup, heavy WebGL bundles, and maintenance complexity built for a 4-city chain.
   - *Why rejected:* Over-engineered for one studio and violates lean delivery.
3. **Zero-build Vanilla HTML/CSS/JS**
   - *Trade-off:* Smallest build footprint, but slower to maintain interactive state (adaptive bottom dock, bottom-up drawer, Agendamento Rápido modal validation, scroll-linked kinetic transforms, typed `gym.ts` config) and harder to extend if the client asks for follow-up pages.
   - *Why rejected:* React + TypeScript + Tailwind gives cleaner structure and safer handoff with minimal extra weight.

---

## 4. Visual System (Phive DNA × VIP Training Identity)

### Color Strategy: Committed High-Contrast Alternation
Alternates obsidian-black editorial bands with full-bleed crimson-red takeover bands, echoing Phive's `#161003` <-> `#FFE000` drama in VIP Training's actual brand colors.

| Token | Value | Role & Contrast Rule |
| --- | --- | --- |
| `--surface-obsidian` | `#09090B` | Primary dark editorial canvas (Hero, A Experiência, Modalidades, App/Benefícios) |
| `--surface-elevated` | `#141418` | Elevated dark surfaces (drawer, modal panel, subtle card backs) |
| `--surface-crimson` | `#D40A18` | Full-bleed takeover canvas (Bold Typography band, Footer), primary CTA pill fills, and dark-band floating dock background (`#F4F4F6` on `#D40A18` = **4.96:1**, passes WCAG AA normal text) |
| `--surface-crimson-deep` | `#B00713` | Hover/pressed crimson state & deep crimson spotlight accents (`#F4F4F6` on `#B00713` = **6.5:1**) |
| `--accent-crimson` | `#F01E2B` | High-luminance crimson text/accents on `#09090B` obsidian surfaces (**4.68:1** vs `#09090B`, passes WCAG AA for both normal and display text) |
| `--ink-primary` | `#F4F4F6` | Primary light ink / brushed silver-white on dark (`18.5:1`) AND for all normal-size UI text/labels on `#D40A18` crimson surfaces (`4.96:1`) |
| `--ink-secondary` | `#B2B2BC` | Secondary silver ink on obsidian (`9.5:1` on `#09090B`) |
| `--ink-on-crimson-muted` | `#FFE3E5` | Secondary crimson-tinted ink for large/accent labels on `#D40A18` / normal text on `#B00713` (never gray) |
| `--ink-obsidian` | `#09090B` | Restricted on `#D40A18` strictly to **colossal display headings (`≥48px`, `3.65:1` passes WCAG AA Large `≥3:1`)** and non-text hairline dividers; also used as dark pill backgrounds carrying `#F4F4F6` text (`18.5:1`) |
| `--border-hairline` | `rgba(244, 244, 246, 0.14)` | Crisp `1px` architectural dividers on dark surfaces |
| `--border-crimson-ink` | `rgba(9, 9, 11, 0.24)` | `1px` architectural dividers on crimson surfaces |

**Browser surfaces themed to palette:** Custom `::selection` (crimson background + white ink), styled thin scrollbars, visible crimson/white `:focus-visible` outlines, crimson `caret-color`, clean `text-underline-offset`, and `font-variant-numeric: tabular-nums` on opening hours and phone numbers.

### 3-Voice Open-Source Typography (Free Google Fonts / Self-Hostable)
Replicates Phive's exact typographic tension (`PPFormula` condensed tall + `PureHeart` raw brush script + `AcidGrotesk` grotesque) without commercial licenses or generic AI defaults:

1. **Display (`--font-display`):** **`Big Shoulders Display`** (weights `700`, `800`, `900`, uppercase, tight tracking `-0.02em`, tight leading `0.86–0.96`). Ultra-tall condensed poster geometry matching `PPFormula`.
2. **Script Accent (`--font-script`):** **`Caveat Brush`** (weight `400`, full Portuguese diacritic support). Used sparingly in white/contrast overlay for raw human punch (`VEM`, `TREINE`, `NOVA FASE`, `SIGA`), echoing `PureHeart`.
3. **Body & UI (`--font-body`):** **`Archivo`** (weights `400`, `500`, `600`, `700`, clean neo-grotesque with complete pt-BR diacritics and tabular numbers). Used for subheads, body copy (`65ch` max measure), buttons, and structured hours/address.

### Craft & Surface Discipline
- **Zero kickers/eyebrows** above section headings (headings carry their own scale and authority).
- **Zero section numbers (`01/02/03`)**, **zero gradient text**, **zero emoji icons** (all icons are crisp authored/library SVGs in consistent stroke weight), **zero decorative blur/glassmorphism**, **zero hard neobrutalist block shadows**.
- **Recreated Brand Mark (`src/components/BrandMark.tsx`, builder call):** Clean custom SVG wordmark & geometric `VT` monogram referencing the observed `@viptrainingacademia_` profile emblem (circular `VT` + bold italic condensed `VIP` + `TRAINING`), supporting two variants: `brand` (`#F01E2B` crimson `VIP` + `#F4F4F6` silver `TRAINING` for obsidian surfaces) and `monochrome` (`#F4F4F6` single-color for crimson surfaces so `VIP` maintains 4.96:1 contrast). Isolated in one component and listed in the 5-minute swap checklist so the client's original vector drops in directly after purchase.

---

## 5. Page Architecture (6 Editorial Bands + Adaptive Bottom Dock)

No fixed top navigation bar — 100% of the top viewport belongs to full-bleed photography and editorial display typography.

### Global Chrome: Floating Bottom Adaptive Dock & Bottom-Up Drawer
- **Dock:** Centered near the bottom edge (`z-40`, sharp `0px` corners matching Phive's architectural bar, responsive width ~320–360px on desktop, safe-area inset on mobile).
  - **Left slot:** Two-line architectural menu button (`Menu` / `Fechar` with `aria-expanded` & `aria-controls`).
  - **Center slot:** `VIP TRAINING` SVG wordmark (scrolls smoothly to `#inicio`).
  - **Right slot (builder call):** `<button>` labeled **`AGENDAR`** that opens the in-page **Agendamento Rápido** modal (keeping direct **Atendimento WhatsApp** 1 tap away inside the drawer, Hero, Band 2, Band 6, and modal).
  - **Adaptive figure-ground polarity (mirroring Phive's inversion):** Uses `IntersectionObserver` across bands so the dock always contrasts against the band behind it:
    - *Over obsidian (`#09090B`) bands:* **Crimson dock (`#D40A18`)** with `#F4F4F6` icons, **`monochrome` `#F4F4F6` wordmark**, and an obsidian `#09090B` right-slot `AGENDAR` button (`#F4F4F6` label, `18.5:1`).
    - *Over crimson (`#D40A18`) takeover bands (Band 3 & Footer):* **Obsidian dock (`#09090B`)** with `#F4F4F6` icons, **`brand` crimson/silver wordmark**, and a crimson `#D40A18` right-slot `AGENDAR` button (`#F4F4F6` label, `4.96:1`).
- **Bottom-Up Navigation Drawer:** Scales/slides upward from `transform-origin: bottom center` anchored above the dock (`--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`), dark `#141418` with `1px` hairline dividers:
  - Primary pill CTA: **Agendar Aula Experimental** (opens Agendamento Rápido modal)
  - Section anchors: **Início**, **A Experiência**, **Modalidades**, **App & Benefícios**, **Localização & Horários**
  - Secondary direct link: **WhatsApp (22) 98132-1069** + `@viptrainingacademia_`
  - Full keyboard support (`Escape` closes, focus returns cleanly to trigger).

### Band 1: Full-Bleed Kinetic Hero (`#inicio`)
- `100svh` (min `640px`) stacked full-bleed dark editorial composition with two interactive slides (manual switcher + gentle timed progression paused on hover/reduced-motion, mirroring Phive's 2-bar bottom progress indicator):
  - **Slide 1 (Direct Authority):** Moody full-bleed gym/strength editorial photography with subtle directional scrim for legibility. Centered condensed uppercase headline **`SUA MELHOR VERSÃO COMEÇA AQUI`**, concrete grounding line (`Treinamento personalizado, musculação e funcional em Cordeiro – RJ · Seg a Sáb`), and Phive's signature **elliptical outlined CTA** (`border-radius: 9999px` / oval silhouette) **`AGENDAR AULA GRÁTIS`** + understated text link to WhatsApp.
  - **Slide 2 (Kinetic Ribbon):** High-contrast motion/functional training editorial photo sliced across the center by Phive's signature **horizontal crimson kinetic ticker ribbon** carrying repeating condensed uppercase **`TREINE TODO DIA · CORDEIRO RJ · VIP TRAINING ·`** (`linear` seamless CSS marquee, static under `prefers-reduced-motion`), paired with right-aligned location/hours callout (`RUA JOSÉ CARLOS BOARETO, 50 · SEG A SÁB`) and primary CTA.

### Band 2: A Experiência / Nova Fase (`#experiencia`) — replaces Phive Clubs
- Obsidian `#09090B` canvas opening with a large centered uppercase statement in crimson/silver (`NOVA GESTÃO EM CORDEIRO. ACOMPANHAMENTO DE PERTO EM CADA SÉRIE, DO PRIMEIRO TREINO À EVOLUÇÃO REAL.`).
- **Sparse Asymmetrical Editorial Photo Grid + Pinned Center Statement:**
  - Desktop uses Phive's 10-column asymmetrical sparse grid (`grid-template-columns: repeat(10, 1fr)`) with 6–7 moody black-and-silver/crimson-lit gym photography frames staggered across cells with generous obsidian negative space; collapses cleanly to an intentional asymmetric 2-column rhythm on mobile.
  - **Sticky Center Layer** (desktop) / anchored block (mobile): Giant condensed **`VIP TRAINING`** display heading overlaid with white brush-script **`Nova fase`**, dual pill CTAs (**Agendar Aula Experimental** primary crimson pill + **Falar no WhatsApp** outlined silver pill), and a clean 4-item architectural pillars strip separated by hairlines:
    1. *Treinamento Personalizado*
    2. *Musculação & Funcional*
    3. *Acompanhamento no App Tecnofit*
    4. *Wellhub (Gympass) e TotalPass*

### Band 3: Bold Typography Kinetic Takeover — Phive's `FITNESS / GO` Signature Move
- Full-bleed `#D40A18` crimson canvas with scroll-driven vertical stretch on desktop (bounded cleanly with `prefers-reduced-motion` static fallback and mobile condensed stack):
  - Colossal obsidian-black `Big Shoulders Display` word **`TREINO`** (stretching subtly along Y with scroll progress, `transform-origin: 50% 0%`), overlaid with raw white `Caveat Brush` script **`VEM`**, transitioning smoothly into **`FORTE`** + crisp atmospheric athletic photo bleed at the band exit.
  - Zero filler prose — pure visual release and typographic theater between dark sections, faithfully honoring Phive's pacing.

### Band 4: Modalidades Showcase (`#modalidades`) — replaces Phive Classes
- Obsidian `#09090B` section with sticky centered giant kinetic display heading **`MODALIDADES`** (Phive's split-character rolling baseline echo in `#F01E2B` crimson) and a tight direct subhead (*Quatro formatos de treino montados para a sua rotina em Cordeiro.*).
- **4 Tall Editorial Portrait Cards (`2:3` aspect ratio, sharp `0px` corners)** floating in an offset multi-column editorial cadence past the pinned headline on desktop (stacked full-bleed editorial cards on mobile):
  1. **Treinamento Personalizado** — Tag: `EXCLUSIVO` — Brief concrete description of individual prescription & close posture/load guidance.
  2. **Musculação** — Tag: `FORÇA` — Strength & hypertrophy progression with structured sheets and floor guidance.
  3. **Treinamento Funcional** — Tag: `PERFORMANCE` — Conditioning, mobility, and full-body movement circuits.
  4. **Treinamento Integrado** — Tag: `CONDICIONAMENTO` — Combined strength and metabolic work calibrated to individual goals.
- Clicking any card opens **Agendamento Rápido** pre-selected with that exact **Modalidade**! Each card uses custom drawn SVG line icon + sharp portrait dark-studio photography + bottom gradient scrim for guaranteed ≥4.5:1 text legibility.

### Band 5: App Tecnofit & Benefícios Corporativos (`#app`) — replaces Phive App
- Obsidian `#09090B` with subtle warm-crimson radial spotlight (`radial-gradient(75% 65% at 74% 78%, rgba(176, 7, 19, 0.24) 0%, #09090B 72%)`).
- Asymmetric 2-column editorial layout:
  - **Left Column:** Large crimson display **`SEU TREINO NO CELULAR`**, concise Zero-Lero copy explaining workout sheets, load tracking, and scheduling via **Tecnofit**, explicit **Wellhub (Gympass)** and **TotalPass** acceptance badges (clean typographic/SVG marks, never generic icon tiles), plus primary CTA **Agendar Aula Experimental** and direct secondary link **Agendar direto no Tecnofit**.
  - **Right Column:** Crisp bespoke dark-mode smartphone UI showcase framed in an obsidian architectural plinth showing a realistic VIP Training workout screen inside Tecnofit (real pt-BR workout details — *Treino A · Superiores*, *Carga*, *Agendamento Cordeiro* — rendered with crisp HTML/CSS device craft paired with dark editorial photography, zero cheap clipart).

### Band 6: Localização, Horários & Bold Crimson Footer (`#contato`) — replaces Phive Footer
- **Top Dark Utility Strip (`#09090B` bordered by hairline):** Compact, ultra-scannable Cordeiro practical info before the crimson curtain:
  - **Endereço:** `Rua José Carlos Boareto, 50 – Loteamento Cesinha, Cordeiro – RJ · CEP 28540-000` (with direct Google Maps link)
  - **Horários** (`tabular-nums`):
    - Seg a Qui: `06h às 21h`
    - Sexta: `06h às 20h`
    - Sábado: `08h às 12h`
    - Domingo: `Fechado`
  - **WhatsApp:** `(22) 98132-1069`
- **Crimson Takeover Footer (`#D40A18`):**
  - Giant obsidian display lockup **`# VIP TRAINING CORDEIRO`** layered with white `Caveat Brush` script **`Siga`**, plus high-contrast dark pill CTA **`AGENDAR AULA GRÁTIS`**.
  - **Staggered Circular Photo Badges** (Phive's iconic footer motif adapted honestly to VIP's real active channels — zero dead TikTok/YouTube placeholder links!):
    - **`IG`** -> `https://www.instagram.com/viptrainingacademia_/`
    - **`WA`** -> `https://wa.me/5522981321069`
    - **`TF`** -> `https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810`
    - **`MAP`** -> Google Maps search for `Rua José Carlos Boareto, 50, Cordeiro - RJ`
  - Bold condensed statement: **`ACOMPANHE A NOVA FASE EM CORDEIRO`**
  - Bottom `1px` divider bar (`#F4F4F6` normal-size links on `#D40A18` for `4.96:1` AA contrast; zero dead `#` legal placeholders, no tracking cookies/banner): `© 2026 VIP TRAINING ACADEMIA · CORDEIRO – RJ` + live channel/anchor links (`Instagram`, `WhatsApp`, `Tecnofit`, `Mapa`, `Topo`).

---

## 6. Interactive Flow: Agendamento Rápido Modal

Triggered by any primary **Agendar Aula Experimental** CTA (and pre-populated when triggered from a **Modalidade** card):
- Centered modal (`transform-origin: center`, enters from `scale(0.96); opacity: 0` in `220ms var(--ease-out)`, exits in `160ms var(--ease-out)`), focus-trapped, Escape/backdrop dismissible, body scroll locked while open.
- **3 minimal inputs (no CPF, no bloat):**
  1. **Nome** (text input, clear inline validation if submitted empty)
  2. **Modalidade** (segmented pill selector: `Treinamento Personalizado`, `Musculação`, `Treinamento Funcional`, `Treinamento Integrado`)
  3. **Melhor turno** (`Manhã (06h–12h)` → `"no turno da manhã"`, `Tarde (13h–17h)` → `"no turno da tarde"`, `Noite (18h–21h)` → `"no turno da noite"`, `Sábado (08h–12h)` → `"no sábado de manhã"`)
- **Primary Submit:** Opens `https://wa.me/5522981321069?text=...` in a new tab with clean URL-encoded natural Portuguese message (`"Oi! Meu nome é [Nome] e quero agendar uma aula experimental grátis de [Modalidade] [frase do turno]."`), and shows an immediate inline confirmation state inside the modal with the direct link ready if popups are blocked.
- **Secondary Action (below hairline):** Subtle link *"Prefere agendar direto pelo sistema? Abrir Tecnofit ↗"* pointing to `https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810`.

---

## 7. Motion & Interaction Grammar (`emil-design-eng` + `impeccable`)

- **Curves:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. Zero `ease-in` on UI transitions; zero `transition: all`.
- **Press feedback:** Every button/pill responds on `:active` with `transform: scale(0.97)` (`120–160ms var(--ease-out)`).
- **Hover isolation:** All hover scale/shift transitions wrapped in `@media (hover: hover) and (pointer: fine)`.
- **Scroll choreography (one authored system, never scattered fades):**
  - Hero ticker marquee (`linear`, GPU `transform: translate3d`).
  - Band 3 kinetic `TREINO` vertical stretch driven smoothly via `motion/react` `useScroll` + `useTransform` on `transform` only (compositor-safe).
  - Band 4 `MODALIDADES` rolling title + staggered card parallax depth.
  - All primary content remains visible by default (never trapped at `opacity: 0` if JS/IntersectionObserver lags).
- **Reduced motion (`@media (prefers-reduced-motion: reduce)`):** Disables marquee translation, scroll stretch, and card parallax; retains short `150ms` opacity/color state transitions.

---

## 8. Data, Copy & Asset Contracts

- **Single source of truth (`src/data/gym.ts`):** Holds brand name, phone/WhatsApp builder function, Tecnofit URL, Instagram URL, Google Maps URL, address, opening hours array, corporate benefits (`Wellhub (Gympass)`, `TotalPass`), the 4 **Modalidades**, and every image path with descriptive pt-BR `alt` text.
- **Free-use imagery:** Downloaded/verified royalty-free dark athletic photography (Unsplash/Pexels free license, stored locally in `public/images/` with a short `public/images/CREDITS.md` attribution/swap guide so the user knows the exact filename and aspect ratio to replace each slot with real Cordeiro photos after closing the deal, and zero external hotlink breakage is possible).
- **Zero-Lero Copy Gate:** Every visible string in pt-BR is audited against `zero-lero` before finalizing (active voice, concrete facts, varied cadence, zero contrast-slop clichés, zero post-comma gerund bloat, zero "conta com / através de / jornada").

---

## 9. Left to the Builder

- Exact Vite + Tailwind CSS v4 + `motion` package versions (verified via Context7 before scaffolding).
- Exact selection and local optimization of free-use dark gym photographs matching each band's aspect ratio (`16:9` hero, varied grid crops, `2:3` modality portraits, square circular footer crops).
- Implementation of lightweight unit/behavior checks (WhatsApp URL message builder, Agendamento Rápido validation, and visual/browser verification at desktop `1440×900` and mobile `390×844` via `browser` / `impeccable`).
