---
name: hadaf-money
description: How HADAF makes money legally and safely: Silver/Gold/Diamond plans, which payment providers work from Algeria (Chargily for DZD; global merchant-of-record options and their acceptable-use risk), what can and cannot be sold, and the build order.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Money (tier 1)

## What we sell (and never sell)
- Sell **software and data features**: alerts, personal analytics, history export, API access, ad-free, creator tools for lives, B2B widgets.
- Never sell "guaranteed tips", entries with prizes, stakes, or anything tied to betting. The public record and every sealed prediction stay free for everyone.

## Plans
- **Silver (free, forever)**: all sealed predictions, the public record, slips, rankings, /go.
- **Gold (earned or paid)**: earned free through stars/peer score, or paid monthly: value alerts by push, the Jarvis morning brief, full cockpit history, calibration mirror, CSV export of your own record.
- **Diamond (paid)**: everything in Gold + API key (rate-limited), early-seal notifications, creator/live overlay tools, white-label embed, priority support.
Prices: DZD for Algeria; EUR/USD abroad. Decide with the owner; keep Gold under the price of one coffee per week.

## Payment rails
1. **Algeria (DZD)**: Chargily Pay V2 (EDAHABIA, CIB), no setup or monthly fee, per-transaction fee. Webhook `/api/pay/chargily`, verify signature, idempotent by event id.
2. **Worldwide**: a merchant of record that pays out to Algeria. Polar (payouts via Stripe Connect Express; Algeria listed) and Lemon Squeezy (bank payouts; Algeria listed). **Risk**: their acceptable-use policies ban gambling/betting services; Paddle's AUP names sports forecasting with prizes. Present HADAF as a sports *analytics software* subscription, no prizes, and ask the provider in writing before launch. If refused, stay on Chargily + B2B invoices.
3. Never store card data. Never put a payment call in a page render.

## Build order
(1) `subscriptions` table + feature flags (no payments yet) → (2) Chargily test mode → (3) owner creates the Chargily account (his KYC) and adds keys as secrets → (4) live in Algeria → (5) global MoR after written OK.
