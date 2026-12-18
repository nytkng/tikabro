// الباقة الفعلية تاع لاعب (للسيرفر برك، بمفتاح الخدمة): أعلى اشتراك حي في subscriptions (sql/037)،
// ولا الذهبية المكسوبة بالمجهود (القسم الذهبي هذا الشهر)، وإلا الفضية.
// إذا القاعدة ما جاوبتش: ما نعطيوش باقة بالغلط (فضية)، والدليل يبقى مفتوح كيما ديما.
import { db, dbAll } from "./db";
import { planOf, type Plan, type Sub } from "./plans";
import { peerScores, earnedGoldThisMonth, type CrowdRow, type Settled } from "./entitlement";

const UUID = /^[0-9a-f-]{36}$/;
const MID = /^\d{3,12}$/;

export async function subsOf(playerId: string): Promise<Sub[]> {
  if (!UUID.test(playerId)) return [];
  return (await db<Sub[]>(`subscriptions?player_id=eq.${playerId}&select=plan,status,provider,current_period_end&limit=20`)) ?? [];
}

/** توقعات اللاعب المحسومة من أول الشهر (مع يوم قبل، باش فرق التوقيت ما يضيعش ماتش) والـ peer score تاعهم */
export async function earnedGold(playerId: string, now: Date = new Date()): Promise<boolean> {
  if (!UUID.test(playerId)) return false;
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 86400000).toISOString();
  const mine = (await dbAll<{ match_id: string; kickoff: string; hit: boolean | null }>(
    `picks?player_id=eq.${playerId}&void=is.false&settled_at=not.is.null&kickoff=gte.${encodeURIComponent(since)}&select=match_id,kickoff,hit&order=kickoff.asc,match_id.asc`, 2000)) ?? [];
  const settled: Settled[] = mine.filter(c => c.hit !== null && MID.test(c.match_id)).map(c => ({ match_id: c.match_id, kickoff: c.kickoff, hit: !!c.hit }));
  if (settled.length < 10) return false; // ما كاين حتى درجة قبل 10 (divisionOf)
  const ids = [...new Set(settled.map(c => c.match_id))];
  const crowd: CrowdRow[] = [];
  for (let i = 0; i < ids.length; i += 150) {
    const part = await db<CrowdRow[]>(`picks?match_id=in.(${ids.slice(i, i + 150).join(",")})&select=match_id,hit,void&limit=10000`);
    if (part) crowd.push(...part);
  }
  return earnedGoldThisMonth(peerScores(settled, crowd), now);
}

export async function planForPlayer(playerId: string, now: Date = new Date()): Promise<Plan> {
  const [subs, earned] = await Promise.all([subsOf(playerId), earnedGold(playerId, now)]);
  return planOf(subs, now, earned);
}
