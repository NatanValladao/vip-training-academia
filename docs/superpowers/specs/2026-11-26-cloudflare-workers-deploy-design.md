# Cloudflare Workers Static Assets Deploy — Short Design

**Date:** 2026-11-26
**Project:** VIP Training Academia (`NatanValladao/vip-training-academia`)
**Target Platform:** Cloudflare Workers Static Assets (Free plan) via Workers Builds (GitHub `main`)

## Intent & Why

Deploy the static Vite + prerendered landing page (`./dist`) to Cloudflare Workers for free with automatic builds from GitHub `main`, starting as a shareable `*.workers.dev` sales preview for Daniel (with working WhatsApp `og:image` previews and zero Google indexing of the preview subdomain) and transitioning cleanly to `viptrainingacademia.com.br` after closing.

## Goals, Non-Goals & Anti-Goals

- **Goals:**
  - Serve `./dist` as an assets-only Cloudflare Worker named `vip-training-academia` with `not_found_handling: "404-page"` so `public/404.html` returns HTTP 404.
  - Prevent Google from indexing `*.workers.dev` via `X-Robots-Tag: noindex` scoped strictly to `.workers.dev` in `public/_headers`, while leaving any future custom domain indexable by default.
  - Cache fingerprinted Vite bundles under `/assets/*` with `Cache-Control: public, max-age=31536000, immutable`.
  - Keep `src/data/gym.ts` (`Centro`) and `package.json` dependencies untouched.
  - Commit and push to `origin/main`, then provide exact Cloudflare Dashboard Workers Builds connection settings (including `VITE_SITE_URL`).
- **Non-Goals:**
  - No Cloudflare Pages, no `@cloudflare/vite-plugin`, no server-side Worker code, no GitHub Actions workflow, no new npm dependencies, and no custom domain DNS changes yet.
- **Anti-Goals:**
  - Broken WhatsApp `og:image` preview due to missing `VITE_SITE_URL` guidance.
  - Invalid Cloudflare `_headers` pattern using multiple `*` splats (`https://*.workers.dev/*`), or accidental global `noindex` blocking future custom-domain SEO.

## Constraints

- Zero new dependencies in `package.json` / `package-lock.json`.
- `wrangler.jsonc` compatibility date set to `2026-11-26`.
- Existing `npm test` and `npm run build` (`tsc --noEmit && vite build && vite build --ssr ... && node scripts/prerender.mjs`) must remain green.
- Cloudflare MCP token currently lacks `workers-scripts.write` (HTTP 403), so final GitHub-to-Worker connection happens in `dash.cloudflare.com` by the user.

## Approaches Considered

1. **Cloudflare Workers Builds + `wrangler.jsonc` (Chosen):** Zero npm dependencies, works with Workers Builds' built-in default `npx wrangler deploy`, auto-generates Cloudflare's deploy token with zero GitHub secrets to manage.
2. **Cloudflare Workers Builds + `cloudflare.config.ts` (`cf` CLI):** Adds `cf` (RC) as a devDependency and requires overriding the Workers Builds deploy command to `npx cf deploy ./dist`. Rejected to keep dependencies at zero and match Workers Builds defaults.
3. **GitHub Actions + `cf` CLI:** Requires manually creating a scoped Cloudflare API token and storing `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` in GitHub Secrets. Rejected as unnecessary operational overhead.

## What Was Decided vs Left to the Builder

- **User-decided:** Workers Builds via GitHub `main`, `*.workers.dev` preview first with `.workers.dev`-only `noindex`, `wrangler.jsonc` format, Worker name `vip-training-academia`, keep `Centro` in `src/data/gym.ts`, commit and push to `origin/main` after local verification.
- **Builder calls:** Exact single-splat `_headers` pattern (`https://:worker.:subdomain.workers.dev/*`) verified against Cloudflare Workers Static Assets docs, immutable cache rule on `/assets/*`, and minimal test + `--dry-run` verification commands.
