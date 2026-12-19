// أول ميزة ذهبية تخدم بصح (hadaf-money): تحميل سجلك الشخصي CSV — كل توقعاتك، وقتاش ختمتهم، النتيجة والنقاط.
// - لازم تكون داخل (كوكي hadaf_p موقّع) = وإلا 401. فضية = 403 مع الطريق للذهبية المجانية (/me#gold). ما كاين حتى خلاص هنا.
// - الذهبية تجي من اشتراك حي (Chargily) ولا بالمجهود (القسم الذهبي هذا الشهر): lib/myPlan.ts.
// - سجل اللاعب برك (player_id من الكوكي، ماشي من الرابط): واحد ما يقدرش يحمّل سجل واحد آخر.
// - private + no-store: الملف ما يتخبّاش في الـ CDN. 10 مرات في الساعة لكل لاعب.
// - توقعات الـ AI المختومة تبقى مجانية للجميع في /api/v1/predictions.csv.
import { COOKIE, verifyCookie, cookieFrom } from "@/lib/playerSig";
import { dbAll, db, dbRaw } from "@/lib/db";
import { sha256Hex, exportRow } from "@/lib/recordProof";
import { limit } from "@/lib/ratelimit";
import { can } from "@/lib/plans";
import { planForPlayer } from "@/lib/myPlan";
import { recordCsv, recordFileName, type MatchRow, type PickRow } from "@/lib/entitlement";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
const NO = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const J = (b: object, status: number) => Response.json(b, { status, headers: NO });
const MID = /^\d{3,12}$/;

export async function GET(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return J({ error: "cross_site" }, 403);
  const id = await verifyCookie(cookieFrom(req, COOKIE));
  if (!id) return J({ error: "signed_out", login: "/login" }, 401);
  if (!(await limit(`csv:p:${id}`, 3600, 10))) return J({ error: "rate" }, 429);

  const plan = await planForPlayer(id);
  if (!can(plan, "csv")) return J({ error: "gold_only", plan, earn: "/me#gold" }, 403);

  const picks = await dbAll<PickRow>(
    `picks?player_id=eq.${id}&void=is.false&select=match_id,league,kickoff,pick,created_at,confidence,reason,hit,points,settled_at&order=kickoff.desc,match_id.asc`, 5000);
  if (picks === null) return J({ error: "db" }, 503);

  const ids = [...new Set(picks.map(p => p.match_id).filter(m => MID.test(m)))];
  const matches: MatchRow[] = [];
  for (let i = 0; i < ids.length; i += 150) {
    const part = await db<MatchRow[]>(`matches?eid=in.(${ids.slice(i, i + 150).join(",")})&select=eid,home,away,score_h,score_a&limit=200`);
    if (part) matches.push(...part);
  }

  // فكرة 022: البصمة تاع الملف كيما يوصل (BOM و CRLF داخلين) تتسجل، باش /verify/record يقدر يقول "ما تبدّلش".
  // إذا التسجيل فشل (الجدول مازال ما تطبّقش، القاعدة طايحة) الملف يخرج عادي، والرأس يقول بلي الإثبات مطفي.
  const csv = recordCsv(picks, matches, SITE_URL);
  const sha = await sha256Hex(csv);
  const w = await dbRaw("record_exports", {
    method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify(exportRow(id, sha, picks.length)),
  });

  return new Response(csv, {
    headers: {
      ...NO, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${recordFileName()}"`,
      "X-Record-SHA256": sha, "X-Record-Proof": w.ok ? "on" : "off",
    },
  });
}
