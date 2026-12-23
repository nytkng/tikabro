// بوابة الجودة (V18): الصفحة تتبنى ديما، بصح للبحث نبعثو غير اللي عندها حاجة تاعنا. noindex و sitemap لازم يتفاهمو.
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {build,LANGS,idxMatch,idxWeek,idxTeam}=await import("../scripts/seo_pages.mjs");
const NOW=Date.parse("2026-12-20T12:00:00Z"),P=[0.5,0.2,0.3];
const m=(e:string,o:any={})=>({e,s:"soccer",sl:"eng.1",l:"Premier League",k:"2026-12-19T20:00:00Z",st:"post",h:"Home"+e,a:"Away"+e,hr:"3-2-0",ar:"2-2-1",sh:1,sa:0,p:P,at:"2026-12-19T19:30:00Z",o:"home",...o});

test("idxMatch: big league and sealed, or starting within 72 h; small leagues and far matches stay out", ()=>{
  assert.equal(idxMatch({sl:"eng.1",sealed:true,k:"2026-12-19T20:00:00Z"},NOW),true);
  assert.equal(idxMatch({sl:"eng.1",sealed:false,k:"2026-12-21T20:00:00Z"},NOW),true);
  assert.equal(idxMatch({sl:"eng.1",sealed:false,k:"2026-12-27T20:00:00Z"},NOW),false);
  assert.equal(idxMatch({sl:"eng.1",sealed:false,k:"2026-12-19T20:00:00Z"},NOW),false,"over and never sealed: nothing of ours on it");
  assert.equal(idxMatch({sl:"mens-college-basketball",sealed:true,k:"2026-12-19T20:00:00Z"},NOW),false);
  assert.equal(idxWeek({s:10}),true);assert.equal(idxWeek({s:9}),false);
  assert.equal(idxTeam({n:20}),true);assert.equal(idxTeam({n:19}),false);
});

test("every page is still built for visitors, and noindex always matches the sitemap", ()=>{
  const out=mkdtempSync(join(tmpdir(),"gate-"));
  const r=build([m("1"),m("2",{sl:"mens-college-basketball",l:"NCAA",s:"basketball"})],{out,now:NOW});
  const sm=readFileSync(join(out,"sitemap-m.xml"),"utf8");
  assert.equal(r.matches,2);assert.equal(r.indexed,LANGS.length*2,"7 index pages + 7 for the big match");
  for(const [n,ok] of [["home1-vs-away1",true],["home2-vs-away2",false]] as const){
    const f=join(out,`en/m/${n}-prediction-2026-12-19.html`);assert.ok(existsSync(f));
    const noindex=/<meta name="robots" content="noindex,follow">/.test(readFileSync(f,"utf8"));
    assert.equal(noindex,!ok,n);assert.equal(sm.includes(n),ok,n);
  }
});

test("structured data never calls a league a place", ()=>{
  const out=mkdtempSync(join(tmpdir(),"gate-"));build([m("1")],{out,now:NOW});
  const h=readFileSync(join(out,"en/m/home1-vs-away1-prediction-2026-12-19.html"),"utf8");
  assert.doesNotMatch(h,/"@type":"Place"/);assert.match(h,/"superEvent":\{"@type":"SportsEvent","name":"Premier League"\}/);
});
