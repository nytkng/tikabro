// V12 1.2 / V13-3: الجزائر تمنع المراهنة على الخط (قانون 18-05). حتى كلمة رهان ولا اسم بوكماكر ما تبان للزائر.
// نفتشو الكود اللي يبان للزائر (الصفحات، المكونات، الترجمة، الصفحة الثابتة، صفحات SEO) بعد ما نحّيو التعليقات.
// الأسماء الداخلية (mkt_home، /slip، /value، valueBoard…) مسموحة: الكلمات الممنوعة تحت ما تجيش فيها.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {join,relative} from "node:path";
import {fileURLToPath} from "node:url";

const ROOT=fileURLToPath(new URL("..",import.meta.url));
function walk(dir:string,ext:RegExp,out:string[]=[]):string[]{
  for(const n of readdirSync(dir)){if(n==="node_modules"||n.startsWith("."))continue;
    const p=join(dir,n);const s=statSync(p);
    if(s.isDirectory())walk(p,ext,out);else if(ext.test(n))out.push(p)}
  return out;
}
const files=[
  ...walk(join(ROOT,"app"),/\.tsx$/),
  ...walk(join(ROOT,"components"),/\.tsx$/),
  join(ROOT,"lib/i18n.ts"),
  join(ROOT,"public/index.html"),
  ...readdirSync(join(ROOT,"public/s")).filter(n=>n.endsWith(".js")).map(n=>join(ROOT,"public/s",n)),
  join(ROOT,"scripts/seo_pages.mjs"),
];

const keepLines=(m:string)=>m.replace(/[^\n]/g," ");
/** نحّيو التعليقات: /* … *\/ و {/* … *\/} و <!-- … --> و // حتى آخر السطر (ماشي https://) */
export function stripComments(src:string):string{
  return src
    .replace(/<!--[\s\S]*?-->/g,keepLines)
    .replace(/\/\*[\s\S]*?\*\//g,keepLines)
    .split("\n").map(l=>l.replace(/(^|[\s;{}(),])\/\/(?!\/).*$/,"$1")).join("\n");
}

const BANNED:[string,RegExp][]=[
  ["DraftKings",/draft\s?kings/i],["FanDuel",/fan\s?duel/i],["bet365",/bet365/i],["1xBet",/1xbet/i],
  ["بوكماكر",/بوكماكر/],["كوطة",/كوطة/],["تراهن",/تراهن/],
  ["per 1 staked",/per 1 staked/i],["EV",/\bEV\b/],
  ["Smart slip",/smart slip/i],["القسيمة الذكية",/القسيمة الذكية/],["قيم اليوم",/قيم اليوم/],
];

test("stripComments keeps strings with URLs and drops comments", ()=>{
  assert.equal(stripComments('const u="https://x.dev/a"; // DraftKings').includes("DraftKings"),false);
  assert.equal(stripComments('const u="https://x.dev/a";').includes("https://x.dev/a"),true);
  assert.equal(stripComments("{/* بوكماكر */}<p>ok</p>").includes("بوكماكر"),false);
});

test("no betting words in user-visible source", ()=>{
  assert.ok(files.length>20,"scanned too few files: "+files.length);
  const hits:string[]=[];
  for(const f of files){
    const lines=stripComments(readFileSync(f,"utf8")).split("\n");
    lines.forEach((l,i)=>{for(const [name,re] of BANNED)if(re.test(l))hits.push(`${relative(ROOT,f)}:${i+1} ${name}`)});
  }
  assert.deepEqual(hits,[],"betting words found:\n"+hits.join("\n"));
});
