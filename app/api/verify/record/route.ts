// فكرة 022: واش HADAF هي اللي صدّرات هذا الملف؟ GET /api/verify/record?h=<sha256 hex>
// - البصمة تتحسب في المتصفح (/verify/record)؛ الملف ما يطلعش للسيرفر أبدا.
// - الجواب: {issued:true, at, rows} ولا {issued:false}. أبدا player_id ولا الاسم: الملف هو اللي يحكي.
// - مفتوح للجميع (اللي يشك ما عندوش حساب)، محدود بـ 60 في الساعة لكل شبكة. القاعدة طايحة = 503، ماشي "تبدّل".
import { db } from "@/lib/db";
import { limit, ipKey } from "@/lib/ratelimit";
import { cleanHash } from "@/lib/recordProof";

export const dynamic = "force-dynamic";
const NO = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const J = (b: object, status = 200) => Response.json(b, { status, headers: NO });

export async function GET(req: Request) {
  const h = cleanHash(new URL(req.url).searchParams.get("h"));
  if (!h) return J({ error: "bad_hash" }, 400);
  if (!(await limit(ipKey("vrec", req), 3600, 60))) return J({ error: "rate" }, 429);
  const r = await db<{ created_at: string; rows: number }[]>(`record_exports?sha256=eq.${h}&select=created_at,rows&limit=1`);
  if (r === null) return J({ error: "db" }, 503);
  return r[0] ? J({ issued: true, at: r[0].created_at, rows: r[0].rows }) : J({ issued: false });
}
