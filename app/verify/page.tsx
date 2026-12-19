// صفحة التحقق: السلسلة المشفّرة للتوقعات + الجذور اليومية المختومة في OpenTimestamps
// V12 1.5 (audit #25): خانة بحث ظاهرة فوق، بطاقة "دليل هذا الماتش" بكلام الناس (الفرق، الاختيار، العدد من 10، قبل البداية بقداش، النتيجة الرسمية)،
// والتفاصيل التقنية (payload والبصمات) في <details>. رقم السلسلة ورقم الماتش في خانات منفصلة (كانو ملصوقين "#52649002557737").
export const dynamic="force-dynamic";
import {db} from "@/lib/db";
import {getLang} from "@/lib/lang";
import {t,dirOf} from "@/lib/i18n";
import {leagueName} from "@/lib/leagueName";
import {parsePayload,lookupFilter,proofLines,showLeague,type Lang,type Settle} from "@/lib/proof";
import Recompute from "@/components/ledger/Recompute";
export async function generateMetadata(){return {title:t(await getLang(),"vf.title")}}
type L={seq:number;match_id:string;payload:string;entry_hash:string;prev_hash:string;created_at:string};
type D={day:string;last_seq:number|null;root_hash:string|null;ots_proof:string|null};

const V={
  ar:{find:"لقى الدليل تاع ماتش",hint:"حط رقم الماتش (من رابطو) ولا البصمة. كل ماتش فيه زر «تحقّق» يجيبك هنا مباشرة.",card:"دليل هذا الماتش",
    tech:"التفاصيل التقنية (للي يحب يتحقق بيدّو)",seq:"الرقم في السلسلة",mid:"رقم الماتش",model:"النموذج",vs:"ضد"},
  fr:{find:"Trouver la preuve d'un match",hint:"Colle l'ID du match (dans son lien) ou l'empreinte. Chaque match a un bouton « Vérifier » qui mène ici.",card:"La preuve de ce match",
    tech:"Détails techniques (pour vérifier toi-même)",seq:"Rang dans la chaîne",mid:"ID du match",model:"Modèle",vs:"contre"},
  en:{find:"Find a match's proof",hint:"Paste the match ID (from its link) or the hash. Every match has a 'Verify' button that brings you here.",card:"Proof for this match",
    tech:"Technical details (check it yourself)",seq:"Position in the chain",mid:"Match ID",model:"Model",vs:"vs"},
};
const tone={hit:"text-[#C6F432]",miss:"text-loss",void:"text-mute",waiting:"text-mute",upcoming:"text-mute"};

export default async function Verify({searchParams}:{searchParams:Promise<{q?:string}>}){
  const l=await getLang();const {q:raw}=await searchParams;const q=(raw||"").trim().slice(0,120);
  const lang:Lang=l==="ar"||l==="fr"?l:"en";const v=V[lang];
  let e:L|null=null;let st:Settle=null;
  const f=lookupFilter(q);
  if(f){
    e=(await db<L[]>(`ledger_entries?${f}&select=seq,match_id,payload,entry_hash,prev_hash,created_at&limit=1`))?.[0]??null;
    // النتيجة من التسوية الرسمية برك (نفس قاعدة بطاقة الماتش، V13-5)
    if(e)st=(await db<NonNullable<Settle>[]>(`predictions?match_id=eq.${encodeURIComponent(e.match_id)}&select=hit,settled_at,void&limit=1`))?.[0]??null;
  }
  const roots=(await db<D[]>("daily_roots?select=day,last_seq,root_hash,ots_proof&order=day.desc&limit=30"))||[];
  const recent=(await db<L[]>("ledger_entries?select=seq,match_id,payload,entry_hash,created_at&order=seq.desc&limit=5"))||[];
  // تدقيق علني: من قاعدة البيانات مباشرة (view seal_audit، sql/030)
  const audit=(await db<{sealed_total:number;before_kickoff:number;after_kickoff:number;median_minutes_before:number;min_minutes_before:number}[]>("seal_audit?select=*"))?.[0]??null;
  const AU={ar:["توقعات مختومة","قبل البداية","بعد البداية","متوسط الدقايق قبل الماتش","أقرب ختم (دقيقة)","الأرقام مباشرة من قاعدة البيانات. أي توقع بعد (البداية − 5 دقايق) ترفضو قاعدة البيانات نفسها."],
    fr:["Pronostics scellés","Avant le coup d'envoi","Après le coup d'envoi","Minutes médianes avant","Scellé le plus tardif (min)","Chiffres en direct de la base. Tout pronostic après (coup d'envoi − 5 min) est refusé par la base elle-même."],
    en:["Sealed forecasts","Before kick-off","After kick-off","Median minutes before","Latest seal (min before)","Live from the database. Any forecast later than kick-off minus 5 minutes is refused by the database itself."]}[lang];
  const pr=e?parsePayload(e.payload):null;
  const pl=pr?proofLines(lang,pr,st):null;
  const box="rounded-xl border border-white/10 p-4 space-y-2";
  return <main dir={dirOf(l)} className="mx-auto max-w-3xl p-4 space-y-6">
    <h1 className="text-2xl font-bold">{t(l,"ledger.title")}</h1>
    <form className="panel p-4 space-y-2" role="search">
      <label htmlFor="vq" className="block font-bold">{v.find}</label>
      <div className="flex gap-2">
        <input id="vq" name="q" type="search" defaultValue={q} dir="ltr" inputMode="search" autoComplete="off" maxLength={120} placeholder={t(l,"ledger.ph")} className="min-w-0 flex-1 min-h-[44px] rounded-xl bg-s3 border border-white/15 px-3 text-base"/>
        <button className="cta min-h-[44px] rounded-xl px-4 font-bold">{t(l,"ledger.go")}</button>
      </div>
      <p className="text-xs text-mute leading-5">{v.hint}</p>
    </form>
    {q&&!e&&<p className="opacity-70">{t(l,"ledger.none")}</p>}
    {e&&<section aria-label={v.card} className="ticket-gold panel p-4 space-y-3" data-proof>
      <div className="text-xs text-mute">{v.card}{pr&&showLeague(pr.league)?<> · {leagueName(pr.league)}</>:null}</div>
      {pr?<>
        <h2 className="text-lg font-bold leading-7">{pr.home} <span className="text-mute font-normal">{v.vs}</span> {pr.away}</h2>
        {pl!.head&&<p className="font-bold text-[#FFC857]">🔒 {pl!.head}</p>}
        {pl!.who&&<div className="rounded-xl bg-s3 p-3">
          <div className="text-xs text-mute">{pl!.pickLabel}</div>
          <div className="text-xl font-bold mt-1">{pl!.who} {pl!.pct!=null&&<bdi dir="ltr" className="text-[#FFC857]">{pl!.pct}%</bdi>}</div>
          {pl!.count&&<p className="text-sm mt-1 leading-6">{pl!.count}</p>}
        </div>}
        <p className={"font-bold "+tone[pl!.state]}>{pl!.result}</p>
      </>:<p className="text-sm">{e.match_id}</p>}
      <Recompute prev={e.prev_hash} payload={e.payload} hash={e.entry_hash} labels={{calc:t(l,"ledger.calc"),ok:t(l,"ledger.ok"),bad:t(l,"ledger.bad")}}/>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-s3 p-2"><dt className="text-xs text-mute">{v.seq}</dt><dd className="font-bold tabular-nums"><bdi dir="ltr">#{e.seq}</bdi></dd></div>
        <div className="rounded-lg bg-s3 p-2"><dt className="text-xs text-mute">{v.mid}</dt><dd className="font-bold tabular-nums break-all"><bdi dir="ltr">{e.match_id}</bdi></dd></div>
      </dl>
      <details className="text-xs">
        <summary className="cursor-pointer min-h-[44px] flex items-center text-mute">{v.tech}</summary>
        <div className="space-y-2 pt-1">
          {pr&&<div className="opacity-70">{v.model}: <bdi dir="ltr">{pr.model}</bdi></div>}
          <div className="opacity-70">payload</div><code dir="ltr" className="block break-all">{e.payload}</code>
          <div className="opacity-70">prev_hash</div><code dir="ltr" className="block break-all">{e.prev_hash}</code>
          <div className="opacity-70">entry_hash</div><code dir="ltr" className="block break-all">{e.entry_hash}</code>
          <div className="opacity-70">created_at: <span dir="ltr">{e.created_at}</span></div>
          <code dir="ltr" className="block opacity-70">entry_hash = sha256(prev_hash + "|" + payload)</code>
          <a className="underline inline-flex min-h-[44px] items-center" href={`/verify?q=${e.prev_hash}`}>{t(l,"ledger.prev")}</a>
        </div>
      </details>
    </section>}
    {audit&&<section aria-label={AU[0]} className="panel p-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[[AU[0],audit.sealed_total,""],[AU[1],audit.before_kickoff,"text-[#C6F432]"],[AU[2],audit.after_kickoff,audit.after_kickoff===0?"text-[#C6F432]":"text-loss"],[AU[3],audit.median_minutes_before,""]].map(([k,val,c])=>
        <div key={String(k)} className="rounded-2xl bg-s3 p-3"><span className="block text-xs text-mute">{k}</span><b className={"block font-display text-3xl tabular-nums mt-1 "+c}><bdi dir="ltr">{Number(val).toLocaleString("en-US")}</bdi></b></div>)}</div>
      <p className="text-xs text-mute mt-3 leading-6">{AU[5]} · {AU[4]}: <bdi dir="ltr">{audit.min_minutes_before}</bdi></p>
    </section>}
    {recent.length>0&&<section className={box}>
      <h2 className="font-bold">{t(l,"ledger.recent")}</h2>
      <ul className="space-y-1">{recent.map(r=>{const p=parsePayload(r.payload);return <li key={r.seq}>
        <a href={`/verify?q=${encodeURIComponent(r.match_id)}`} className="flex items-center gap-2 min-h-[44px] rounded-lg px-2 hover:bg-white/5 text-sm">
          <span className="shrink-0 rounded-md bg-s3 px-1.5 py-0.5 text-xs tabular-nums text-mute"><bdi dir="ltr">#{r.seq}</bdi></span>
          <span className="min-w-0 flex-1 truncate">{p?<>{p.home} <span className="text-mute">{v.vs}</span> {p.away}</>:<bdi dir="ltr">{r.match_id}</bdi>}</span>
          <code dir="ltr" className="shrink-0 text-[11px] text-mute">{r.entry_hash.slice(0,8)}…</code>
        </a></li>})}</ul>
    </section>}
    <section className={box}>
      <p>{t(l,"ledger.p1")}</p><p>{t(l,"ledger.p2")}</p><p>{t(l,"ledger.p3")}</p>
      <code dir="ltr" className="block text-xs opacity-70">entry_hash = sha256(prev_hash + "|" + payload)</code>
    </section>
    <section className={box}>
      <h2 className="font-bold">{t(l,"ledger.roots")}</h2>
      <p className="text-sm">{t(l,"ledger.ots")} <a className="underline" href="https://opentimestamps.org" target="_blank" rel="noreferrer">opentimestamps.org</a></p>
      {roots.length===0&&<p className="opacity-70 text-sm">{t(l,"ledger.noroots")}</p>}
      {roots.map(r=><div key={r.day} className="text-xs flex flex-wrap gap-2 items-center" dir="ltr">
        <b>{r.day}</b><span>#{r.last_seq}</span><code className="break-all">{r.root_hash}</code>
        {r.ots_proof?<><a className="underline" href={`/api/verify/ots/${r.day}?txt=1`}>.txt</a><a className="underline" href={`/api/verify/ots/${r.day}`}>.ots</a></>:<span className="opacity-60">{t(l,"ledger.pending")}</span>}
      </div>)}
    </section>
    {/* فكرة 022: سجلات اللاعبين (CSV ذهبي) عندها التحقق تاعها */}
    <a href="/verify/record" className="panel flex items-center justify-between gap-3 p-4 min-h-[56px]">
      <span className="font-bold">📄 {{ar:"عندك ملف سجل لاعب؟ تحقّق منو",fr:"Un bilan de joueur en CSV ? Vérifie-le",en:"Got a player's record file? Check it"}[lang]}</span>
      <span aria-hidden className="text-mute">{lang==="ar"?"←":"→"}</span>
    </a>
  </main>;
}
