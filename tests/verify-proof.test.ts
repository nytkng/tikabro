// /verify (V12 1.5, audit #25): بطاقة الدليل بكلام الناس، رقم واحد من السطر المختوم، النتيجة من التسوية الرسمية برك.
// + audit #22: حرف الشعار الاحتياطي ما يبقاش نص يتلصق في اسم الفريق. + ui390 يحسب صفوف الصفحة الجديدة.
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {parsePayload,lookupFilter,minutesBefore,resultState,proofLines,duration,showLeague}=await import("../lib/proof.ts");
const strip=(s:string)=>s.replace(/[\u2066-\u2069]/g,"");
// سطر حقيقي من ledger_entries (seq 5501، 2026-12-17)
const NHL="401892945|nhl|2026-12-17T03:00:00.000Z|Vegas Golden Knights|San Jose Sharks|0.621|0|0.379|home|v3|2026-12-17T02:15:00.272Z";
const FOOT="401925387|ind.1|2026-12-10T14:00:00.000Z|Chennaiyin|Inter Kashi|0.48|0.27|0.25|home|v3-cal-mkt|2026-12-10T13:58:00.000Z";
const BEFORE=Date.parse("2026-12-17T02:30:00Z"),AFTER=Date.parse("2026-12-17T06:00:00Z");

test("parses the canonical sealed line (two-way and three-way)", ()=>{
  const p=parsePayload(NHL)!;
  assert.equal(p.matchId,"401892945");assert.equal(p.home,"Vegas Golden Knights");assert.equal(p.away,"San Jose Sharks");
  assert.deepEqual(p.p,[0.621,0,0.379]);assert.equal(p.pick,"home");assert.equal(p.twoWay,true);assert.equal(p.model,"v3");
  const f=parsePayload(FOOT)!;assert.equal(f.twoWay,false);assert.equal(f.pick,"home");
  assert.equal(minutesBefore(p),45);assert.equal(minutesBefore(f),2);
});

test("rejects broken lines instead of showing wrong numbers", ()=>{
  assert.equal(parsePayload(""),null);
  assert.equal(parsePayload("a|b|c"),null);
  assert.equal(parsePayload(NHL.replace("0.621","62.1")),null); // ماشي احتمال
  assert.equal(parsePayload(NHL.replace("0.379","x")),null);
  assert.equal(parsePayload(NHL+"|extra"),null);
  assert.equal(parsePayload(NHL.replace("|home|","|maybe|"))!.pick,null);
});

test("lookup accepts a hash, a bare id, and the match-page id with its sport:league prefix", ()=>{
  const h="c93bce".padEnd(64,"0");
  assert.equal(lookupFilter(h.toUpperCase()),"entry_hash=eq."+h);
  assert.equal(lookupFilter("401925387"),"match_id=eq.401925387");
  assert.equal(lookupFilter(" soccer-ind.1:401925387 "),"match_id=eq.401925387");
  assert.equal(lookupFilter(""),null);
  assert.equal(lookupFilter("x&select=*"),null); // ما يدخلش حتى حرف PostgREST
  assert.equal(lookupFilter("a b"),null);
  assert.equal(lookupFilter("9".repeat(200)),null);
});

test("result comes only from the official settlement", ()=>{
  const p=parsePayload(NHL)!;
  assert.equal(resultState(p,null,BEFORE),"upcoming");
  assert.equal(resultState(p,null,AFTER),"waiting");
  assert.equal(resultState(p,{hit:null,settled_at:null,void:false},AFTER),"waiting");
  assert.equal(resultState(p,{hit:true,settled_at:"2026-12-17T05:40:00Z",void:false},AFTER),"hit");
  assert.equal(resultState(p,{hit:false,settled_at:"2026-12-17T05:40:00Z",void:false},AFTER),"miss");
  assert.equal(resultState(p,{hit:true,settled_at:"2026-12-17T05:40:00Z",void:true},AFTER),"void");
});

test("plain-language lines: sealed %, count out of 10 first, the other side always written", ()=>{
  const p=parsePayload(NHL)!;
  const ar=proofLines("ar",p,null,BEFORE);
  assert.equal(ar.who,"Vegas Golden Knights");assert.equal(ar.pct,62);
  assert.match(strip(ar.head),/قبل البداية بـ 45 دقيقة/);
  assert.match(strip(ar.count),/62% = تقريباً 6 من 10 .* و4 من 10 لا/);
  const en=proofLines("en",p,{hit:false,settled_at:"x",void:false},AFTER);
  assert.match(strip(en.count),/62% ≈ 6 in 10 .*4 in 10 don't/);assert.equal(en.result,"✗ Wrong");
  const fr=proofLines("fr",parsePayload(FOOT)!,null,AFTER);
  assert.match(strip(fr.head),/scellé 2 min avant/);assert.match(strip(fr.count),/48 % ≈ 5 matchs sur 10.* 5 sur 10 non/);
  // اختيار التعادل يسمّي التعادل، ماشي فريق
  const d=proofLines("ar",parsePayload(FOOT.replace("|home|v3","|draw|v3"))!,null,AFTER);
  assert.equal(d.who,"تعادل");assert.equal(d.pct,27);
  // بلا كلمات يقين ولا مراهنة
  for(const l of ["ar","fr","en"] as const){const x=proofLines(l,p,null,BEFORE);
    assert.doesNotMatch(x.count+x.head+x.result,/guarante|sure|certain|مضمون|أكيد|sûr|odds|bet|كوطة|تراهن/i)}
});

test("durations read naturally", ()=>{
  assert.equal(strip(duration("en",45)),"45 min");
  assert.equal(strip(duration("en",135)),"2 h 15 min");
  assert.equal(strip(duration("ar",120)),"2 ساعة");
  assert.equal(strip(duration("fr",60*24*3)),"3 j");
  assert.equal(strip(duration("en",-7)),"7 min");
});

test("TheSportsDB ids never shown as a league name", ()=>{
  assert.equal(showLeague("ts-5109"),false);assert.equal(showLeague("nhl"),true);assert.equal(showLeague(""),false);
});

test("verify page: no glued seq+id, proof card, details folded, visible labelled search", ()=>{
  const s=readFileSync(new URL("../app/verify/page.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(s,/#\{r\.seq\} \{r\.match_id\}/);
  assert.match(s,/data-proof/);assert.match(s,/<details/);assert.match(s,/<label htmlFor="vq"/);
  assert.match(s,/predictions\?match_id=eq\.\$\{encodeURIComponent\(e\.match_id\)\}&select=hit,settled_at,void/);
});

test("crest fallback letter is drawn by CSS, not text glued to the team name", ()=>{
  const c=readFileSync(new URL("../components/Crest.tsx",import.meta.url),"utf8");
  assert.match(c,/data-i=\{/);assert.doesNotMatch(c,/>\{\[\.\.\.name\.trim\(\)\]\[0\]\}</);
  const css=readFileSync(new URL("../app/globals.css",import.meta.url),"utf8");
  assert.match(css,/\.crest-i::before\{content:attr\(data-i\)/);
});

test("ui390 offline check counts the new home rows, and noscript no longer loops to /", ()=>{
  const u=readFileSync(new URL("../scripts/ui390.mjs",import.meta.url),"utf8");
  assert.match(u,/a\.card, a\.mr/);
  const h=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
  assert.doesNotMatch(h,/href="\/home\?all=1"/);
});
