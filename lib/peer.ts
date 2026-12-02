// حساب الـ Peer score لتوقعات لاعب واحد. نفس الفكرة في peer_board: صبت ناقص نسبة الجمهور اللي صاب في نفس المباراة.
// يحتاج جمهور على الأقل توقعين في المباراة. ما يكتبش شي في قاعدة البيانات، غير قراءة.
import {db} from "./db";

type Settled={match_id:string;kickoff:string;hit:boolean|null};
const MID=/^\d{3,12}$/;

export async function peerValuesOf(settled:Settled[]):Promise<number[]>{
  const mids=[...new Set(settled.map(c=>c.match_id))].filter(m=>MID.test(m));
  if(!mids.length)return [];
  const rows=(await db<{match_id:string;hit:boolean|null;void:boolean|null}[]>(`picks?match_id=in.(${mids.join(",")})&select=match_id,hit,void&limit=10000`))??[];
  const crowd=new Map<string,{sum:number;n:number}>();
  for(const r of rows){
    if(r.void||r.hit===null)continue;
    const g=crowd.get(r.match_id)??{sum:0,n:0};
    g.sum+=r.hit?1:0;g.n++;crowd.set(r.match_id,g);
  }
  return settled
    .filter(c=>c.hit!==null&&(crowd.get(c.match_id)?.n??0)>=2)
    .sort((a,b)=>a.kickoff<b.kickoff?-1:1)
    .map(c=>{const g=crowd.get(c.match_id)!;return ((c.hit?1:0)-g.sum/g.n)*100});
}
