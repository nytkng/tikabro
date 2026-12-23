// صفحات الفرق (فكرة 014): الحصيلة الصادقة، الفريق بالرقم ماشي بالاسم، بلا توقع بعد البداية، الأمان، الميزانية.
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,readdirSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {build,prepTeams,LANGS,TEAM_MAX,TEAM_MIN}=await import("../scripts/seo_pages.mjs");

const NOW=Date.parse("2026-12-18T12:00:00Z");
// سطر توقع مختوم وكمل: الفريق 364 (Liverpool، الرجال) في الدار ولا برا
const rec=(i:number,{id="364",name="Liverpool",home=true,hit=true,at=null as string|null,o="home" as string|null,sl="eng.1",l="English Premier League"}={})=>{
  const k=new Date(Date.parse("2026-12-01T20:00:00Z")+i*864e5).toISOString();
  return {e:`${id}-${i}`,sl,l,k,h:home?name:"Opp"+i,a:home?"Opp"+i:name,hi:home?id:"9"+i,ai:home?"9"+i:id,sh:2,sa:1,
    p:hit===home?[0.6,0.2,0.2]:[0.2,0.2,0.6],at:at??new Date(Date.parse(k)-3*3600e3).toISOString(),o,hit,br:0.4};
};
const team=(id:string,name:string,r:any[],extra:any={})=>({s:"soccer",id,t:name,sl:"eng.1",l:"English Premier League",n:r.length,w:r.filter(x=>x.hit).length,br:0.41,f:r[r.length-1]?.k,r:[...r].reverse(),...extra});

test("prepTeams: needs ≥ 5 sealed picks and a team id", ()=>{
  assert.equal(TEAM_MIN,5);
  const four=Array.from({length:4},(_,i)=>rec(i));
  assert.equal(prepTeams([team("364","Liverpool",four)],{now:NOW}).length,0);
  const five=Array.from({length:5},(_,i)=>rec(i));
  assert.equal(prepTeams([team("364","Liverpool",five)],{now:NOW}).length,1);
  assert.equal(prepTeams([{...team("364","Liverpool",five),id:null}],{now:NOW}).length,0);
  assert.deepEqual(prepTeams(null),[]);
});

test("prepTeams: a pick sealed after kick-off or without a result never counts", ()=>{
  const r=Array.from({length:7},(_,i)=>rec(i));
  r[0]={...r[0],at:new Date(Date.parse(r[0].k)+60e3).toISOString()}; // ختم بعد البداية
  r[1]={...r[1],o:null};                                              // بلا نتيجة رسمية
  const [x]=prepTeams([{...team("364","Liverpool",r),n:7,w:7}],{now:NOW});
  assert.ok(!x.r.some((m:any)=>m.e==="364-0"||m.e==="364-1"));
  // السطور كاملة (≤ 20) → الحصيلة تتعاود تتحسب من السطور، ماشي من الرقم الجاهز
  assert.equal(x.n,5);assert.equal(x.w,5);assert.equal(x.br,null);
  // وإذا بعد التنقية بقاو أقل من 5: بلا صفحة
  r[2]={...r[2],o:null};
  assert.equal(prepTeams([{...team("364","Liverpool",r),n:7,w:7}],{now:NOW}).length,0);
});

test("prepTeams: the record is recomputed when the given numbers disagree with the rows", ()=>{
  const r=Array.from({length:6},(_,i)=>rec(i,{hit:i%2===0}));
  const [x]=prepTeams([{...team("364","Liverpool",r),w:6}],{now:NOW});
  assert.equal(x.n,6);assert.equal(x.w,3);assert.equal(x.br,null);
});

test("prepTeams: same name, different id = different teams, the smaller one gets its league", ()=>{
  const men=Array.from({length:8},(_,i)=>rec(i));
  const uru=Array.from({length:5},(_,i)=>rec(i,{id:"5492",sl:"uru.1",l:"Liga AUF Uruguaya"}));
  const out=prepTeams([team("5492","Liverpool",uru,{sl:"uru.1",l:"Liga AUF Uruguaya"}),team("364","Liverpool",men)],{now:NOW});
  assert.equal(out.length,2);
  assert.equal(out[0].id,"364");assert.equal(out[0].dn,"Liverpool");
  assert.equal(out[1].dn,"Liverpool (Liga AUF Uruguaya)");
  // سطر فيه نفس الاسم بصح رقم آخر ما يدخلش لحصيلة هاد الفريق
  const mixed=[...men,rec(30,{id:"19971"})];
  const [m]=prepTeams([{...team("364","Liverpool",mixed),n:9}],{now:NOW});
  assert.ok(!m.r.some((x:any)=>x.e==="19971-30"));
});

const seoRows=[
  {e:"up1",s:"soccer",sl:"eng.1",l:"English Premier League",k:"2026-12-19T18:30:00+00:00",st:"pre",h:"Liverpool",a:"Tottenham Hotspur",hi:"364",ai:"367",hr:"10-3-4",ar:"6-4-7",p:null},
  {e:"w1",s:"soccer",sl:"eng.w.1",l:"English Women's Super League",k:"2026-12-19T13:00:00+00:00",st:"pre",h:"Liverpool",a:"Crystal Palace",hi:"19971",ai:"21037",hr:"3-2-4",ar:"2-2-5",p:null},
  {e:"364-6",s:"soccer",sl:"eng.1",l:"English Premier League",k:"2026-12-07T20:00:00.000Z",st:"post",h:"Liverpool",a:"Opp6",hi:"364",ai:"96",sh:2,sa:1,p:[0.6,0.2,0.2],at:"2026-12-07T17:00:00.000Z",o:"home",hit:true,br:0.4},
];
const men=Array.from({length:7},(_,i)=>rec(i,{hit:i!==3}));
const evil=Array.from({length:5},(_,i)=>rec(i,{id:"666",name:"<img src=x onerror=alert(1)>"}));
const teams=[team("364","Liverpool",men),team("666","<img src=x onerror=alert(1)>",evil)];

test("build: a page per team in 7 languages, honest record, sitemap rows", ()=>{
  const out=mkdtempSync(join(tmpdir(),"team-"));
  const r=build(seoRows,{out,now:NOW,teams,gate:false});
  assert.equal(r.teams,2);
  for(const L of LANGS)assert.ok(existsSync(join(out,L,"t","liverpool.html")),L);
  const en=readFileSync(join(out,"en/t/liverpool.html"),"utf8");
  assert.match(en,/Right 6 of 7 sealed picks/);
  assert.match(en,/<bdi dir="ltr">86%<\/bdi>/);
  assert.match(en,/Small sample/);
  assert.match(en,/"@type":"SportsTeam"/);
  assert.match(en,/rel="canonical" href="https:\/\/tikabro\.thenytkng\.workers\.dev\/en\/t\/liverpool"/);
  // الماتش الجاي: أولي ومكتوب أولي، مع رابط لصفحة الماتش
  assert.match(en,/Next match/);assert.match(en,/Preliminary estimate/);
  assert.match(en,/href="\/en\/m\/liverpool-vs-tottenham-hotspur-prediction-2026-12-19"/);
  // التوقع اللي عندو صفحة ماتش يتربط بيها
  assert.match(en,/href="\/en\/m\/liverpool-vs-opp6-prediction-2026-12-07"/);
  const ar=readFileSync(join(out,"ar/t/liverpool.html"),"utf8");
  assert.match(ar,/صاب 6 من 7 توقع مختوم/);assert.match(ar,/dir="rtl"/);
  const sm=readFileSync(join(out,"sitemap-m.xml"),"utf8");
  for(const L of LANGS)assert.match(sm,new RegExp(`/${L}/t/liverpool<`));
  assert.match(readFileSync(join(out,"en/m/index.html"),"utf8"),/href="\/en\/t\/liverpool"/);
});

test("match pages link to the right team by id (women's Liverpool ≠ men's Liverpool)", ()=>{
  const out=mkdtempSync(join(tmpdir(),"team-"));build(seoRows,{out,now:NOW,teams});
  const m=readFileSync(join(out,"en/m/liverpool-vs-tottenham-hotspur-prediction-2026-12-19.html"),"utf8");
  assert.match(m,/<a href="\/en\/t\/liverpool">All HADAF picks for Liverpool<\/a>/);
  const w=readFileSync(join(out,"en/m/liverpool-vs-crystal-palace-prediction-2026-12-19.html"),"utf8");
  assert.doesNotMatch(w,/\/en\/t\/liverpool/);
});

test("security: team names from outside are escaped everywhere", ()=>{
  const out=mkdtempSync(join(tmpdir(),"team-"));build(seoRows,{out,now:NOW,teams});
  const f=readdirSync(join(out,"en/t")).find(x=>x!=="liverpool.html")!;
  const html=readFileSync(join(out,"en/t",f),"utf8");
  assert.doesNotMatch(html,/<img src=x/);
  assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html.split('application/ld+json">')[1].split("</script>")[0],/<img/);
});

test("no team data (sql/054 not applied yet): no team pages, everything else still builds", ()=>{
  const out=mkdtempSync(join(tmpdir(),"team-"));
  const r=build(seoRows,{out,now:NOW});
  assert.equal(r.teams,0);
  assert.ok(!existsSync(join(out,"en/t")));
  assert.ok(existsSync(join(out,"en/m/index.html")));
});

test("file budget: 400 teams + 4000 matches stay under the free Workers limit, big leagues first", ()=>{
  const many=Array.from({length:4000},(_,i)=>({e:"x"+i,s:"soccer",sl:"x",l:"L",k:"2026-12-17T20:00:00+00:00",st:"post",h:"H"+i,a:"A"+i,hi:"h"+i,ai:"a"+i,p:[0.5,0.2,0.3],o:"home"}));
  const ts=Array.from({length:400},(_,i)=>team("t"+i,"Team "+i,Array.from({length:5},(_,j)=>rec(j,{id:"t"+i,name:"Team "+i})),i===399?{sl:"eng.1"}:{sl:"x"}));
  const out=mkdtempSync(join(tmpdir(),"team-"));
  const r=build(many,{out,now:NOW,teams:ts});
  assert.equal(r.teams,TEAM_MAX);
  assert.ok(r.files<=17000,String(r.files));
  assert.ok(existsSync(join(out,"en/t/team-399.html")),"big-league team kept");
});
