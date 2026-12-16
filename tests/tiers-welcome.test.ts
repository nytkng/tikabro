// V13-7: صفحة الباقات والترحيب في 3 خطوات. الميزات تجي من FEATURES برك، الدليل في الفضية، وحتى كلمة مكافأة/رهان.
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {TIER_TX,tierLines}=await import("../lib/tiers.ts");
const {FEATURES,ALWAYS_FREE,PLANS,featuresOf}=await import("../lib/plans.ts");
const {WELCOME_STEPS,WELCOME_TX,parseDone}=await import("../lib/welcome.ts");

const src=(p:string)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const LANGS=["ar","fr","en"] as const;

test("tiers: كل كارطة تعرض ميزات FEATURES برك، وكل ميزة في كارطة وحدة", ()=>{
  const keys=Object.keys(FEATURES);
  const seen:string[]=[];
  for(const p of PLANS){
    const lines=tierLines(p).map(x=>x.f);
    for(const f of lines){assert.ok(keys.includes(f),f);assert.equal(FEATURES[f],p,f);}
    assert.deepEqual([...lines].sort(),[...featuresOf(p)].sort());
    seen.push(...lines);
  }
  assert.deepEqual(seen.sort(),[...keys].sort());
  for(const l of LANGS)assert.deepEqual(Object.keys(TIER_TX[l].f).sort(),[...keys].sort(),l);
});

test("tiers: الدليل (ALWAYS_FREE) يبان تحت الفضية، الأول ومعلّم", ()=>{
  const s=tierLines("silver");
  for(const f of ALWAYS_FREE){const i=s.findIndex(x=>x.f===f);assert.ok(i>=0&&i<ALWAYS_FREE.length,f);assert.ok(s[i].proof);}
  for(const p of ["gold","diamond"] as const)for(const x of tierLines(p)){assert.ok(!ALWAYS_FREE.includes(x.f));assert.equal(x.proof,false);}
  for(const l of LANGS){assert.match(TIER_TX[l].rule,/🔒/);}
});

test("tiers: بلا وعود ممنوعة (picks بلا حد، super-lock، مضاعف، 90%، مضمون) والسطر تاع بلا مراهنة", ()=>{
  const bad=/unlimited|illimit|super.?lock|multiplier|multiplicateur|مضاعف|90\s?%|\bXP\b|credits?\b|crédits?|claim|مضمون|guarantee|garanti|hidden pick/i;
  for(const l of LANGS){
    const {proof,...rest}=TIER_TX[l]; // proof يقول «ما نبيعوش تيكيات مضمونة»: النفي مسموح
    assert.match(proof,/مضمونة|guaranteed|garantis/);
    assert.doesNotMatch(JSON.stringify(rest),bad,l);
  }
  assert.equal(TIER_TX.ar.foot,"توقعات رياضية برك · بلا مراهنة");
  assert.equal(TIER_TX.en.foot,"Sports forecasts only · no betting");
  const page=src("app/pricing/page.tsx");
  assert.match(page,/tierLines\(p\)/);assert.match(page,/T\.foot/);
  assert.match(page,/testersOf\(process\.env\.PAY_TESTERS\)/); // منطق زر التجربة باقي
  assert.doesNotMatch(page,/unlimited|super.?lock|multiplier/i);
});

test("welcome: 3 خطوات بالروابط الصحيحة", ()=>{
  assert.deepEqual(WELCOME_STEPS.map(s=>s.href),["/#motd","/?live=1","/verify"]);
  assert.equal(WELCOME_TX.ar.steps.motd.t,"شوف توقع النهار المختوم");
  assert.equal(WELCOME_TX.ar.steps.live.t,"تبّع ماتش مباشر");
  assert.equal(WELCOME_TX.ar.steps.verify.t,"تحقق من أول ختم");
  for(const l of LANGS){assert.match(WELCOME_TX[l].hiNick,/\{n\}/);for(const s of WELCOME_STEPS)assert.ok(WELCOME_TX[l].steps[s.id].t);}
});

test("welcome: بلا XP، بلا رصيد، بلا claim، بلا «مضمون» ولا جوائز", ()=>{
  const bad=/\bXP\b|credits?|crédits?|claim|réclam|مضمون|prize|prix à gagner|جائزة|جوائز|bonus|points?\b|نقاط/i;
  assert.doesNotMatch(JSON.stringify(WELCOME_TX),bad);
  const comp=src("components/WelcomeSteps.tsx").split("\n").filter(l=>!l.trim().startsWith("//")).join("\n");
  assert.doesNotMatch(comp,bad);
  assert.match(comp,/try\{raw=localStorage\.getItem/);assert.match(comp,/try\{localStorage\.setItem/);
  assert.match(comp,/min-h-\[56px\]/); // مساحة النقر ≥ 44px
});

test("welcome: قراءة التقدّم تتحمّل أي حاجة", ()=>{
  assert.deepEqual(parseDone(null),[]);assert.deepEqual(parseDone("{bad"),[]);assert.deepEqual(parseDone('{"a":1}'),[]);
  assert.deepEqual(parseDone('["verify","x","motd"]'),["motd","verify"]);
});

test("me: الترحيب يبان للزائر ولللاعب الجديد، ورابط الذهبية يلقى #gold", ()=>{
  const me=src("app/me/page.tsx");
  assert.match(me,/if\(!me\)[\s\S]{0,200}<WelcomeSteps lang=\{lang\}\/>/);
  assert.match(me,/<WelcomeSteps lang=\{lang\} nick=\{me\.nick\}\/>/);
  assert.match(me,/id="gold"/);
});
