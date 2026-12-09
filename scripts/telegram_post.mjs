// ماكينة الظهور 3: الحسابات الرسمية تنشر وحدها: قناة Telegram @hadafbro و Bluesky @hadafbro.bsky.social و Mastodon @hadafbro@mastodon.social.
// الصباح: أهم توقعات اليوم (مختوم 🔒 ولا أولي ⏳، بالصدق). الليل: حصيلة الـ AI الحقيقية تاع اليوم (المختوم برك).
// المصدر: rpc/hadaf_seo (عمومي). الروابط تروح لصفحات الماتشات الثابتة (0 طلبات Worker).
// للتوقع فقط، بلا مراهنة (قانون 18-05): لا كوطات، لا روابط رهان.
// تشغيل: TELEGRAM_BOT_TOKEN=… TG_CHAT=@hadafbro node scripts/telegram_post.mjs morning|evening [--dry]
import {slugify,am,prelim} from "./seo_pages.mjs";
import {verdict} from "./verdict.mjs";

const SITE="https://tikabro.thenytkng.workers.dev";
const SUPA="https://tyhlxkcyyysyabkyyxtb.supabase.co",KEY="sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0";
const TZ="Africa/Algiers",THREE={soccer:1,rugby:1,"rugby-league":1};
// الدوريات اللي يتبعها جمهورنا أكثر: الترتيب حسب هاد القائمة
const BIG=["uefa.champions","eng.1","esp.1","alg.1","caf.champions","caf.nations","fifa.world","ita.1","fra.1","ger.1","uefa.europa","ksa.1","uefa.europa.conf","nba","ufc","nfl"];
const ICON={soccer:"⚽",basketball:"🏀",football:"🏈",hockey:"🏒",baseball:"⚾",mma:"🥊"};
const esc=s=>String(s??"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
const pc=x=>Math.round((+x||0)*100);
const dayDZ=t=>new Date(t).toLocaleDateString("en-CA",{timeZone:TZ});
const hm=t=>new Date(t).toLocaleTimeString("fr-FR",{timeZone:TZ,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const dateAr=t=>new Date(t).toLocaleDateString("ar-DZ-u-nu-latn",{timeZone:TZ,day:"numeric",month:"long"});
const rank=m=>{const i=BIG.indexOf(m.sl);return i<0?(m.s==="soccer"?50:99):i};
export const pageUrl=m=>`${SITE}/ar/m/tawaqqu-${slugify(m.h)||"home"}-vs-${slugify(m.a)||"away"}-${dayDZ(m.k)}`;
const side=(m,i)=>i===0?m.h:i===2?m.a:"تعادل";

export function morning(rows,now=Date.now(),n=10){
  const today=dayDZ(now);
  const ms=rows.filter(m=>m&&m.st==="pre"&&dayDZ(m.k)===today&&Date.parse(m.k)>now)
    .map(m=>({...m,sealed:!!m.p,pp:m.p||prelim(m)})).filter(m=>m.pp)
    .sort((a,b)=>rank(a)-rank(b)||a.k.localeCompare(b.k)).slice(0,n);
  if(!ms.length)return null;
  const lines=ms.map(m=>{const i=am(m.pp,!!THREE[m.s]);
    const V=verdict(m.pp,!!THREE[m.s],m.h,m.a,"ar");
    return `${ICON[m.s]||"🎯"} <b>${esc(m.h)} × ${esc(m.a)}</b> · ${hm(m.k)} ${m.sealed?"🔒":"⏳"}\n`+
      `   <b>${esc(V.head)}</b>\n   ${esc(V.sub)} · <a href="${pageUrl(m)}">التفاصيل</a>`});
  return `🌅 <b>توقعات الـ AI لليوم · ${esc(dateAr(now))}</b>\n\n${lines.join("\n\n")}\n\n`+
    `🔒 = مختوم قبل البداية وما يتبدلش · ⏳ = تقدير أولي، يتختم قبل البداية\n\n`+
    `🎯 ختم توقعك وتحدّى الـ AI: https://hadafbro.pages.dev\n📋 كل الماتشات: ${SITE}/ar/m/\n\n<i>للتوقع فقط، بلا مراهنة.</i>`;
}

export function evening(rows,now=Date.now(),n=8){
  const today=dayDZ(now);
  const done=rows.filter(m=>m&&m.p&&m.o&&dayDZ(m.k)===today);
  if(!done.length)return null;
  const hit=m=>m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.p,!!THREE[m.s])]);
  const w=done.filter(hit).length,N=done.length;
  const top=[...done].sort((a,b)=>rank(a)-rank(b)||a.k.localeCompare(b.k)).slice(0,n);
  const lines=top.map(m=>{const i=am(m.p,!!THREE[m.s]);
    return `${hit(m)?"✅":"❌"} ${esc(m.h)} <b>${esc(m.sh??"–")}-${esc(m.sa??"–")}</b> ${esc(m.a)}\n   الـ AI ختم: ${esc(side(m,i))} ${pc(m.p[i])}%`});
  return `🌙 <b>حصيلة الـ AI اليوم · ${esc(dateAr(now))}</b>\n\n`+
    `صاب <b>${w}</b> من <b>${N}</b> توقع مختوم (${Math.round(w*100/N)}%)\n`+
    `كل توقع تختم قبل البداية، والسجل مفتوح للجميع.\n\n${lines.join("\n\n")}\n\n`+
    `📊 السجل الكامل: ${SITE}/ai\n🔍 تحقّق بنفسك: ${SITE}/verify\n🎯 غدوة تحدّى الـ AI: https://hadafbro.pages.dev\n\n<i>للتوقع فقط، بلا مراهنة.</i>`;
}

// ── Bluesky: 300 حرف (grapheme) في المنشور، الرابط في كارطة تحت (external embed) ──
const G=s=>{try{return [...new Intl.Segmenter().segment(s)].length}catch(e){return [...s].length}};
function fit(head,lines,tail,max=295){const out=[head];for(const l of lines){const t=[...out,l,tail].join("\n");if(G(t)>max)break;out.push(l)}return [...out,tail].join("\n")}
export function bskyMorning(rows,now=Date.now(),max=295){
  const today=dayDZ(now);
  const ms=rows.filter(m=>m&&m.st==="pre"&&dayDZ(m.k)===today&&Date.parse(m.k)>now)
    .map(m=>({...m,sealed:!!m.p,pp:m.p||prelim(m)})).filter(m=>m.pp)
    .sort((a,b)=>rank(a)-rank(b)||a.k.localeCompare(b.k)).slice(0,10);
  if(!ms.length)return null;
  const lines=ms.map(m=>{const V=verdict(m.pp,!!THREE[m.s],m.h,m.a,"ar");return `${ICON[m.s]||"🎯"} ${m.h} × ${m.a} · ${hm(m.k)} ${m.sealed?"🔒":"⏳"}\n${V.head} · ${V.sub}`});
  return {text:fit(`🌅 توقعات الـ AI اليوم · ${dateAr(now)}`,lines,"🔒 مختوم · ⏳ أولي · بلا مراهنة",max),
    card:{uri:`${SITE}/ar/m/`,title:"توقعات الماتشات بالذكاء الاصطناعي · هدف",description:"كل توقع يتختم قبل البداية وما يتبدلش. السجل مفتوح. بلا مراهنة."}};
}
export function bskyEvening(rows,now=Date.now(),max=295){
  const today=dayDZ(now),done=rows.filter(m=>m&&m.p&&m.o&&dayDZ(m.k)===today);
  if(!done.length)return null;
  const hit=m=>m.hit===true||(m.hit==null&&m.o===["home","draw","away"][am(m.p,!!THREE[m.s])]);
  const w=done.filter(hit).length,N=done.length;
  const lines=[...done].sort((a,b)=>rank(a)-rank(b)||a.k.localeCompare(b.k)).slice(0,10).map(m=>`${hit(m)?"✅":"❌"} ${m.h} ${m.sh??"–"}-${m.sa??"–"} ${m.a}`);
  return {text:fit(`🌙 حصيلة الـ AI اليوم: صاب ${w} من ${N} توقع مختوم (${Math.round(w*100/N)}%)`,lines,"كل توقع تختم قبل البداية · بلا مراهنة",max),
    card:{uri:`${SITE}/ai`,title:"سجل الذكاء الاصطناعي · هدف",description:"كل التوقعات المختومة ونتائجها، مفتوحة للتحقق."}};
}
async function postBluesky(p){
  const id=process.env.BSKY_HANDLE||"hadafbro.bsky.social",pw=process.env.BLUESKY_APP_PASSWORD;
  if(!pw){console.log("bluesky: no app password, skipped");return}
  const X="https://bsky.social/xrpc/";
  const s=await fetch(X+"com.atproto.server.createSession",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({identifier:id,password:pw}),signal:AbortSignal.timeout(20000)});
  const sj=await s.json().catch(()=>({}));if(!s.ok||!sj.accessJwt)throw new Error("bluesky login: "+(sj.error||s.status));
  const rec={$type:"app.bsky.feed.post",text:p.text,langs:["ar"],createdAt:new Date().toISOString(),
    embed:{$type:"app.bsky.embed.external",external:p.card}};
  const r=await fetch(X+"com.atproto.repo.createRecord",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+sj.accessJwt},
    body:JSON.stringify({repo:sj.did,collection:"app.bsky.feed.post",record:rec}),signal:AbortSignal.timeout(20000)});
  const rj=await r.json().catch(()=>({}));if(!r.ok)throw new Error("bluesky post: "+(rj.error||r.status));
  console.log("bluesky posted",rj.uri);
}

// ── Mastodon: 500 حرف؛ الرابط يتحسب 23 حرف. الـ hashtags هوما طريقة الاكتشاف تما ──
const TAGS="#football #soccer #AI #predictions";
export function masto(mode,rows,now=Date.now()){
  const b=mode==="morning"?bskyMorning(rows,now,500-23-TAGS.length-4):bskyEvening(rows,now,500-23-TAGS.length-4);
  return b?b.text+"\n"+b.card.uri+"\n"+TAGS:null;
}
async function postMastodon(text,key){
  const tok=process.env.MASTODON_TOKEN,host=process.env.MASTODON_HOST||"https://mastodon.social";
  if(!tok){console.log("mastodon: no token, skipped");return}
  const r=await fetch(host+"/api/v1/statuses",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+tok,"Idempotency-Key":key},
    body:JSON.stringify({status:text,visibility:"public",language:"ar"}),signal:AbortSignal.timeout(20000)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error("mastodon: "+(j.error||r.status));
  console.log("mastodon posted",j.url);
}

async function main(){
  const mode=process.argv[2],dry=process.argv.includes("--dry");
  if(mode!=="morning"&&mode!=="evening")throw new Error("usage: morning|evening [--dry]");
  const r=await fetch(SUPA+"/rest/v1/rpc/hadaf_seo",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error("data HTTP "+r.status);
  const rows=await r.json();
  const text=mode==="morning"?morning(rows):evening(rows);
  const bp=mode==="morning"?bskyMorning(rows):bskyEvening(rows);
  const mp=masto(mode,rows);
  if(dry){console.log(text||"(telegram: nothing)");console.log("---- bluesky ----");console.log(bp?bp.text+"\n["+bp.card.uri+"]":"(nothing)");console.log("---- mastodon ----");console.log(mp||"(nothing)");return}
  let failed=0;const only=process.env.ONLY||"all";
  if(only!=="all"&&only!=="telegram")console.log("telegram: skipped (ONLY="+only+")");
  else if(text){try{await postTelegram(text)}catch(e){failed++;console.error(e.message)}}else console.log("telegram: nothing to post");
  if(only!=="all"&&only!=="bluesky")console.log("bluesky: skipped (ONLY="+only+")");
  else if(bp){try{await postBluesky(bp)}catch(e){failed++;console.error(e.message)}}else console.log("bluesky: nothing to post");
  if(only!=="all"&&only!=="mastodon")console.log("mastodon: skipped (ONLY="+only+")");
  else if(mp){try{await postMastodon(mp,"hadaf-"+mode+"-"+dayDZ(Date.now()))}catch(e){failed++;console.error(e.message)}}else console.log("mastodon: nothing to post");
  if(failed)process.exit(1);
}
async function postTelegram(text){
  const tok=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TG_CHAT||"@hadafbro";
  if(!tok){console.log("telegram: no token, skipped");return}
  const s=await fetch(`https://api.telegram.org/bot${tok}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({chat_id:chat,text,parse_mode:"HTML",link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(30000)});
  const j=await s.json().catch(()=>({}));
  // ما نطبعوش الـ token: نطبعو غير النتيجة
  if(!j.ok)throw new Error("telegram: "+(j.description||s.status));
  console.log("telegram posted message",j.result?.message_id,"to",chat);
}
if(import.meta.url===`file://${process.argv[1]}`)main().catch(e=>{console.error(e.message);process.exit(1)});
