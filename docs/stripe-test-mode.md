# Agent MCP/API access — Stripe Test Mode

Human directory browsing and vendor listing submissions remain free. The paid product is Agent MCP/API access. `/pricing` and `/zh/pricing` show Monthly ($29), Annual ($290), and Lifetime ($599); Lifetime is highlighted by default. The free trial is documented as 100 calls/month, no card required. Trial registration and key issuance are not implemented.

## Configure locally

Run `npm ci`. Copy `.env.example` to `.env.local` and set:

```dotenv
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PRICE_MONTHLY=price_...
STRIPE_PRICE_ANNUAL=price_...
STRIPE_PRICE_LIFETIME=price_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CHECKOUT_ORIGIN=http://localhost:43123
# Optional; defaults to data/stripe/entitlements.json:
# STRIPE_ENTITLEMENTS_FILE=/absolute/path/to/local-demo-entitlements.json
```

In your Stripe sandbox/Test Mode dashboard, create USD prices for $29 recurring monthly, $290 recurring yearly, and $599 one-time. Copy those IDs to the corresponding variables. The server checks test mode, amount, currency, interval and interval count before creating checkout. Live keys and live events are refused. Keep all Stripe secrets server-side; none use the NEXT_PUBLIC prefix. Canonical SEO URLs remain controlled separately by NEXT_PUBLIC_SITE_URL.

Run `npm run build`, then `npm start` (port 43123). Open http://localhost:43123/pricing. Without configuration, the UI hides the Stripe Test Mode banner, disables checkout buttons, and shows “Payments coming soon”. POST `/api/checkout` still returns HTTP 503 with `{"error":"Stripe not configured","code":"STRIPE_NOT_CONFIGURED"}` if called directly. No fake checkout URL or successful payment is returned. The same coming-soon UX applies to `/sponsor`.

With valid sandbox credentials, the endpoint creates a real Stripe TEST Checkout Session: monthly/annual use `subscription`, lifetime uses `payment`. Success returns to `/pricing/success?session_id={CHECKOUT_SESSION_ID}`; cancel returns to `/pricing`. Chinese checkout uses the corresponding `/zh/pricing` pages. The success view checks the session server-side before acknowledging completion. Its API-key-by-email message is explicitly a placeholder; no email is sent.

## Signed webhook demo

Using a locally installed and authenticated Stripe CLI in TEST mode:

```sh
stripe listen --forward-to localhost:43123/api/stripe/webhook
```

Copy the emitted `whsec_...` secret into `.env.local` and restart the local app. Complete a checkout with Stripe test payment details to exercise the full integration. Subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. The SDK verifies the raw request body and signature. Only paid, completed, correctly priced FrameStack test sessions are recorded. Other events are acknowledged as ignored; retries of a processed event are acknowledged as duplicate. Malformed signatures return 400; failed persistence returns 500 for retry.

`data/stripe/entitlements.json` stores session, customer, subscription, plan and contact email. It is ignored by Git, written with restrictive permissions, and never served by a public route. Writes are serialized inside one process and replaced atomically. No API keys are minted or emailed by the webhook.

## Remaining work before selling production access

- Implement authentication, secure API-key issuance/rotation, the MCP/API service, 100-call monthly trial accounting and paid-plan limits. Paid quotas were not specified and are not invented here.
- Replace `recordEntitlement` with a database transaction: unique Stripe event ID for idempotency; customer/subscription lookup; entitlement upsert; event receipt in the same commit. A local JSON file is only for a single-process demo and is unsuitable for multi-instance/serverless durability.
- Handle subscription renewals, failed invoices, cancellation/expiry, refunds and disputes before enforcing real paid access. The current webhook records initial test purchases only.
- Add durable delivery/reconciliation for keys and email. The success page alone never grants access.
- Configure and exercise real Stripe sandbox prices/credentials and a signed CLI-forwarded checkout locally. No Stripe account was provisioned or contacted for payments during implementation.
- Live billing is deliberately blocked; production billing requires a separate, reviewed change.

Validation scripts use local fixtures and mocked Stripe SDK calls; they do not contact Stripe or send email. `scripts/check-stripe.mjs` validates checkout modes, price checks, missing configuration, signature rejection, paid-event persistence and replay handling.
