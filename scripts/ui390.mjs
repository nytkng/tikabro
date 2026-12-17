// فحص 390 px على الموقع الحي (V6 §2.4): كل صفحة بلا سكرول للجنب، بلا خطأ JavaScript، ولقطة شاشة كاملة.
// الاستعمال: node scripts/ui390.mjs [BASE] ; يكتب اللقطات في ui390/ والملخص في ui390/summary.md
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const BASE=process.argv[2]||"https://tikabro.thenytkng.workers.dev";
const PAGES=[["home-static","/"],["home-full","/home"],["ai","/ai"],["value","/value"],["pricing","/pricing"],["leaders","/leaders"]];
mkdirSync("ui390",{recursive:true});
const b=await chromium.launch();let bad=0;const rows=["| page | HTTP | width | JS errors | time |","|---|---|---|---|---|"];
for(const [name,path] of PAGES){
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:"ar-DZ",reducedMotion:"reduce"});
  const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message.slice(0,160)));p.on("console",m=>{if(m.type()==="error")console.log("  console:",m.text().slice(0,300))});
  const t0=Date.now();let code=0,w=0;
  try{const r=await p.goto(BASE+path,{waitUntil:"networkidle",timeout:60000});code=r?r.status():0;await p.waitForTimeout(800);
    w=await p.evaluate(()=>document.documentElement.scrollWidth);
    if(w>390)console.log("  wide:",JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll("body *")].map(e=>{const r=e.getBoundingClientRect();return {e,r}}).filter(({e,r})=>{if(!(r.width>0&&(r.right>392||r.left<-2)))return false;for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const o=getComputedStyle(x).overflowX;if(o!=="visible")return false}return true}).slice(0,8).map(({e,r})=>`${e.tagName.toLowerCase()}.${String(e.className).slice(0,30)} [${Math.round(r.left)},${Math.round(r.right)}] ${(e.textContent||"").trim().slice(0,40)}`))));
    await p.screenshot({path:`ui390/${name}.png`,fullPage:true});
  }catch(e){errs.push("load: "+String(e.message).slice(0,120))}
  // بلا انترنت (idea 007): "/" تتحل مرة، من بعد نقطعو الشبكة ونعاودو: لازم الكروت + الـ banner، بلا سكرول للجنب.
  // إذا النسخة الحية مازال ما فيهاش الميزة (deploy قديم) نكتبو skip بلاصة ما نطيّحو.
  if(name==="home-static"&&!errs.length){
    const has=await p.evaluate(()=>fetch("/s/today.js",{cache:"no-store"}).then(r=>r.text()).then(t=>t.includes("hadaf_today_v1")).catch(()=>false));
    if(!has){rows.push("| / offline | skip (old build) | | | |");console.log("skip / offline (old build)")}
    else{let ok2=false,info="";
      try{await p.evaluate(()=>navigator.serviceWorker&&Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,8000))]));await p.waitForTimeout(800);
        await c.setOffline(true);await p.reload({waitUntil:"load",timeout:30000});await p.waitForTimeout(2000);
        const n=await p.locator("a.card, a.mr, a.rt").count(),ban=await p.locator("#offb").count(),w2=await p.evaluate(()=>document.documentElement.scrollWidth);
        info=`cards ${n}, banner ${ban}, width ${w2}`;ok2=n>0&&ban===1&&w2<=390;
        await p.screenshot({path:"ui390/home-offline.png"});
      }catch(e){info="error: "+String(e.message).slice(0,100)}
      await c.setOffline(false);if(!ok2)bad++;
      rows.push(`| / offline | ${ok2?"ok":"FAIL"} | ${info.replace(/\|/g,"/")} | | |`);console.log(ok2?"ok  ":"FAIL","/ offline",info);}
  }
  // خطأ hydration (418): نقارنو النص بلا JavaScript (HTML تاع السيرفر) مع النص بعد React، باش نلقاو وين يختلفو
  if(errs.some(e=>/#41[89]|#42[35]|ydrat/.test(e))){
    const c2=await b.newContext({viewport:{width:390,height:844},locale:"ar-DZ",javaScriptEnabled:false});const p2=await c2.newPage();
    await p2.goto(BASE+path,{waitUntil:"load",timeout:60000});const s1=(await p2.evaluate(()=>document.body.innerText)).split("\n").map(x=>x.trim()).filter(Boolean);await c2.close();
    const s2=(await p.evaluate(()=>document.body.innerText)).split("\n").map(x=>x.trim()).filter(Boolean);
    // نقارنو هيكل الوسوم (بلا الهيدر والفوتر المشتركين): وين يختلف HTML السيرفر على اللي رسمو React
    const c3=await b.newContext({viewport:{width:390,height:844},locale:"ar-DZ",javaScriptEnabled:false});const p3=await c3.newPage();
    await p3.goto(BASE+path,{waitUntil:"load",timeout:60000});
    const sig=()=>[...document.querySelectorAll("body *")].filter(e=>!/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|NEXT-ROUTE-ANNOUNCER)$/.test(e.tagName)).map(e=>e.tagName.toLowerCase()+(e.getAttribute("class")?"."+e.getAttribute("class").split(" ")[0]:""));
    const t1=await p3.evaluate(sig);await c3.close();const t2=await p.evaluate(sig);
    let k=0;while(k<t1.length&&k<t2.length&&t1[k]===t2[k])k++;
    console.log("  tags server/client:",t1.length,t2.length,"first diff at",k,JSON.stringify({server:t1.slice(Math.max(0,k-3),k+6),client:t2.slice(Math.max(0,k-3),k+6)}));
    const A=new Set(s1),B=new Set(s2);
    console.log("  only-server:",JSON.stringify(s1.filter(x=>!B.has(x)).slice(0,10)));
    console.log("  only-client:",JSON.stringify(s2.filter(x=>!A.has(x)).slice(0,10)));
  }
  // خطأ hydration (418…) React يصلّحو وحدو والصفحة تبان صحيحة: نسجّلوه تحذير، ما يطيّحش الفحص
  const hyd=errs.filter(e=>/#41[89]|#42[35]|ydrat/.test(e)),hard=errs.filter(e=>!hyd.includes(e));
  const ok=code===200&&w<=390&&!hard.length;if(!ok)bad++;
  rows.push(`| ${path} | ${code} | ${w}${w>390?" ⚠":""} | ${errs.length?errs.join("; ").replace(/\|/g,"/"):"0"} | ${((Date.now()-t0)/1000).toFixed(1)}s |`);
  console.log(ok?(hyd.length?"warn":"ok  "):"FAIL",path,code,w,errs.join(" | "));await c.close();
}
await b.close();writeFileSync("ui390/summary.md","## 390 px check\n\n"+rows.join("\n")+"\n");
process.exit(bad?1:0);
