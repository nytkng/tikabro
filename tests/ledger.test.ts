// V13-6 سجل الـ AI المختوم: الحلقة، مخطط الموثوقية، خط الأساس، الفلاتر وأسماء الدوريات (بلا slug خام).
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
const L=await import("../lib/ledger.ts");
const {leagueLabel}=await import("../lib/leagueName.ts");
const V=await import("../scripts/verdict.mjs");

test("ring dash: filled part = value × circumference, clamped", ()=>{
  const r=L.ringDash(0.61,62);const c=2*Math.PI*62;
  assert.ok(Math.abs(r.c-c)<1e-9);assert.ok(Math.abs(r.on-0.61*c)<1e-9);
  const [on,off]=r.dash.split(" ").map(Number);assert.ok(Math.abs(on+off-c)<0.02);
  assert.equal(L.ringDash(-1,10).on,0);assert.ok(Math.abs(L.ringDash(2,10).on-2*Math.PI*10)<1e-9);
});

test("out of 10 and percent", ()=>{
  assert.equal(L.outOf10(3047,4968),6);assert.equal(L.pct(3047,4968),61);
  assert.equal(L.outOf10(1,0),0);assert.equal(L.pct(1,0),0);
});

test("random Brier baseline follows the mix of 3-way and 2-way matches", ()=>{
  assert.ok(Math.abs(L.randomBrier(100,0)!-2/3)<1e-12);
  assert.equal(L.randomBrier(0,100),0.5);
  assert.ok(Math.abs(L.randomBrier(300,100)!-(300*2/3+100*0.5)/400)<1e-12);
  assert.equal(L.randomBrier(0,0),null);
});

test("market comparison is weighted by matches and skips empty groups", ()=>{
  const m=L.marketCompare([{grp:"soccer",mkt_n:300,brier_model:0.60,brier_market:0.58},{grp:"nba",mkt_n:100,brier_model:0.44,brier_market:0.46},{grp:"nhl",mkt_n:0,brier_model:null,brier_market:null}])!;
  assert.equal(m.n,400);assert.ok(Math.abs(m.ai-0.56)<1e-12);assert.ok(Math.abs(m.mkt-0.55)<1e-12);
  assert.equal(L.marketCompare([]),null);assert.equal(L.marketCompare(null),null);
});

test("reliability points: bins by index, percent or fraction, empty bins dropped, radius grows with n", ()=>{
  const pts=L.reliabilityPoints([{bin:1,said:0.15,happened:0.12,n:400},{bin:6,said:65,happened:61,n:100},{bin:9,said:0.95,happened:1,n:0}]);
  assert.deepEqual(pts.map(p=>p.i),[1,6]);
  assert.ok(Math.abs(pts[1].said-0.65)<1e-12);assert.ok(Math.abs(pts[1].happened-0.61)<1e-12);
  assert.equal(pts[0].r,11);assert.ok(pts[1].r<pts[0].r&&pts[1].r>3);
  // سطور بلا حقل bin (المسار الاحتياطي في الصفحة): الترتيب = الخانة
  const fb=L.reliabilityPoints(Array.from({length:10},(_,i)=>({said:i/10+.05,happened:i/10,n:i===3?50:0})));
  assert.deepEqual(fb.map(p=>p.i),[3]);
  assert.equal(L.calibrationGap([{i:0,said:.5,happened:.4,n:1,r:3},{i:1,said:.7,happened:.7,n:3,r:3}])!.toFixed(1),"2.5");
});

test("strong favourite uses the same thresholds as scripts/verdict.mjs", ()=>{
  assert.equal(L.STRONG_TOP,V.STRONG_TOP);assert.equal(L.STRONG_GAP,V.STRONG_GAP);
  for(const p of [[0.72,0.18,0.10],[0.50,0.23,0.27],[0.62,0.20,0.18],[0.85,null,0.15],[0.598,null,0.402]] as [number,number|null,number][])
    assert.equal(L.isStrong(...p),V.tierOf([p[0],p[1]??0,p[2]],p[1]!=null)==="strong",String(p));
  assert.equal(L.topPick(0.3,0.4,0.3),"draw");assert.equal(L.topPick(0.4,null,0.6),"away");assert.equal(L.topPick(0.45,0.1,0.45),"home");
});

test("status, sport and short hash", ()=>{
  assert.equal(L.statusOf(null,null),"pending");assert.equal(L.statusOf("home",true),"right");assert.equal(L.statusOf("away",false),"wrong");
  assert.equal(L.sportOf("basketball","nba"),"basketball");assert.equal(L.sportOf(null,"nhl"),"hockey");assert.equal(L.sportOf(null,"eng.1"),"soccer");assert.equal(L.sportOf(null,"mens-college-basketball"),"basketball");
  assert.equal(L.shortHash("9f3a1c2b"+"0".repeat(52)+"c21e"),"9f3a1c2b…c21e");assert.equal(L.shortHash(null),null);assert.equal(L.shortHash("nothex"),null);
});

test("filters and client search over loaded rows", ()=>{
  const rows=[
    {id:"401",sport:"soccer",status:"right",strong:true,hay:L.norm("Real Madrid Manchester City Champions League uefa.champions 401")},
    {id:"402",sport:"basketball",status:"wrong",strong:false,hay:L.norm("Lakers Celtics NBA nba 402")},
    {id:"403",sport:"soccer",status:"pending",strong:false,hay:L.norm("مولودية الجزائر شبيبة القبائل الرابطة الجزائرية المحترفة alg.1 403")},
  ] as const;
  const ids=(f:Parameters<typeof L.filterFeed>[1],q="")=>L.filterFeed([...rows],f,q).map(r=>r.id);
  assert.deepEqual(ids("all"),["401","402","403"]);
  assert.deepEqual(ids("strong"),["401"]);assert.deepEqual(ids("right"),["401"]);assert.deepEqual(ids("wrong"),["402"]);
  assert.deepEqual(ids("sport:soccer"),["401","403"]);
  assert.deepEqual(ids("all","madrid  CITY"),["401"]);assert.deepEqual(ids("all","402"),["402"]);
  assert.deepEqual(ids("all","مولوديه"),["403"]);assert.deepEqual(ids("all","الجزائريه"),["403"]);
  assert.deepEqual(ids("sport:basketball","madrid"),[]);
  assert.deepEqual(L.sportsIn([...rows]),[{sport:"soccer",n:2},{sport:"basketball",n:1}]);
});

test("league labels never leak raw slugs", ()=>{
  assert.equal(leagueLabel("eng.1","en"),"Premier League");
  assert.equal(leagueLabel("eng.1","ar"),"الدوري الإنجليزي");
  assert.equal(leagueLabel("ts-5109","ar",{"ts-5109":"Ethiopian Premier League"}),"Ethiopian Premier League");
  for(const [k,l] of [["ts-5109","ar"],["ts-4578","en"],["","fr"],[null,"en"],["?","ar"]] as [string|null,string][]){
    const s=leagueLabel(k,l);assert.doesNotMatch(s,/ts\s?-?\d|\bTs\b|\?/i,s);}
  assert.equal(leagueLabel("nor.1","en"),"Norway · Division 1");
  assert.equal(leagueLabel("nor.1","fr"),"Norvège · D1");
  assert.match(leagueLabel("nor.1","ar"),/النرويج/);
  assert.equal(leagueLabel("nor.1","en",{"nor.1":"Norwegian Eliteserien"}),"Norwegian Eliteserien");
  assert.equal(leagueLabel("fifa.wworldq.uefa","en"),"Women · World Cup qualifiers (Europe)");
  for(const k of ["nor.1","gre.1","rus.1","sco.tennents","fifa.wworldq.uefa","womens-college-volleyball","ts-5623"])
    for(const l of ["ar","fr","en"])assert.doesNotMatch(leagueLabel(k,l),/[a-z]\.[a-z0-9]|^Ts |-[a-z]/,`${k} ${l}`);
});
