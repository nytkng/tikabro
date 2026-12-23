// الصفحة الثابتة "/" (public/index.html): بلا Worker، بلا سكريبت مدمج (CSP)، بلا سر، والبوابة تبعث المسجّلين لـ /home.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const gate=readFileSync(new URL("../public/s/gate.js",import.meta.url),"utf8");
const today=readFileSync(new URL("../public/s/today.js",import.meta.url),"utf8");

test("static home: CSP بلا unsafe-inline للسكريبتات، وكل سكريبت ملف", ()=>{
  assert.match(html,/http-equiv="Content-Security-Policy"[^>]*script-src 'self';/);
  for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){assert.match(m[1],/src="\/s\//);assert.equal(m[2].trim(),"");}
  assert.ok(html.indexOf('src="/s/gate.js"')<html.indexOf("<body"),"البوابة لازم تكون في head قبل ما تتبان الصفحة");
});

test("static home: المفتاح العمومي برك، حتى سر", ()=>{
  for(const s of [html,gate,today]){assert.doesNotMatch(s,/service_role|sb_secret_|eyJhbGciOi/);}
  assert.match(today,/sb_publishable_/);assert.match(today,/rpc\/hadaf_today/);
});

function runGate(cookie:string,search:string){
  let to:string|null=null;
  vm.runInNewContext(gate,{document:{cookie},location:{search,replace:(u:string)=>{to=u}}});
  return to;
}
test("gate: زائر جديد يبقى في الصفحة الثابتة", ()=>{
  assert.equal(runGate("",""),null);assert.equal(runGate("hadaf_lang=fr",""),null);
  assert.equal(runGate("",`?s=basketball`),null); // فلتر الرياضة يتعامل معاه في الصفحة الثابتة
  assert.equal(runGate("hadaf_in=0",""),null);assert.equal(runGate("xhadaf_in=1",""),null);
});
test("gate: ما بقاش يحوّل (الأيام والدوريات في الصفحة الثابتة نيشان)", ()=>{
  for(const [c,q] of [["hadaf_in=1",""],["","?d=2026-12-10"],["","?s=football&l=alg.1"],["","?live=1"]])assert.equal(runGate(c,q),null);
});

test("static home: نظرة سريعة على الماتش بلا طلب جديد", ()=>{
  assert.match(html,/<dialog class="peek" id="peek"/);
  assert.match(today,/showModal\(\)/);assert.match(today,/e\.ctrlKey\|\|e\.metaKey/); // ctrl/cmd يفتح الصفحة الكاملة عادي
  assert.equal((today.match(/fetch\(SUPA\+"\/rest\/v1\/rpc\/"\+fn/g)||[]).length,1,"طلب بيانات واحد برك (hadaf_today ولا hadaf_day)");
  // طلب ثاني وحيد مسموح: الحصيلة المثبوتة (sql/056)، محفوظة 6 سوايع في الجهاز
  // طلب ثالث (V14-3): نهار فايت، غير اللي عندو اختيار بلا نتيجة (HB.due: مرة في الساعة، نهارين بالكثير)
  assert.equal((today.match(/fetch\(SUPA/g)||[]).length,3);assert.match(today,/HBX\.due\(DS,BS,Date\.now\(\)\)\.forEach\(function\(d\)\{BS\.c\[d\]=Date\.now\(\);bsSave\(\);/);assert.match(today,/fetch\(SUPA\+"\/rest\/v1\/rpc\/hadaf_trust"/);assert.match(today,/Date\.now\(\)-o\.t<6\*3600e3/)
});

test("static home: الخلاف يحتاج رأي الجمهور المختوم (sql/038)، وبلاه ما يبان والو", ()=>{
  assert.match(today,/m\.p&&m\.cr&&m\.cn>=3/);
  const sql=readFileSync(new URL("../sql/038_today_crowd.sql",import.meta.url),"utf8");
  assert.match(sql,/'cr', case when coalesce\(p\.crowd_n, 0\) >= 3/);assert.doesNotMatch(sql,/\b(delete|drop|truncate|insert|update)\b/i);
});

test("/go القديمة تحوّل لـ / بلا سكريبت مدمج", ()=>{
  const go=readFileSync(new URL("../public/go/index.html",import.meta.url),"utf8");
  assert.match(go,/http-equiv="refresh" content="0; url=\/"/);assert.match(go,/<script src="\/s\/go\.js"><\/script>/);
  for(const m of go.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))assert.equal(m[2].trim(),"");
});

test("static home: match link slug equals the static page slug (scripts/seo_pages.mjs)", async ()=>{
  const {slugify}=await import("../scripts/seo_pages.mjs");
  const src=today.match(/function slug\(x\)\{[^\n]+\}/)![0];
  const slug=new Function(src+";return slug")();
  for(const n of ["Atlético Madrid","Bodø/Glimt","Borussia Mönchengladbach","Paris Saint-Germain","Ümraniyespor","Ølstykke","  "])assert.equal(slug(n),slugify(n),n);
});
test("static home: days and leagues handled in the page, other days from hadaf_day", ()=>{
  assert.match(today,/hadaf_day/);assert.match(html,/id="days"/);assert.match(html,/id="lgs"/);
});

// بلا انترنت (idea 007): آخر جواب يتحفظ في الجهاز بلا لوغوهات وبحد، وعامل الخدمة يحفظ "/" والسكريبت
test("offline today: saved copy is capped, logo-free and guarded", ()=>{
  assert.match(today,/var CK="hadaf_today_v1",CMAX=(\d+)/);
  const cap=Number(today.match(/CMAX=(\d+)/)![1]);assert.ok(cap>0&&cap<=400000,"≤ 400k chars (localStorage ~5 MB)");
  const src=today.match(/function slim\(j\)\{[^\n]+\}/)![0];
  const slim=new Function(src+";return slim")();
  assert.deepEqual(slim([{h:"MCA",hl:"https://x/a.png",al:"https://x/b.png",ll:"https://x/l.png",p:[.5,.3,.2]}]),[{h:"MCA",p:[.5,.3,.2]}]);
  for(const f of ["function save(","function saved("]){const i=today.indexOf(f);assert.ok(i>0);assert.match(today.slice(i,i+260),/try\{[\s\S]*\}catch\(e\)/,f+" لازم try/catch");}
  assert.match(today,/live&&off\?/,"السكور المباشر يتخبّى بلا شبكة");
  assert.match(today,/addEventListener\("online"/);
});
test("offline today: service worker keeps / and /s/today.js", ()=>{
  const sw=readFileSync(new URL("../public/sw.js",import.meta.url),"utf8");
  assert.match(sw,/SHELL=\[[^\]]*"\/s\/today\.js"/);
  assert.match(sw,/u\.pathname==="\/"\?caches\.match\("\/"\)/,"/?s=… بلا شبكة يرجع لنسخة /");
  assert.doesNotMatch(sw,/c\.addAll\(SHELL\)/,"ملف واحد طاح ما يطيّحش الحفظ كامل");
  assert.match(today,/serviceWorker\.register\("\/sw\.js"\)/);
});

// عدد الناس ما يبانش للعموم تحت PUBLIC_MIN (طلب المالك 2026-12-10)، نفس الرقم في كل بلاصة
test("small user counts stay hidden (same PUBLIC_MIN everywhere)", async ()=>{
  const {PUBLIC_MIN,showCount}=await import("../lib/social.ts");
  assert.ok(PUBLIC_MIN>=30);assert.equal(showCount(PUBLIC_MIN-1),false);assert.equal(showCount(PUBLIC_MIN),true);assert.equal(showCount(null),false);
  const vote=readFileSync(new URL("../public/s/vote.js",import.meta.url),"utf8");
  for(const s of [vote,today])assert.match(s,new RegExp(`var PUBLIC_MIN=${PUBLIC_MIN};`));
  assert.match(vote,/if\(n>=PUBLIC_MIN\)\{var cnt=/);assert.match(today,/\+m\.cn>=PUBLIC_MIN\?/);
  const cv=readFileSync(new URL("../components/CrowdVsAI.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(cv,/\{n\?<>/,"العدد يمر بـ showCount");
});
test("live chip comes right after All (visible at 390 px)", ()=>{
  const i=today.indexOf("data-s=\"\">'+T.all"),j=today.indexOf("data-o=\"live\""),k=today.indexOf("ks.map(function(k){return '<button",i);
  assert.ok(i>0&&j>i&&k>j);
});

// المالك 2026-12-11: ماتشات بلا الشريط الأخضر/الأحمر قبل الختم (Celtics × Spurs). sql/052 يزيد q = آخر رأي تاع النموذج.
test("static home: before the seal, the bar uses the model's latest view (q), then the record estimate", ()=>{
  const src=today.match(/function est\(m\)\{[^\n]+\}/)![0];
  const prelim=()=>null;const est=new Function("prelim",src+";return est")(prelim);
  assert.deepEqual(est({q:[0.68,0,0.32]}),[0.68,0,0.32]);
  assert.equal(est({q:null}),null);assert.equal(est({q:[0,0,0]}),null);assert.equal(est({q:["x",1,2]}),null);
  assert.match(today,/sealed\?m\.p\.map\(function\(x\)\{return x==null\?0:\+x\}\):est\(m\)/);
  assert.equal((today.match(/:est\(m\)/g)||[]).length,4,"card, peek, compact row and the clearest list");
  assert.match(today,/soon:"Seals before kick-off"/,"never says 'Sealed' before it is");
  const sql=readFileSync(new URL("../sql/052_today_model_view.sql",import.meta.url),"utf8");
  assert.equal((sql.match(/'q', case when p\.match_id is null then/g)||[]).length,2,"q only when not sealed");
  assert.doesNotMatch(sql.replace(/--.*$/gm,""),/\b(delete|drop|truncate|insert|update)\b/i);
});
test("static home: refresh every minute is calm (no replayed entrance animation)", ()=>{
  assert.match(today,/\$\("#list"\)\.classList\.toggle\("calm",calm\)/);
  assert.match(html,/\.calm \.card\{animation:none\}/);
});

test("static home V13: tab bar, grouped leagues, live rail, match of the day, no floating CTA", ()=>{
  assert.match(html,/<nav class="tabs" id="tabs"/);
  assert.doesNotMatch(html,/class="cta"/,"the floating CTA covered content and looped to /");
  assert.match(today,/function groups\(l\)/);assert.match(today,/<details class="lgg"/);
  assert.match(today,/function rail\(lv\)/);assert.match(today,/function heroOf\(l\)/);
  // big leagues first, then leagues with live games, then size
  const rank=new Function("BIGL","var "+today.match(/function rank\(k\)\{[^\n]+\}/)![0].replace(/^function rank/,"rank=function")+";return rank")(["uefa.champions","eng.1"]);
  assert.equal(rank("eng.1"),1);assert.equal(rank("xyz"),99);
  // the live "with/against the AI" mark is provisional and only for a non-level score
  assert.match(today,/\+m\.sh===\+m\.sa\)return ""/);
  // the open/closed state is a per-viewer convenience, wrapped in try/catch
  assert.match(today,/try\{closed=JSON\.parse\(localStorage\.getItem\(CLS\)/);
  // the favourite is lime, the rest grey: away is no longer painted red ("red = live / wrong")
  assert.match(html,/\.ph,\.pd,\.pa\{background:#4A4D45\}/);
});

test("static home V13-2: the right/wrong board starts compact so matches show on the first screen", ()=>{
  const board=readFileSync(new URL("../public/s/board.js",import.meta.url),"utf8");
  assert.match(board,/var exp=false;/);
  assert.match(board,/if\(!exp\)\{el\.innerHTML=head\+big\+bar\+line\+/);
  assert.match(html,/\.sb\.mini\{/);
});

test("static home blueprint: gold sealed box says count out of 10 and links to verify, never accuracy or edge", ()=>{
  assert.match(today,/function sealBox\(m\)/);assert.match(today,/\/verify\?q=/);
  assert.doesNotMatch(today+html,/Edge:|\bROI\b|accuracy pick|Confidence:/);
});

test("static home blueprint v2: arena banner and trust strip use today's real counts only", ()=>{
  assert.match(html,/<section class="arena" id="arena">/);
  assert.match(today,/function arena\(\)/);
  assert.match(today,/sd=data\.filter\(function\(m\)\{return m\.p\}\)\.length/,"sealed count = rows with a sealed prediction");
  const board=readFileSync(new URL("../public/s/board.js",import.meta.url),"utf8");
  assert.match(board,/var spark=function\(\)/);assert.match(board,/m\.hit===true\|\|m\.hit===false/);
});

// V13-4 «تيرمينال» الكمبيوتر: كل التخطيط الجديد داخل ‎@media (min-width:1100px)، والتيليفون يبقى كيما هو
test("static home V13-4: desktop terminal lives inside one ≥1100px media block, hidden on mobile", ()=>{
  const css=html.match(/<style>([\s\S]*?)<\/style>/)![1];
  const i=css.indexOf("@media (min-width:1100px){");assert.ok(i>0,"desktop media block");
  // نلقاو آخر القوس تاع البلوك
  let d=0,j=css.indexOf("{",i);for(;j<css.length;j++){if(css[j]==="{")d++;else if(css[j]==="}"&&--d===0)break}
  const desk=css.slice(i,j+1),rest=css.slice(0,i)+css.slice(j+1);
  assert.match(rest,/\.dl,\.dr,\.dnav\{display:none\}/,"the new columns and header links are hidden on mobile");
  for(const sel of [".wrap{",".tabs{display:none}",".dl,.dr{","#chips,#lgs{display:none}",".dsq{",".tw button{"])assert.ok(desk.includes(sel),sel);
  for(const sel of [".tw ",".dsq",".dvf",".tlg"])assert.ok(!rest.includes(sel),sel+" only on desktop");
  assert.match(html,/<aside class="dl" id="tree"/);assert.match(html,/<input id="q" type="search"/);assert.match(html,/<div id="drsb"><\/div>/);
  assert.match(html,/<a class="pnl dvf" href="\/verify">/);assert.match(html,/<nav class="dnav" id="nav"/);
  // اللوحة تتنقل للعمود اليمين وترجع قبل الأيام في التيليفون
  assert.match(today,/matchMedia\("\(min-width:1100px\)"\)/);assert.match(today,/function place\(\)/);
  assert.match(today,/function tree\(\)/);assert.match(today,/\(e\.ctrlKey\|\|e\.metaKey\)&&!e\.altKey&&\(e\.key==="k"/);
  assert.equal((today.match(/fetch\(SUPA/g)||[]).length,3,"no new request: the tree and search reuse today's data (2nd = hadaf_trust, cached 6 h; 3rd = a past day, only for a fan with an unsettled pick)");
});
test("static home V13-4: search is accent- and Arabic-letter-insensitive and filters team/league", ()=>{
  const src=today.match(/function norm\(s\)\{[^\n]+\}/)![0];
  const norm=new Function(src+";return norm")();
  assert.equal(norm("Atlético Madrid"),norm("atletico madrid"));
  assert.equal(norm("Bodø/Glimt"),"bodo glimt");
  assert.equal(norm("الأهلي"),norm("الاهلي"));assert.equal(norm("إتحاد"),norm("اتحاد"));
  assert.equal(norm("مكّة"),norm("مكه"));assert.equal(norm("مصطفى"),norm("مصطفي"));
  assert.ok(norm("Real Madrid · LaLiga").includes(norm("real mad")));
  assert.match(today,/norm\(m\.h\+" "\+m\.a\+" "\+\(m\.l\|\|""\)/,"team names and league");
  for(const k of ["ar","fr","en"])assert.match(today,new RegExp(k+':\\{[^\\n]*?trH:"[^"]+",sq:"'));
});

// V17 (2026-12-23): المنصة = أول شاشة أول اختيار، خطوطنا محمّلة بصح، وحتى زر عايم يغطي الصفحة
test("static home V17: the stage only offers matches that can still be picked, 3 a day, and hides the AI until the fan picks", ()=>{
  assert.match(today,/HDX\.can\(m,now\)&&!HDX\.get\(DS,m\)&&\(m\.p\|\|est\(m\)\)/);
  assert.match(today,/var STMAX=3/);
  const src=today.match(/function stage\(m\)\{[\s\S]*?\n\/\/ رأس الصفحة/)![0];
  assert.match(src,/open=!!\(r&&p\.length\)/);
  assert.match(src,/\(open\?'<b dir="ltr">'\+v\+'%<\/b>':""\)/,"no percentage before the pick");
  assert.match(src,/m\.p\?LOCK\+esc\(T\.stSeal\):WAIT\+esc\(T\.stPre\)/,"sealed and early views are never confused");
  for(const v of ["m.l","n","nm[k]"])assert.ok(src.includes("esc("+v),v+" escaped");
});
test("static home V17: tomorrow's matches in today's list say so", ()=>{
  assert.match(today,/function dayTag\(iso\)/);assert.ok((today.match(/dayTag\(m\.k\)/g)||[]).length>=4);
});
test("static home V17: fonts are self-hosted, exist, licensed and cached; no fixed .cta left", ()=>{
  const files=[...html.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map(m=>m[1]);assert.equal(files.length,5);
  let size=0;for(const f of files)size+=readFileSync(new URL("../public"+f,import.meta.url)).length;
  assert.ok(size<180000,"fonts under 180 KB: "+size);
  assert.match(readFileSync(new URL("../public/fonts/OFL.txt",import.meta.url),"utf8"),/SIL OPEN FONT LICENSE/i);
  assert.match(readFileSync(new URL("../public/_headers",import.meta.url),"utf8"),/\/fonts\/\*/);
  assert.doesNotMatch(html,/\.cta\{/,"the old floating rule also caught .duel.cta and covered the page");
});
