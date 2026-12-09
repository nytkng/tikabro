// "أنا ضد الـ AI" (فكرة 004): على نفس الماتشات المحسومة في آخر 7 أيام، كم صاب اللاعب وكم صاب الـ AI. دالة نقية للاختبار.
export type Call={match_id:string;kickoff:string;hit:boolean|null;settled:boolean};
export type AiRow={match_id:string;hit:boolean|null;home?:string|null;away?:string|null};
export type Duel={n:number;you:number;ai:number;verdict:"you"|"ai"|"tie";best:{home:string;away:string}|null};
export function duelOf(calls:Call[],ai:AiRow[],since:Date):Duel{
  const A=new Map(ai.filter(r=>r.hit!==null&&r.hit!==undefined).map(r=>[r.match_id,r]));
  const same=calls.filter(c=>c.settled&&c.hit!==null&&Date.parse(c.kickoff)>=since.getTime()&&A.has(c.match_id))
    .sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff));
  const you=same.filter(c=>c.hit).length,aiH=same.filter(c=>A.get(c.match_id)!.hit).length;
  const b=same.find(c=>c.hit&&!A.get(c.match_id)!.hit),br=b?A.get(b.match_id)!:null;
  return {n:same.length,you,ai:aiH,verdict:you>aiH?"you":aiH>you?"ai":"tie",best:br&&br.home&&br.away?{home:br.home,away:br.away}:null};
}
