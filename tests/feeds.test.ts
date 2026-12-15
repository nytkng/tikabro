// فيدات Atom (فكرة 013): XML صحيح، تهريب، غير المختوم، id ثابت، updated عمرو ما يكون قبل الختم، والميزانية.
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,existsSync,readdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {build,FEED_MIN,FEED_LEAGUES,FEED_LANGS,LANGS}=await import("../scripts/seo_pages.mjs");

const NOW=Date.parse("2026-12-11T12:00:00Z");
const S="2026-12-0";
const ucl=(e:string,d:number,h:string,a:string,o:string|null,hit:boolean|null,extra:object={})=>({e,s:"soccer",sl:"uefa.champions",l:"UEFA Champions League",
  k:`${S}${d}T20:00:00+00:00`,st:o?"post":"pre",h,a,sh:o?2:null,sa:o?1:null,p:[0.5,0.25,0.25],v:"v3",at:`${S}${d}T19:58:00+00:00`,o,hit,br:o?0.4:null,...extra});
const rows=[
  ucl("u1",8,"Napoli","Club Brugge","home",true),
  ucl("u2",8,"Barcelona & Co","Man <City>","away",false),
  ucl("u3",9,"Inter","Bayern","draw",false),
  ucl("u4",9,"PSG","Liverpool",null,null),
  // مازال ما تختمش: التوقع الأولي ما يدخلش للفيد أبدا
  {e:"pre1",s:"soccer",sl:"uefa.champions",l:"UEFA Champions League",k:"2026-12-12T20:00:00+00:00",st:"pre",h:"Celtic",a:"Ajax",hr:"3-1-1",ar:"2-2-1",p:null},
  // دوري صغير (2 مختومين): يدخل لـ all.xml برك
  {e:"x1",s:"soccer",sl:"tiny",l:"Tiny League",k:"2026-12-09T15:00:00+00:00",st:"post",h:"A\u0007B",a:"C",sh:0,sa:0,p:[0.4,0.3,0.3],at:"2026-12-09T14:58:00+00:00",o:"draw",hit:false},
  {e:"x2",s:"soccer",sl:"tiny",l:"Tiny League",k:"2026-12-10T15:00:00+00:00",st:"pre",h:"D",a:"E",p:[0.4,0.3,0.3],at:"2026-12-10T14:58:00+00:00"},
];

// قارئ XML صغير: كل وسم يتسكّر بالترتيب، والـ & غير في كيانات معروفة
function wellFormed(x:string){
  assert.ok(x.startsWith('<?xml version="1.0" encoding="utf-8"?>'));
  assert.doesNotMatch(x,/&(?!(amp|lt|gt|quot|#39);)/,"raw & in XML");
  assert.doesNotMatch(x,/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/,"control char in XML");
  const st:string[]=[];
  for(const m of x.replace(/<\?xml[^>]*\?>/,"").matchAll(/<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>/g)){
    if(m[4])continue;if(m[1]){assert.equal(st.pop(),m[2],"unbalanced </"+m[2]+">")}else st.push(m[2])}
  assert.equal(st.length,0,"unclosed: "+st.join(","));
  // مافيهش < زايد برا الوسوم
  assert.doesNotMatch(x.replace(/<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>/g,"").replace(/<\?xml[^>]*\?>/,""),/</);
}
const entries=(x:string)=>[...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m=>m[1]);
const tag=(e:string,n:string)=>(e.match(new RegExp(`<${n}>([^<]*)</${n}>`))||[])[1];

test("feeds: all.xml + league feed in en and ar, well-formed Atom with required elements", ()=>{
  const out=mkdtempSync(join(tmpdir(),"feed-"));const r=build(rows,{out,now:NOW});
  assert.equal(r.feeds,FEED_LANGS.length*2); // all + uefa.champions (tiny < FEED_MIN)
  for(const f of ["feeds/all.xml","feeds/uefa-champions.xml","feeds/ar/all.xml","feeds/ar/uefa-champions.xml"]){
    const x=readFileSync(join(out,f),"utf8");wellFormed(x);
    for(const n of ["id","title","updated"])assert.ok(tag(x.split("<entry>")[0],n),f+" feed "+n);
    assert.match(x,/<link rel="self" type="application\/atom\+xml" href="https:\/\/tikabro\.thenytkng\.workers\.dev\/feeds\//);
    assert.match(x,/<rights>CC BY 4\.0/);assert.match(x,/<author><name>/);
    for(const e of entries(x))for(const n of ["id","title","updated"])assert.ok(tag(e,n),f+" entry "+n);
  }
  assert.ok(!existsSync(join(out,"feeds/tiny.xml")),"thin league has no own feed");
  assert.ok(FEED_MIN>=4&&FEED_LEAGUES>=1);
});

test("feeds: only sealed picks, never a preliminary estimate; ✓/✗ and score after the result", ()=>{
  const out=mkdtempSync(join(tmpdir(),"feed-"));build(rows,{out,now:NOW});
  const x=readFileSync(join(out,"feeds/all.xml"),"utf8");
  assert.doesNotMatch(x,/Celtic/);assert.doesNotMatch(x,/pre1/);
  assert.match(x,/<title>✓ Napoli 2-1 Club Brugge · AI sealed Napoli 50%<\/title>/);
  assert.match(x,/<title>🔒 PSG vs Liverpool: AI sealed PSG 50%<\/title>/);
  assert.match(x,/<title>✗ Inter 2-1 Bayern/);
  const ar=readFileSync(join(out,"feeds/ar/all.xml"),"utf8");
  assert.match(ar,/xml:lang="ar"/);assert.match(ar,/الـ AI ختم/);
  assert.match(ar,/href="https:\/\/tikabro\.thenytkng\.workers\.dev\/ar\/m\//);
  // كلمات المراهنة ممنوعة (قانون 18-05)
  for(const f of [x,ar])assert.doesNotMatch(f,/bookmaker|\bodds\b|\bstake|bet here|promo/i);
});

test("feeds: team names are escaped and control characters removed", ()=>{
  const out=mkdtempSync(join(tmpdir(),"feed-"));build(rows,{out,now:NOW});
  const x=readFileSync(join(out,"feeds/all.xml"),"utf8");
  assert.match(x,/Barcelona &amp; Co/);assert.match(x,/Man &lt;City&gt;/);
  assert.doesNotMatch(x,/Man <City>/);assert.match(x,/AB 0-0 C/);
});

test("feeds: stable ids across two builds; updated never before the seal", ()=>{
  const a=mkdtempSync(join(tmpdir(),"feed-")),b=mkdtempSync(join(tmpdir(),"feed-"));
  build(rows,{out:a,now:NOW});build(rows,{out:b,now:NOW+3600e3});
  const ids=(d:string)=>entries(readFileSync(join(d,"feeds/uefa-champions.xml"),"utf8")).map(e=>tag(e,"id")).sort();
  assert.deepEqual(ids(a),ids(b));assert.ok(ids(a).includes("tag:tikabro.thenytkng.workers.dev,2026:match:u1"));
  const arIds=entries(readFileSync(join(a,"feeds/ar/all.xml"),"utf8")).map(e=>tag(e,"id"));
  assert.ok(arIds.every(i=>/:ar$/.test(i)),"ar ids differ from en ids");
  for(const e of entries(readFileSync(join(a,"feeds/all.xml"),"utf8"))){const p=tag(e,"published"),u=Date.parse(tag(e,"updated"));
    assert.ok(u<=NOW,"updated in the future");if(p)assert.ok(u>=Date.parse(p),"updated before seal")}
  const u4=entries(readFileSync(join(a,"feeds/all.xml"),"utf8")).find(e=>e.includes("match:u4</id>"))!;
  assert.equal(tag(u4,"updated"),"2026-12-09T19:58:00.000Z"); // مازال ما كمل: updated = وقت الختم
});

test("feeds: pages link their feed in <head> (ar → ar feed, other languages → en)", ()=>{
  const out=mkdtempSync(join(tmpdir(),"feed-"));build(rows,{out,now:NOW});
  const rel=(f:string)=>(readFileSync(join(out,f),"utf8").match(/<link rel="alternate" type="application\/atom\+xml"[^>]*href="([^"]+)"/)||[])[1];
  assert.equal(rel("en/m/index.html"),"/feeds/all.xml");assert.equal(rel("ar/m/index.html"),"/feeds/ar/all.xml");
  const en=readdirSync(join(out,"en/m")).find(f=>f.startsWith("napoli"))!;assert.equal(rel("en/m/"+en),"/feeds/uefa-champions.xml");
  const ar=readdirSync(join(out,"ar/m")).find(f=>f.includes("napoli"))!;assert.equal(rel("ar/m/"+ar),"/feeds/ar/uefa-champions.xml");
  const fr=readdirSync(join(out,"fr/m")).find(f=>f.includes("napoli"))!;assert.equal(rel("fr/m/"+fr),"/feeds/uefa-champions.xml");
  const tiny=readdirSync(join(out,"en/m")).find(f=>f.startsWith("d-vs-e"))!;assert.equal(rel("en/m/"+tiny),undefined);
});

test("feeds: budget: ≤ 100 entries per feed, ≤ 61 feeds per language, pages + feeds under the free file limit", ()=>{
  const many=Array.from({length:4000},(_,i)=>({e:"m"+i,s:"soccer",sl:"lg"+(i%90),l:"League "+(i%90),k:`2026-12-${String(5+(Math.floor(i/90)%5)).padStart(2,"0")}T20:00:00+00:00`,st:"post",
    h:"H"+i,a:"A"+i,sh:1,sa:0,p:[0.5,0.2,0.3],at:`2026-12-${String(5+(Math.floor(i/90)%5)).padStart(2,"0")}T19:58:00+00:00`,o:"home"}));
  const out=mkdtempSync(join(tmpdir(),"feed-"));const r=build(many,{out,now:NOW});
  assert.ok(r.feeds<=FEED_LANGS.length*(FEED_LEAGUES+1),String(r.feeds));
  assert.ok(r.files+r.feeds<=17000,String(r.files+r.feeds));
  const x=readFileSync(join(out,"feeds/all.xml"),"utf8");assert.equal(entries(x).length,100);wellFormed(x);
  assert.ok(Buffer.byteLength(x)<200_000,String(Buffer.byteLength(x)));
  assert.equal(readdirSync(join(out,"feeds")).filter(f=>f.endsWith(".xml")).length,FEED_LEAGUES+1);
  assert.ok(LANGS.length===7);
});
