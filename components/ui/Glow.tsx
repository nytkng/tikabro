"use client";
// بقعة ضوء ناعمة تتبع الصبع/الفأرة فوق الكروت (.panel و .stage). سكريبت واحد مفوّض، بلا مكتبة.
// تكتب --mx و --my على الكرت اللي تحت المؤشر برك، مرة وحدة في كل frame.
import {useEffect} from "react";
export default function Glow(){
  useEffect(()=>{
    if(document.documentElement.classList.contains("lite")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let raf=0,last:HTMLElement|null=null,ev:PointerEvent|null=null;
    const run=()=>{raf=0;if(!ev)return;const el=(ev.target as Element|null)?.closest?.(".panel,.stage:not(.hero-lime)") as HTMLElement|null;
      if(last&&last!==el){last.style.removeProperty("--mx");last.style.removeProperty("--my")}
      if(el){const r=el.getBoundingClientRect();el.style.setProperty("--mx",(ev.clientX-r.left)+"px");el.style.setProperty("--my",(ev.clientY-r.top)+"px")}
      last=el};
    const on=(e:PointerEvent)=>{ev=e;if(!raf)raf=requestAnimationFrame(run)};
    document.addEventListener("pointermove",on,{passive:true});document.addEventListener("pointerdown",on,{passive:true});
    return()=>{document.removeEventListener("pointermove",on);document.removeEventListener("pointerdown",on);if(raf)cancelAnimationFrame(raf)};
  },[]);
  return null;
}
