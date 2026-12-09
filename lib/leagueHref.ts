// رابط صفحة الدوري: نستعملو صفحة /league غير كي نعرفو الرياضة من رقم الماتش، وإلا فلتر الصفحة الرئيسية.
import {TEAM_SPORTS} from "@/lib/team";
export function leagueHref(id:string,slug?:string|null,fallbackName?:string):string{
  // id = "<sport>-<slug>:<eid>"؛ بعض الرياضات فيها "-" (rugby-league) فناخذو أطول رياضة تطابق البداية
  const head=id.split(":")[0];const sp=TEAM_SPORTS.filter(s=>head.startsWith(s+"-")).sort((a,b)=>b.length-a.length)[0];
  if(sp&&slug&&slug!=="all"&&/^[a-z0-9._-]+$/i.test(slug))return `/league/${sp}/${slug}`;
  const l=slug&&slug!=="all"?slug:fallbackName;
  return l?`/home?l=${encodeURIComponent(l)}`:"/home";
}
