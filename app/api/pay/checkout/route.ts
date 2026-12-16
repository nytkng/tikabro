// يخلق checkout عند Chargily (خطوة 2b تاع hadaf-money) ويرجّع رابط صفحة الخلاص. ما يخلّص والو وحدو.
// - بلا CHARGILY_SECRET_KEY = 503. قبل PAYMENTS_LIVE: مفتاح حي (live_…) مرفوض، وغير اللاعبين في PAY_TESTERS يجربو.
// - JSON برك (فورم من موقع آخر ما يقدرش يبعث JSON بلا إذن CORS) + Sec-Fetch-Site ماشي cross-site.
// - المبلغ والرابطات يتقررو هنا في السيرفر، ماشي من المتصفح. ما نخزنو والو: الـ webhook هو اللي يفتح الباقة.
// - المفتاح ما يتطبع ما يتسجل أبدا.
import { COOKIE, verifyCookie } from "@/lib/playerSig";
import { limit, ipKey } from "@/lib/ratelimit";
import { PAYMENTS_LIVE, priceFor } from "@/lib/plans";
import { SITE_URL } from "@/lib/seo";
import { apiBase, checkoutBody, checkoutGate, readCheckoutUrl, testersOf } from "@/lib/chargily";

export const dynamic = "force-dynamic";
const J = (b: object, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });

function cookieOf(req: Request, name: string): string | undefined {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    // كوكي مكسور (%E0…) يرمي URIError: نعتبروه ماكانش (401) بلاصة 500
    if (i > 0 && part.slice(0, i).trim() === name) { try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return undefined; } }
  }
}

export async function POST(req: Request) {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return J({ error: "json_only" }, 415);
  if (req.headers.get("sec-fetch-site") === "cross-site") return J({ error: "cross_site" }, 403);

  const j = await req.json().catch(() => null) as { plan?: unknown; lang?: unknown } | null;
  const plan = j?.plan;
  const playerId = await verifyCookie(cookieOf(req, COOKIE));
  const amount = plan === "gold" || plan === "diamond" ? priceFor(plan, PAYMENTS_LIVE) : null;
  const key = process.env.CHARGILY_SECRET_KEY?.trim();
  const g = checkoutGate({ key, live: PAYMENTS_LIVE, playerId, testers: testersOf(process.env.PAY_TESTERS), plan, amount });
  if (!g.ok) return J({ error: g.error }, g.status);

  if (!(await limit(ipKey("pay", req), 3600, 10)) || !(await limit(`pay:p:${playerId}`, 3600, 6))) return J({ error: "rate" }, 429);

  const body = checkoutBody({ plan: plan as "gold" | "diamond", playerId: playerId!, amount: amount!, lang: String(j?.lang ?? "ar"), site: SITE_URL });
  let r: Response;
  try {
    r = await fetch(`${apiBase(PAYMENTS_LIVE)}/checkouts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
  } catch { return J({ error: "provider_unreachable" }, 502); }
  if (!r.ok) return J({ error: "provider", status: r.status }, 502);
  const url = readCheckoutUrl(await r.json().catch(() => null));
  if (!url) return J({ error: "provider_bad_reply" }, 502);
  return J({ ok: true, url, test: !PAYMENTS_LIVE });
}
