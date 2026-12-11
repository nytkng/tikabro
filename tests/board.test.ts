// لوحة "صاب / غلط اليوم" (public/s/board.js + sql/050): الحساب صادق، الغلط يبان كيما الصاب، والتنبيه غير للي كمل دركا.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const src=readFileSync(new URL("../public/s/board.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const sql=readFileSync(new URL("../sql/050_scoreboard.sql",import.meta.url),"utf8");
const ctx:any={};vm.runInNewContext(src,ctx);
const B=ctx.HadafBoard;

const r=(e:string,o:any)=>({e,s:"soccer",k:"2026-12-10T20:00:00Z",st:"post",h:"H"+e,a:"A"+e,pk:"home",pp:0.5,p:[0.5,0.25,0.25],hit:null,...o});
const rows=[
  r("1",{hit:true,p:[0.7,0.2,0.1],r:"2026-12-10T22:00:00Z"}),   // قوي وصاب
  r("2",{hit:false,p:[0.65,0.25,0.1],r:"2026-12-10T22:05:00Z"}),// قوي وغلط
  r("3",{hit:true,s:"basketball",p:[0.55,0,0.45],w:true,r:"2026-12-10T21:00:00Z"}),
  r("4",{st:"in",sh:1,sa:0}),
  r("5",{st:"pre"}),
];

test("board: counts right, wrong, live and waiting; % only over finished", ()=>{
  const s=B.sum(rows);
  assert.equal(s.n,5);assert.equal(s.hit,2);assert.equal(s.miss,1);assert.equal(s.live,1);assert.equal(s.wait,1);
  assert.equal(s.done,3);assert.equal(s.pct,67);
  assert.equal(s.strongN,2);assert.equal(s.strongHit,1);
  assert.deepEqual({...s.by.soccer},{n:4,hit:1,miss:1});assert.deepEqual({...s.by.basketball},{n:1,hit:1,miss:0});
  assert.deepEqual({...s.women},{n:1,hit:1,miss:0});
  assert.equal(B.sum([]).pct,null,"no fake 0% before anything finished");
});

test("board: wrong ones are listed like right ones (newest first)", ()=>{
  assert.deepEqual(B.order(rows,"hit").map((m:any)=>m.e),["1","3"]);
  assert.deepEqual(B.order(rows,"miss").map((m:any)=>m.e),["2"]);
  assert.deepEqual(B.order(rows,"pend").map((m:any)=>m.e),["4","5"],"live first");
});

test("board: live 'right now' is provisional and never on a level score", ()=>{
  assert.equal(B.onTrack(r("x",{st:"in",sh:2,sa:1})),true);
  assert.equal(B.onTrack(r("x",{st:"in",sh:0,sa:1})),false);
  assert.equal(B.onTrack(r("x",{st:"in",sh:1,sa:1})),null);
  assert.equal(B.onTrack(r("x",{st:"post",sh:2,sa:1})),null);
  assert.equal(B.onTrack(r("x",{st:"in",sh:null,sa:null})),null);
});

test("board: toast only for matches that finished since the last refresh", ()=>{
  assert.equal(B.landed(null,rows).length,0,"first load: no toast");
  const before=B.snap([r("1",{hit:null}),r("2",{hit:false})]);
  const now=[r("1",{hit:true}),r("2",{hit:false}),r("9",{hit:true})];
  assert.deepEqual(B.landed(before,now).map((m:any)=>m.e),["1"]);
});

test("board: same verdict thresholds as V9 (0.60/0.20, 0.45/0.08)", ()=>{
  assert.equal(B.tier([0.61,0.2,0.19],true),"strong");
  assert.equal(B.tier([0.55,0.25,0.2],true),"lean");
  assert.equal(B.tier([0.4,0.3,0.3],true),"tossup");
  assert.equal(B.tier([0.62,0,0.38],false),"strong");
});

test("board: wired into the static home, CSP-safe, public key only", ()=>{
  assert.match(html,/<section class="sb" id="sb"/);
  assert.match(html,/<script src="\/s\/board\.js" defer><\/script>/);
  assert.match(src,/rpc\/hadaf_scoreboard/);assert.match(src,/sb_publishable_/);
  assert.doesNotMatch(src,/service_role|sb_secret_|eyJhbGciOi/);
  assert.doesNotMatch(src,/'\+m\.(h|a|l|c)\+'/,"team and league names always go through esc()");
  assert.doesNotMatch(src,/\b(bet|odds|stake|pari|رهان|مراهن)/i,"no betting words (Law 18-05)");
  const sw=readFileSync(new URL("../public/sw.js",import.meta.url),"utf8");assert.match(sw,/SHELL=\[[^\]]*"\/s\/board\.js"/);
});

test("sql/050: read-only, sealed rows only, official hit, bounded", ()=>{
  assert.doesNotMatch(sql.replace(/--.*$/gm,""),/\b(delete|drop|truncate|insert|update)\b/i);
  assert.match(sql,/join predictions p on p\.match_id = m\.eid and not coalesce\(p\.void, false\)/);
  assert.match(sql,/'hit', p\.hit/);assert.match(sql,/limit 600/);
  assert.match(sql,/grant execute on function public\.hadaf_scoreboard\(date\) to anon/);
});

test("board rows open the static match page (no Worker, no 1102), same slug as seo_pages", async ()=>{
  const {slugify}=await import("../scripts/seo_pages.mjs");
  const fn=src.match(/function slug\(x\)\{[^\n]+\}/)![0];
  const slug=new Function(fn+";return slug")();
  for(const n of ["Atlético Madrid","Bodø/Glimt","Radnički 1923","Johor Darul Ta'zim","  "])assert.equal(slug(n),slugify(n),n);
  assert.match(src,/data-alt="'\+href\(m\)/);assert.match(src,/method:"HEAD"/);
});
test("match page never recomputes a forecast after kick-off (honesty + CPU)", ()=>{
  const pg=readFileSync(new URL("../app/match/[id]/page.tsx",import.meta.url),"utf8");
  assert.match(pg,/m\.sport==="football"&&!m\.ext&&m\.state==="pre"\)/);
});

test("board: 'today' is a rolling 24 h window, never an empty 0/0 after midnight (sql/051)", ()=>{
  assert.match(src,/body:doff===0\?"\{\}":JSON\.stringify\(\{p_date:day\}\)/);
  const q=readFileSync(new URL("../sql/051_scoreboard_rolling.sql",import.meta.url),"utf8");
  assert.match(q,/case when p_date is null then now\(\) - interval '24 hours'/);assert.match(q,/m\.kickoff >= d\.t0/);
  assert.doesNotMatch(q.replace(/--.*$/gm,""),/\b(delete|drop|truncate|insert|update)\b/i);
});
