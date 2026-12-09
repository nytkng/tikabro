"use client";
// كي تكون مباريات مباشرة، نحدّث الصفحة وحدها بلا ما يضغط المستعمل.
// كل تحديث = طلب كامل للـ Worker (100k في النهار برك، و10ms معالج لكل طلب)، لهذا:
// - غير كي تكون الصفحة قدام العين (visible)،
// - فرق عشوائي صغير باش ما يتحدثوش الناس كامل في نفس الثانية،
// - ونحبسو كي يكون الواحد ما لمس والو 20 دقيقة (تاب منسي مفتوح). أول لمسة ترجّعو.
import {useEffect} from "react";
import {useRouter} from "next/navigation";
const IDLE_MS=20*60*1000;
export default function LiveRefresh({on,every=60}:{on:boolean;every?:number}){
  const r=useRouter();
  useEffect(()=>{if(!on)return;
    let last=Date.now();const touch=()=>{last=Date.now()};
    const ev=["pointerdown","keydown","scroll","visibilitychange"] as const;
    for(const e of ev)document.addEventListener(e,touch,{passive:true});
    const ms=every*1000*(0.9+Math.random()*0.2);
    const t=setInterval(()=>{if(document.visibilityState==="visible"&&Date.now()-last<IDLE_MS)r.refresh()},ms);
    return()=>{clearInterval(t);for(const e of ev)document.removeEventListener(e,touch)};
  },[on,every,r]);
  return null;
}
