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

// ── حصيلة الأسبوع (فكرة 012) ──
const {isoWeek,WEEK_MIN}=await import("../scripts/seo_pages.mjs");
const WNOW=Date.parse("2026-12-11T12:00:00Z");
const ucl=(e:string,k:string,h:string,a:string,o:string|null,hit:boolean|null,p:number[]|null=[0.5,0.25,0.25])=>
  ({e,s:"soccer",sl:"uefa.champions",l:"UEFA Champions League",k,st:o?"post":"pre",h,a,sh:o?1:null,sa:o?0:null,p,at:p?k.replace("T20","T19"):null,o,hit,br:o?0.4:null,hr:"2-1-1",ar:"1-1-2"});
const wrows=[
  ucl("w1","2026-12-08T20:00:00+00:00","Barcelona","Manchester City","home",true),
  ucl("w2","2026-12-08T20:00:00+00:00","Bayern Munich","Slavia Prague","away",false),
  ucl("w3","2026-12-09T20:00:00+00:00","Liverpool","FC Porto","home",true),
  ucl("w4","2026-12-09T20:00:00+00:00","<b>x</b>","Lille","away",false),
  ucl("w5","2026-12-12T20:00:00+00:00","Arsenal","Real Madrid",null,null), // مختوم، مازال
  ucl("w6","2026-12-13T20:00:00+00:00","Napoli","Club Brugge",null,null,null), // أولي: ما يدخلش
  // أسبوع 49 (بدا قبل نافذة 10 أيام): ما يتكتبش حتى لو فيه بزاف
  ...[1,2,3,4,5].map(i=>({...ucl("o"+i,"2026-12-02T20:00:00+00:00","Old"+i,"Team"+i,"home",true),sl:"eng.1",l:"Premier League"})),
  // دوري فيه 3 مختومين برك: بلا صفحة
  ...[1,2,3].map(i=>({...ucl("t"+i,"2026-12-09T18:00:00+00:00","Thin"+i,"Side"+i,"home",true),sl:"x.thin",l:"Thin League"})),
];

test("isoWeek: matches ISO-8601 across year ends", ()=>{
  assert.deepEqual(isoWeek("2026-12-07"),{y:2026,w:50,mon:"2026-12-07",sun:"2026-12-13"});
  assert.equal(isoWeek("2026-12-13").w,50);
  assert.deepEqual([isoWeek("2027-01-01").y,isoWeek("2027-01-01").w],[2026,53]);
  assert.deepEqual([isoWeek("2026-01-01").y,isoWeek("2026-01-01").w],[2026,1]);
  assert.deepEqual([isoWeek("2027-01-04").y,isoWeek("2027-01-04").w],[2027,1]);
});

test("week recap: one page per league-week with ≥ 4 sealed, 7 languages, honest count", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));
  const r=build(wrows,{out,now:WNOW});
  assert.equal(r.weeks,1);
  assert.equal(WEEK_MIN,4);
  for(const L of LANGS)assert.deepEqual(readdirSync(join(out,L,"w")),["uefa-champions-league-2026-w50.html"]);
  const en=readFileSync(join(out,"en/w/uefa-champions-league-2026-w50.html"),"utf8");
  assert.match(en,/2 of 4 sealed picks right/);      // 4 كملو، 2 صابو
  assert.match(en,/1 still to play/);                 // المختوم اللي مازال
  assert.doesNotMatch(en,/Napoli/);                   // التقدير الأولي ما يبانش أبدا
  assert.match(en,/"@type":"ItemList"/);
  assert.match(en,/"numberOfItems":5/);
  assert.doesNotMatch(en,/vote\.js/);
  assert.match(en,/href="\/en\/m\/barcelona-vs-manchester-city-prediction-2026-12-08"/);
  assert.match(en,/hreflang="ar" href="https:\/\/tikabro\.thenytkng\.workers\.dev\/ar\/w\/uefa-champions-league-2026-w50"/);
  const ar=readFileSync(join(out,"ar/w/uefa-champions-league-2026-w50.html"),"utf8");
  assert.match(ar,/dir="rtl"/);assert.match(ar,/صاب 2 من 4 توقع مختوم/);
});

test("week recap: no page for thin leagues or weeks older than the data window", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(wrows,{out,now:WNOW});
  const files=readdirSync(join(out,"en/w"));
  assert.ok(!files.some(f=>f.startsWith("thin-league")),"< 4 sealed → no page");
  assert.ok(!files.some(f=>f.startsWith("premier-league")),"week started before the window → no half-week page");
});

test("week recap: escaped, linked from match pages, index and sitemap with real lastmod", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(wrows,{out,now:WNOW,gate:false});
  const en=readFileSync(join(out,"en/w/uefa-champions-league-2026-w50.html"),"utf8");
  assert.doesNotMatch(en,/<b>x<\/b>/);assert.match(en,/&lt;b&gt;x&lt;\/b&gt;/);
  const mp=readFileSync(join(out,"en/m/barcelona-vs-manchester-city-prediction-2026-12-08.html"),"utf8");
  assert.match(mp,/href="\/en\/w\/uefa-champions-league-2026-w50"/);
  assert.match(readFileSync(join(out,"fr/m/index.html"),"utf8"),/href="\/fr\/w\/uefa-champions-league-2026-w50"/);
  const sm=readFileSync(join(out,"sitemap-m.xml"),"utf8");
  // آخر نتيجة: 9 ديسمبر 20:00 + 3 سوايع
  assert.match(sm,/<loc>https:\/\/tikabro\.thenytkng\.workers\.dev\/en\/w\/uefa-champions-league-2026-w50<\/loc><lastmod>2026-12-09T23:00:00\.000Z<\/lastmod>/);
});

test("الفهرس: حصيلة كل نهار فات (صاب X من Y) و ✓/✗ على كل ماتش مختوم كمل، وعنوان عربي على 'توقعات مباريات اليوم'", ()=>{
  const out=mkdtempSync(join(tmpdir(),"seo-"));build(rows,{out,now:NOW});
  const ar=readFileSync(join(out,"ar","m","index.html"),"utf8"),en=readFileSync(join(out,"en","m","index.html"),"utf8");
  assert.match(ar,/<title>توقعات مباريات اليوم بالذكاء الاصطناعي، مختومة قبل البداية · هدف<\/title>/);
  assert.match(en,/2026-12-08<\/bdi> <small class="ok">AI right \u20661\u2069 of \u20662\u2069 sealed<\/small>/);
  assert.match(ar,/الـ AI صاب \u20661\u2069 من \u20662\u2069 توقع مختوم/);
  assert.match(en,/Napoli – Club Brugge<\/a> <small>[^<]*✓/); assert.match(en,/Atlético Madrid<\/a> <small>[^<]*✗/);
  assert.doesNotMatch(en.split("2026-12-09")[1]?.split("<h2>")[0]||"",/class="(ok|no)"/); // اليوم: بلا حصيلة
});
