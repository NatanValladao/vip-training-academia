# Cloudflare Workers Static Assets Deploy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Configure `NatanValladao/vip-training-academia` for free Cloudflare Workers Static Assets auto-deployment via Workers Builds (`main`), protecting `*.workers.dev` from search indexing while preserving custom-domain SEO and WhatsApp `og:image` previews.

**Architecture:** Add a minimal assets-only `wrangler.jsonc` pointing at Vite's prerendered `./dist` output with `not_found_handling: "404-page"`, plus `public/_headers` (copied by Vite into `dist/_headers`) scoping `X-Robots-Tag: noindex` to `.workers.dev` and immutable caching to `/assets/*`. No Worker script, Vite plugin, or new npm dependency is added.

**Tech Stack:** Cloudflare Workers Static Assets, `wrangler.jsonc`, `_headers`, Vite 6, Vitest 3, Node.js 24.

**Spec:** `docs/superpowers/specs/2026-11-26-cloudflare-workers-deploy-design.md`

## Global Constraints

- Zero new dependencies added to `package.json` or `package-lock.json`.
- Do not modify `src/data/gym.ts` (`Centro` stays unchanged until confirmed with Daniel).
- Worker name must be `vip-training-academia`; `compatibility_date` must be `2026-11-26`; `assets.directory` must be `./dist`; `assets.not_found_handling` must be `"404-page"`.
- `_headers` URL patterns must use at most ONE `*` splat per rule (Cloudflare Workers Static Assets parser requirement) and must never apply `X-Robots-Tag: noindex` to `/*` globally.
- Verify with fresh test, build (with preview `VITE_SITE_URL`), and Wrangler dry-run output before committing and pushing to `origin/main`.

## Review Focus

- Multi-splat `_headers` syntax (`https://*.workers.dev/*`) is invalid in Cloudflare — verify every URL line in `public/_headers` has `<= 1` `*` and uses `https://:worker.:subdomain.workers.dev/*`.
- Global `X-Robots-Tag: noindex` would break SEO after moving to `viptrainingacademia.com.br` — verify `noindex` appears only under the `.workers.dev` host rule, never under `/*`.
- `VITE_SITE_URL` preview build must rewrite `og:image`, `canonical`, `robots.txt`, `sitemap.xml`, and `llms.txt` to the preview origin while leaving `dist/_headers` and `dist/404.html` intact.
- `wrangler.jsonc` must remain valid JSON/JSONC accepted by `npx --yes wrangler@latest deploy --dry-run` without needing a `main` Worker script or local `wrangler` dependency.
- Unrelated tracked files (`package.json`, `src/data/gym.ts`) must stay untouched in `git diff`.

---

### Task 1: Add Cloudflare Workers Static Assets config, `_headers`, and verification test

**Files:**
- Create: `wrangler.jsonc`
- Create: `public/_headers`
- Modify: `src/lib/seo.test.ts:1-59`

**Interfaces:**
- Consumes: Existing `npm run build` (`vite build` + `scripts/prerender.mjs`) producing `./dist` with `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, and `assets/*`.
- Produces: Root `wrangler.jsonc` consumed by Cloudflare Workers Builds (`npx wrangler deploy`) and `public/_headers` copied to `dist/_headers`.

- [ ] **Step 1: Write the failing test in `src/lib/seo.test.ts`**

Add a test inside `describe("SEO and structured data builders", ...)` that reads `wrangler.jsonc` and `public/_headers` from the repo root via `node:fs` and asserts:
- `wrangler.jsonc` parses (stripping `//` comments if any) with `name === "vip-training-academia"`, `compatibility_date === "2026-11-26"`, `assets.directory === "./dist"`, `assets.not_found_handling === "404-page"`, and no `main` property.
- `public/_headers` contains `https://:worker.:subdomain.workers.dev/*` followed by `X-Robots-Tag: noindex`, contains `/assets/*` followed by `Cache-Control: public, max-age=31536000, immutable`, has no URL rule line with more than one `*`, and does not put `noindex` under a global `/*` rule.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/seo.test.ts`
Expected: FAIL (`ENOENT` on `wrangler.jsonc` / `public/_headers`).

- [ ] **Step 3: Create `wrangler.jsonc` and `public/_headers`**

Create `wrangler.jsonc` with exact values:
- `name`: `"vip-training-academia"`
- `compatibility_date`: `"2026-11-26"`
- `assets`: `{ "directory": "./dist", "not_found_handling": "404-page" }`

Create `public/_headers` with exact rules:
```txt
https://:worker.:subdomain.workers.dev/*
  X-Robots-Tag: noindex

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

- [ ] **Step 4: Run targeted test and full suite to verify GREEN**

Run: `npm test`
Expected: All Vitest test suites pass with 0 failures (including the new Cloudflare config test).

- [ ] **Step 5: Verify prerendered build with preview `VITE_SITE_URL` and Wrangler dry-run**

Run:
1. Build with a realistic preview URL (`VITE_SITE_URL=https://vip-training-academia.preview.workers.dev npm run build`) and verify `dist/index.html` contains `https://vip-training-academia.preview.workers.dev/og-image.jpg`, `dist/_headers` exists and matches `public/_headers`, and `dist/404.html` exists.
2. Run a clean default `npm run build` so local `dist/` reflects default state, then run `npx --yes wrangler@latest deploy --dry-run` to confirm Wrangler validates `wrangler.jsonc`, static asset discovery in `./dist`, and `_headers` parsing with exit code 0.

- [ ] **Step 6: Commit and push to `origin/main`**

Stage `wrangler.jsonc`, `public/_headers`, `src/lib/seo.test.ts`, `docs/superpowers/specs/2026-11-26-cloudflare-workers-deploy-design.md`, and `docs/superpowers/plans/2026-11-26-cloudflare-workers-deploy.md`. Verify `git status` shows no stray changes to `package.json`, `package-lock.json`, or `src/data/gym.ts`, commit with a clear message, and push `origin main`.
