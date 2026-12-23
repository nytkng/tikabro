"use client";
/* «اسمع التحليل» (idea 039): التيليفون يقرا الجملة بصوتو. ما يبانش إذا المتصفح ما عندوش صوت لهاد اللغة. */
import {useEffect,useState} from "react";
export default function ListenButton({text,voiceLang,label,stopLabel}:{text:string;voiceLang:string;label:string;stopLabel:string}){
  const [ok,setOk]=useState(false);const [on,setOn]=useState(false);
  useEffect(()=>{
    const s=typeof window!=="undefined"?window.speechSynthesis:undefined;if(!s)return;
    const pick=()=>setOk(s.getVoices().some(v=>v.lang.toLowerCase().startsWith(voiceLang.slice(0,2))));
    pick();s.addEventListener?.("voiceschanged",pick);
    return()=>{s.removeEventListener?.("voiceschanged",pick);s.cancel()}},[voiceLang]);
  if(!ok)return null;
  const go=()=>{const s=window.speechSynthesis;
    if(on){s.cancel();setOn(false);return}
    const u=new SpeechSynthesisUtterance(text);u.lang=voiceLang;u.rate=0.95;
    const v=s.getVoices().find(x=>x.lang.toLowerCase().startsWith(voiceLang.slice(0,2)));if(v)u.voice=v;
    u.onend=()=>setOn(false);u.onerror=()=>setOn(false);s.cancel();s.speak(u);setOn(true);};
  return <button type="button" onClick={go} aria-pressed={on} className="mt-4 inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border border-line bg-s2 text-sm font-semibold text-white hover:bg-hover">
    <span aria-hidden>{on?"⏹":"🔊"}</span>{on?stopLabel:label}</button>}
