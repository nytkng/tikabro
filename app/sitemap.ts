import type {MetadataRoute} from "next";
import {db} from "@/lib/db";
import {SITE_URL,TOP_LEAGUES,IND_SPORTS_SEO} from "@/lib/seo";
export const revalidate=3600;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const now=new Date();
  const fixed:MetadataRoute.Sitemap=[
    {url:SITE_URL+"/",changeFrequency:"hourly",priority:1,lastModified:now},
    {url:SITE_URL+"/value",changeFrequency:"hourly",priority:0.8,lastModified:now},
    ...["/ai","/rankings","/leaders","/groups"].map(p=>({url:SITE_URL+p,changeFrequency:"daily" as const,priority:0.7})),
    ...IND_SPORTS_SEO.map(s=>({url:`${SITE_URL}/individual/${s}`,changeFrequency:"daily" as const,priority:0.6})),
    ...TOP_LEAGUES.map(([s,l])=>({url:`${SITE_URL}/league/${s}/${l}`,changeFrequency:"daily" as const,priority:0.7})),
  ];
  // V18: صفحات /match/ ما بقاتش هنا: كل ماتش عندو صفحة ثابتة في sitemap-m.xml (نفس المحتوى = تكرار، وكل زيارة تاع Google كانت تاكل من الـ Worker)
  const tr=await db<{key:string}[]>(`team_ratings?n=gte.20&select=key&order=elo.desc&limit=200`).catch(()=>null);
  const teams=(tr||[]).map(r=>{const [sp,i]=r.key.split(":");return {url:`${SITE_URL}/team/${sp}/${i}`,changeFrequency:"daily" as const,priority:0.6}});
  return [...fixed,...teams];
}
