// توقعاتي: تقدير الـ AI لكل اختيار والفرصة باش يصحّو الكل، حسب احتمالات HADAF. بلا أسعار ولا مراهنة.
export const revalidate=300;
import {dayFast} from "@/lib/feed";
import {memo} from "@/lib/memo";
import {db} from "@/lib/db";
import {getLang} from "@/lib/lang";
import SlipBuilder,{type SlipMatch} from "@/components/SlipBuilder";
import type {Lang} from "@/lib/i18n";
import type {Sport} from "@/lib/types";

const TITLE:Record<string,string>={ar:"توقعاتي",fr:"Mes pronos",en:"My picks"};
export async function generateMetadata(){const l=await getLang();return {title:TITLE[l]||TITLE.ar}}
const ymd=(d:number)=>new Date(Date.now()+3600e3+d*864e5).toISOString().slice(0,10);

export default async function Slip(){
  const lang=await getLang() as Lang;
  const sports:Sport[]=["football","basketball","hockey","handball","volleyball"];
  const jobs=[0,1].flatMap(d=>sports.map(s=>memo(`day:${ymd(d)}:${s}`,45e3,()=>dayFast(ymd(d),s)).catch(()=>null)));
  const res=await Promise.all(jobs);
  const now=Date.now()+10*60e3;
  const list:SlipMatch[]=[];
  for(const r of res)for(const m of r?.list||[]){
    if(m.state!=="pre"||!m.probs||Date.parse(m.kickoff)<now)continue;
    list.push({id:m.id,sp:m.sport,h:m.home,a:m.away,lg:m.league,ko:m.kickoff,p:[m.probs.h,m.probs.d,m.probs.a]});
  }
  list.sort((x,y)=>x.ko.localeCompare(y.ko));
  // أسواق مختومة (الجوج يسجلو / فوق 2.5) من prediction_markets
  const top=list.slice(0,600);const eids=top.map(m=>m.id.split(":")[1]).filter(x=>/^\d{3,12}$/.test(x||""));
  const mk=new Map<string,number[]>();
  for(let i=0;i<eids.length;i+=300){const part=eids.slice(i,i+300);
    const r=await memo(`mk:${part[0]}:${part.length}`,120e3,()=>{type R={match_id:string;p_btts:number;p_over25:number;lam_h?:number|null;lam_a?:number|null}[];const q=`prediction_markets?match_id=in.(${part.join(",")})&select=match_id,p_btts,p_over25`;
      return db<R>(q+",lam_h,lam_a").catch(()=>db<R>(q))}).catch(()=>null);
    for(const x of r||[])mk.set(x.match_id,x.lam_h&&x.lam_a?[x.p_btts,x.p_over25,x.lam_h,x.lam_a]:[x.p_btts,x.p_over25]);}
  for(const m of top){if(m.sp!=="football")continue;const x=mk.get(m.id.split(":")[1]);if(x)m.mk=x}
  return <div className="max-w-[900px] mx-auto">
    <h1 className="font-display text-[34px] sm:text-[44px] leading-none text-white mb-3">{TITLE[lang]||TITLE.ar}</h1>
    <SlipBuilder matches={top} lang={lang}/>
  </div>;
}
