// صفحة الماتش (Error 1102): جدول الترتيب يتفكّ مرة وحدة ويتخزن مختصر، والأهداف والمرتبة يخرجو منو بنفس النتيجة تاع قبل.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import "./_load.ts";
const {compactStandings,goalsFrom,ranksFrom}=await import("../lib/espn.ts");
const e=(id:string,gp:number,gf:number,ga:number,rank?:number)=>({team:{id},stats:[{name:"gamesPlayed",value:gp},{name:"pointsFor",value:gf},{name:"pointsAgainst",value:ga},...(rank?[{name:"rank",value:rank}]:[])]});
const one={children:[{standings:{entries:[e("1",10,20,5,1),e("2",10,15,10,2),e("3",10,10,12,3),e("4",10,8,20),{team:null}]}}]};

test("standings: compact once, goals and ranks match the old maps", ()=>{
  const t=compactStandings(one);
  assert.equal(t.groups,1);assert.equal(t.rows.length,4);
  const g=goalsFrom(t)!;assert.deepEqual({...g.map.get("1")},{gp:10,gf:20,ga:5});assert.equal(g.avg,53/40);
  const r=ranksFrom(t)!;assert.equal(r.get("1"),1);assert.equal(r.get("4"),4,"missing rank → position");
});
test("standings: groups (UCL league phase split) give goals but no single rank", ()=>{
  const t=compactStandings({children:[one.children[0],{standings:{entries:[e("5",3,4,4,1)]}}]});
  assert.equal(t.groups,2);assert.equal(ranksFrom(t),null);assert.ok(goalsFrom(t));
  assert.equal(goalsFrom(compactStandings({})),null);
});
test("standings: one fetch + parse per path, shared by goalsMap and rankMap (1102 fix)", ()=>{
  const s=readFileSync(new URL("../lib/espn.ts",import.meta.url),"utf8");
  assert.equal((s.match(/apis\/v2\/sports\/\$\{path\}\/standings/g)||[]).length,1);
  assert.match(s,/memo\("standings:"\+path,6\*3600e3/);
});
