// تشكيل عربي بسيط لـ satori (صور المشاركة): يحوّل الحروف لأشكالها (أول/وسط/آخر/معزول)
// ويقلب الترتيب للعرض من اليمين لليسار. الأرقام واللاتيني يبقاو كيما هوما.
const R=(s:number)=>[s,s+1,0,0],Dl=(s:number)=>[s,s+1,s+2,s+3];
const T:Record<number,number[]>={0x621:[0xFE80,0,0,0],0x622:R(0xFE81),0x623:R(0xFE83),0x624:R(0xFE85),0x625:R(0xFE87),0x626:Dl(0xFE89),0x627:R(0xFE8D),0x628:Dl(0xFE8F),0x629:R(0xFE93),0x62A:Dl(0xFE95),0x62B:Dl(0xFE99),0x62C:Dl(0xFE9D),0x62D:Dl(0xFEA1),0x62E:Dl(0xFEA5),0x62F:R(0xFEA9),0x630:R(0xFEAB),0x631:R(0xFEAD),0x632:R(0xFEAF),0x633:Dl(0xFEB1),0x634:Dl(0xFEB5),0x635:Dl(0xFEB9),0x636:Dl(0xFEBD),0x637:Dl(0xFEC1),0x638:Dl(0xFEC5),0x639:Dl(0xFEC9),0x63A:Dl(0xFECD),0x641:Dl(0xFED1),0x642:Dl(0xFED5),0x643:Dl(0xFED9),0x644:Dl(0xFEDD),0x645:Dl(0xFEE1),0x646:Dl(0xFEE5),0x647:Dl(0xFEE9),0x648:R(0xFEED),0x649:R(0xFEEF),0x64A:Dl(0xFEF1),0x67E:Dl(0xFB56),0x686:Dl(0xFB7A),0x6A4:Dl(0xFB6A),0x6AF:Dl(0xFB92)};
const LA:Record<number,number>={0x622:0xFEF5,0x623:0xFEF7,0x625:0xFEF9,0x627:0xFEFB};
const TAT=0x640;
const dual=(c:number)=>c===TAT||!!(T[c]&&T[c][2]);
const joins=(c:number)=>c===TAT||!!(T[c]&&T[c][1]);
export const hasAr=(s:string)=>/[؀-ۿ]/.test(s);

function shapeWord(w:string):string{
  const c=[...w.replace(/[ً-ْٰ]/g,"")].map(x=>x.codePointAt(0)!);
  const out:number[]=[];
  for(let i=0;i<c.length;i++){
    const x=c[i],prev=i>0&&dual(c[i-1]);
    if(x===0x644&&LA[c[i+1]]){out.push(LA[c[i+1]]+(prev?1:0));i++;continue;}
    const t=T[x];if(!t){out.push(x);continue;}
    const next=!!t[2]&&i+1<c.length&&joins(c[i+1]);
    const k=prev&&next?3:prev?1:next?2:0;
    out.push(t[k]||t[prev?1:0]||t[0]);
  }
  return String.fromCodePoint(...out.reverse());
}

// سطر بالعربية → سلسلة جاهزة للعرض LTR. الكلمات اللاتينية/الأرقام المتتالية تبقى بنفس ترتيبها.
export function arLine(s:string):string{
  if(!hasAr(s))return s;
  const words=s.trim().split(/\s+/);
  const runs:string[][]=[];
  for(const w of words){
    const ltr=!hasAr(w);const last=runs[runs.length-1];
    if(ltr&&last&&!hasAr(last[0]))last.push(w);else runs.push([w]);
  }
  return runs.reverse().map(r=>hasAr(r[0])?shapeWord(r[0]):r.join(" ")).join(" ");
}
