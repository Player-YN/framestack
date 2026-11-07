# FrameStack

A directory of video generation models, API hosts, agent frameworks, skills, editors, and voice tools. Built for people who make video with code.

The app started from the MIT [nextjs-directory-boilerplate](https://github.com/rohanpatriot/nextjs-directory-boilerplate) (Next.js, TypeScript, Tailwind, shadcn/ui). See `NOTICE` and `LICENSE`.

## Run

```bash
npm ci
npm run dev
```

The dev server listens on port **43123**.

```bash
npm run build
npm start
```

`npm run build` writes the production server to **`.next`**. Pages are generated from `src/data/tools.json`.

Edit `src/data/tools.json` directly for the current agent-editing catalog. `scripts/build_catalog.py` is a legacy generator for the older schema and must not overwrite this catalog.

Checks: `npm run lint`, `node scripts/check-catalog.mjs`, `node scripts/check-qa-fixes.mjs`, and `node scripts/check-stripe.mjs`. With the built app running, `node scripts/check-production.mjs` checks local production routes.

Canonical URLs, the sitemap, and Open Graph use `https://framestack.tools` unless `NEXT_PUBLIC_SITE_URL` overrides it.

## Agent access pricing

The human directory is free. `/pricing` and `/zh/pricing` offer Agent MCP/API access: Monthly $29, Annual $290, Lifetime $599 (highlighted by default). The documented free trial is 100 calls/month with no card; trial keys are a later step.

Checkout uses Stripe Test Mode only. See [local setup, webhook storage and remaining gaps](docs/stripe-test-mode.md). Stripe credentials are optional for building; when missing, pricing/sponsor UI shows “Payments coming soon” with checkout disabled, and the API still returns STRIPE_NOT_CONFIGURED instead of simulating payment. Inter is bundled locally so production builds do not fetch Google Fonts.

## Applications and the newsletter

`/submit` collects a free vendor listing application (name, URL, category, pitch and contact email). There are no paid listing tiers. Shared listing forms and homepage copy support English and Chinese.

`/newsletter` stores an email and does not send mail. Both write a JSON line to `data/inbox/submissions.jsonl` locally, or `/tmp/framestack-submissions.jsonl` when `VERCEL` is set. If `SUBMISSIONS_WEBHOOK_URL` is set, the same JSON is POSTed there. `SUBMISSIONS_WEBHOOK_TOKEN` is sent as a bearer token when present.

## Deploy on Vercel

Prebuilt output is `.vercel/output` from `vercel build --prod --standalone`. From a checkout of this repo:

```bash
npm install
npx vercel build --prod --standalone
npx vercel deploy --prebuilt --prod
```

From the packaged archives (paths on the build machine):

```bash
mkdir -p framestack-src && tar -xzf framestack-src.tar.gz -C framestack-src
cd framestack-src
npm ci
npx vercel build --prod --standalone
npx vercel deploy --prebuilt --prod
```

Or deploy the prebuilt archive without compiling again. Extract it so `.vercel/output` sits in the working directory, then:

```bash
mkdir -p framestack-dist && tar -xzf framestack-dist.tar.gz -C framestack-dist
cd framestack-dist
npx vercel deploy --prebuilt --prod
```

`npm run build` still produces the Next.js server in `.next` for `npm start`. Set `NEXT_PUBLIC_SITE_URL` to the public origin before `vercel build` so canonical URLs and the sitemap match the domain.
