// IndexNow: نختارو غير الروابط اللي تبدلت (جديدة ولا تبدّل محتواها) بدل ما نعاودو نبعثو 10,000 رابط كل 3 سوايع.
// القاعدة تاع IndexNow: "ابعث الروابط اللي تزادت ولا تبدلت". اللي ما تبدلش ما نبعثوهش (ما نتعاقبوش بـ 429).
// المدخل: sitemap-m.xml (صفحات الماتشات الثابتة، فيها <lastmod>) و sitemap.xml (صفحات Next، صغيرة).
// المخرج: سطر لكل رابط، الأجدد أولا، بلا تكرار، وما يفوتش الحد 10,000 (مع /go/).
// قبل: `head -10000` مع `pipefail` طيّح الـ workflow (SIGPIPE, exit 141) نهار فاتو الروابط 10,000.
// تجربة: node scripts/indexnow_pick.mjs m.xml s.xml HOST > urls.txt
import {readFileSync,existsSync} from "node:fs";

export const LIMIT=10000,WINDOW_H=24;

// <url>…</url> → {loc, lm(ms|null)}. نقراو بلا مكتبة: الـ sitemap تاعنا نحن اللي نكتبوه
export function parse(xml){
  const out=[];
  for(const b of String(xml||"").split("<url>").slice(1)){
    const loc=(b.match(/<loc>([^<]+)<\/loc>/)||[])[1];if(!loc)continue;
    const lmS=(b.match(/<lastmod>([^<]+)<\/lastmod>/)||[])[1],lm=lmS?Date.parse(lmS):NaN;
    out.push({loc:loc.trim().replace(/&amp;/g,"&"),lm:Number.isFinite(lm)?lm:null})}
  return out}

// m: صفحات الماتشات، s: صفحات Next. رابط بلا lastmod = ما نعرفوش وقتاش تبدل → نبعثوه (كيما قبل)
export function pick(mXml,sXml,host,{now=Date.now(),windowH=WINDOW_H,limit=LIMIT}={}){
  const base=`https://${host}/`,cut=now-windowH*3600e3,seen=new Set(),out=[];
  const fresh=e=>e.lm==null||e.lm>=cut;
  const m=parse(mXml).filter(fresh).sort((a,b)=>(b.lm??now)-(a.lm??now));
  const s=parse(sXml).filter(fresh);
  const go=base+"go/";
  for(const e of [...m,...s]){
    if(out.length>=limit-1)break;            // نخليو بلاصة لـ /go/
    if(!e.loc.startsWith(base)||e.loc===go||seen.has(e.loc))continue;
    seen.add(e.loc);out.push(e.loc)}
  out.push(go);
  return out}

if(import.meta.url===`file://${process.argv[1]}`){
  const [mf,sf,host]=process.argv.slice(2);
  if(!host){console.error("usage: indexnow_pick.mjs m.xml s.xml HOST");process.exit(2)}
  const rd=f=>f&&existsSync(f)?readFileSync(f,"utf8"):"";
  const u=pick(rd(mf),rd(sf),host);
  process.stdout.write(u.join("\n")+"\n");
  console.error(`[indexnow] ${u.length} changed URLs (window ${WINDOW_H} h, limit ${LIMIT})`)}
