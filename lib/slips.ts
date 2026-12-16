// قوائم توقعات محفوظة في الجهاز + تقييم كل اختيار من النتيجة.
export type SavedLeg={id:string;pick:string;odds?:string;h:string;a:string;lg:string;ko:string;p:[number,number,number];mk?:number[]};
export type SavedSlip={id:string;at:string;legs:SavedLeg[]};
import {goalProb} from "./markets";
export const SLIPS_KEY="hadaf_slips_v1";
export const loadSlips=():SavedSlip[]=>{try{return JSON.parse(localStorage.getItem(SLIPS_KEY)||"[]")}catch{return[]}};
export const saveSlips=(v:SavedSlip[])=>{try{localStorage.setItem(SLIPS_KEY,JSON.stringify(v.slice(-50)))}catch{}};
/** true = ربح، false = خسارة، null = مازال */
export function legResult(pick:string,sh:number,sa:number):boolean{
  const t=sh+sa;
  switch(pick){
    case "1":return sh>sa; case "X":return sh===sa; case "2":return sa>sh;
    case "1X":return sh>=sa; case "X2":return sa>=sh; case "12":return sh!==sa;
    case "GG":return sh>0&&sa>0; case "NG":return sh===0||sa===0;
    case "O2.5":return t>2.5; case "U2.5":return t<2.5;
    case "O1.5":return t>1.5; case "U1.5":return t<1.5;
    case "O3.5":return t>3.5; case "U3.5":return t<3.5;
    case "H+":return sh>0; case "A+":return sa>0;
  }
  return false;
}
export const market=(p:string)=>["1","X","2"].includes(p)?"1X2":["1X","X2","12"].includes(p)?"DC":["GG","NG"].includes(p)?"GG":["H+","A+"].includes(p)?"TS":"OU";
/** اختيار الذكاء الاصطناعي في نفس السوق */
export function aiPick(l:SavedLeg):string{
  const[h,d,a]=l.p;const m=market(l.pick);
  if(m==="1X2")return h>=d&&h>=a?"1":a>=d?"2":"X";
  if(m==="DC")return h+d>=a+d?"1X":"X2";
  if(m==="GG")return (l.mk?.[0]??0.5)>=0.5?"GG":"NG";
  if(m==="TS")return l.pick;
  const line=l.pick.slice(1);const po=goalProb(l.mk,"O"+line);
  return (po??0.5)>=0.5?"O"+line:"U"+line;
}
