// اختبارات فلتر التعليقات (قانون 18-05: بلا رهان، بلا روابط، بلا أرقام) وتقييم القسائم المحفوظة.
import "./_load.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
const {checkComment}=await import("../lib/moderation.ts");
const {legResult,aiPick,market}=await import("../lib/slips.ts");

const ok=(s:string)=>assert.equal(checkComment(s,"en"),null,s);
const why=(s:string)=>checkComment(s,"en");

test("moderation: التعليقات العادية تفوت", ()=>{
  for(const s of ["مبروك للمولودية","قلب الدفاع كان قوي","كلبي يتفرج معايا","score 2-1 then 3-1","Mahrez 90+5'","match du 09.12.2026","بنيك راهم يشجعو"])ok(s);
});

test("moderation: الطول بين 1 و 280", ()=>{
  assert.match(why("   ")!,/1 to 280/);assert.match(why("x".repeat(281))!,/1 to 280/);ok("x".repeat(280));
});

test("moderation: روابط، إيميلات وأرقام هاتف ممنوعين", ()=>{
  for(const s of ["https://x.dz","www.site","t.me/abc","wa.me/213","bit.ly/q","visit hadaf.bet"])assert.match(why(s)!,/Links/,s);
  assert.match(why("ecrire a moi@web.de")!,/Email/);
  for(const s of ["0550 12 34 56","+213 550-123-456","٠٥٥٠١٢٣٤٥٦","appelle 0661.22.33.44"])assert.match(why(s)!,/Phone/,s);
});

test("moderation: الرهان ممنوع حتى بسوابق التعريف والعطف", ()=>{
  for(const s of ["رهان","الرهان على هذا الماتش","والرهان","بالرهان","مراهنة","رهانات اليوم","paris sportif","pari sur le psg"])assert.match(why(s)!,/betting/,s);
});

test("moderation: أسماء مواقع الرهان حتى كي يفرّقوها", ()=>{
  for(const s of ["1xbet","1 x bet","Bet365!","mel bet","بيت وينر"])assert.match(why(s)!,/betting/,s);
});

test("moderation: السب بالعربية والفرنسية والإنجليزية", ()=>{
  for(const s of ["ntm","Ntm!","putain","enculé","الكلب","يا حمار","shit"])assert.match(why(s)!,/insults/,s);
});

test("moderation: الرسائل بالفرنسية والعربية", ()=>{
  assert.equal(checkComment("رهان"),"احترم الناس: بلا سب وبلا رهان.");
  assert.match(checkComment("1xbet","fr")!,/paris/);
});

test("slips: كل اختيار يتقيّم صح من النتيجة", ()=>{
  const cases:[string,number,number,boolean][]=[
    ["1",2,1,true],["1",1,1,false],["X",0,0,true],["2",0,1,true],
    ["1X",1,1,true],["1X",0,1,false],["X2",1,1,true],["12",1,1,false],["12",3,0,true],
    ["GG",1,1,true],["GG",2,0,false],["NG",2,0,true],["NG",1,1,false],
    ["O2.5",2,1,true],["O2.5",1,1,false],["U2.5",1,1,true],["O1.5",1,1,true],["U1.5",1,0,true],
    ["O3.5",2,2,true],["U3.5",2,1,true],["H+",1,0,true],["A+",1,0,false],["??",1,0,false],
  ];
  for(const [p,h,a,exp] of cases)assert.equal(legResult(p,h,a),exp,`${p} ${h}-${a}`);
});

test("slips: السوق وخيار الـ AI في نفس السوق", ()=>{
  assert.deepEqual(["1","X2","GG","H+","O2.5"].map(market),["1X2","DC","GG","TS","OU"]);
  const leg=(pick:string,p:[number,number,number],mk?:number[])=>({id:"1",pick,odds:"",h:"",a:"",lg:"",ko:"",p,mk});
  assert.equal(aiPick(leg("2",[50,30,20])),"1");
  assert.equal(aiPick(leg("1",[20,30,50])),"2");
  assert.equal(aiPick(leg("1",[30,40,30])),"X");
  assert.equal(aiPick(leg("1X",[30,30,40])),"X2");
  assert.equal(aiPick(leg("NG",[40,30,30],[0.6,0.5])),"GG");
  assert.equal(aiPick(leg("GG",[40,30,30])),"GG"); // بلا أسواق: 50% → GG
  assert.equal(aiPick(leg("U2.5",[40,30,30],[0.5,0.7])),"O2.5");
  assert.equal(aiPick(leg("O1.5",[40,30,30],[0.5,0.5,0.4,0.3])),"U1.5"); // λ=0.7 → أقل من 2 أهداف هو الأرجح
});
