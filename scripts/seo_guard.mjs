// حارس البحث (V18): كل نهار يقرا الموقع الحي كيما يقراه Google ويقول واش كاين غلط. يقرا برك، ما يبدّل والو.
// صفحة في الـ sitemap لازم: 200، بلا noindex، canonical = رابطها، عنوان واحد ما يتكررش، وصف، h1، و hreflang لسبع لغات.
// الاستعمال: node scripts/seo_guard.mjs > report.md   (يخرج 1 كي يلقى عطب)
export const BUDGET=4000,SAMPLE=28;
const get=(re,h)=>(h.match(re)||[])[1]||"";
const un=s=>s.replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"');
export const locs=x=>[...String(x||"").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>un(m[1]));
// عيّنة موزعة على طول القائمة، نفسها لنفس النهار (باش «عطب» يتعاود نلقاوه)
export function sample(list,n,seed=0){if(list.length<=n)return [...list];const step=list.length/n,o=seed%Math.max(1,Math.floor(step)),out=[];for(let i=0;i<n;i++)out.push(list[Math.min(list.length-1,Math.floor(i*step)+o)]);return [...new Set(out)]}
export function audit(url,status,html,{stat=true}={}){
  const e=[];if(status!==200)return {url,e:["HTTP "+status],title:""};
  const title=un(get(/<title>([^<]*)<\/title>/i,html)),canon=un(get(/<link rel="canonical" href="([^"]+)"/i,html)),desc=get(/<meta name="description" content="([^"]*)"/i,html);
  if(/<meta name="robots" content="[^"]*noindex/i.test(html))e.push("in the sitemap but noindex");
  if(!title)e.push("no title");
  if(!desc)e.push("no description");
  if(!/<h1[\s>]/i.test(html))e.push("no h1");
  if(!canon)e.push("no canonical");else if(canon.replace(/\/$/,"")!==url.replace(/\/$/,""))e.push("canonical points to "+canon);
  if(stat&&(html.match(/hreflang="(?:en|fr|ar|es|pt|tr|id)" href=/g)||[]).length<7)e.push("missing hreflang");
  return {url,e,title}}
export function summarize(res,total){
  const by={},bad=res.filter(r=>r.e.length);for(const r of res)if(r.title)(by[r.title]??=[]).push(r.url);
  const dup=Object.entries(by).filter(([,u])=>u.length>1),iss=[];
  if(total===0)iss.push("the page sitemap is empty: the last build had no data");
  if(total>BUDGET)iss.push(`${total} URLs in the page sitemap, over the ${BUDGET} budget: the quality gate is too open`);
  return {bad,dup,iss,ok:!bad.length&&!dup.length&&!iss.length}}
export function md(s,res,total,day){return [`# SEO guard ${day}`,"",s.ok?"All good.":"**Needs a fix.**","",`- page sitemap: ${total} URLs (budget ${BUDGET})`,`- pages read today: ${res.length}, with a problem: ${s.bad.length}`,`- repeated titles: ${s.dup.length}`,"",
  ...s.iss.map(x=>"- ⚠️ "+x),...s.bad.map(r=>`- ⚠️ ${r.url}: ${r.e.join(", ")}`),...s.dup.map(([t,u])=>`- ⚠️ same title "${t.replace(/[\[\]<>`|]/g," ")}" on ${u.join(" and ")}`),"","_Written by `scripts/seo_guard.mjs`. The daily builder fixes what is listed here first._",""].join("\n")}

if(import.meta.url===`file://${process.argv[1]}`){
  const B="https://tikabro.thenytkng.workers.dev",f=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{redirect:"manual",headers:{"user-agent":"hadaf-seo-guard"},signal:AbortSignal.timeout(20000)});if(r.status<500||i===2)return {s:r.status,h:await r.text()}}catch(e){if(i===2)return {s:0,h:""}}await new Promise(r=>setTimeout(r,3000))}};
  const M=await f(B+"/sitemap-m.xml"),S=await f(B+"/sitemap.xml"),R=await f(B+"/robots.txt"),m=locs(M.h),x=locs(S.h),seed=Math.floor(Date.now()/864e5),res=[];
  for(const u of sample(m,SAMPLE,seed)){const r=await f(u);res.push(audit(u,r.s,r.h))}
  for(const u of [B+"/",...sample(x.filter(u=>u!==B+"/"),6,seed)]){const r=await f(u);res.push(audit(u,r.s,r.h,{stat:false}))}
  const s=summarize(res,m.length);
  if(M.s!==200)s.iss.push("sitemap-m.xml HTTP "+M.s);if(S.s!==200)s.iss.push("sitemap.xml HTTP "+S.s);if(!/sitemap-m\.xml/.test(R.h))s.iss.push("robots.txt does not list sitemap-m.xml");
  if(s.iss.length)s.ok=false;
  console.log(md(s,res,m.length,new Date().toISOString().slice(0,10)));process.exitCode=s.ok?0:1}
