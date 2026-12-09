"use client";
// الشريط السفلي العايم في الهاتف (Design System v1): كبسولة زجاجية، والتبويب النشط يتوسّع بالليموني.
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";

const I:Record<string,React.ReactNode>={
  home:<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>,
  ai:<><circle cx="12" cy="12" r="8"/><path d="M12 12V4a8 8 0 0 1 8 8z"/></>,
  leaders:<path d="M8 20V11M12 20V5M16 20v-6M5 20h14"/>,
  me:<><circle cx="12" cy="9" r="3.5"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></>,
};

export default function BottomNav({items}:{items:{key:string;href:string;label:string}[]}){
  const path=usePathname()||"/";
  // يتخبّى كي تنزل باش ما يغطيش المحتوى، ويرجع كي تطلع ولا كي توصل لآخر الصفحة.
  const [hide,setHide]=useState(false);
  useEffect(()=>{let y=window.scrollY;const on=()=>{const n=window.scrollY,end=n+window.innerHeight>=document.documentElement.scrollHeight-8;
    setHide(!end&&n>y+4&&n>120);if(n<y-4||end)setHide(false);y=n};window.addEventListener("scroll",on,{passive:true});return()=>window.removeEventListener("scroll",on)},[]);
  const active=(h:string)=>h==="/home"?path==="/"||path.startsWith("/home")||path.startsWith("/match"):path.startsWith(h);
  return <nav aria-label="nav" data-hide={hide} className="bnav md:hidden fixed bottom-4 inset-x-0 z-40 mx-auto w-max max-w-[calc(100%-24px)] flex gap-1.5 p-1.5 rounded-full">
    {items.map(it=>{const on=active(it.href);return(
      <a key={it.key} href={it.href} aria-current={on?"page":undefined} aria-label={it.label}
        className={"h-12 min-w-12 inline-flex items-center justify-center gap-2 rounded-full transition-[background,padding] "+(on?"bnav-on px-4 bg-[#C6F432] text-[#0B0C09] font-bold":"px-3 bg-[#222326] text-[#A3A6A0]")}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{I[it.key]}</svg>
        {on&&<span className="text-[13px] whitespace-nowrap">{it.label}</span>}
      </a>);})}
  </nav>;
}
