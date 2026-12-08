// صف المؤشرات في الصفحة الرئيسية + شريط 30 يوم (كل بلوكة = يوم) لنسبة إصابة الـ AI.
// قراءة فقط من الجداول الموجودة (predictions و picks). ما فيه SQL جديد.
import {memo} from "@/lib/memo";
import {db,dbAll} from "@/lib/db";
import {t,type Lang} from "@/lib/i18n";

type PR={kickoff:string;hit:boolean|null;void:boolean|null};
type PK={player_id:string};

const dayKey=(d:Date)=>d.toLocaleDateString("en-CA",{timeZone:"Africa/Algiers"});

export default async function KpiTracker({lang,todayCount,liveCount}:{lang:Lang;todayCount:number;liveCount:number}){
  const T=(k:Parameters<typeof t>[1],v?:Record<string,string|number>)=>t(lang,k,v);
  const since30=new Date(Date.now()-30*864e5).toISOString();
  const since7=new Date(Date.now()-7*864e5).toISOString();
  const [preds,picks]=await memo("kpi",5*60e3,()=>Promise.all([
    dbAll<PR>(`predictions?kickoff=gte.${since30}&settled_at=not.is.null&select=kickoff,hit,void&order=match_id.asc`,6000),
    // "نشيط" = دار توقع على ماتش من 7 أيام لليوم (حتى الماتشات اللي مازال ما كملوش). إذا ما كانش عمود kickoff نرجعو للمحسومين.
    db<PK[]>(`picks?kickoff=gte.${since7}&select=player_id&limit=5000`).then(r=>r??db<PK[]>(`picks?settled_at=gte.${since7}&select=player_id&limit=5000`)),
  ]));

  // تجميع يومي للـ AI
  const byDay=new Map<string,{n:number;h:number}>();
  for(const p of preds??[]){
    if(p.void||p.hit===null)continue;
    const k=dayKey(new Date(p.kickoff));
    const g=byDay.get(k)??{n:0,h:0};g.n++;if(p.hit)g.h++;byDay.set(k,g);
  }
  let N=0,H=0;for(const g of byDay.values()){N+=g.n;H+=g.h;}
  const rate30=N?Math.round(H/N*100):null;
  const players7=picks?new Set(picks.map(p=>p.player_id)).size:null;

  // 30 يوم، من الأقدم للأحدث
  const all30=Array.from({length:30},(_,i)=>{const d=new Date(Date.now()-(29-i)*864e5);return dayKey(d)});
  // ما نبيّنوش أيام قبل أول توقع مسجّل (قبل الإطلاق) باش ما يبانش الشريط فارغ
  const first=all30.findIndex(d=>byDay.has(d));
  const days=first>0&&all30.length-first>=7?all30.slice(first):all30;
  const tone=(r:number|undefined)=>r===undefined?"bg-s3":r>=60?"bg-violet":r>=40?"bg-amber":"bg-pink";

  const kpis:[string,string|number][]=[
    [T("kpi.today"),todayCount],
    [T("kpi.live"),liveCount],
    [T("kpi.rate30"),rate30===null?"—":rate30+"%"],
    [T("kpi.players7"),players7===null?"—":players7],
  ];

  return(<section className="flex flex-col gap-3">
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">{kpis.map(([k,v])=>
      <div key={k} className="panel p-4"><div className="text-xs text-mute">{k}</div><b className="block font-display text-3xl mt-1 text-start tabular-nums text-white"><bdi dir="ltr">{v}</bdi></b></div>)}</div>
    <div className="panel p-4">
      <div className="flex items-center justify-between text-xs text-mute mb-2"><span>{days.length<30?T("kpi.trackerN",{n:days.length}):T("kpi.tracker")}</span><span dir="ltr" className="tabular-nums">{rate30===null?"":`${N} ${T("kpi.settled")}`}</span></div>
      <div className="grid gap-[3px]" style={{gridTemplateColumns:`repeat(${days.length},minmax(0,1fr))`}} role="img" aria-label={T("kpi.tracker")}>
        {days.map(d=>{const g=byDay.get(d);const r=g?Math.round(g.h/g.n*100):undefined;
          return <i key={d} title={r===undefined?d:`${d}: ${r}%`} className={"h-6 rounded-[3px] "+tone(r)}/>})}
      </div>
      <div className="flex gap-3 text-[11px] text-mute mt-2"><span><i className="inline-block size-2 rounded-sm bg-violet me-1"/>≥60%</span><span><i className="inline-block size-2 rounded-sm bg-amber me-1"/>40–59%</span><span><i className="inline-block size-2 rounded-sm bg-pink me-1"/>&lt;40%</span></div>
    </div>
  </section>);
}
