---
name: hadaf-security
description: Security checklist for any HADAF change: secrets, RLS, rate limits, webhooks, input validation, CSP, dependency and code scanning, privacy. Use before shipping anything that touches auth, payments, user data or new endpoints.
license: CC-BY-4.0
metadata:
  project: HADAF
---
# Security (tier 1)

- **Secrets**: only in GitHub/Cloudflare secrets; Gitleaks runs on every PR. Publishable Supabase key is public; service key never leaves the server or Actions.
- **Database**: RLS on every table; anon gets only `security definer` RPCs that return public fields (pattern: `hadaf_today`). New SQL ships with `revoke all … from public` then explicit grants.
- **Endpoints**: validate every input with strict regex/enum (see `app/api/pick/route.ts`), rate-limit by `ipKey`, Turnstile on sign-up and payments when keys exist.
- **Payments/webhooks**: verify signatures, idempotency by event id, never trust the client for price or plan, log without personal data.
- **Content**: `esc()` any user text in static pages; avatars only from an allow-list, moderated.
- **Headers**: CSP, `X-Frame-Options` except `/embed`, `Referrer-Policy`.
- **Scans**: Semgrep CE (blocks `urllib`/`HTTPSConnection` in Python: put network calls in workflow `curl`), `npm audit`, Dependabot + secret scanning (owner switch: https://github.com/nytkng/tikabro/settings/security_analysis).
- **Privacy**: minimal data; no selling data; a delete-my-account path.
