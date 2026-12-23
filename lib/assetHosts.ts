// قائمة الهوستات المسموح نعرضو منهم صور (hadaf-visual-assets). تستعملها صفحة /credits و workflow assets.yml.
export const ASSET_HOSTS:{host:string;what:string;licence:string;link:string}[]=[
  {host:"a.espncdn.com",what:"Team crests, league logos, flags (as served by ESPN's public feed, for identification)",licence:"Trademarks of their owners; shown unedited to identify the match",link:"https://www.espn.com"},
  {host:"www.thesportsdb.com",what:"Team badges and league logos for sports outside ESPN",licence:"TheSportsDB terms (community data); badges are trademarks of their owners",link:"https://www.thesportsdb.com"},
  {host:"r2.thesportsdb.com",what:"Same as above (TheSportsDB image CDN)",licence:"TheSportsDB terms",link:"https://www.thesportsdb.com"},
  {host:"upload.wikimedia.org",what:"Freely licensed photos, only files checked one by one",licence:"Per file (CC0 / CC BY / CC BY-SA), credited where used",link:"https://commons.wikimedia.org"},
];
export const OUR_ART=[
  "Sealed ticket cards, share cards and OG images: drawn by HADAF with next/og (CSS only).",
  "Kit avatars on line-ups: SVG jerseys drawn by HADAF in each team's colours, used for every player without a free photo.",
  "Player photos on line-ups: Wikimedia Commons files under CC0, public domain, CC BY or CC BY-SA only, with no extra restriction such as personality rights; author, licence and link are shown under each line-up. Arabic player names: Wikidata (CC0), ESPN ids bridged with the Reep register v0 (CC0).",
  "Fonts: Cairo (SIL Open Font License), Barlow Condensed (SIL OFL), IBM Plex Sans Arabic (SIL OFL).",
  "Data: ESPN public JSON, TheSportsDB, openfootball (public domain), schochastics/football-data (ODC-BY), TipsAudit (CC BY 4.0), Cricsheet (ODC-BY), Lahman baseball database (CC BY-SA 3.0).",
  "The information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at www.retrosheet.org.",
];
// نقبلو الهوست بالضبط ولا أي هوست فرعي تاع نفس الشركة (a1.espncdn.com، r2.thesportsdb.com…)
const BASES=["espncdn.com","espn.com","thesportsdb.com","wikimedia.org"];
export function allowedImg(u?:string|null):string|null{
  if(!u)return null;
  try{const x=new URL(u);if(x.protocol!=="https:")return null;const h=x.hostname;
    return ASSET_HOSTS.some(a=>a.host===h)||BASES.some(b=>h===b||h.endsWith("."+b))?u:null}catch{return null}
}
