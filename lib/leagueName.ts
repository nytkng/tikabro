// أسماء الدوريات بالفرنسية/الإنجليزية: معرّفات ESPN (eng.1، mens-college-basketball...) تولي أسماء مقروءة.
const EN:Record<string,string>={
  "eng.1":"Premier League","eng.2":"Championship","eng.fa":"FA Cup","eng.league_cup":"EFL Cup",
  "esp.1":"LaLiga","esp.copa_del_rey":"Copa del Rey","ita.1":"Serie A","ita.coppa_italia":"Coppa Italia",
  "ger.1":"Bundesliga","ger.dfb_pokal":"DFB-Pokal","fra.1":"Ligue 1","fra.coupe_de_france":"Coupe de France",
  "por.1":"Liga Portugal","ned.1":"Eredivisie","tur.1":"Süper Lig","ksa.1":"Saudi Pro League","alg.1":"Ligue 1 Algérie",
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
