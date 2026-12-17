// أسماء الدوريات بالفرنسية/الإنجليزية: معرّفات ESPN (eng.1، mens-college-basketball...) تولي أسماء مقروءة.
import {arLeague} from "./arabic";
const EN:Record<string,string>={
  "eng.1":"Premier League","eng.2":"Championship","eng.fa":"FA Cup","eng.league_cup":"EFL Cup",
  "esp.1":"LaLiga","esp.copa_del_rey":"Copa del Rey","ita.1":"Serie A","ita.coppa_italia":"Coppa Italia",
  "ger.1":"Bundesliga","ger.dfb_pokal":"DFB-Pokal","fra.1":"Ligue 1","fra.coupe_de_france":"Coupe de France",
  "por.1":"Liga Portugal","sco.tennents":"Scottish Cup","ned.1":"Eredivisie","tur.1":"Süper Lig","ksa.1":"Saudi Pro League","alg.1":"Ligue 1 Algérie",
  "uefa.champions":"Champions League","uefa.europa":"Europa League","uefa.europa.conf":"Conference League",
  "caf.champions":"CAF Champions League","caf.confed":"CAF Confederation Cup","usa.1":"MLS",
  "fifa.friendly":"International friendly","fifa.friendly.w":"Women's international friendly","fifa.world":"FIFA World Cup",
  "nba":"NBA","wnba":"WNBA","nhl":"NHL","nfl":"NFL","mlb":"MLB",
  "mens-college-basketball":"NCAA Basketball (M)","womens-college-basketball":"NCAA Basketball (W)",
  "mens-college-hockey":"NCAA Hockey (M)","womens-college-hockey":"NCAA Hockey (W)",
  "womens-college-volleyball":"NCAA Volleyball (W)","college-football":"NCAA Football",
};
export function leagueName(k:string):string{
  if(EN[k])return EN[k];
  return k.replace(/[._-]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
}

// V13-6: اسم الدوري للعرض بلا ما يخرج slug خام ("Ts 5109"، "nor.1"، "fifa.wworldq.uefa").
// الترتيب: العربية المعروفة → الإنجليزية المعروفة → الاسم من قاعدة البيانات (leagues / tsdb_leagues) → البلد + الدرجة → "دوري آخر".
type L3="ar"|"fr"|"en";
const CC:Record<string,[string,string,string]>={
  alg:["الجزائر","Algérie","Algeria"],mar:["المغرب","Maroc","Morocco"],tun:["تونس","Tunisie","Tunisia"],egy:["مصر","Égypte","Egypt"],ksa:["السعودية","Arabie saoudite","Saudi Arabia"],
  qat:["قطر","Qatar","Qatar"],uae:["الإمارات","Émirats","UAE"],eng:["إنجلترا","Angleterre","England"],esp:["إسبانيا","Espagne","Spain"],ita:["إيطاليا","Italie","Italy"],
  ger:["ألمانيا","Allemagne","Germany"],fra:["فرنسا","France","France"],por:["البرتغال","Portugal","Portugal"],ned:["هولندا","Pays-Bas","Netherlands"],bel:["بلجيكا","Belgique","Belgium"],
  tur:["تركيا","Turquie","Türkiye"],sco:["إسكتلندا","Écosse","Scotland"],nor:["النرويج","Norvège","Norway"],swe:["السويد","Suède","Sweden"],den:["الدنمارك","Danemark","Denmark"],
  fin:["فنلندا","Finlande","Finland"],rus:["روسيا","Russie","Russia"],gre:["اليونان","Grèce","Greece"],aut:["النمسا","Autriche","Austria"],sui:["سويسرا","Suisse","Switzerland"],
  pol:["بولندا","Pologne","Poland"],cze:["التشيك","Tchéquie","Czechia"],cro:["كرواتيا","Croatie","Croatia"],srb:["صربيا","Serbie","Serbia"],rou:["رومانيا","Roumanie","Romania"],
  ukr:["أوكرانيا","Ukraine","Ukraine"],irl:["إيرلندا","Irlande","Ireland"],wal:["ويلز","Pays de Galles","Wales"],bul:["بلغاريا","Bulgarie","Bulgaria"],hun:["المجر","Hongrie","Hungary"],
  isr:["إسرائيل","Israël","Israel"],cyp:["قبرص","Chypre","Cyprus"],bra:["البرازيل","Brésil","Brazil"],arg:["الأرجنتين","Argentine","Argentina"],mex:["المكسيك","Mexique","Mexico"],
  usa:["أمريكا","États-Unis","USA"],chi:["الشيلي","Chili","Chile"],col:["كولومبيا","Colombie","Colombia"],uru:["الأوروغواي","Uruguay","Uruguay"],per:["البيرو","Pérou","Peru"],
  ecu:["الإكوادور","Équateur","Ecuador"],par:["الباراغواي","Paraguay","Paraguay"],jpn:["اليابان","Japon","Japan"],kor:["كوريا","Corée","Korea"],chn:["الصين","Chine","China"],
  aus:["أستراليا","Australie","Australia"],ind:["الهند","Inde","India"],rsa:["جنوب أفريقيا","Afrique du Sud","South Africa"],nga:["نيجيريا","Nigeria","Nigeria"],gha:["غانا","Ghana","Ghana"],
  ken:["كينيا","Kenya","Kenya"],irn:["إيران","Iran","Iran"],idn:["إندونيسيا","Indonésie","Indonesia"],tha:["تايلاند","Thaïlande","Thailand"],mys:["ماليزيا","Malaisie","Malaysia"],
};
const CONF:Record<string,[string,string,string]>={uefa:["أوروبا","Europe","Europe"],caf:["أفريقيا","Afrique","Africa"],afc:["آسيا","Asie","Asia"],concacaf:["الكونكاكاف","CONCACAF","CONCACAF"],conmebol:["أمريكا الجنوبية","Amérique du Sud","South America"],ofc:["أوقيانوسيا","Océanie","Oceania"]};
const li=(l:string)=>l==="ar"?0:l==="fr"?1:2;
export function leagueLabel(k:string|null|undefined,lang:string="ar",names?:Record<string,string|null|undefined>|null):string{
  const key=(k||"").trim(),i=li(lang);
  const other=["دوري آخر","Autre compétition","Other competition"][i];
  if(!key||key==="?")return other;
  if(i===0){const a=arLeague(key);if(a)return a}
  if(EN[key])return EN[key];
  const db=names?.[key]?.trim();if(db)return db;
  if(/^ts-?\d+$/i.test(key)||/^\d+$/.test(key))return other;
  const m=/^([a-z]{3})\.(\d)$/.exec(key);
  if(m&&CC[m[1]]){const c=CC[m[1]][i];return i===0?`${c} · الدرجة ${m[2]}`:i===1?`${c} · D${m[2]}`:`${c} · Division ${m[2]}`}
  const q=/^fifa\.(w?)worldq\.([a-z]+)$/.exec(key);
  if(q){const w=q[1]?["سيدات · ","Féminin · ","Women · "][i]:"";const r=CONF[q[2]]?.[i]||q[2].toUpperCase();
    return w+["تصفيات كأس العالم (","Qualif. Coupe du monde (","World Cup qualifiers ("][i]+r+")"}
  if(m)return `${m[1].toUpperCase()} · ${m[2]}`;
  return leagueName(key);
}
