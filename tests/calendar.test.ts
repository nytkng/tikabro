// «ذكّرني بالماتش» (idea 011, public/s/cal.js): ملف .ics صحيح (RFC 5545)، الطيّ ما يكسرش العربية، والزر غير قبل البداية.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdtempSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const require=createRequire(import.meta.url);
const {ics,gcal,fold,esc,utc}=require("../public/s/cal.js");
const {build,LANGS}=await import("../scripts/seo_pages.mjs");

const O={id:"401925387",start:"2026-12-20T17:30:00+00:00",mins:120,title:"Arsenal × Chelsea",line:"↗️ يميل لـ Arsenal · 🔒 مختوم",url:"https://tikabro.thenytkng.workers.dev/ar/m/arsenal-vs-chelsea?r=cal",now:Date.parse("2026-12-17T10:00:00Z")};

test("ics: required fields, UTC times, 15-min alarm, CRLF", ()=>{
  const t=ics(O);
  assert.ok(t.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(t.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(t),"every line ends with CRLF");
  const un=t.replace(/\r\n /g,""); // نفكّو الطيّ
  assert.match(un,/\r\nDTSTART:20261220T173000Z\r\n/);
  assert.match(un,/\r\nDTEND:20261220T193000Z\r\n/);
  assert.match(un,/\r\nDTSTAMP:20261217T100000Z\r\n/);
  assert.match(un,/\r\nUID:401925387@tikabro\.thenytkng\.workers\.dev\r\n/);
  assert.match(un,/\r\nTRIGGER:-PT15M\r\n/);
  assert.match(un,/\r\nSUMMARY:Arsenal × Chelsea · HADAF\r\n/);
  assert.match(un,/\r\nDESCRIPTION:↗️ يميل لـ Arsenal · 🔒 مختوم\\nhttps:\/\/tikabro/);
  assert.equal((un.match(/BEGIN:VEVENT/g)||[]).length,1);
  assert.ok(!/<[a-z]/i.test(t),"no HTML in the file");
});

test("fold: every line ≤ 75 UTF-8 bytes and multi-byte letters never split", ()=>{
  const long="DESCRIPTION:"+"توقع الـ AI مختوم قبل البداية، ".repeat(12);
  const f=fold(long);
  for(const l of f.split("\r\n"))assert.ok(Buffer.byteLength(l,"utf8")<=75,`line too long: ${Buffer.byteLength(l,"utf8")}`);
  assert.equal(f.replace(/\r\n /g,""),long);
  assert.ok(!f.includes("\uFFFD"));
  const t=ics({...O,line:"🔥".repeat(60)});
  for(const l of t.split("\r\n"))assert.ok(Buffer.byteLength(l,"utf8")<=75);
});

test("esc: backslash, semicolon, comma and new lines are escaped", ()=>{
  assert.equal(esc("a\\b;c,d\ne"),"a\\\\b\\;c\\,d\\ne");
  const t=ics({...O,title:"A; B, C"}).replace(/\r\n /g,"");
  assert.match(t,/SUMMARY:A\\; B\\, C · HADAF/);
});

test("ics/gcal: bad kick-off gives nothing; duration is clamped; UID keeps only safe chars", ()=>{
  assert.equal(ics({...O,start:"nope"}),"");
  assert.equal(gcal({...O,start:"nope"}),"");
  assert.match(ics({...O,mins:5}).replace(/\r\n /g,""),/DTEND:20261220T180000Z/); // ≥ 30 min
  const inj=ics({...O,id:"x\r\nATTENDEE:evil"});assert.match(inj,/UID:xATTENDEE:evil@/);assert.ok(!/\r\nATTENDEE/.test(inj),"no injected line");
  assert.equal(utc(Date.parse("2026-01-02T03:04:05Z")),"20260102T030405Z");
});

test("gcal: Google Calendar template link with the same times", ()=>{
  const u=new URL(gcal(O));
  assert.equal(u.origin+u.pathname,"https://calendar.google.com/calendar/render");
  assert.equal(u.searchParams.get("action"),"TEMPLATE");
  assert.equal(u.searchParams.get("dates"),"20261220T173000Z/20261220T193000Z");
  assert.match(u.searchParams.get("details")||"",/r=cal$/);
});

test("browser code builds the UI with the DOM only (no innerHTML)", ()=>{
  const src=readFileSync(new URL("../public/s/cal.js",import.meta.url),"utf8");
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(src));
  for(const L of LANGS)assert.match(src,new RegExp(`\\b${L}:\\{add:`),`label for ${L}`);
});

test("static match pages: reminder box only before kick-off, data escaped", ()=>{
  const NOW=Date.parse("2026-12-09T16:00:00Z");
  const rows=[
    {e:"1",s:"soccer",sl:"eng.1",l:"Premier League",k:"2026-12-09T20:00:00+00:00",st:"pre",h:"Arsenal",a:"<b>Chelsea</b>",hr:"3-2-0",ar:"5-0-0",p:[0.55,0.25,0.2],v:"v3",at:"2026-12-09T15:00:00+00:00"},
    {e:"2",s:"soccer",sl:"eng.1",l:"Premier League",k:"2026-12-08T20:00:00+00:00",st:"post",h:"Napoli",a:"Brugge",sh:2,sa:1,p:[0.5,0.23,0.27],v:"v3",at:"2026-12-08T19:30:00+00:00",o:"home",hit:true,br:0.38},
  ];
  const out=mkdtempSync(join(tmpdir(),"cal-"));
  build(rows,{out,now:NOW});
  const files=(L:string)=>readFileSync(join(out,"sitemap-m.xml"),"utf8").match(new RegExp(`/${L}/m/[^<]+`,"g"))||[];
  const up=files("en").find(u=>u.includes("arsenal"))!,done=files("en").find(u=>u.includes("napoli"))!;
  const pu=readFileSync(join(out,up+".html"),"utf8"),pd=readFileSync(join(out,done+".html"),"utf8");
  assert.match(pu,/<section class="c" id="cal" hidden data-m="1" data-k="2026-12-09T20:00:00\+00:00" data-l="en" data-d="120"/);
  assert.match(pu,/<script src="\/s\/cal\.js" defer><\/script>/);
  assert.ok(!pu.includes("<b>Chelsea</b>"),"team name escaped");
  assert.ok(!pd.includes('id="cal"'),"no reminder after the match");
  assert.ok(!pd.includes("/s/cal.js"));
});
