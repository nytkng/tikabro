// منشورات قناة Telegram: الصدق (مختوم ولا أولي، الحصيلة من المختوم برك)، بلا HTML من المصدر، والروابط لصفحات الماتشات.
import {test} from "node:test";
import assert from "node:assert/strict";
const {morning,evening,pageUrl}=await import("../scripts/telegram_post.mjs");
const NOW=Date.parse("2026-12-09T10:00:00Z");
const rows=[
  {e:"1",s:"soccer",sl:"uefa.champions",l:"UCL",k:"2026-12-09T20:00:00+00:00",st:"pre",h:"Arsenal",a:"Real <b>Madrid",hr:"3-2-0",ar:"5-0-0",p:null},
  {e:"2",s:"soccer",sl:"esp.1",l:"LaLiga",k:"2026-12-09T18:00:00+00:00",st:"pre",h:"Betis",a:"Como",p:[0.5,0.25,0.25]},
  {e:"3",s:"soccer",sl:"x",l:"X",k:"2026-12-09T08:00:00+00:00",st:"post",h:"A",a:"B",sh:1,sa:0,p:[0.6,0.2,0.2],o:"home",hit:true},
  {e:"4",s:"soccer",sl:"x",l:"X",k:"2026-12-09T08:00:00+00:00",st:"post",h:"C",a:"D",sh:0,sa:0,p:[0.6,0.2,0.2],o:"draw",hit:false},
  {e:"5",s:"soccer",sl:"x",l:"X",k:"2026-12-09T08:00:00+00:00",st:"post",h:"E",a:"F",sh:2,sa:0,p:null,o:null},
];
test("morning: big league first, sealed vs preliminary marked, escaped", ()=>{
  const t=morning(rows,NOW)!;
  assert.ok(t.indexOf("Arsenal")<t.indexOf("Betis"));
  assert.match(t,/⏳/);assert.match(t,/🔒/);
  assert.doesNotMatch(t,/<b>Madrid/);assert.match(t,/&lt;b&gt;Madrid/);
  assert.match(t,/بلا مراهنة/);
  assert.doesNotMatch(t,/odds|bet |كوطة/i);
});
test("evening: record counts sealed predictions only", ()=>{
  const t=evening(rows,NOW)!;
  assert.match(t,/صاب <b>1<\/b> من <b>2<\/b>/);
  assert.match(t,/✅/);assert.match(t,/❌/);
});
test("nothing to post returns null", ()=>{
  assert.equal(evening([],NOW),null);assert.equal(morning([],NOW),null);
});
test("page url matches the static page slug", ()=>{
  assert.equal(pageUrl(rows[0]),"https://tikabro.thenytkng.workers.dev/ar/m/tawaqqu-arsenal-vs-real-b-madrid-2026-12-09");
});
test("bluesky: fits 300 graphemes, card link, honest record", async ()=>{
  const {bskyMorning,bskyEvening}=await import("../scripts/telegram_post.mjs");
  const many=Array.from({length:12},(_,i)=>({e:"m"+i,s:"soccer",sl:"uefa.champions",l:"UCL",k:"2026-12-09T20:00:00+00:00",st:"pre",h:"Borussia Mönchengladbach "+i,a:"Internazionale Milano",p:[0.4,0.3,0.3]}));
  const m=bskyMorning(many,NOW)!;
  assert.ok([...new Intl.Segmenter().segment(m.text)].length<=300);
  assert.match(m.card.uri,/\/ar\/m\/$/);
  assert.match(m.text,/بلا مراهنة/);
  const e=bskyEvening(rows,NOW)!;
  assert.match(e.text,/صاب 1 من 2/);
});
test("mastodon: under 500 chars with link and hashtags", async ()=>{
  const {masto}=await import("../scripts/telegram_post.mjs");
  const many=Array.from({length:15},(_,i)=>({e:"m"+i,s:"soccer",sl:"uefa.champions",l:"UCL",k:"2026-12-09T20:00:00+00:00",st:"pre",h:"Borussia Mönchengladbach "+i,a:"Internazionale Milano",p:[0.4,0.3,0.3]}));
  const t=masto("morning",many,NOW)!;
  assert.ok([...t].length<=500,String([...t].length));
  assert.match(t,/https:\/\/tikabro\.thenytkng\.workers\.dev\/ar\/m\//);
  assert.match(t,/#football/);
});
