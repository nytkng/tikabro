// صفحات الماتشات الثابتة (scripts/seo_pages.mjs): الروابط، الصدق (مختوم ولا أولي)، النتيجة، والأمان (بلا HTML من المصدر).
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,readdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {slugify,build,LANGS}=await import("../scripts/seo_pages.mjs");

const NOW=Date.parse("2026-12-09T16:00:00Z");
const rows=[
  {e:"1",s:"soccer",sl:"uefa.champions",l:"UEFA Champions League",k:"2026-12-09T20:00:00+00:00",st:"pre",h:"Arsenal",a:"Real Madrid",hr:"3-2-0",ar:"5-0-0",p:null},
  {e:"2",s:"soccer",sl:"uefa.champions",l:"UEFA Champions League",k:"2026-12-08T20:00:00+00:00",st:"post",h:"Napoli",a:"Club Brugge",sh:2,sa:1,p:[0.5,0.23,0.27],v:"v3",at:"2026-12-08T19:30:00+00:00",o:"home",hit:true,br:0.38},
  {e:"3",s:"soccer",sl:"x",l:"X",k:"2026-12-08T20:00:00+00:00",st:"post",h:"<script>alert(1)</script>",a:"Atlético Madrid",sh:0,sa:1,p:[0.6,0.2,0.2],v:"v3",o:"away",hit:false},
  {e:"4",s:"soccer",sl:"x",l:"X",k:"2026-12-10T20:00:00+00:00",st:"pre",h:"No",a:"Form",p:null},
];

test("slugify: ASCII, accents removed", ()=>{
  assert.equal(slugify("Atlético Madrid"),"atletico-madrid");
  assert.equal(slugify("Bodø/Glimt"),"bodo-glimt");
  assert.equal(slugify("  "),"");
});

test("build: 3 languages per match, index and sitemap; no page without a number", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));
  const r=build(rows,{out,now:NOW});
  assert.equal(r.matches,3); // الماتش 4 بلا توقع وبلا فورمة → بلا صفحة
  assert.equal(r.files,3*LANGS.length+LANGS.length);
  for(const L of LANGS)assert.ok(readdirSync(join(out,L,"m")).includes("index.html"));
  const sm=readFileSync(join(out,"sitemap-m.xml"),"utf8");
  assert.match(sm,/arsenal-vs-real-madrid-prediction-2026-12-09/);
  assert.match(sm,/hreflang="ar"/);
  assert.match(sm,/\/es\/m\/pronostico-arsenal-vs-real-madrid-2026-12-09/);
  assert.match(sm,/\/pt\/m\/palpite-arsenal-x-real-madrid-2026-12-09/);
  assert.match(sm,/\/tr\/m\/arsenal-real-madrid-tahmin-2026-12-09/);
  assert.match(sm,/\/id\/m\/prediksi-arsenal-vs-real-madrid-2026-12-09/);
});

test("honesty: unsealed page says preliminary, sealed page shows the result", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(rows,{out,now:NOW});
  const pre=readFileSync(join(out,"en/m/arsenal-vs-real-madrid-prediction-2026-12-09.html"),"utf8");
  assert.match(pre,/Preliminary estimate/);
  assert.doesNotMatch(pre,/Sealed before kick-off/);
  const post=readFileSync(join(out,"en/m/napoli-vs-club-brugge-prediction-2026-12-08.html"),"utf8");
  assert.match(post,/Sealed before kick-off/);
  assert.match(post,/The AI was right/);
  assert.match(post,/rel="canonical" href="https:\/\/tikabro\.thenytkng\.workers\.dev\/en\/m\/napoli-vs-club-brugge-prediction-2026-12-08"/);
});

test("security: team names are escaped, never raw HTML", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(rows,{out,now:NOW});
  const f=readdirSync(join(out,"en/m")).find(x=>x.includes("atletico"))!;
  const html=readFileSync(join(out,"en/m",f),"utf8");
  assert.doesNotMatch(html,/<script>alert/);
  assert.match(html,/&lt;script&gt;/);
  assert.match(html,/The AI was wrong/);
});

test("file budget: never more pages than the free Workers limit allows", ()=>{
  const many=Array.from({length:3000},(_,i)=>({e:"x"+i,s:"soccer",sl:i<5?"eng.1":"x",l:"L",k:"2026-12-09T20:00:00+00:00",st:"post",h:"H"+i,a:"A"+i,p:[0.5,0.2,0.3],o:"home"}));
  const out=mkdtempSync(join(tmpdir(),"seo-"));
  const r=build(many,{out,now:NOW});
  assert.ok(r.files<=17000,String(r.files));
  assert.ok(readdirSync(join(out,"en/m")).some(f=>f.startsWith("h0-vs-a0")),"big league kept");
});

test("quick vote: box + script on match pages, escaped data, none on index", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(rows,{out,now:NOW});
  const pg=readFileSync(join(out,"en/m/arsenal-vs-real-madrid-prediction-2026-12-09.html"),"utf8");
  assert.match(pg,/id="qv" data-m="1"/);
  assert.match(pg,/<script src="\/s\/vote\.js" defer><\/script>/);
  assert.match(pg,/connect-src https:\/\/tyhlxkcyyysyabkyyxtb\.supabase\.co/);
  const bad=readdirSync(join(out,"en/m")).find(x=>x.includes("atletico"))!;
  assert.doesNotMatch(readFileSync(join(out,"en/m",bad),"utf8"),/data-h="<script>/);
  assert.doesNotMatch(readFileSync(join(out,"en/m/index.html"),"utf8"),/vote\.js/);
});
