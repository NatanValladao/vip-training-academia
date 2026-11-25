# VIP Training Academia Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a live-ready, Phive-inspired editorial landing page in Brazilian Portuguese for **VIP Training Academia** (Cordeiro – RJ) with adaptive crimson/obsidian chrome, local free-use imagery, and frictionless WhatsApp + Tecnofit trial booking.

**Architecture:** Single-page Vite + React + TypeScript + Tailwind CSS v4 app with zero CMS, backend, or WebGL. All editable gym details, copy, and local image paths live in one typed module (`src/data/gym.ts`), driving six alternating obsidian/crimson bands, an `IntersectionObserver`-powered adaptive floating bottom dock, and an in-page **Agendamento Rápido** modal routing into pre-filled WhatsApp messages.

**Tech Stack:** Vite 6+, React 19, TypeScript 5, Tailwind CSS v4 (`@tailwindcss/vite`), `motion` (`motion/react`), `lucide-react`, Vitest + Testing Library + jsdom.

**Spec:** [2026-11-25-vip-training-landing-design.md](../specs/2026-11-25-vip-training-landing-design.md)
**Domain Glossary:** [GLOSSARY.md](../../../GLOSSARY.md)
**Architecture Decision:** [ADR-0001](../../adr/0001-static-vite-spa-without-cms-or-webgl.md)

## Global Constraints

- Language: 100% Brazilian Portuguese (`lang="pt-BR"`), live-ready with no pitch/demo banners, audited against `zero-lero` (zero "não é apenas X, é Y", zero "jornada", zero "conta com", zero "através de", zero post-comma gerund filler).
- Palette & WCAG AA contrast: `--surface-obsidian: #09090B`, `--surface-elevated: #141418`, `--surface-crimson: #D40A18`, `--surface-crimson-deep: #B00713`, `--accent-crimson: #F01E2B` (4.68:1 on obsidian), `--ink-primary: #F4F4F6` (4.96:1 on `#D40A18` for all normal text/buttons), `--ink-secondary: #B2B2BC`, `--ink-on-crimson-muted: #FFE3E5`, `--ink-obsidian: #09090B` (on `#D40A18` restricted strictly to `≥48px` display headings and non-text borders).
- Typography: Free Google Fonts `Big Shoulders Display` (`700/800/900`, uppercase display), `Caveat Brush` (`400`, script accent), `Archivo` (`400/500/600/700`, body/UI with `tabular-nums` for hours/phone).
- Craft floor: Zero kickers/eyebrows above headings, zero section numbers (`01/02/03`), zero gradient text, zero emoji icons, zero decorative glassmorphism, zero hard offset shadows, zero dead `#` links, browser surfaces themed (`::selection`, scrollbars, `:focus-visible`, `caret-color`).
- Motion grammar: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`; zero `ease-in`; zero `transition: all`; `:active { transform: scale(0.97) }`; hover animations gated behind `@media (hover: hover) and (pointer: fine)`; full `prefers-reduced-motion: reduce` support; content visible by default.
- Imagery: Free-use dark-editorial photographs stored locally under `public/images/` with a swap & attribution guide in `public/images/CREDITS.md`.

## Review Focus

1. **Empty/whitespace names, Portuguese accents, and Saturday shift phrasing in booking URL:** Submitting `"   "` must show an inline validation error without opening WhatsApp; `"João D'Ávila"` + `sabado` must produce a clean URL-encoded message reading `"no sábado de manhã"` (never `"no turno da Sábado"`). *(Pinned in Task 2 & Task 7)*
2. **Popup blocker / Instagram WebView fallback on WhatsApp submit:** When `window.open` returns `null`, the modal stays open in a confirmation state with a direct clickable WhatsApp anchor so the visitor is never stranded. *(Pinned in Task 7)*
3. **Drawer-to-modal handoff, Escape handling, and body scroll-lock cleanup:** Opening **Agendamento Rápido** from inside the bottom-up navigation drawer closes the drawer first, locks body scroll, handles `Escape`, and always restores body overflow on close or unmount. *(Pinned in Task 3 & Task 7)*
4. **Adaptive floating dock polarity & reduced motion:** The dock flips to obsidian (`#09090B`) over crimson bands and crimson (`#D40A18`) with monochrome white `VIP TRAINING` wordmark over dark bands; under `prefers-reduced-motion: reduce`, marquee and scroll-stretch freeze with full visibility. *(Pinned in Task 3 & Task 5)*
5. **Local image integrity & responsive zero-overflow layout:** Every image path referenced in `src/data/gym.ts` exists on disk under `public/images/` with non-zero bytes and descriptive pt-BR `alt`, and live browser checks at `1440×900` and `390×844` confirm zero `404`s, zero console errors, and zero horizontal overflow. *(Pinned in Task 2 & Task 8)*

---

## File Structure Map

- `index.html` — pt-BR document root, Google Fonts (`Big Shoulders Display`, `Caveat Brush`, `Archivo`), SVG favicon, meta tags.
- `vite.config.ts` / `vitest.config.ts` / `tsconfig.json` / `package.json` — Vite + React + Tailwind v4 (`@tailwindcss/vite`) + Vitest (`jsdom`).
- `src/styles/theme.css` — Tailwind v4 `@import "tailwindcss"`, `@theme` palette/font/easing tokens, themed browser surfaces, motion & reduced-motion utilities.
- `public/images/*` + `public/images/CREDITS.md` — Local free-use dark-editorial fitness photographs and 5-minute swap guide.
- `src/data/gym.ts` — Single typed source of truth for VIP Training Cordeiro (address, hours, links, benefits, 4 modalities, shifts, image manifest).
- `src/lib/booking.ts` — Pure booking validation + WhatsApp URL message builder (`validateBookingInput`, `buildWhatsAppBookingUrl`, `buildDirectWhatsAppUrl`).
- `src/lib/dockTheme.ts` — Pure dock polarity resolver (`resolveDockTheme`).
- `src/components/BrandMark.tsx` — Swappable geometric `VT` monogram + `VIP TRAINING` SVG lockup (`brand` and `monochrome` variants).
- `src/components/FloatingDock.tsx` — Phive-style adaptive bottom dock + origin-aware bottom-up navigation drawer.
- `src/components/HeroSection.tsx` — Band 1: 2-slide full-bleed hero with elliptical CTA and crimson kinetic ticker ribbon.
- `src/components/ExperienceSection.tsx` — Band 2: Nova Fase statement, 10-column sparse photo grid, sticky overlay, and 4 hairline pillars.
- `src/components/BoldTakeoverSection.tsx` — Band 3: Full-bleed `#D40A18` crimson kinetic scroll-stretch `TREINO` / `Vem` / `FORTE` takeover.
- `src/components/ModalidadesSection.tsx` — Band 4: Pinned rolling `MODALIDADES` display title + 4 sharp `2:3` portrait cards clicking into pre-selected booking.
- `src/components/AppBenefitsSection.tsx` — Band 5: Tecnofit mobile showcase + Wellhub (Gympass) & TotalPass acceptance badges.
- `src/components/ContactFooterSection.tsx` — Band 6: Cordeiro address/hours strip + crimson takeover footer with 4 staggered circular channel badges (`IG`, `WA`, `TF`, `MAP`).
- `src/components/BookingModal.tsx` — Centered **Agendamento Rápido** 3-field modal with WhatsApp launch, popup-blocked fallback, and secondary Tecnofit link.
- `src/App.tsx` + `src/main.tsx` — Full 6-band composition, `IntersectionObserver` dock tracking, skip link, drawer/modal coordination.

---

### Task 1: Project Scaffold, Tailwind v4 Tokens, Fonts & Test Harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/styles/theme.css`, `src/main.tsx`, `src/App.tsx`, `src/test/setup.ts`, `.gitignore`
- Test: `src/test/smoke.test.tsx`

**Interfaces:**
- Produces:
  - CSS theme tokens in `src/styles/theme.css` (`--surface-obsidian`, `--surface-elevated`, `--surface-crimson`, `--surface-crimson-deep`, `--accent-crimson`, `--ink-primary`, `--ink-secondary`, `--ink-on-crimson-muted`, `--ink-obsidian`, `--border-hairline`, `--border-crimson-ink`, `--font-display`, `--font-script`, `--font-body`, `--ease-out`, `--ease-in-out`, `--ease-drawer`)
  - Working commands: `npm test`, `npx tsc --noEmit`, `npm run build`

- [ ] **Step 1: Initialize git repo and `.gitignore`**

Run `git init` in `c:\Users\usuario\Desktop\Natan\teste` and create `.gitignore` ignoring `node_modules/`, `dist/`, `.impeccable/review/`, and `.env*`.

- [ ] **Step 2: Create `package.json` and install dependencies**

Configure scripts (`dev`, `build`, `preview`, `test: "vitest run"`, `typecheck: "tsc --noEmit"`). Install `react`, `react-dom`, `motion`, `lucide-react`, and devDependencies `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`.

- [ ] **Step 3: Configure `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, and `src/test/setup.ts`**

Enable strict TypeScript (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `jsx: "react-jsx"`). Wire `react()` and `tailwindcss()` in `vite.config.ts`; configure Vitest with `environment: "jsdom"`, `globals: true`, and `setupFiles: "./src/test/setup.ts"` importing `@testing-library/jest-dom/vitest`.

- [ ] **Step 4: Author `index.html` and `src/styles/theme.css`**

In `index.html`: set `lang="pt-BR"`, title `VIP Training Academia — Cordeiro, RJ`, pt-BR meta description, inline SVG crimson `VT` favicon, and Google Fonts preconnect + stylesheet for `Big Shoulders Display:wght@700;800;900`, `Caveat Brush`, and `Archivo:wght@400;500;600;700`.

In `src/styles/theme.css`: add `@import "tailwindcss";`, `@theme` mapping every spec color, font, and easing variable, themed browser surfaces (`::selection`, `::-webkit-scrollbar`, `:focus-visible`, `caret-color`, `text-underline-offset`, `.tabular-nums`), `.pressable` (`:active { transform: scale(0.97) }`), `@media (hover: hover) and (pointer: fine)` hover guards, seamless `.marquee-track` keyframes, and `@media (prefers-reduced-motion: reduce)` overrides.

- [ ] **Step 5: Write minimal `src/App.tsx`, `src/main.tsx`, and `src/test/smoke.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { App } from "../App";

test("renders VIP Training main landmark", () => {
  render(<App />);
  expect(screen.getByRole("main")).toBeInTheDocument();
});
```

- [ ] **Step 6: Verify scaffold**

Run: `npm test && npm run typecheck && npm run build`
Expected: 1 test passes, 0 TypeScript errors, production bundle builds into `dist/`.

- [ ] **Step 7: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html src/ GLOSSARY.md docs/
git commit -m "chore: scaffold Vite React Tailwind v4 project with theme tokens"
```

---

### Task 2: Domain Data (`src/data/gym.ts`), WhatsApp Booking Logic & Free-Use Local Imagery

**Files:**
- Create: `public/images/*` (curated free-use dark athletic photography), `public/images/CREDITS.md`
- Create: `src/data/gym.ts`, `src/lib/booking.ts`
- Test: `src/lib/booking.test.ts`, `src/data/gym.test.ts`

**Interfaces:**
- Produces:
  - Types in `src/data/gym.ts`:
    - `ModalidadeId = "personalizado" | "musculacao" | "funcional" | "integrado"`
    - `ShiftId = "manha" | "tarde" | "noite" | "sabado"`
    - `Modalidade = { id: ModalidadeId; name: string; tag: string; summary: string; image: string; alt: string; icon: "user-check" | "dumbbell" | "flame" | "activity" }`
    - `ShiftOption = { id: ShiftId; label: string; whatsappPhrase: string }`
    - `GYM` constant holding `brandName`, `city`, `address`, `cep`, `whatsappNumber`, `whatsappDisplay`, `instagramHandle`, `instagramUrl`, `tecnofitUrl`, `mapsUrl`, `hours`, `pillars`, `benefits`, `modalidades`, `shifts`, `images`
  - Functions in `src/lib/booking.ts`:
    - `validateBookingInput(input: { name: string; modalidadeId: ModalidadeId; shiftId: ShiftId }): { ok: true; trimmedName: string } | { ok: false; error: string }`
    - `buildWhatsAppBookingUrl(input: { name: string; modalidadeId: ModalidadeId; shiftId: ShiftId }): string`
    - `buildDirectWhatsAppUrl(message?: string): string`

- [ ] **Step 1: Source and download verified free-use dark-editorial gym photographs into `public/images/`**

Download curated high-contrast royalty-free Unsplash/Pexels photographs (free commercial license) tailored to each slot's orientation and dark mood:
- `hero-1.jpg` (landscape moody strength training)
- `hero-2.jpg` (landscape dynamic functional/athletic motion)
- `exp-1.jpg` through `exp-6.jpg` (6 varied architectural/gym weight, barbell, kettlebell, studio shots for Band 2 sparse grid)
- `mod-personalizado.jpg`, `mod-musculacao.jpg`, `mod-funcional.jpg`, `mod-integrado.jpg` (4 dark-studio vertical/portrait athlete shots for Band 4)
- `takeover-bleed.jpg` (landscape atmospheric dark training shot for Band 3 exit)
- `app-backdrop.jpg` (dark textured equipment backdrop for Band 5 phone plinth)
- `social-1.jpg` through `social-4.jpg` (4 square-crop lifestyle/training shots for Band 6 circular badges)

Verify every downloaded file is non-empty (`> 10 KB`) and valid image data, and document exact filenames, aspect ratios, original source URLs, and 5-minute swap instructions in `public/images/CREDITS.md`.

- [ ] **Step 2: Write failing tests in `src/lib/booking.test.ts` and `src/data/gym.test.ts`**

`src/lib/booking.test.ts`:
- `rejects empty or whitespace-only name with pt-BR error` (`validateBookingInput({ name: "   ", modalidadeId: "personalizado", shiftId: "manha" })` -> `{ ok: false, error: "Informe seu nome para continuar." }`)
- `builds encoded WhatsApp URL with Portuguese accents and weekday shift` (`"João D'Ávila"`, `"musculacao"`, `"noite"` -> starts with `https://wa.me/5522981321069?text=`, decoded message equals `"Oi! Meu nome é João D'Ávila e quero agendar uma aula experimental grátis de Musculação no turno da noite."`)
- `uses natural Saturday phrasing without "no turno da Sábado"` (`shiftId: "sabado"` -> decoded message contains `"no sábado de manhã"` and does not contain `"turno da Sábado"`)
- `builds direct WhatsApp URL with default greeting`

`src/data/gym.test.ts`:
- `exposes exactly the 4 glossary modalities` (`Treinamento Personalizado`, `Musculação`, `Treinamento Funcional`, `Treinamento Integrado`)
- `verifies every image path in GYM exists on disk under public/ and has non-empty alt text` (uses `node:fs` + `node:path` to assert every image file exists and `statSync(path).size > 1024`)
- `contains real contact links and zero placeholder # URLs`

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run src/lib/booking.test.ts src/data/gym.test.ts`
Expected: FAIL because `src/data/gym.ts` and `src/lib/booking.ts` do not exist yet.

- [ ] **Step 4: Implement `src/data/gym.ts` and `src/lib/booking.ts`**

Author all pt-BR strings cleanly following `GLOSSARY.md` and `zero-lero` (active voice, concrete Cordeiro details, zero AI slop). Implement pure `validateBookingInput`, `buildWhatsAppBookingUrl`, and `buildDirectWhatsAppUrl`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/lib/booking.test.ts src/data/gym.test.ts`
Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add public/images/ src/data/gym.ts src/data/gym.test.ts src/lib/booking.ts src/lib/booking.test.ts
git commit -m "feat: add centralized gym data, WhatsApp booking builder, and local free-use imagery"
```

---

### Task 3: Brand Mark, Adaptive Floating Bottom Dock & Bottom-Up Navigation Drawer

**Files:**
- Create: `src/components/BrandMark.tsx`, `src/lib/dockTheme.ts`, `src/components/FloatingDock.tsx`
- Test: `src/components/FloatingDock.test.tsx`

**Interfaces:**
- Consumes: `GYM`, `buildDirectWhatsAppUrl` from Task 2
- Produces:
  - `DockSurface = "crimson" | "obsidian"`
  - `resolveDockTheme(activeBandSurface: "obsidian" | "crimson"): DockSurface` (inverts band surface: `"obsidian"` band -> `"crimson"` dock; `"crimson"` band -> `"obsidian"` dock)
  - `<BrandMark variant="brand" | "monochrome" showMonogram?: boolean className?: string />`
  - `<FloatingDock activeBandSurface={"obsidian" | "crimson"} onOpenBooking={() => void} />`

- [ ] **Step 1: Write failing tests in `src/components/FloatingDock.test.tsx`**

- `resolveDockTheme inverts band polarity to preserve contrast` (`resolveDockTheme("obsidian") === "crimson"`, `resolveDockTheme("crimson") === "obsidian"`)
- `renders monochrome wordmark on crimson dock and brand wordmark on obsidian dock` (check `data-variant="monochrome"` when `activeBandSurface="obsidian"` and `data-variant="brand"` when `activeBandSurface="crimson"`)
- `opens bottom-up drawer on menu click, closes on Escape, and restores focus to menu trigger`
- `closes drawer and invokes onOpenBooking when clicking primary CTA inside drawer or dock AGENDAR button`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/FloatingDock.test.tsx`
Expected: FAIL (missing modules).

- [ ] **Step 3: Implement `BrandMark.tsx`, `dockTheme.ts`, and `FloatingDock.tsx`**

- `BrandMark.tsx`: Geometric `VT` monogram SVG + slanted bold condensed `VIP` + `TRAINING` wordmark referencing the observed `@viptrainingacademia_` emblem, cleanly switching between `brand` (`#F01E2B` + `#F4F4F6`) and `monochrome` (`#F4F4F6`). Include a single-line comment marking the swap point for the client's final vector.
- `FloatingDock.tsx`: Fixed centered bottom dock (`0px` sharp corners, `z-40`, safe-area bottom offset), left two-line menu button (`aria-expanded`, `aria-controls`), center `<a href="#inicio">` with `BrandMark`, right `<button>` `AGENDAR` (obsidian fill on crimson dock, crimson fill on obsidian dock, `#F4F4F6` ink in both). Smoothly transitions `background-color` and `color` in `220ms var(--ease-out)`. Bottom-up `NavigationDrawer` anchored above the dock (`transform-origin: bottom center`, `--ease-drawer`, `#141418` elevated obsidian, `1px` hairlines) listing section anchors (`Início`, `A Experiência`, `Modalidades`, `App & Benefícios`, `Localização & Horários`), primary `Agendar Aula Experimental` pill, and direct WhatsApp + `@viptrainingacademia_` links.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/FloatingDock.test.tsx`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/BrandMark.tsx src/lib/dockTheme.ts src/components/FloatingDock.tsx src/components/FloatingDock.test.tsx
git commit -m "feat: add BrandMark and adaptive Phive-style floating bottom dock with drawer"
```

---

### Task 4: Band 1 (Full-Bleed Kinetic Hero) & Band 2 (A Experiência / Nova Fase)

**Files:**
- Create: `src/components/HeroSection.tsx`, `src/components/ExperienceSection.tsx`
- Test: `src/components/HeroSection.test.tsx`

**Interfaces:**
- Consumes: `GYM`, `buildDirectWhatsAppUrl` from Task 2
- Produces:
  - `<HeroSection onOpenBooking={() => void} />` (`id="inicio"`, `data-dock-band="obsidian"`)
  - `<ExperienceSection onOpenBooking={() => void} />` (`id="experiencia"`, `data-dock-band="obsidian"`)

- [ ] **Step 1: Write failing tests in `src/components/HeroSection.test.tsx`**

- `renders the main H1 headline and triggers onOpenBooking from the elliptical CTA`
- `switches between Slide 1 and Slide 2 using the 2-bar slide controls and shows the crimson ticker ribbon copy`
- `renders ExperienceSection with Nova fase lockup, 4 pillars, and working booking & WhatsApp actions`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/HeroSection.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `HeroSection.tsx` and `ExperienceSection.tsx`**

- `HeroSection.tsx`: Full-viewport (`min-h-[100svh]`) 2-slide stacked hero with directional dark editorial scrim for guaranteed text legibility, zero kickers above H1, manual 2-bar progress switcher at lower center (above dock clearance) + gentle auto-advance paused on hover, focus, or `useReducedMotion()`.
  - Slide 1: `hero-1.jpg`, colossal condensed uppercase `<h1>` **`SUA MELHOR VERSÃO COMEÇA AQUI`**, grounding line (`Treinamento personalizado, musculação e funcional em Cordeiro – RJ · Seg a Sáb`), Phive's elliptical `1px` outlined CTA **`AGENDAR AULA GRÁTIS`**, and understated direct WhatsApp link.
  - Slide 2: `hero-2.jpg` sliced across the horizontal midline by a full-bleed `#D40A18` crimson kinetic marquee ribbon repeating **`TREINE TODO DIA · CORDEIRO RJ · VIP TRAINING ·`** (`linear`, compositor `translate3d`, static under reduced motion), paired with right-aligned location/hours callout (`RUA JOSÉ CARLOS BOARETO, 50 · SEG A SÁB`) and `AGENDAR AULA GRÁTIS` CTA.
- `ExperienceSection.tsx`: Centered uppercase crimson/silver statement (`NOVA GESTÃO EM CORDEIRO. ACOMPANHAMENTO DE PERTO EM CADA SÉRIE, DO PRIMEIRO TREINO À EVOLUÇÃO REAL.`), followed by Phive's sparse 10-column asymmetrical photo grid (`exp-1`..`exp-6` placed in staggered spans with generous `#09090B` negative space; clean 2-col asymmetrical cadence on mobile), sticky center display lockup **`VIP TRAINING`** overlaid with white `Caveat Brush` **`Nova fase`**, dual pill CTAs (`Agendar Aula Experimental` `#D40A18` pill + `Falar no WhatsApp` outlined silver pill), and a desktop/mobile 4-pillar hairline strip (*Treinamento Personalizado*, *Musculação & Funcional*, *Acompanhamento no App Tecnofit*, *Wellhub (Gympass) e TotalPass*).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/HeroSection.test.tsx`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/HeroSection.tsx src/components/ExperienceSection.tsx src/components/HeroSection.test.tsx
git commit -m "feat: build kinetic Hero and sparse-grid Experience sections"
```

---

### Task 5: Band 3 (Bold Crimson Kinetic Takeover) & Band 4 (Modalidades Showcase)

**Files:**
- Create: `src/components/BoldTakeoverSection.tsx`, `src/components/ModalidadesSection.tsx`
- Test: `src/components/ModalidadesSection.test.tsx`

**Interfaces:**
- Consumes: `GYM`, `ModalidadeId` from Task 2
- Produces:
  - `<BoldTakeoverSection />` (`data-dock-band="crimson"`)
  - `<ModalidadesSection onSelectModalidade={(id: ModalidadeId) => void} />` (`id="modalidades"`, `data-dock-band="obsidian"`)

- [ ] **Step 1: Write failing tests in `src/components/ModalidadesSection.test.tsx`**

- `renders BoldTakeoverSection with TREINO, Vem, and FORTE on crimson band`
- `renders all 4 glossary Modalidades with category tags and calls onSelectModalidade with exact id on click`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/ModalidadesSection.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `BoldTakeoverSection.tsx` and `ModalidadesSection.tsx`**

- `BoldTakeoverSection.tsx`: Full-bleed `#D40A18` crimson takeover mirroring Phive's `FITNESS / GO` band. Uses `motion/react` `useScroll({ target, offset: ["start end", "end start"] })` + `useTransform` driving GPU-only `scaleY` (bounded `1` to `1.85` on desktop, `transform-origin: 50% 0%`) on colossal `#09090B` obsidian condensed **`TREINO`**, overlaid with raw white `Caveat Brush` **`Vem`**, transitioning cleanly into **`FORTE`** and full-bleed dark athletic photo (`takeover-bleed.jpg`). When `useReducedMotion()` is true, renders cleanly at static `scaleY: 1` with full visibility.
- `ModalidadesSection.tsx`: Obsidian `#09090B` section with sticky centered Phive-style character-echo rolling title **`MODALIDADES`** in `#F01E2B` crimson + direct single-line pt-BR subhead (*Quatro formatos de treino montados para a sua rotina em Cordeiro.*). Four sharp `0px`-corner `2:3` tall portrait cards staggered vertically past the pinned title on desktop (clean vertical editorial cadence on mobile), each showing dark-studio photography, bottom gradient scrim for ≥4.5:1 white text contrast, crisp `lucide-react` stroke icon, modality title, concise Zero-Lero description, outlined category tag (`EXCLUSIVO`, `FORÇA`, `PERFORMANCE`, `CONDICIONAMENTO`), and interactive click/keyboard activation invoking `onSelectModalidade(modalidade.id)`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/ModalidadesSection.test.tsx`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/BoldTakeoverSection.tsx src/components/ModalidadesSection.tsx src/components/ModalidadesSection.test.tsx
git commit -m "feat: add crimson kinetic takeover and pinned Modalidades showcase"
```

---

### Task 6: Band 5 (App Tecnofit & Benefícios) & Band 6 (Localização, Horários & Crimson Footer)

**Files:**
- Create: `src/components/AppBenefitsSection.tsx`, `src/components/ContactFooterSection.tsx`
- Test: `src/components/ContactFooterSection.test.tsx`

**Interfaces:**
- Consumes: `GYM`, `buildDirectWhatsAppUrl` from Task 2; `BrandMark` from Task 3
- Produces:
  - `<AppBenefitsSection onOpenBooking={() => void} />` (`id="app"`, `data-dock-band="obsidian"`)
  - `<ContactFooterSection onOpenBooking={() => void} />` (`id="contato"`, utility strip `data-dock-band="obsidian"`, crimson footer `data-dock-band="crimson"`)

- [ ] **Step 1: Write failing tests in `src/components/ContactFooterSection.test.tsx`**

- `renders AppBenefitsSection with Tecnofit copy, Wellhub and TotalPass badges, and real Tecnofit external link`
- `renders Cordeiro address, tabular opening hours, and WhatsApp number (22) 98132-1069`
- `renders 4 circular channel links (IG, WA, TF, MAP) with real hrefs and zero dead # links`
- `triggers onOpenBooking from footer CTA`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/ContactFooterSection.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `AppBenefitsSection.tsx` and `ContactFooterSection.tsx`**

- `AppBenefitsSection.tsx`: Warm-crimson radial spotlight on obsidian (`radial-gradient(75% 65% at 74% 78%, rgba(176, 7, 19, 0.24) 0%, #09090B 72%)`). Asymmetric 2-column layout: left column with `#F01E2B` display **`SEU TREINO NO CELULAR`**, concise Zero-Lero Tecnofit copy, crisp typographic **Wellhub (Gympass)** + **TotalPass** acceptance badges, primary `#D40A18` CTA **`Agendar Aula Experimental`**, and secondary external link **`Agendar direto no Tecnofit ↗`**. Right column: dark architectural frame layered over `app-backdrop.jpg` presenting a bespoke dark-mode smartphone screen showing a realistic pt-BR VIP Training Tecnofit sheet (*Treino A · Superiores*, *Carga & evolução*, *Unidade Cordeiro – RJ*).
- `ContactFooterSection.tsx`:
  - Top obsidian utility band (`border-t` hairline): 3-column desktop / stacked mobile layout showing **Endereço** (`Rua José Carlos Boareto, 50 – Loteamento Cesinha, Cordeiro – RJ · CEP 28540-000` + Google Maps link), **Horários** (`tabular-nums`: Seg a Qui `06h às 21h`, Sexta `06h às 20h`, Sábado `08h às 12h`, Domingo `Fechado`), and **WhatsApp** (`(22) 98132-1069`).
  - Full-bleed `#D40A18` crimson footer (`data-dock-band="crimson"`, generous bottom padding clearing the floating dock): colossal obsidian `#09090B` display **`# VIP TRAINING CORDEIRO`** layered with white `Caveat Brush` **`Siga`**, obsidian `#09090B` pill CTA **`AGENDAR AULA GRÁTIS`** (`#F4F4F6` ink), 4 staggered circular photo badges (`IG`, `WA`, `TF`, `MAP` using `social-1`..`social-4` with high-contrast scrim + crisp uppercase condensed initials), condensed **`ACOMPANHE A NOVA FASE EM CORDEIRO`**, and bottom hairline bar with `#F4F4F6` AA-compliant copyright + live channel links (`Instagram`, `WhatsApp`, `Tecnofit`, `Mapa`, `Topo`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/ContactFooterSection.test.tsx`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/AppBenefitsSection.tsx src/components/ContactFooterSection.tsx src/components/ContactFooterSection.test.tsx
git commit -m "feat: add Tecnofit benefits showcase and Cordeiro location crimson footer"
```

---

### Task 7: Agendamento Rápido Modal & Full App Assembly

**Files:**
- Create: `src/components/BookingModal.tsx`
- Modify: `src/App.tsx`
- Test: `src/components/BookingModal.test.tsx`, `src/App.test.tsx`

**Interfaces:**
- Consumes: `GYM`, `ModalidadeId`, `ShiftId` (Task 2); `validateBookingInput`, `buildWhatsAppBookingUrl` (Task 2); `FloatingDock` (Task 3); all 6 band components (Tasks 4–6)
- Produces:
  - `<BookingModal open={boolean} initialModalidade={ModalidadeId} onClose={() => void} />`
  - Complete `<App />` coordinating `IntersectionObserver` active dock band polarity, skip link, drawer/modal handoff, and focus management.

- [ ] **Step 1: Write failing tests in `src/components/BookingModal.test.tsx` and `src/App.test.tsx`**

`src/components/BookingModal.test.tsx`:
- `shows inline pt-BR validation error and does not open WhatsApp when submitted with whitespace-only name`
- `opens encoded WhatsApp URL on valid submit and renders direct fallback confirmation link even when window.open returns null (popup blocked)`
- `pre-selects the initialModalidade passed from a Modalidade card and preserves Saturday natural phrasing`
- `closes on Escape and restores document.body.style.overflow on close or unmount`
- `exposes secondary Tecnofit link with real href`

`src/App.test.tsx`:
- `clicking a Modalidade card opens BookingModal with that exact modality selected`
- `opening BookingModal from inside the bottom-up drawer closes the drawer cleanly`
- `contains skip-to-content link and all 6 section anchors`

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/BookingModal.test.tsx src/App.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `BookingModal.tsx` and wire `src/App.tsx`**

- `BookingModal.tsx`: Accessible `role="dialog" aria-modal="true"` centered panel (`#141418`, `1px` silver hairline, `transform-origin: center`, enters from `scale(0.96); opacity: 0` in `220ms var(--ease-out)`, exits in `160ms var(--ease-out)`), locks `document.body.style.overflow = "hidden"` while open and guarantees cleanup in effect teardown, handles `Escape` + Tab cycling + backdrop click. Form fields: **Nome** (`autoComplete="name"`, inline validation error with `role="alert"`), **Modalidade** (4 segmented pill buttons synced with `initialModalidade`), **Melhor turno** (4 pill buttons). On valid submit, calls `window.open(url, "_blank", "noopener,noreferrer")` and transitions immediately to an in-modal confirmation screen showing the pre-filled message summary and a prominent direct `<a href={url} target="_blank" rel="noopener noreferrer">Abrir WhatsApp agora ↗</a>` fallback in case popups are blocked. Secondary Tecnofit link sits cleanly below a `1px` hairline.
- `src/App.tsx`: Render skip link (`Pular para o conteúdo`), `<main id="conteudo">` containing all 6 bands in order (`HeroSection`, `ExperienceSection`, `BoldTakeoverSection`, `ModalidadesSection`, `AppBenefitsSection`, `ContactFooterSection`), attach a lightweight `IntersectionObserver` across `[data-dock-band]` elements to compute `activeBandSurface` for `FloatingDock`, and wire `BookingModal` state (`bookingOpen`, `selectedModalidade`).

- [ ] **Step 4: Run full automated suite**

Run: `npm test && npm run typecheck && npm run build`
Expected: Every test PASSES, 0 TS errors, clean production build.

- [ ] **Step 5: Commit**

```bash
git add src/components/BookingModal.tsx src/components/BookingModal.test.tsx src/App.tsx src/App.test.tsx
git commit -m "feat: add Agendamento Rapido modal and assemble full landing page"
```

---

### Task 8: Zero-Lero Audit, Impeccable Craft Check & Live Browser Visual Verification

**Files:**
- Modify (only if findings arise): affected component/style/data files

- [ ] **Step 1: Audit all visible pt-BR copy against `zero-lero`**

Review every visible string in `src/data/gym.ts` and `src/components/*.tsx` against all `zero-lero` rules (zero contrast-slop, zero post-comma gerunds, zero "conta com / através de / jornada", natural rhythm, score ≥40/50). Tighten any phrasing that reads mechanical.

- [ ] **Step 2: Run Impeccable design checks (if binary available) and start local preview server**

Run `npx vite preview --port 4173` (daemon) or dev server, and run `C:\Users\usuario\.gemini\config\plugins\impeccable\skills\impeccable\scripts\impeccable.cmd detect --json` if available (falling back cleanly to manual craft-floor + live browser inspection if launcher unavailable).

- [ ] **Step 3: Visually inspect live desktop (`1440×900`) and mobile (`390×844`) via `browser` subagent**

Verify in the live browser across all 6 bands:
- All local images render cleanly (`naturalWidth > 0`, zero `404`s, zero console errors).
- Zero horizontal scroll (`scrollWidth <= innerWidth`) at `1440×900` and `390×844`.
- Hero fold, sparse photo grid, crimson kinetic takeover, pinned Modalidades cards, Tecnofit smartphone showcase, and crimson circular-badge footer all maintain ≥4.5:1 body / ≥3:1 large display legibility.
- Floating bottom dock visibly flips from crimson (over dark sections) to obsidian (over crimson Band 3 & Footer), drawer opens cleanly from bottom center, and clicking a Modalidade card opens **Agendamento Rápido** pre-selected and validates/builds the WhatsApp link.

- [ ] **Step 4: Fix any visual or interaction findings in one batch, re-verify tests/build, and commit**

Run: `npm test && npm run typecheck && npm run build`
Expected: All tests pass, clean build, verified visually in browser.

```bash
git add -A
git commit -m "polish: finalize copy, visual rhythm, and browser verification fixes"
```
