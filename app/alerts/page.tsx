// تنبيهاتي: اختار الفرق، ويجيك إشعار كي يكون توقع الذكاء الاصطناعي قوي لصالحها. على الجهاز، بلا حساب.
export const revalidate=600;
import {getDay} from "@/lib/day";
import {getLang} from "@/lib/lang";
import {TOP_LEAGUES} from "@/lib/seo";
import TeamPicker,{type PickTeam} from "@/components/TeamPicker";
import type {Lang} from "@/lib/i18n";

const TITLE:Record<Lang,string>={ar:"تنبيهاتي",fr:"Mes alertes",en:"My alerts"} as Record<Lang,string>;
export async function generateMetadata(){const l=await getLang();return {title:TITLE[l]||TITLE.ar}}

const ymd=(d:number)=>{const x=new Date(Date.now()+3600e3+d*864e5);return x.toISOString().slice(0,10)};

export default async function Alerts(){
  const lang=await getLang();
  const days=await Promise.all([0,1,2].map(d=>getDay(ymd(d)).catch(()=>null)));
  const top=new Map(TOP_LEAGUES.map(([,s],i)=>[s,i]));
  const map=new Map<string,PickTeam&{rank:number}>();
  for(const m of days.flat()){if(!m)continue;
    const rank=top.get(m.slug||"")??99;
    for(const [name,logo] of [[m.home,m.homeLogo],[m.away,m.awayLogo]] as [string,string|null|undefined][]){
      const cur=map.get(name);
      if(cur){cur.n++;cur.rank=Math.min(cur.rank,rank);if(!cur.logo&&logo)cur.logo=logo}
      else map.set(name,{name,logo:logo??null,league:m.league||"",n:1,rank});
    }}
  const teams=[...map.values()].sort((a,b)=>a.rank-b.rank||b.n-a.n||a.name.localeCompare(b.name)).slice(0,400).map(({rank,...t})=>t);
  return <div className="max-w-[1100px] mx-auto">
    <h1 className="font-display text-[34px] sm:text-[44px] leading-none text-white mb-3">{TITLE[lang]||TITLE.ar}</h1>
    <TeamPicker teams={teams} lang={lang}/>
  </div>;
}
