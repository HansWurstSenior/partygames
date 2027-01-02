(()=>{'use strict';
const app=document.getElementById('kn-app'),out=document.getElementById('kn-content'),menu=document.getElementById('screen-menu'),rules=document.getElementById('kn-rules');
if(!app||!out||!menu||!rules||!['kn-title','kn-rules-button','kn-exit','kn-rules-title','kn-rules-close','kn-rules-content'].every(id=>document.getElementById(id))){window.PartygamesHealth?.fail('Kniffeln DOM incomplete');return;}
const L=window.collectionL;
const esc=window.escapeHTML;
const buzz=window.PartygamesUI.buzz;
function randDie(){const a=new Uint32Array(1),lim=Math.floor(4294967296/6)*6;do{crypto.getRandomValues(a)}while(a[0]>=lim);return(a[0]%6)+1;}
function randDie10(){const a=new Uint32Array(1),lim=Math.floor(4294967296/10)*10;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%10;}
function rollDieFor(idx,game){return (game?.knVariant==='extreme'&&idx===5)?randDie10():randDie();}

const UPPER=['ones','twos','threes','fours','fives','sixes'];
const LOWER_CLASSIC=['threeKind','fourKind','fullHouse','smallStraight','largeStraight','yahtzee','chance'];
const LOWER_PRO=['threeKind','fourKind','twoPairs','threePairs','fullHouse','bigFullHouse','smallStraight','largeStraight','highway','yahtzee','extremeKniffel','chance'];
const LOWER_EXTREME=['threeKind','fourKind','twoPairs','threePairs','twoTriples','fullHouse','bigFullHouse','smallStraight','largeStraight','highway','yahtzee','extremeKniffel','tenOrLess','thirtyThreeOrMore','chance','superChance'];
const LOWER=LOWER_EXTREME;
const ALL_CATS=[...UPPER,...LOWER];

const SUM_5_TO_39=Array.from({length:35},(_,i)=>i+5);
const CAT_META={
 ones:{de:'Einser',en:'Aces',pd:'Eener',hintDe:'Alle 1er',hintEn:'All 1s',hintPd:'All 1er',fullDe:'Zählt die Summe aller gewürfelten Einsen.',fullEn:'Counts the sum of all rolled 1s.',fullPd:'Tellt de Summ vun all wörpelten Eeners.',options:[0,1,2,3,4,5,6]},
 twos:{de:'Zweier',en:'Twos',pd:'Tweeer',hintDe:'Alle 2er',hintEn:'All 2s',hintPd:'All 2er',fullDe:'Zählt die Summe aller gewürfelten Zweien.',fullEn:'Counts the sum of all rolled 2s.',fullPd:'Tellt de Summ vun all wörpelten Tweeers.',options:[0,2,4,6,8,10,12]},
 threes:{de:'Dreier',en:'Threes',pd:'Dreier',hintDe:'Alle 3er',hintEn:'All 3s',hintPd:'All 3er',fullDe:'Zählt die Summe aller gewürfelten Dreien.',fullEn:'Counts the sum of all rolled 3s.',fullPd:'Tellt de Summ vun all wörpelten Dreiers.',options:[0,3,6,9,12,15,18]},
 fours:{de:'Vierer',en:'Fours',pd:'Veerer',hintDe:'Alle 4er',hintEn:'All 4s',hintPd:'All 4er',fullDe:'Zählt die Summe aller gewürfelten Vieren.',fullEn:'Counts the sum of all rolled 4s.',fullPd:'Tellt de Summ vun all wörpelten Veerers.',options:[0,4,8,12,16,20,24]},
 fives:{de:'Fünfer',en:'Fives',pd:'Fiever',hintDe:'Alle 5er',hintEn:'All 5s',hintPd:'All 5er',fullDe:'Zählt die Summe aller gewürfelten Fünfen.',fullEn:'Counts the sum of all rolled 5s.',fullPd:'Tellt de Summ vun all wörpelten Fievers.',options:[0,5,10,15,20,25,30]},
 sixes:{de:'Sechser',en:'Sixes',pd:'Sösser',hintDe:'Alle 6er',hintEn:'All 6s',hintPd:'All 6er',fullDe:'Zählt die Summe aller gewürfelten Sechsen.',fullEn:'Counts the sum of all rolled 6s.',fullPd:'Tellt de Summ vun all wörpelten Sössers.',options:[0,6,12,18,24,30,36]},
 threeKind:{de:'Dreierpasch',en:'3 of a Kind',pd:'Dreierpasch',hintDe:'Alle Augen (3+ Gl.)',hintEn:'All dice (3+ same)',hintPd:'All Ogen (3+ Gl.)',fullDe:'Mindestens 3 gleiche Würfel – zählt die Augensumme aller Würfel.',fullEn:'At least 3 of a kind — scores the sum of all dice.',fullPd:'Tominnst 3 glieke Wörpel – tellt de Ogensumm vun all Wörpel.',options:[0,...SUM_5_TO_39]},
 fourKind:{de:'Viererpasch',en:'4 of a Kind',pd:'Veererpasch',hintDe:'Alle Augen (4+ Gl.)',hintEn:'All dice (4+ same)',hintPd:'All Ogen (4+ Gl.)',fullDe:'Mindestens 4 gleiche Würfel – zählt die Augensumme aller Würfel.',fullEn:'At least 4 of a kind — scores the sum of all dice.',fullPd:'Tominnst 4 glieke Wörpel – tellt de Ogensumm vun all Wörpel.',options:[0,...SUM_5_TO_39]},
 twoPairs:{de:'Zwei Paare',en:'Two Pairs',pd:'Twee Paare',hintDe:'Alle Augen (2 Paare)',hintEn:'All dice (2 pairs)',hintPd:'All Ogen (2 Paare)',fullDe:'Zwei verschiedene Paare – zählt die Augensumme aller Würfel (4 Gleiche zählen nicht).',fullEn:'Two distinct pairs — scores the sum of all dice (4 of a kind does not count).',fullPd:'Twee verscheden Paare – tellt de Ogensumm vun all Wörpel (4 Glieke tellt nich).',options:[0,...SUM_5_TO_39]},
 threePairs:{de:'Drei Paare',en:'Three Pairs',pd:'Dree Paare',hintDe:'35 Pkt. (3 Paare)',hintEn:'35 pts (3 pairs)',hintPd:'35 Pkt. (3 Paare)',fullDe:'Drei verschiedene Paare – bringt fest 35 Punkte (4+2 oder 6 Gleiche zählen nicht).',fullEn:'Three distinct pairs — scores a fixed 35 points (4+2 or 6 of a kind do not count).',fullPd:'Dree verscheden Paare – bringt fast 35 Punkte (4+2 oder 6 Glieke tellt nich).',options:[0,35]},
 fullHouse:{de:'Full House',en:'Full House',pd:'Full House',hintDe:'25 Pkt. (3 + 2 Gl.)',hintEn:'25 pts (3 + 2 same)',hintPd:'25 Pkt. (3 + 2 Gl.)',fullDe:'Ein Drilling und ein Paar (3 + 2 Gleiche) – bringt fest 25 Punkte.',fullEn:'Three of a kind plus a pair (3 + 2) — scores a fixed 25 points.',fullPd:'Een Drilling un een Paar (3 + 2 Glieke) – bringt fast 25 Punkte.',options:[0,25]},
 twoTriples:{de:'Zwei Dreier',en:'Two Triples',pd:'Twee Dreiers',hintDe:'45 Pkt. (3 + 3 Gl.)',hintEn:'45 pts (3 + 3 same)',hintPd:'45 Pkt. (3 + 3 Gl.)',fullDe:'Zwei verschiedene Drillinge (3 + 3 Gleiche) – bringt fest 45 Punkte (6 Gleiche zählen nicht).',fullEn:'Two distinct triples (3 + 3 of a kind) — scores a fixed 45 points (6 of a kind does not count).',fullPd:'Twee verscheden Drillings (3 + 3 Glieke) – bringt fast 45 Punkte (6 Glieke tellt nich).',options:[0,45]},
 bigFullHouse:{de:'Großes Full House',en:'Big Full House',pd:'Groot Full House',hintDe:'45 Pkt. (4 + 2 Gl.)',hintEn:'45 pts (4 + 2 same)',hintPd:'45 Pkt. (4 + 2 Gl.)',fullDe:'Ein Vierling und ein Paar (4 + 2 Gleiche) – bringt fest 45 Punkte (6 Gleiche zählen nicht).',fullEn:'Four of a kind plus a pair (4 + 2) — scores a fixed 45 points (6 of a kind does not count).',fullPd:'Een Veerling un een Paar (4 + 2 Glieke) – bringt fast 45 Punkte (6 Glieke tellt nich).',options:[0,45]},
 smallStraight:{de:'Kleine Straße',en:'Small Straight',pd:'Lütte Straat',hintDe:'30 Pkt. (4er-Folge)',hintEn:'30 pts (4 in a row)',hintPd:'30 Pkt. (4er-Reeg)',fullDe:'Vier aufeinanderfolgende Zahlen (z. B. 1–4, 2–5, 3–6; in Extreme auch 0–3 / 4–7) – bringt 30 Punkte.',fullEn:'Four consecutive numbers (e.g. 1–4, 2–5, 3–6; in Extreme also 0–3 / 4–7) — scores 30 points.',fullPd:'Veer up’nannerfolgeln Tallen (t. B. 1–4, 2–5, 3–6; in Extreme ok 0–3 / 4–7) – bringt 30 Punkte.',options:[0,30]},
 largeStraight:{de:'Große Straße',en:'Large Straight',pd:'Grote Straat',hintDe:'40 Pkt. (5er-Folge)',hintEn:'40 pts (5 in a row)',hintPd:'40 Pkt. (5er-Reeg)',fullDe:'Fünf aufeinanderfolgende Zahlen (1–5 oder 2–6; in Extreme auch 0–4 / 3–7) – bringt 40 Punkte.',fullEn:'Five consecutive numbers (1–5 or 2–6; in Extreme also 0–4 / 3–7) — scores 40 points.',fullPd:'Fiev up’nannerfolgeln Tallen (1–5 oder 2–6; in Extreme ok 0–4 / 3–7) – bringt 40 Punkte.',options:[0,40]},
 highway:{de:'Highway',en:'Highway',pd:'Highway',hintDe:'50 Pkt. (6er-Folge)',hintEn:'50 pts (6 in a row)',hintPd:'50 Pkt. (6er-Reeg)',fullDe:'Sechs aufeinanderfolgende Zahlen (1–6; in Extreme auch 0–5 oder 2–7) – bringt 50 Punkte.',fullEn:'Six consecutive numbers (1–6; in Extreme also 0–5 or 2–7) — scores 50 points.',fullPd:'Söss up’nannerfolgeln Tallen (1–6; in Extreme ok 0–5 oder 2–7) – bringt 50 Punkte.',options:[0,50]},
 extremeKniffel:{de:'Kniffel Extrem',en:'Yahtzee Extreme',pd:'Kniffel Extrem',hintDe:'75 Pkt. (6 Gleiche)',hintEn:'75 pts (6 of a kind)',hintPd:'75 Pkt. (6 Glieke)',fullDe:'Alle 6 Würfel zeigen dieselbe Zahl – bringt 75 Punkte (Folge-Bonus je nach gewählter Bonusregel).',fullEn:'All 6 dice show the same number — scores 75 points (extra bonus depends on selected rule).',fullPd:'All 6 Wörpel wiest desülve Tall – bringt 75 Punkte (Folge-Bonus na wählte Bonusregel).',options:[0,75]},
 yahtzee:{de:'Kniffel',en:'Yahtzee',pd:'Kniffel',hintDe:'50 Pkt. (5 Gleiche)',hintEn:'50 pts (5 of a kind)',hintPd:'50 Pkt. (5 Glieke)',fullDe:'Mindestens 5 Würfel zeigen dieselbe Zahl – bringt 50 Punkte.',fullEn:'At least 5 dice show the same number — scores 50 points.',fullPd:'Tominnst 5 Wörpel wiest desülve Tall – bringt 50 Punkte.',options:[0,50]},
 tenOrLess:{de:'10 oder weniger',en:'10 or Less',pd:'10 oder weniger',hintDe:'40 Pkt. (Summe ≤ 10)',hintEn:'40 pts (sum ≤ 10)',hintPd:'40 Pkt. (Summ ≤ 10)',fullDe:'Die Augensumme aller 6 Würfel beträgt höchstens 10 – bringt fest 40 Punkte.',fullEn:'The sum of all 6 dice is 10 or less — scores a fixed 40 points.',fullPd:'De Ogensumm vun all 6 Wörpel is hööchstens 10 – bringt fast 40 Punkte.',options:[0,40]},
 thirtyThreeOrMore:{de:'33 oder mehr',en:'33 or More',pd:'33 oder mehr',hintDe:'40 Pkt. (Summe ≥ 33)',hintEn:'40 pts (sum ≥ 33)',hintPd:'40 Pkt. (Summ ≥ 33)',fullDe:'Die Augensumme aller 6 Würfel beträgt mindestens 33 – bringt fest 40 Punkte.',fullEn:'The sum of all 6 dice is 33 or more — scores a fixed 40 points.',fullPd:'De Ogensumm vun all 6 Wörpel is tominnst 33 – bringt fast 40 Punkte.',options:[0,40]},
 chance:{de:'Chance',en:'Chance',pd:'Chance',hintDe:'Alle Augen',hintEn:'All dice',hintPd:'All Ogen',fullDe:'Beliebiger Wurf – zählt die Augensumme aller Würfel.',fullEn:'Any roll — scores the sum of all dice.',fullPd:'Beliebigen Worp – tellt de Ogensumm vun all Wörpel.',options:[0,...SUM_5_TO_39]},
 superChance:{de:'Super Chance',en:'Super Chance',pd:'Super Chance',hintDe:'Alle Augen × 2',hintEn:'All dice × 2',hintPd:'All Ogen × 2',fullDe:'Beliebiger Wurf – zählt die doppelte Augensumme aller 6 Würfel.',fullEn:'Any roll — scores double the sum of all 6 dice.',fullPd:'Beliebigen Worp – tellt de dubbele Ogensumm vun all 6 Wörpel.',options:[0,...SUM_5_TO_39.map(v=>v*2)]}
};

const MULTI_RULES=['scratch-100','joker-100','bonus-50-free','none'];
const ENTRY_ORDERS=['free','top-down'];
const KN_VARIANTS=['classic','pro','extreme'];
function isExtremeKniffel(sheet){return sheet?.knVariant==='pro'||sheet?.knVariant==='extreme';}
function isD10Kniffel(sheet){return sheet?.knVariant==='extreme';}
function canUseExtraChip(game){if(!game||game.over||!isD10Kniffel(game)||!['digital','online'].includes(game.mode))return false;const sh=game.sheets[game.current];return !!(game.hasRolled&&game.rollsLeft===0&&!game.extraRollUsed&&sh&&(sh.extraChips||0)>0);}
function lowerCatsForSheet(sheet){
 if(!sheet)return LOWER_CLASSIC;
 if(sheet.knVariant==='extreme')return LOWER_EXTREME;
 if(sheet.knVariant==='pro')return LOWER_PRO;
 return LOWER_CLASSIC;
}
function activeCatsForSheet(sheet){
 return [...UPPER,...lowerCatsForSheet(sheet)];
}
function isTopDown(sheet){return sheet?.entryOrder==='top-down';}
function nextTopDownCat(sheet){
 if(!sheet)return null;
 return activeCatsForSheet(sheet).find(c=>sheet[c]===null)||null;
}
function rowActiveCats(sheet){
 if(!sheet)return [];
 if(isTopDown(sheet)){
  const next=nextTopDownCat(sheet);
  return next?[next]:[];
 }
 return ALL_CATS.filter(c=>sheet[c]===null);
}

function validDice(dice,sheet=null){const d10=sheet?isD10Kniffel(sheet):true;return Array.isArray(dice)&&(dice.length===5||dice.length===6)&&dice.every((d,i)=>Number.isInteger(d)&&(i===5&&d10?(d>=0&&d<=9):(d>=1&&d<=6)))}
function isFiveOfAKind(dice){if(!validDice(dice))return false;const c=Array(10).fill(0);for(const d of dice)c[d]++;return c.some(n=>n>=5);}
function allowedOptionsForCat(cat,sheet){
 const base=CAT_META[cat]?.options||[];
 if(['threeKind','fourKind','twoPairs','chance'].includes(cat)){
  if(!isExtremeKniffel(sheet))return [0,...Array.from({length:26},(_,i)=>i+5)];
  if(!isD10Kniffel(sheet))return [0,...Array.from({length:31},(_,i)=>i+6)];
 }
 return base;
}
function activeMultiRule(sheet){return MULTI_RULES.includes(sheet?.multiRule)?sheet.multiRule:'scratch-100';}
function extraYahtzeePoints(sheet){
 if(isD10Kniffel(sheet))return 0;
 const rule=activeMultiRule(sheet);
 if(rule==='none')return 0;
 if(rule==='bonus-50-free')return 50;
 return isExtremeKniffel(sheet)?50:100;
}
function extremeBonusPoints(sheet){
 const rule=activeMultiRule(sheet);
 if(rule==='none')return 0;
 if(isExtremeKniffel(sheet))return 100;
 return 0;
}
function isSixOfAKind(dice,sheet){return isExtremeKniffel(sheet)&&Array.isArray(dice)&&dice.length===6&&dice.every(d=>d===dice[0]);}
function jokerActive(dice,sheet){
 if(!isFiveOfAKind(dice)||!sheet)return false;
 const rule=activeMultiRule(sheet);
 if(rule==='none')return false;
 const isSix=isSixOfAKind(dice,sheet);
 const extFollow=isSix&&sheet.extremeKniffel===75&&extremeBonusPoints(sheet)>0;
 const extOpen=isSix&&sheet.extremeKniffel===null;
 const fiveFollow=!extFollow&&!extOpen&&!isD10Kniffel(sheet)&&sheet.yahtzee===50&&extraYahtzeePoints(sheet)>0;
 if(rule==='scratch-100'||rule==='bonus-50-free')return extFollow||fiveFollow;
 if(isD10Kniffel(sheet))return extFollow;
 return extFollow||fiveFollow||(!extOpen&&sheet.yahtzee===0);
}
function scoringCategories(dice,sheet){
 if(!validDice(dice,sheet)||!sheet)return [];
 if(isTopDown(sheet)){
  const next=nextTopDownCat(sheet);
  return next?[next]:[];
 }
 const open=activeCatsForSheet(sheet).filter(c=>sheet[c]===null);
 if(!jokerActive(dice,sheet))return open;
 const rule=activeMultiRule(sheet);
 if(rule==='scratch-100'||rule==='bonus-50-free')return open;
 const c=Array(10).fill(0);for(const d of dice)c[d]++;
 const face=c.findIndex(n=>n>=5);
 const matching=face>=1&&face<=6?UPPER[face-1]:null;if(matching&&sheet[matching]===null)return [matching];
 const activeLower=lowerCatsForSheet(sheet);
 const lower=activeLower.filter(k=>sheet[k]===null);return lower.length?lower:UPPER.filter(k=>sheet[k]===null);
}
function maxCategoryScore(cat,dice,sum){
 const idx=UPPER.indexOf(cat);
 if(idx>=0)return (Array.isArray(dice)?dice.length:5)*(idx+1);
 if(cat==='threePairs')return 35;
 if(cat==='fullHouse')return 25;
 if(cat==='twoTriples'||cat==='bigFullHouse')return 45;
 if(cat==='tenOrLess'||cat==='thirtyThreeOrMore')return 40;
 if(cat==='superChance')return sum*2;
 if(cat==='smallStraight')return 30;
 if(cat==='largeStraight')return 40;
 if(cat==='highway')return 50;
 if(cat==='extremeKniffel')return 75;
 if(cat==='yahtzee')return 50;
 return sum;
}
function calcScore(cat,dice,sheet){
 if(!ALL_CATS.includes(cat)||!validDice(dice,sheet))return 0;
 if(cat==='extremeKniffel'&&!isExtremeKniffel(sheet))return 0;
 const counts=Array(10).fill(0);let sum=0;for(const d of dice){counts[d]++;sum+=d}
 const joker=jokerActive(dice,sheet);
 if(joker&&!scoringCategories(dice,sheet).includes(cat))return 0;
 const rule=activeMultiRule(sheet);
 if(joker&&rule==='scratch-100'){
  return 0;
 }
 if(joker&&rule==='bonus-50-free'){
  if(cat==='yahtzee')return sheet.yahtzee===null?50:0;
  return maxCategoryScore(cat,dice,sum);
 }
 const upper=UPPER.indexOf(cat);if(upper>=0)return counts[upper+1]*(upper+1);
 if(cat==='threeKind')return counts.some(n=>n>=3)?sum:0;
 if(cat==='fourKind')return counts.some(n=>n>=4)?sum:0;
 if(cat==='fullHouse')return joker||(counts.some(n=>n>=3)&&counts.filter(n=>n>=2).length>=2)?25:0;
 const hasRun=len=>{for(let s=0;s<=10-len;s++){let ok=true;for(let k=0;k<len;k++)if(counts[s+k]<=0){ok=false;break;}if(ok)return true;}return false;};
 if(cat==='smallStraight')return joker||hasRun(4)?30:0;
 if(cat==='largeStraight')return joker||hasRun(5)?40:0;
 if(cat==='twoPairs'){const pairs=counts.filter(n=>n>=2).length;return (joker||pairs>=2)?sum:0;}
 if(cat==='threePairs'){const pairs=counts.filter(n=>n>=2).length;return (joker||pairs>=3)?35:0;}
 if(cat==='twoTriples'){const trips=counts.filter(n=>n>=3).length;return (joker||trips>=2)?45:0;}
 if(cat==='bigFullHouse')return (joker||(counts.includes(4)&&counts.includes(2)))?45:0;
 if(cat==='tenOrLess')return (joker||sum<=10)?40:0;
 if(cat==='thirtyThreeOrMore')return (joker||sum>=33)?40:0;
 if(cat==='superChance')return sum*2;
 if(cat==='highway')return (joker||hasRun(6))?50:0;
 if(cat==='extremeKniffel')return counts.includes(6)?75:0;
 if(cat==='yahtzee')return counts.some(n=>n>=5)?50:0;
 return sum;
}
function sheetTotals(s){
 const ext=isExtremeKniffel(s);
 let upper=0;
 for(const c of UPPER)if(typeof s[c]==='number')upper+=s[c];
 const bonus=ext?(upper>=73?45:0):(upper>=63?35:0);
 let lower=0;
 const cats=lowerCatsForSheet(s);
 for(const c of cats)if(typeof s[c]==='number')lower+=s[c];
 const yBonus=(s.yahtzeeBonus||0)*extraYahtzeePoints(s)+(s.extremeBonus||0)*extremeBonusPoints(s);
 return {upper,bonus,upperTotal:upper+bonus,lower,yBonus,grand:upper+bonus+lower+yBonus};
}
function knUpperBonusPace(sheet,target){
 const ext=isExtremeKniffel(sheet),maxDie=ext?6:5;
 let filledCnt=0,filledFaceSum=0,openMax=0,upSum=0;
 for(let i=0;i<6;i++){
  const f=i+1,v=sheet?.[UPPER[i]];
  if(typeof v==='number'){filledCnt++;filledFaceSum+=f;upSum+=v;}
  else openMax+=maxDie*f;
 }
 const reachable=upSum+openMax>=target;
 const par=Math.round((filledFaceSum*target)/21);
 return {filledCnt,reachable,delta:upSum-par,par};
}
function knPlayerBadges(sh,tot){
 const ext=isExtremeKniffel(sh),d10=isD10Kniffel(sh);
 const badges=[];
 const extKn=(sh.extremeKniffel===75?1:0)+(Number(sh.extremeBonus)||0);
 if(ext&&extKn>0)badges.push({cls:'is-extreme',txt:'💥 '+(extKn>1?extKn+'× ':'')+L('Extrem','Extreme','Extrem')});
 const kn=(sh.yahtzee===50?1:0)+(d10?0:(Number(sh.yahtzeeBonus)||0));
 if(kn>0)badges.push({cls:'is-kniffel',txt:'👑 '+(kn>1?kn+'× ':'')+L('Kniffel','Yahtzee','Kniffel')});
 if(ext&&sh.highway===50)badges.push({cls:'is-epic',txt:'🛣️ Highway'});
 if(d10&&sh.twoTriples===45)badges.push({cls:'is-epic',txt:'💎 '+L('2× Dreier','2 Triples','2× Dreier')});
 if(ext&&sh.bigFullHouse===45)badges.push({cls:'is-epic',txt:'🏰 '+L('Großes FH','Big FH','Groot FH')});
 if(sh.largeStraight===40&&!(ext&&sh.highway===50))badges.push({cls:'is-epic',txt:'✨ '+L('Gr. Straße','Lg. Straight','Gr. Straat')});
 if(tot.bonus>0)badges.push({cls:'is-bonus',txt:'✓ '+L('Bonus','Bonus','Bonus')});
 return badges;
}
function knRenderPodiumHtml(totals){
 const ranked=g.names.map((_,idx)=>({idx,score:totals[idx].grand,tot:totals[idx],sh:g.sheets[idx]||{}}));
 ranked.sort((a,b)=>(b.score-a.score)||(a.idx-b.idx));
 const topScore=ranked.length?ranked[0].score:0;
 const isSolo=ranked.length===1;
 let rank=0;
 const rows=ranked.map((r,pos)=>{
  if(pos===0||r.score!==ranked[pos-1].score)rank=pos+1;
  const medal=rank===1?'🥇':(rank===2?'🥈':(rank===3?'🥉':'#'+rank));
  const rankCls=rank<=3?' is-rank-'+rank:'';
  const diff=topScore-r.score;
  const badges=knPlayerBadges(r.sh,r.tot);
  const badgeHtml=badges.length?'<div class="kn-podium-badges">'+badges.map(b=>'<span class="kn-podium-badge '+b.cls+'">'+esc(b.txt)+'</span>').join('')+'</div>':'';
  const diffHtml=(!isSolo&&diff>0)?'<span class="kn-podium-diff">−'+diff+'</span>':'';
  const scoreAria=r.score+' '+L('Punkte','points','Punten');
  return '<div role="listitem" class="kn-podium-row'+rankCls+(isSolo?' is-solo':'')+'">'
   +'<span class="kn-podium-rank" aria-label="'+esc(rank+'. '+L('Platz','place','Platz'))+'">'+medal+'</span>'
   +'<div class="kn-podium-main"><div class="kn-podium-name">'+person(r.idx)+'</div>'+badgeHtml+'</div>'
   +'<div class="kn-podium-score-wrap"><span class="kn-podium-score" aria-label="'+esc(scoreAria)+'">'+r.score+'</span>'+diffHtml+'</div>'
   +'</div>';
 }).join('');
 return '<div class="kn-podium" role="list" aria-label="'+esc(L('Endstand','Final standings','Endstand'))+'">'+rows+'</div>';
}


/* KI-Gegner: Exakte 2-Wurf-DP für alle Varianten (Classic 5×D6, Pro 6×D6, Extreme 5×D6+D10)
 * plus glatter Upper-Bonus-Erwartungswert (Normal-CDF) und EV-basierte Extra-Chips. */
const AI_AVG={ones:2.1,twos:5.3,threes:8.6,fours:12.2,fives:15.7,sixes:19.2,threeKind:21.7,fourKind:13.1,twoPairs:21.0,threePairs:24.0,fullHouse:22.9,twoTriples:26.0,bigFullHouse:24.0,smallStraight:29.5,largeStraight:32.7,highway:28.0,extremeKniffel:12.0,yahtzee:16.9,tenOrLess:22.0,thirtyThreeOrMore:24.0,chance:22,superChance:58.0};
const AI_AVG_EXT={...AI_AVG,chance:29.0,superChance:64.0,tenOrLess:18.0,thirtyThreeOrMore:23.0,highway:26.0,threePairs:22.0,twoTriples:22.0};
const AI_MADE=['threePairs','twoTriples','fullHouse','bigFullHouse','smallStraight','largeStraight','highway','extremeKniffel','yahtzee','tenOrLess','thirtyThreeOrMore'];
const AI_MADE_SET=new Set(AI_MADE);
const AI_FACT=[1,1,2,6,24,120,720];
function aiAvgFor(cat,sheet){return isD10Kniffel(sheet)?(AI_AVG_EXT[cat]??20):(AI_AVG[cat]??20);}
function aiNormCdf(z){
 const sign=z<0?-1:1;
 const x=Math.abs(z)/Math.SQRT2;
 const t=1/(1+0.3275911*x);
 const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);
 return 0.5*(1+sign*y);
}
function aiBonusStats(sheet){
 const ext=isExtremeKniffel(sheet);
 const d10=isD10Kniffel(sheet);
 const maxDie=ext?6:5;
 const target=ext?73:63;
 const bonusVal=ext?45:35;
 const expCnt=d10?3.05:(ext?3.25:2.85);
 const stdCnt=ext?1.15:1.05;
 let upSum=0,upOpenMax=0,remExp=0,remVar=0;
 for(let i=0;i<6;i++){
  const c=UPPER[i];
  if(typeof sheet[c]==='number')upSum+=sheet[c];
  else{
   const f=i+1;
   upOpenMax+=maxDie*f;
   remExp+=expCnt*f;
   const sd=stdCnt*f;
   remVar+=sd*sd;
  }
 }
 const live=upSum<target&&upSum+upOpenMax>=target;
 const baseEv=live?bonusVal*aiNormCdf((upSum+remExp-target)/Math.sqrt(Math.max(1,remVar))):0;
 return {ext,d10,maxDie,target,bonusVal,expCnt,stdCnt,upSum,upOpenMax,live,baseEv};
}
function aiUpperBonusDelta(sheet,bs,ui,pts){
 if(!bs.live)return 0;
 const f=ui+1;
 const ns=bs.upSum+pts;
 const om=bs.upOpenMax-bs.maxDie*f;
 if(ns>=bs.target)return bs.bonusVal-bs.baseEv;
 if(ns+om<bs.target)return -bs.baseEv;
 let remExp=0,remVar=0;
 for(let j=0;j<6;j++){
  if(j===ui||typeof sheet[UPPER[j]]==='number')continue;
  const jf=j+1;
  remExp+=bs.expCnt*jf;
  const sd=bs.stdCnt*jf;
  remVar+=sd*sd;
 }
 return bs.bonusVal*aiNormCdf((ns+remExp-bs.target)/Math.sqrt(Math.max(1,remVar)))-bs.baseEv;
}
function aiMultisets(k){
 const out=[];
 (function rec(face,left,counts){
  if(face===6){if(left===0){const c=counts.slice();let p=AI_FACT[k];for(const n of c)p/=AI_FACT[n];out.push({counts:c,prob:p/Math.pow(6,k)})}return}
  for(let n=0;n<=left;n++){counts[face]=n;rec(face+1,left-n,counts)}
  counts[face]=0;
 })(0,k,[0,0,0,0,0,0]);
 return out;
}
const AI_OUT=[0,1,2,3,4,5,6].map(aiMultisets),AI_ALL=AI_OUT[5],AI_ALL6=AI_OUT[6];
const aiKey=c=>c[0]+6*c[1]+36*c[2]+216*c[3]+1296*c[4]+7776*c[5];
const aiKey6=c=>c[0]+7*c[1]+49*c[2]+343*c[3]+2401*c[4]+16807*c[5];

// Lazy-built dense DP tables (zero GC churn across Classic 5×D6, Pro 6×D6, Extreme 5×D6+D10)
let aiTablesCache=null;
function aiEnsureTables(){
 if(aiTablesCache)return aiTablesCache;
 const buildIndex=(all,keyFn)=>{
  const map=new Int16Array(keyFn===aiKey?46656:117649);
  map.fill(-1);
  for(let i=0;i<all.length;i++)map[keyFn(all[i].counts)]=i;
  return map;
 };
 const idx5=buildIndex(AI_ALL,aiKey);
 const idx6=buildIndex(AI_ALL6,aiKey6);
 // Kept multisets of size 0..5 (462 states: size 0..4 are the first 210 entries; size 5 are 210..461)
 const keptAll=[];
 for(let k=0;k<=5;k++)for(const m of AI_OUT[k])keptAll.push(m.counts);
 const keptMap=new Int16Array(46656);keptMap.fill(-1);
 for(let i=0;i<keptAll.length;i++)keptMap[aiKey(keptAll[i])]=i;
 const keptSum=new Int8Array(keptAll.length);
 for(let i=0;i<keptAll.length;i++){const c=keptAll[i];keptSum[i]=c[0]+c[1]+c[2]+c[3]+c[4]+c[5];}
 // Flat CSR transition tables for 5×D6 (from kept size 0..5 -> full size 5) & 6×D6 (from kept size 0..5 -> full size 6)
 const buildTrans=(fullMap,fullKeyFn,totalDice)=>{
  const offs=new Int32Array(keptAll.length+1);
  const dstArr=[],probArr=[];
  for(let i=0;i<keptAll.length;i++){
   offs[i]=dstArr.length;
   const kc=keptAll[i],rem=totalDice-keptSum[i];
   if(rem===0){
    dstArr.push(fullMap[fullKeyFn(kc)]);probArr.push(1);
   }else{
    const c=[0,0,0,0,0,0];
    for(const o of AI_OUT[rem]){
     for(let f=0;f<6;f++)c[f]=kc[f]+o.counts[f];
     dstArr.push(fullMap[fullKeyFn(c)]);probArr.push(o.prob);
    }
   }
  }
  offs[keptAll.length]=dstArr.length;
  return {offs,dst:Int16Array.from(dstArr),prob:Float64Array.from(probArr)};
 };
 const trans5=buildTrans(idx5,aiKey,5);
 const trans6=buildTrans(idx6,aiKey6,6);
 const buildSubs=(all,includeFull)=>{
  const res=[];
  for(let si=0;si<all.length;si++){
   const c=all[si].counts,tot=c[0]+c[1]+c[2]+c[3]+c[4]+c[5],list=[],cur=[0,0,0,0,0,0];
   (function rec(f,sum){
    if(f===6){if(includeFull?sum<=tot:sum<tot)list.push(keptMap[aiKey(cur)]);return;}
    for(let n=0;n<=c[f];n++){cur[f]=n;rec(f+1,sum+n);}
    cur[f]=0;
   })(0,0);
   res.push(Int16Array.from(list));
  }
  return res;
 };
 const subs5Proper=buildSubs(AI_ALL,false);
 const subs5Incl=buildSubs(AI_ALL,true);
 const subs6Proper=buildSubs(AI_ALL6,false);
 // Static raw-score helper for one state
 const rawScore=(cat,c,d10Val)=>{
  const c10=[0,c[0],c[1],c[2],c[3],c[4],c[5],0,0,0];
  let sum=c[0]+2*c[1]+3*c[2]+4*c[3]+5*c[4]+6*c[5];
  if(d10Val>=0){c10[d10Val]++;sum+=d10Val;}
  const ui=UPPER.indexOf(cat);
  if(ui>=0)return c10[ui+1]*(ui+1);
  if(cat==='chance')return sum;
  if(cat==='superChance')return sum*2;
  if(cat==='threeKind')return c10.some(n=>n>=3)?sum:0;
  if(cat==='fourKind')return c10.some(n=>n>=4)?sum:0;
  if(cat==='twoPairs'){let p=0;for(let v=0;v<10;v++)if(c10[v]>=2)p++;return p>=2?sum:0;}
  if(cat==='threePairs'){let p=0;for(let v=0;v<10;v++)if(c10[v]>=2)p++;return p>=3?35:0;}
  if(cat==='twoTriples'){let t=0;for(let v=0;v<10;v++)if(c10[v]>=3)t++;return t>=2?45:0;}
  if(cat==='fullHouse'){let h3=false,p=0;for(let v=0;v<10;v++){if(c10[v]>=3)h3=true;if(c10[v]>=2)p++;}return h3&&p>=2?25:0;}
  if(cat==='bigFullHouse')return c10.includes(4)&&c10.includes(2)?45:0;
  const hasRun=len=>{for(let s=0;s<=10-len;s++){let ok=true;for(let k=0;k<len;k++)if(c10[s+k]<=0){ok=false;break;}if(ok)return true;}return false;};
  if(cat==='smallStraight')return hasRun(4)?30:0;
  if(cat==='largeStraight')return hasRun(5)?40:0;
  if(cat==='highway')return hasRun(6)?50:0;
  if(cat==='extremeKniffel')return c10.includes(6)?75:0;
  if(cat==='yahtzee')return c10.some(n=>n>=5)?50:0;
  if(cat==='tenOrLess')return sum<=10?40:0;
  if(cat==='thirtyThreeOrMore')return sum>=33?40:0;
  return sum;
 };
 // Precompute compact score tables (Int8Array) & 5/6-of-a-kind flags
 const buildScoreTables=(cats,all,hasD10)=>{
  const n=hasD10?all.length*10:all.length;
  const sc={};
  for(const cat of cats){
   const arr=new Int8Array(n);
   if(hasD10){
    for(let i=0;i<all.length;i++)for(let dv=0;dv<10;dv++)arr[i*10+dv]=rawScore(cat,all[i].counts,dv);
   }else{
    for(let i=0;i<all.length;i++)arr[i]=rawScore(cat,all[i].counts,-1);
   }
   sc[cat]=arr;
  }
  const face5=new Int8Array(n);
  const is6=new Uint8Array(n);
  if(hasD10){
   for(let i=0;i<all.length;i++){
    const c=all[i].counts;
    for(let dv=0;dv<10;dv++){
     let f5=0,s6=0;
     for(let f=0;f<6;f++){const cnt=c[f]+(dv===f+1?1:0);if(cnt>=5)f5=f+1;if(cnt===6)s6=1;}
     face5[i*10+dv]=f5;is6[i*10+dv]=s6;
    }
   }
  }else{
   for(let i=0;i<all.length;i++){
    const c=all[i].counts;
    let f5=0,s6=0;
    for(let f=0;f<6;f++){if(c[f]>=5)f5=f+1;if(c[f]===6)s6=1;}
    face5[i]=f5;is6[i]=s6;
   }
  }
  return {sc,face5,is6};
 };
 const t5=buildScoreTables([...UPPER,...LOWER_CLASSIC],AI_ALL,false);
 const t6=buildScoreTables([...UPPER,...LOWER_PRO],AI_ALL6,false);
 const tD10=buildScoreTables([...UPPER,...LOWER_EXTREME],AI_ALL,true);
 aiTablesCache={idx5,idx6,keptAll,keptMap,keptSum,trans5,trans6,subs5Proper,subs5Incl,subs6Proper,t5,t6,tD10};
 return aiTablesCache;
}

function aiFillV(sheet,tbl,nStates,ext,d10,outV){
 const topDown=isTopDown(sheet);
 const rule=activeMultiRule(sheet);
 const extra5=extraYahtzeePoints(sheet);
 const extra6=extremeBonusPoints(sheet);
 const allActive=activeCatsForSheet(sheet);
 const openAll=allActive.filter(c=>sheet[c]===null);
 const openLower=lowerCatsForSheet(sheet).filter(c=>sheet[c]===null);
 const openUpper=UPPER.filter(c=>sheet[c]===null);
 const tdCat=topDown?nextTopDownCat(sheet):null;
 const nOpen=openAll.length;
 const bs=aiBonusStats(sheet);
 const maxDie=bs.maxDie;
 // Precompute per-category static terms & upper bonus delta lookup tables
 const upBonus=Array(6).fill(null);
 if(!topDown&&bs.live){
  for(let ui=0;ui<6;ui++){
   if(sheet[UPPER[ui]]!==null)continue;
   const arr=new Float64Array(maxDie+1);
   for(let cnt=0;cnt<=maxDie;cnt++)arr[cnt]=aiUpperBonusDelta(sheet,bs,ui,cnt*(ui+1));
   upBonus[ui]=arr;
  }
 }
 const catIdxMap={};
 for(let i=0;i<openAll.length;i++){
  const cat=openAll[i];
  const ui=UPPER.indexOf(cat);
  const basePen=topDown?0:(
   -aiAvgFor(cat,sheet)
   -(cat==='chance'?0.4*(nOpen-1):0)
   -(cat==='superChance'?0.6*(nOpen-1):0)
   -(cat==='threeKind'?0.3*(nOpen-1):0)
  );
  catIdxMap[cat]={ui,basePen,made:AI_MADE_SET.has(cat),scArr:tbl.sc[cat],bArr:ui>=0?upBonus[ui]:null};
 }
 const chanceArr=tbl.sc.chance;
 const superChanceArr=d10?tbl.sc.superChance:null;
 const fixedMax={threePairs:35,fullHouse:25,twoTriples:45,bigFullHouse:45,tenOrLess:40,thirtyThreeOrMore:40,smallStraight:30,largeStraight:40,highway:50,extremeKniffel:75,yahtzee:50};
 for(let si=0;si<nStates;si++){
  const f5=tbl.face5[si];
  const is5=f5>0;
  const is6=tbl.is6[si]===1;
  const extFollow=is6&&sheet.extremeKniffel===75&&extra6>0;
  const extOpen=is6&&sheet.extremeKniffel===null;
  const fiveFollow=!extFollow&&!extOpen&&!d10&&is5&&sheet.yahtzee===50&&extra5>0;
  const extra=extFollow?extra6:(fiveFollow?extra5:0);
  let joker=false;
  if(is5&&rule!=='none'){
   if(rule==='scratch-100'||rule==='bonus-50-free')joker=extFollow||fiveFollow;
   else if(d10)joker=extFollow;
   else joker=extFollow||fiveFollow||(!extOpen&&sheet.yahtzee===0);
  }
  let cats;
  if(topDown)cats=tdCat?[tdCat]:[];
  else if(joker&&rule==='joker-100'){
   const mUp=(f5>=1&&f5<=6)?UPPER[f5-1]:null;
   if(mUp&&sheet[mUp]===null)cats=[mUp];
   else cats=openLower.length?openLower:openUpper;
  }else cats=openAll;
  let bestG=-1e9;
  for(let ci=0;ci<cats.length;ci++){
   const cat=cats[ci];
   const info=catIdxMap[cat];
   if(!info)continue;
   let pts;
   if(joker&&rule==='scratch-100')pts=0;
   else if(joker&&rule==='bonus-50-free'){
    if(cat==='yahtzee')pts=sheet.yahtzee===null?50:0;
    else if(info.ui>=0)pts=maxDie*(info.ui+1);
    else if(cat==='superChance')pts=superChanceArr[si];
    else if(fixedMax[cat]!==undefined)pts=fixedMax[cat];
    else pts=chanceArr[si];
   }else if(joker&&rule==='joker-100'){
    if(cat==='extremeKniffel')pts=is6?75:0;
    else if(cat==='yahtzee')pts=is5?50:0;
    else if(info.ui>=0)pts=info.scArr[si];
    else if(cat==='superChance')pts=superChanceArr[si];
    else if(fixedMax[cat]!==undefined)pts=fixedMax[cat];
    else pts=chanceArr[si];
   }else pts=info.scArr[si];
   let g=topDown?(pts+extra):(pts+info.basePen+extra);
   if(!topDown){
    if(info.made&&pts>0)g+=2;
    if(info.bArr)g+=info.bArr[Math.round(pts/(info.ui+1))];
   }
   if(g>bestG)bestG=g;
  }
  outV[si]=bestG>-1e8?bestG:-999;
 }
}

function aiBest(dice,sheet,level='strong'){
 const cats=scoringCategories(dice,sheet);
 const topDown=isTopDown(sheet);
 const bs=aiBonusStats(sheet);
 const isSix=isExtremeKniffel(sheet)&&dice.length===6&&dice.every(d=>d===dice[0]);
 const extra=isSix&&sheet.extremeKniffel===75?extremeBonusPoints(sheet):(!(isSix&&sheet.extremeKniffel===null)&&isFiveOfAKind(dice)&&sheet.yahtzee===50?extraYahtzeePoints(sheet):0);
 const nOpen=topDown?0:activeCatsForSheet(sheet).filter(c=>sheet[c]===null).length;
 const scored=[];
 for(const cat of cats){
  const pts=calcScore(cat,dice,sheet);
  let gain=topDown?(pts+extra):(pts-aiAvgFor(cat,sheet)+extra);
  if(!topDown){
   if(AI_MADE_SET.has(cat)&&pts>0)gain+=2;
   if(cat==='chance')gain-=0.4*(nOpen-1);
   if(cat==='superChance')gain-=0.6*(nOpen-1);
   if(cat==='threeKind')gain-=0.3*(nOpen-1);
   const ui=UPPER.indexOf(cat);
   if(ui>=0&&bs.live)gain+=aiUpperBonusDelta(sheet,bs,ui,pts);
  }
  scored.push({cat,gain,pts});
 }
 if(!scored.length)return {cat:null,gain:-999,pts:0};
 scored.sort((a,b)=>b.gain-a.gain);
 if(level==='normal'&&scored.length>1){
  const top=scored[0],second=scored[1];
  if(!(AI_MADE_SET.has(top.cat)&&top.pts>0)&&top.pts<50&&second.gain>=top.gain-3&&(second.pts>0||top.pts===0)&&Math.random()<0.42){
   return second;
  }
 }
 return scored[0];
}

function aiHoldFromKept(dice,nD6,keptCounts,keepD10){
 const rem=[keptCounts[0],keptCounts[1],keptCounts[2],keptCounts[3],keptCounts[4],keptCounts[5]];
 const hold=Array(dice.length).fill(false);
 for(let i=0;i<nD6;i++){
  const f=dice[i]-1;
  if(rem[f]>0){hold[i]=true;rem[f]--;}
 }
 if(dice.length===6&&nD6===5)hold[5]=!!keepD10;
 return hold;
}

function aiPickFromCandidates(candidates,stopValue,dice,sheet,level,curThr){
 candidates.sort((a,b)=>(b.v-a.v)||(b.n-a.n));
 const best=candidates[0];
 if(!best||best.v<=stopValue+1e-9)return {stop:true,evGain:0};
 let chosen=best;
 if(level==='normal'){
  const curPts=aiBest(dice,sheet,'strong').pts;
  if(curPts>=curThr&&stopValue>=best.v-4.0&&Math.random()<0.35){
   return {stop:true,evGain:0};
  }
  const near=candidates.filter(c=>c.v>stopValue+1e-9&&c.v>=best.v-2.6);
  if(near.length>1&&Math.random()<0.48)chosen=near[1];
 }
 return {hold:chosen.hold,evGain:Math.max(0,best.v-stopValue)};
}

function aiDecide(dice,sheet,rollsLeft,level='strong'){
 const T=aiEnsureTables();
 // 1. Extreme D10 (5×D6 + 1×D10): exact 2-roll DP with independent D10 marginalization
 if(dice.length===6&&isD10Kniffel(sheet)){
  const V=new Float64Array(2520);
  aiFillV(sheet,T.tD10,2520,true,true,V);
  const Vm=new Float64Array(252);
  for(let m5=0;m5<252;m5++){
   const off=m5*10;
   Vm[m5]=0.1*(V[off]+V[off+1]+V[off+2]+V[off+3]+V[off+4]+V[off+5]+V[off+6]+V[off+7]+V[off+8]+V[off+9]);
  }
  const t5=T.trans5,offs=t5.offs,dst=t5.dst,prob=t5.prob;
  const ev1Keep=new Float64Array(2100);
  for(let k5=0;k5<210;k5++){
   const s=offs[k5],e=offs[k5+1],base=k5*10;
   for(let dv=0;dv<10;dv++){
    let sum=0;
    for(let p=s;p<e;p++)sum+=prob[p]*V[dst[p]*10+dv];
    ev1Keep[base+dv]=sum;
   }
  }
  const ev1Roll=new Float64Array(462);
  for(let k5=0;k5<462;k5++){
   const s=offs[k5],e=offs[k5+1];
   let sum=0;
   for(let p=s;p<e;p++)sum+=prob[p]*Vm[dst[p]];
   ev1Roll[k5]=sum;
  }
  let W1=null,W1m=null;
  if(rollsLeft>=2){
   W1=new Float64Array(2520);
   W1m=new Float64Array(252);
   for(let m5=0;m5<252;m5++){
    const pSubs=T.subs5Proper[m5],iSubs=T.subs5Incl[m5];
    let bestRoll=-1e9;
    for(let i=0;i<iSubs.length;i++){const rv=ev1Roll[iSubs[i]];if(rv>bestRoll)bestRoll=rv;}
    const off=m5*10;
    let msum=0;
    for(let dv=0;dv<10;dv++){
     let bv=V[off+dv];
     if(bestRoll>bv)bv=bestRoll;
     for(let i=0;i<pSubs.length;i++){const kv=ev1Keep[pSubs[i]*10+dv];if(kv>bv)bv=kv;}
     W1[off+dv]=bv;msum+=bv;
    }
    W1m[m5]=0.1*msum;
   }
  }
  const cur=[0,0,0,0,0,0];for(let i=0;i<5;i++)cur[dice[i]-1]++;
  const m5Cur=T.idx5[aiKey(cur)],dvCur=dice[5];
  const stopValue=V[m5Cur*10+dvCur];
  const candidates=[];
  const pSubsCur=T.subs5Proper[m5Cur],iSubsCur=T.subs5Incl[m5Cur];
  for(let i=0;i<pSubsCur.length;i++){
   const k5=pSubsCur[i];
   let v;
   if(rollsLeft>=2){
    const s=offs[k5],e=offs[k5+1];v=0;
    for(let p=s;p<e;p++)v+=prob[p]*W1[dst[p]*10+dvCur];
   }else v=ev1Keep[k5*10+dvCur];
   candidates.push({hold:aiHoldFromKept(dice,5,T.keptAll[k5],true),v,n:T.keptSum[k5]+1});
  }
  for(let i=0;i<iSubsCur.length;i++){
   const k5=iSubsCur[i];
   let v;
   if(rollsLeft>=2){
    const s=offs[k5],e=offs[k5+1];v=0;
    for(let p=s;p<e;p++)v+=prob[p]*W1m[dst[p]];
   }else v=ev1Roll[k5];
   candidates.push({hold:aiHoldFromKept(dice,5,T.keptAll[k5],false),v,n:T.keptSum[k5]});
  }
  return aiPickFromCandidates(candidates,stopValue,dice,sheet,level,32);
 }
 // 2. Pro (6×D6) & Classic (5×D6): exact 2-roll DP via flat CSR tables
 const isSix=dice.length===6;
 const nFull=isSix?462:252;
 const nKept=isSix?462:210;
 const tr=isSix?T.trans6:T.trans5;
 const offs=tr.offs,dst=tr.dst,prob=tr.prob;
 const subs=isSix?T.subs6Proper:T.subs5Proper;
 const V=new Float64Array(nFull);
 aiFillV(sheet,isSix?T.t6:T.t5,nFull,isSix,false,V);
 const ev1Arr=new Float64Array(nKept);
 for(let ki=0;ki<nKept;ki++){
  const s=offs[ki],e=offs[ki+1];let sum=0;
  for(let p=s;p<e;p++)sum+=prob[p]*V[dst[p]];
  ev1Arr[ki]=sum;
 }
 let W1=null;
 if(rollsLeft>=2){
  W1=new Float64Array(nFull);
  for(let si=0;si<nFull;si++){
   let bv=V[si];
   const sl=subs[si];
   for(let i=0;i<sl.length;i++){const v=ev1Arr[sl[i]];if(v>bv)bv=v;}
   W1[si]=bv;
  }
 }
 const cur=[0,0,0,0,0,0];for(let i=0;i<dice.length;i++)cur[dice[i]-1]++;
 const siCur=isSix?T.idx6[aiKey6(cur)]:T.idx5[aiKey(cur)];
 const stopValue=V[siCur];
 const slCur=subs[siCur];
 const candidates=[];
 for(let i=0;i<slCur.length;i++){
  const ki=slCur[i];
  let v;
  if(rollsLeft>=2){
   const s=offs[ki],e=offs[ki+1];v=0;
   for(let p=s;p<e;p++)v+=prob[p]*W1[dst[p]];
  }else v=ev1Arr[ki];
  candidates.push({hold:aiHoldFromKept(dice,dice.length,T.keptAll[ki],false),v,n:T.keptSum[ki]});
 }
 return aiPickFromCandidates(candidates,stopValue,dice,sheet,level,isSix?30:25);
}
let names=Array.from({length:8},(_,i)=>'Spieler '+(i+1)),edited=Array(8).fill(false),activeFlags=Array(8).fill(true),count=2,gameMode='digital',multiYahtzeeRule='scratch-100',aiTypes=Array(8).fill('human');
let entryOrder='free',knVariant='classic';
let g=null,rolling=false,rollTimer=null,epoch=0,previousFocus=null,rulesFocus=null;
let knAudioCtx=null,knFxTimer=null,knDieFxTimer=null,knTrayPunchTimer=null,knLandTimer=null,knLandMask=null,knLastScored=null,knLastScoredTimer=null,knLastHighlightSig='',knActiveFxTier='',knActiveDieFx=null,knDieFxAnimSig='',knShownTurnId=-1,knShownTurnKeys=new Set(),knShownTurnMaxTier=0;
const KN_HIGHLIGHT_MODES=['off','on','plus','dopamine'];
function knIsFlashMode(){return knHighlightMode==='dopamine';}
let knDiceTheme='classic',knRollSpeed=2,knAnimMode='shake',knHighlightMode='plus',knRerollGuard=false,knPreferRelay=false,knStyleFocus=null,knStyleResetNotice=false,knPreviewTimer=null,knPvShineTimer=null,knPvSpecIdx=-1,knTensionActive=false,knHostVisualRoll=false,knHostDisplayDice=null;
const KN_LOCK_SVG='<span class="kn-lock-badge" aria-hidden="true"><svg class="kn-lock-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4.8 7V5.1a3.2 3.2 0 0 1 6.4 0V7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><rect x="2.8" y="7" width="10.4" height="7.2" rx="2" fill="currentColor"/></svg></span>';
const KN_DICE_THEMES=[
 {id:'classic',pal:null,sw:'#fff7dd',rim:'#c6a662',pip:'#1d2622',name:()=>L('Klassisch','Classic','Klassisch')},
 {id:'obsidian',pal:{die:'#27272a',cupDark:'#a1a1aa',pip:'#fafafa'},sw:'#27272a',rim:'#a1a1aa',pip:'#fafafa',name:()=>L('Obsidian','Obsidian','Obsidian')},
 {id:'sapphire',pal:{die:'#1e3a8a',cupDark:'#93c5fd',pip:'#f8fafc'},sw:'#1e3a8a',rim:'#93c5fd',pip:'#f8fafc',name:()=>L('Saphir','Sapphire','Saphir')},
 {id:'neon',pal:{die:'#ff2ea6',cupDark:'#9d174d',pip:'#1a0612'},sw:'#ff2ea6',rim:'#fbcfe8',pip:'#1a0612',name:()=>L('Neon-Pink','Neon Pink','Neon-Pink')}
];
const KN_DICE_THEME_IDS=KN_DICE_THEMES.map(t=>t.id);
const KN_ANIM_MODES=[
 {id:'shake',name:()=>L('Shake','Shake','Shake'),desc:()=>L('Lebendiges Schütteln mit eigenem Takt je Würfel.','Lively shake with individual timing per die.','Leviger Wackeln mit egen Takt je Wörpel.')},
 {id:'cascade',name:()=>L('Welle','Wave','Bülg'),desc:()=>L('Würfel kippen zeitversetzt wie aus dem Becher.','Dice roll in a staggered wave across the tray.','Wörpel kippt na’nanner as ut’n Beker.')},
 {id:'tumble',name:()=>L('Wirbel','Tumble','Warvel'),desc:()=>L('Wechselnde Drehrichtungen und Kippen je Würfel.','Alternating spins and tilts for each die.','Wesseln Dreihrichten un Kippen je Wörpel.')},
 {id:'bounce',name:()=>L('Hüpfen','Bounce','Hüppen'),desc:()=>L('Versetztes Aufspringen und weiches Abfedern.','Staggered hops with a soft table bounce.','Versett Upspringen un week Afedern.')}
];
const KN_ANIM_MODE_IDS=KN_ANIM_MODES.map(m=>m.id);
function knActiveDiceTheme(){return KN_DICE_THEMES.find(t=>t.id===knDiceTheme)||KN_DICE_THEMES[0];}
function knRollDurationMs(byAI=false,isTension=false){
 if(knReducedMotion())return 70;
 const base=knRollSpeed===1?620:(knRollSpeed===3?230:420);
 if(byAI)return Math.round(base*0.68);
 return isTension?base+(knRollSpeed===1?260:(knRollSpeed===3?150:220)):base;
}
function knLandDurationMs(){return knRollSpeed===1?420:(knRollSpeed===3?210:300);}
function knDiceStickyClasses(){return 'kn-anim-'+knAnimMode+' kn-speed-'+knRollSpeed+' kn-table-'+knActiveDiceTheme().id;}
function knIsTensionRoll(game,heldMask){
 if((knHighlightMode!=='plus'&&knHighlightMode!=='dopamine')||knReducedMotion()||!game||!['digital','online'].includes(game.mode)||!game.hasRolled||game.rollsLeft<=0||game.over||!Array.isArray(heldMask))return false;
 const sheet=game.sheets?.[game.current];
 if(!sheet||!validDice(game.dice,sheet))return false;
 const ext=isExtremeKniffel(sheet),d10=isD10Kniffel(sheet);
 const heldCnt=Array(7).fill(0);let totalHeld=0;
 for(let i=0;i<game.dice.length;i++){
  if(!heldMask[i])continue;
  totalHeld++;
  const v=game.dice[i];
  if(v>=1&&v<=6)heldCnt[v]++;
 }
 const rem=game.dice.length-totalHeld;
 if(rem<1)return false;
 const maxHeld=Math.max(...heldCnt);
 const yOpen=sheet.yahtzee===null||(!d10&&sheet.yahtzee===50&&extraYahtzeePoints(sheet)>0);
 const eOpen=ext&&(sheet.extremeKniffel===null||(sheet.extremeKniffel===75&&extremeBonusPoints(sheet)>0));
 if(!ext)return maxHeld===4&&rem===1&&yOpen;
 return (maxHeld===5&&rem===1&&eOpen)||(maxHeld===4&&rem<=2&&(yOpen||eOpen));
}
function knIsOpponentTurn(game){
 if(!game)return false;
 if(game.mode==='online')return !!knOnline&&game.current!==knOnline.myIdx;
 return game.mode==='digital'&&Array.isArray(game.ai)&&!!normalizeAiLevel(game.ai[game.current]);
}
function knAllDiceHeld(game){return !!(game&&game.hasRolled&&Array.isArray(game.dice)&&game.dice.length>0&&Array.isArray(game.held)&&game.held.length===game.dice.length&&game.held.every(Boolean));}
function knStyleAreDefaults(){return knDiceTheme==='classic'&&knRollSpeed===2&&knAnimMode==='shake'&&knHighlightMode==='plus'&&!knRerollGuard;}
function knStyleSummaryText(){
 const th=knActiveDiceTheme().name();
 const am=(KN_ANIM_MODES.find(m=>m.id===knAnimMode)||KN_ANIM_MODES[0]).name();
 const hm=knHighlightMode==='off'?L('Aus','Off','Ut'):(knHighlightMode==='on'?L('Dezent','Subtle','Sacht'):(knHighlightMode==='dopamine'?'Show+':'Show'));
 return th+' · '+am+' · '+L('T','S','T')+knRollSpeed+' · '+hm+(knRerollGuard?' · '+L('Schutz','Guard','Schuutz'):'');
}
function knUpdateStyleSummary(){
 const txt=knStyleSummaryText();
 out.querySelectorAll('[data-kn-style-summary]').forEach(el=>{el.textContent=txt;});
}
function knRenderStyleButtonHtml(extraCls=''){
 return '<button type="button" class="kn-style-btn'+(extraCls?' '+extraCls:'')+'" data-kn="open-style">'
  +'<span class="kn-style-btn-label">🎨 '+esc(L('Würfel & Effekte','Dice & effects','Wörpel & Effekten'))+'</span>'
  +'<span class="kn-style-btn-sub" data-kn-style-summary>'+esc(knStyleSummaryText())+'</span>'
  +'</button>';
}

function knReducedMotion(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function knIsSoundEnabled(){
 if(window.soundOn===false)return false;
 try{return localStorage.getItem('schwimmen_sound')!=='off';}catch(_){return true;}
}
function knGetAudioCtx(){
 if(!knIsSoundEnabled()||app.hidden||document.hidden)return null;
 try{
  if(!knAudioCtx||knAudioCtx.state==='closed'){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return null;
   knAudioCtx=new AC();
  }
  if(knAudioCtx.state==='suspended')knAudioCtx.resume().catch(()=>{});
  return knAudioCtx;
 }catch(_){return null;}
}
function knCloseAudioCtx(){
 if(!knAudioCtx)return;
 const ctx=knAudioCtx;knAudioCtx=null;
 try{if(ctx.state!=='closed')ctx.close().catch(()=>{});}catch(_){}
}
function knTone(ctx,freq,start,dur,vol,type='triangle',endFreq=0){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;
 osc.frequency.setValueAtTime(freq,start);
 if(endFreq>0)osc.frequency.exponentialRampToValueAtTime(Math.max(40,endFreq),start+dur);
 gain.gain.setValueAtTime(0.001,start);
 gain.gain.linearRampToValueAtTime(vol,start+0.008);
 gain.gain.exponentialRampToValueAtTime(0.001,start+dur);
 osc.connect(gain);gain.connect(ctx.destination);
 osc.start(start);osc.stop(start+dur+0.02);
}
function knPlaySfx(kind,isTension=false,isDopa=false){
 const ctx=knGetAudioCtx();if(!ctx)return;
 try{
  const now=ctx.currentTime;
  if(kind==='roll'){
   const sc=knRollSpeed===1?1.3:(knRollSpeed===3?0.68:1);
   if(knAnimMode==='cascade'){
    for(let i=0;i<6;i++){
     const f=195+i*38+Math.random()*18;
     knTone(ctx,f,now+i*0.052*sc,0.026,0.05,'triangle',f*0.58);
    }
   }else if(knAnimMode==='tumble'){
    for(let i=0;i<7;i++){
     const f=(i%2?290:195)+((i*41)%95)+Math.random()*26;
     knTone(ctx,f,now+i*0.036*sc,0.022,0.044,'triangle',f*0.52);
    }
   }else if(knAnimMode==='bounce'){
    for(let i=0;i<3;i++){
     const t0=now+i*0.088*sc;
     const f=220+i*28+Math.random()*25;
     knTone(ctx,f,t0,0.032,0.06,'triangle',f*0.42);
     knTone(ctx,f*1.32,t0+0.038*sc,0.018,0.034,'triangle',f*0.72);
    }
   }else{
    for(let i=0;i<5;i++){
     const f=210+((i*73)%150)+Math.random()*55;
     knTone(ctx,f,now+i*0.048*sc,0.028,0.055,'triangle',f*0.48);
    }
   }
   if(isTension){
    knTone(ctx,261.63,now+0.04,0.34*sc,0.03,'sine',392.0);
    knTone(ctx,392.0,now+0.14*sc,0.28*sc,0.024,'sine',523.25);
   }
  }else if(kind==='hold'){
   knTone(ctx,620,now,0.032,0.045,'triangle',400);
  }else if(kind==='pick'){
   knTone(ctx,440,now,0.055,0.05,'sine',554);
  }else if(kind==='scratch'){
   knTone(ctx,195,now,0.075,0.05,'triangle',118);
  }else if(kind==='bonus'){
   [523.25,659.25,783.99].forEach((f,i)=>knTone(ctx,f,now+i*0.075,0.18,0.055,'triangle'));
  }else if(kind==='highlight-nice'){
   [523.25,659.25,783.99].forEach((f,i)=>knTone(ctx,f,now+i*0.055,0.13,0.048,'triangle'));
  }else if(kind==='highlight-strong'){
   [587.33,783.99].forEach((f,i)=>knTone(ctx,f,now+i*0.08,0.16,0.055,'triangle'));
   if(isDopa){knTone(ctx,293.66,now,0.18,0.038,'sine',196);knTone(ctx,1174.66,now+0.13,0.19,0.038,'sine');}
  }else if(kind==='highlight-epic'){
   [523.25,659.25,987.77].forEach((f,i)=>knTone(ctx,f,now+i*0.075,0.2,0.06,'triangle'));
   if(isDopa){knTone(ctx,261.63,now,0.22,0.042,'sine',130.81);knTone(ctx,1318.51,now+0.18,0.24,0.042,'sine');}
  }else if(kind==='highlight-kniffel'){
   [523.25,659.25,783.99,1046.5].forEach((f,i)=>knTone(ctx,f,now+i*0.085,i===3?0.34:0.16,0.065,'triangle'));
   if(isDopa){knTone(ctx,261.63,now,0.34,0.05,'sine',130.81);[1046.5,1318.51,1567.98].forEach((f,i)=>knTone(ctx,f,now+0.24+i*0.055,0.24,0.038,'sine'));}
  }else if(kind==='highlight-extreme'){
   knTone(ctx,196,now,0.28,0.065,'sine',130.81);
   [523.25,659.25,783.99,987.77,1046.5].forEach((f,i)=>knTone(ctx,f,now+i*0.07,i===4?0.42:0.18,0.068,'triangle'));
   if(isDopa){[1318.51,1567.98,1975.53,2093.0].forEach((f,i)=>knTone(ctx,f,now+0.26+i*0.052,i===3?0.36:0.2,0.04,'sine'));}
  }
 }catch(_){}
}
function knRollSig(game){
 if(!game||!game.hasRolled||!Array.isArray(game.dice))return '';
 return game.turnId+':'+game.rollsLeft+':'+(game.extraRollUsed?1:0)+':'+game.dice.slice().sort((a,b)=>a-b).join(',');
}
function knTierRank(tier){
 return tier==='extreme'?5:(tier==='kniffel'?4:(tier==='epic'?3:(tier==='strong'?2:(tier==='nice'?1:0))));
}
function knResetShownTurn(){
 knShownTurnId=-1;
 knShownTurnKeys.clear();
 knShownTurnMaxTier=0;
 knDieFxAnimSig='';
}
function knSyncShownTurn(game){
 const tid=(game&&Number.isInteger(game.turnId))?game.turnId:-1;
 if(tid!==knShownTurnId){
  knShownTurnId=tid;
  knShownTurnKeys.clear();
  knShownTurnMaxTier=0;
 }
}
function knPrimeHighlightSig(game){
 knSyncShownTurn(game);
 knLastHighlightSig=(game&&game.hasRolled)?knRollSig(game):'';
 if(game&&game.hasRolled){
  const curFx=knDetectRollHighlight(game,!knIsOpponentTurn(game));
  if(curFx&&curFx.key){
   knShownTurnKeys.add(curFx.key);
   const r=knTierRank(curFx.tier);
   if(r>knShownTurnMaxTier)knShownTurnMaxTier=r;
  }
 }
}
function knPositionFxHost(hostEl=null){
 const host=hostEl||app.querySelector('#kn-fx-host');
 if(!host)return;
 const sticky=out.querySelector('.kn-dice-sticky');
 if(sticky){
  const rect=sticky.getBoundingClientRect();
  host.style.top=Math.round(rect.bottom+6)+'px';
  host.style.left=Math.round(rect.left+rect.width/2)+'px';
 }else{
  host.style.top='';
  host.style.left='';
 }
}
function knSetDiceStickyGlow(tier){
 const sticky=out.querySelector('.kn-dice-sticky');
 if(!sticky)return;
 sticky.classList.remove('kn-fx-glow-opp','kn-fx-glow-nice','kn-fx-glow-strong','kn-fx-glow-epic','kn-fx-glow-kniffel','kn-fx-glow-extreme');
 if(tier)sticky.classList.add('kn-fx-glow-'+tier);
}
const KN_SPEC_BY_KEY={
 extremeKniffel:'fire',
 yahtzee:'crown',
 highway:'tires',
 largeStraight:'streak',
 bigFullHouse:'castle',
 twoTriples:'prism',
 threePairs:'bolt',
 thirtyThreeOrMore:'ember',
 tenOrLess:'frost',
 fourKind:'impact'
};
const KN_DIE_SPEC_HTML={
 fire:'<svg class="kn-spec-svg kn-spec-fire-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="fl-out" d="M2 100C2 74 14 58 20 40C25 56 32 48 38 22C46 44 50 32 56 12C64 36 71 28 77 44C84 34 90 56 98 76V100Z" fill="#ea580c"/><path class="fl-mid" d="M12 100C14 80 22 66 28 50C34 62 42 52 48 30C55 50 61 44 66 56C72 48 79 66 86 80V100Z" fill="#f97316"/><path class="fl-core" d="M24 100C26 85 33 74 39 62C44 72 50 56 54 46C60 60 65 68 72 80C75 88 76 94 76 100Z" fill="#fef08a"/></svg><span class="kn-ember e1"></span><span class="kn-ember e2"></span><span class="kn-ember e3"></span>',
 crown:'<svg class="kn-spec-svg kn-spec-crown-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path class="cr-star s1" d="M20 8L23 17L32 20L23 23L20 32L17 23L8 20L17 17Z" fill="#fef08a" stroke="#b45309" stroke-width="2"/><path class="cr-star s2" d="M80 12L82.5 19.5L90 22L82.5 24.5L80 32L77.5 24.5L70 22L77.5 19.5Z" fill="#fde047" stroke="#b45309" stroke-width="2"/><path class="cr-star s3" d="M50 5L52 11L58 13L52 15L50 21L48 15L42 13L48 11Z" fill="#fff" stroke="#d97706" stroke-width="1.5"/></svg>',
 castle:'<svg class="kn-spec-svg kn-spec-gem-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><polygon class="gm-main" points="50,6 60,20 50,34 40,20" fill="#e879f9" stroke="#fef08a" stroke-width="2.5"/><path class="gm-ray r1" d="M16 14L19 22L27 25L19 28L16 36L13 28L5 25L13 22Z" fill="#fde047"/><path class="gm-ray r2" d="M84 56L87 64L95 67L87 70L84 78L81 70L73 67L81 64Z" fill="#c084fc"/></svg>',
 prism:'<svg class="kn-spec-svg kn-spec-gem-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><polygon class="gm-main" points="50,12 63,30 50,48 37,30" fill="#c084fc" fill-opacity=".86" stroke="#fff" stroke-width="2"/><path class="gm-ray r1" d="M22 64L26 73L35 77L26 81L22 90L18 81L9 77L18 73Z" fill="#e0f2fe"/><path class="gm-ray r2" d="M78 10L81 18L89 21L81 24L78 32L75 24L67 21L75 18Z" fill="#fde047"/></svg>',
 bolt:'<svg class="kn-spec-svg kn-spec-bolt-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path class="bl-main" d="M58 4L24 52H48L38 96L76 44H52Z" fill="#fde047" stroke="#0284c7" stroke-width="4" stroke-linejoin="round"/></svg>',
 ember:'<span class="kn-ember em1"></span><span class="kn-ember em2"></span><span class="kn-ember em3"></span><span class="kn-ember em4"></span>',
 frost:'<svg class="kn-spec-svg kn-spec-frost-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="fr-flake f1" stroke="#0369a1" stroke-width="1.5" fill="#e0f2fe"><path d="M22 8L24.5 18L34 15L26 22L34 29L24.5 26L22 36L19.5 26L10 29L18 22L10 15L19.5 18Z"/></g><g class="fr-flake f2" stroke="#0284c7" stroke-width="1.5" fill="#bae6fd"><path d="M78 52L80 60L88 58L82 64L88 70L80 68L78 76L76 68L68 70L74 64L68 58L76 60Z"/></g><path class="fr-shimmer" d="M52 10L54 17L61 19L54 21L52 28L50 21L43 19L50 17Z" fill="#fff"/></svg>',
 impact:'<svg class="kn-spec-svg kn-spec-impact-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path class="im-burst" d="M50 2L56 26L78 12L66 34L96 36L70 50L94 68L64 64L72 92L50 72L28 92L36 64L6 68L30 50L4 36L34 34L22 12L44 26Z" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linejoin="round"/><path class="im-core" d="M12 12L28 28M88 12L72 28M12 88L28 72M88 88L72 72" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/></svg>'
};
const KN_TRAY_FX_HTML={
 tires:'<svg class="kn-tray-tires-svg" viewBox="0 0 420 84" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g class="kn-tire-glow" opacity=".52"><rect x="0" y="13" width="420" height="19" rx="2" fill="#fde047" fill-opacity=".24"/><rect x="0" y="51" width="420" height="19" rx="2" fill="#fde047" fill-opacity=".24"/></g><g class="kn-tire-track" fill="#0f172a" fill-opacity=".86" stroke="#f8fafc" stroke-opacity=".35" stroke-width=".6"><path d="M6 15h10l6 7-6 7H6l6-7zM28 15h10l6 7-6 7H28l6-7zM50 15h10l6 7-6 7H50l6-7zM72 15h10l6 7-6 7H72l6-7zM94 15h10l6 7-6 7H94l6-7zM116 15h10l6 7-6 7H116l6-7zM138 15h10l6 7-6 7H138l6-7zM160 15h10l6 7-6 7H160l6-7zM182 15h10l6 7-6 7H182l6-7zM204 15h10l6 7-6 7H204l6-7zM226 15h10l6 7-6 7H226l6-7zM248 15h10l6 7-6 7H248l6-7zM270 15h10l6 7-6 7H270l6-7zM292 15h10l6 7-6 7H292l6-7zM314 15h10l6 7-6 7H314l6-7zM336 15h10l6 7-6 7H336l6-7zM358 15h10l6 7-6 7H358l6-7zM380 15h10l6 7-6 7H380l6-7zM402 15h10l6 7-6 7H402l6-7z"/><path d="M6 53h10l6 7-6 7H6l6-7zM28 53h10l6 7-6 7H28l6-7zM50 53h10l6 7-6 7H50l6-7zM72 53h10l6 7-6 7H72l6-7zM94 53h10l6 7-6 7H94l6-7zM116 53h10l6 7-6 7H116l6-7zM138 53h10l6 7-6 7H138l6-7zM160 53h10l6 7-6 7H160l6-7zM182 53h10l6 7-6 7H182l6-7zM204 53h10l6 7-6 7H204l6-7zM226 53h10l6 7-6 7H226l6-7zM248 53h10l6 7-6 7H248l6-7zM270 53h10l6 7-6 7H270l6-7zM292 53h10l6 7-6 7H292l6-7zM314 53h10l6 7-6 7H314l6-7zM336 53h10l6 7-6 7H336l6-7zM358 53h10l6 7-6 7H358l6-7zM380 53h10l6 7-6 7H380l6-7zM402 53h10l6 7-6 7H402l6-7z"/></g><line x1="0" y1="42" x2="420" y2="42" stroke="#fde047" stroke-opacity=".68" stroke-width="2" stroke-dasharray="16 14"/></svg><span class="kn-tire-sweep" aria-hidden="true"></span>',
 streak:'<svg class="kn-tray-streak-svg" viewBox="0 0 420 84" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="st-l1" d="M-20 20L440 16" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/><path class="st-l2" d="M-40 42L440 42" stroke="#fef08a" stroke-width="5" stroke-linecap="round"/><path class="st-l3" d="M-20 64L440 68" stroke="#c084fc" stroke-width="4" stroke-linecap="round"/></svg>'
};
function knClearDieFxDom(){
 out.querySelectorAll('.kn-die-btn').forEach(el=>{
  el.classList.remove('kn-die-fx-match','kn-die-fx-alt','kn-die-fx-dim','kn-die-fx-opp','kn-die-fx-shine','kn-die-fx-hop','kn-die-fx-wave','kn-die-tier-nice','kn-die-tier-strong','kn-die-tier-epic','kn-die-tier-kniffel','kn-die-tier-extreme');
  el.style.removeProperty('--kn-fx-i');
  el.querySelectorAll('.kn-die-spec').forEach(s=>s.remove());
 });
 out.querySelectorAll('.kn-tray-fx').forEach(el=>el.remove());
}
function knIsExtendedShowFx(fx,game){
 if(!fx||!game)return false;
 const sh=game.sheets?.[game.current];
 if(!sh)return false;
 const canT=cat=>isTopDown(sh)?nextTopDownCat(sh)===cat:sh[cat]===null;
 if(fx.key==='extremeKniffel'){
  if(sh.extremeKniffel===75&&extremeBonusPoints(sh)>0)return true;
  return canT('extremeKniffel');
 }
 if(fx.key==='highway'&&canT('highway'))return true;
 if(fx.key==='bigFullHouse'&&canT('bigFullHouse'))return true;
 if(fx.key==='twoTriples'&&canT('twoTriples'))return true;
 if(fx.key==='yahtzee'&&!isExtremeKniffel(sh)){
  if(sh.yahtzee===50&&extraYahtzeePoints(sh)>0)return true;
  return canT('yahtzee');
 }
 return false;
}
function knApplyDieFxDom(animate=false){
 knClearDieFxDom();
 if(!knActiveDieFx||(knHighlightMode!=='plus'&&knHighlightMode!=='dopamine')||!g||rolling)return;
 const btns=out.querySelectorAll('.kn-die-btn');
 if(!btns.length)return;
 const fx=knActiveDieFx;
 const mSet=new Set(fx.match||[]);
 const aSet=new Set(fx.alt||[]);
 const isOpp=!!fx.isOpponent;
 const reduced=knReducedMotion();
 const orderMap=new Map();
 (fx.waveOrder||[]).forEach((di,pos)=>orderMap.set(di,pos));
 btns.forEach((btn,idx)=>{
  const inM=mSet.has(idx),inA=aSet.has(idx);
  if(inM||inA){
   if(isOpp){
    btn.classList.add('kn-die-fx-opp');
   }else{
    btn.classList.add(inA?'kn-die-fx-alt':'kn-die-fx-match','kn-die-tier-'+fx.tier);
    if(animate&&!reduced){
     if(orderMap.has(idx))btn.style.setProperty('--kn-fx-i',String(orderMap.get(idx)));
     btn.classList.add('kn-die-fx-hop',fx.sweep==='wave'?'kn-die-fx-wave':'kn-die-fx-shine');
     if(fx.spec&&KN_DIE_SPEC_HTML[fx.spec]){
      const sp=document.createElement('span');
      sp.className='kn-die-spec kn-spec-'+fx.spec+(inA?' is-alt':'')+(fx.long?' is-long':'');
      sp.setAttribute('aria-hidden','true');
      sp.innerHTML=KN_DIE_SPEC_HTML[fx.spec];
      btn.appendChild(sp);
     }
    }
   }
  }else{
   btn.classList.add('kn-die-fx-dim');
  }
 });
 if(animate&&!reduced&&!isOpp&&fx.spec&&KN_TRAY_FX_HTML[fx.spec]){
  const sticky=out.querySelector('.kn-dice-sticky');
  if(sticky){
   const ov=document.createElement('div');
   ov.className='kn-tray-fx kn-tray-fx-'+fx.spec+(fx.long?' is-long':'');
   ov.setAttribute('aria-hidden','true');
   ov.innerHTML=KN_TRAY_FX_HTML[fx.spec];
   sticky.appendChild(ov);
  }
 }
}
function knClearDieFx(){
 if(knDieFxTimer){clearTimeout(knDieFxTimer);knDieFxTimer=null;}
 knActiveDieFx=null;
 knClearDieFxDom();
}
function knClearTrayPunch(){
 if(knTrayPunchTimer){clearTimeout(knTrayPunchTimer);knTrayPunchTimer=null;}
 out.querySelector('.kn-dice-sticky')?.classList.remove('kn-tray-punch','kn-tray-punch-max');
}
function knClearFx(){
 if(knFxTimer){clearTimeout(knFxTimer);knFxTimer=null;}
 knActiveFxTier='';
 app.querySelector('#kn-fx-host')?.remove();
 app.querySelector('#kn-fx-screen')?.remove();
 knSetDiceStickyGlow('');
 knClearTrayPunch();
 knClearDieFx();
}
function knClearLand(){
 if(knLandTimer){clearTimeout(knLandTimer);knLandTimer=null;}
 knLandMask=null;
 out.querySelectorAll('.kn-die-land').forEach(el=>el.classList.remove('kn-die-land'));
}
function knTriggerLand(prevHeld){
 knClearLand();
 if(knReducedMotion()||!g||!Array.isArray(prevHeld))return;
 knLandMask=g.dice.map((_,i)=>!prevHeld[i]);
 knLandTimer=setTimeout(()=>{knClearLand();},knLandDurationMs()+60);
}
function knClearFloatPts(){
 app.querySelectorAll('.kn-float-pts').forEach(el=>el.remove());
}
function knCaptureCellRect(sel){
 if(knHighlightMode==='off'||knReducedMotion()||app.hidden||document.hidden)return null;
 const el=out.querySelector(sel);
 if(!el)return null;
 const r=el.getBoundingClientRect();
 if(!r||r.width<=0||r.height<=0)return null;
 if(r.bottom<48||r.top>window.innerHeight-16)return null;
 return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+4)};
}
function knSpawnFloatPts(pos,text,isBonus=false,delayMs=0){
 if(!pos||!text||knHighlightMode==='off'||knReducedMotion()||app.hidden||document.hidden)return;
 const mount=()=>{
  if(app.hidden||document.hidden)return;
  const el=document.createElement('div');
  el.className='kn-float-pts'+(isBonus?' is-bonus':'');
  el.setAttribute('aria-hidden','true');
  el.textContent=text;
  el.style.left=pos.x+'px';
  el.style.top=pos.y+'px';
  app.appendChild(el);
  const scoreVal=Number((String(text).match(/\d+/)||['0'])[0])||0;
  if(knIsFlashMode()&&(isBonus||scoreVal>=20)){
   const cnt=(isBonus||scoreVal>=40)?12:7;
   const cols=isBonus?['#fde047','#fbbf24','#fb923c','#fff']:['#fde047','#38bdf8','#4ade80','#f472b6','#fff'];
   for(let i=0;i<cnt;i++){
    const a=(Math.PI*2*i)/cnt+0.2;
    const dist=18+((i*11)%24);
    const sp=document.createElement('span');
    sp.className='kn-float-spark';
    sp.setAttribute('aria-hidden','true');
    sp.style.left=pos.x+'px';
    sp.style.top=(pos.y+4)+'px';
    sp.style.background=cols[i%cols.length];
    sp.style.setProperty('--dx',Math.round(Math.cos(a)*dist)+'px');
    sp.style.setProperty('--dy',Math.round(Math.sin(a)*dist-8)+'px');
    app.appendChild(sp);
    setTimeout(()=>sp.remove(),660);
   }
  }
  setTimeout(()=>el.remove(),1020);
 };
 if(delayMs>0)setTimeout(mount,delayMs);
 else mount();
}
function knMarkScored(player,cat,upperBonus=false,yBonus=false){
 if(knLastScoredTimer){clearTimeout(knLastScoredTimer);knLastScoredTimer=null;}
 knLastScored={player,cat,upperBonus:!!upperBonus,yBonus:!!yBonus,ts:Date.now()};
 knLastScoredTimer=setTimeout(()=>{
  knLastScoredTimer=null;knLastScored=null;
  out.querySelectorAll('.kn-score-pop,.kn-bonus-pop').forEach(el=>el.classList.remove('kn-score-pop','kn-bonus-pop'));
 },950);
}
function knSpawnParticles(layer,tier,isDopa=false){
 const count=isDopa
  ?(tier==='extreme'?62:(tier==='kniffel'?46:(tier==='epic'?32:(tier==='strong'?22:(tier==='nice'?14:0)))))
  :(tier==='extreme'?16:(tier==='kniffel'?12:(tier==='epic'?8:0)));
 if(!count)return;
 const palettes={
  extreme:['#fde047','#fb923c','#f472b6','#38bdf8','#86efac','#fff'],
  kniffel:['#fde047','#fbbf24','#fef08a','#fb923c','#fff'],
  epic:['#c084fc','#38bdf8','#fde047','#f472b6','#67e8f9'],
  strong:['#38bdf8','#7dd3fc','#fde047','#60a5fa','#fff'],
  nice:['#34d399','#22d3ee','#fde68a','#6ee7b7']
 };
 const colors=palettes[tier]||palettes.epic;
 const baseX=isDopa?(tier==='extreme'?168:(tier==='kniffel'?146:(tier==='epic'?122:(tier==='strong'?98:(tier==='nice'?78:56))))):(tier==='extreme'?64:(tier==='kniffel'?54:44));
 const baseY=isDopa?(tier==='extreme'?88:(tier==='kniffel'?76:(tier==='epic'?60:(tier==='strong'?46:(tier==='nice'?34:24))))):(tier==='extreme'?26:(tier==='kniffel'?22:18));
 for(let i=0;i<count;i++){
  const ang=(Math.PI*2*i)/count+((i%3)-1)*0.14;
  const spread=0.62+((i*37)%100)/115;
  const dx=Math.round(Math.cos(ang)*baseX*spread);
  const dy=Math.round(Math.sin(ang)*baseY*spread-(isDopa?12:0));
  const sp=document.createElement('span');
  const shape=isDopa?(i%3===1?' is-dot':(i%3===2?' is-diamond':'')):'';
  sp.className='kn-fx-particle'+(isDopa?' is-dopa':'')+shape;
  sp.style.background=colors[i%colors.length];
  sp.style.setProperty('--dx',dx+'px');
  sp.style.setProperty('--dy',dy+'px');
  if(isDopa){
   sp.style.setProperty('--dy-end',(dy+Math.round(18+(i%4)*14))+'px');
   sp.style.setProperty('--dur',(0.72+(i%5)*0.09).toFixed(2)+'s');
   sp.style.setProperty('--delay',(i%4*0.035).toFixed(3)+'s');
   sp.style.setProperty('--sc',(0.85+(i%3)*0.22).toFixed(2));
  }
  sp.style.setProperty('--rot',((i%2?1:-1)*(isDopa?(180+i*19):(110+i*24)))+'deg');
  layer.appendChild(sp);
 }
}
function knShowFxBanner(fx){
 if(!fx||knHighlightMode==='off'||app.hidden||document.hidden)return;
 knClearFx();
 const reduced=knReducedMotion();
 const isOpp=!!fx.isOpponent;
 const isDopa=knIsFlashMode()&&!isOpp;
 const isLong=isDopa&&!reduced&&!fx.noGlow&&knIsExtendedShowFx(fx,g);
 const tier=fx.tier||'strong';
 const dur=fx.durationMs||(isOpp?1550:(isLong
  ?(fx.key==='extremeKniffel'?4200:(fx.key==='yahtzee'?3800:3600))
  :(isDopa
   ?(tier==='extreme'?2650:(tier==='kniffel'?2350:(tier==='epic'?2050:(tier==='strong'?1750:(tier==='nice'?1550:1250)))))
   :(tier==='extreme'?2350:(tier==='kniffel'?2100:(tier==='epic'?1850:(tier==='strong'?1650:(tier==='nice'?1450:1150))))))));
 if(isDopa&&!reduced){
  const screenFx=document.createElement('div');
  screenFx.id='kn-fx-screen';
  screenFx.className='kn-fx-screen kn-fx-tier-'+tier+(isLong?' is-long':'');
  screenFx.setAttribute('aria-hidden','true');
  app.appendChild(screenFx);
 }
 const host=document.createElement('div');
 host.id='kn-fx-host';
 host.className='kn-fx-host'+(isDopa?' is-dopamine':'');
 host.setAttribute('role','status');
 host.setAttribute('aria-live','polite');
 const banner=document.createElement('div');
 banner.className='kn-fx-banner kn-fx-tier-'+tier+(isOpp?' is-opponent':'')+(isDopa?' is-dopamine':'')+(isLong?' is-long':'')+(reduced?' is-reduced':'');
 if(isDopa&&!fx.durationMs)banner.style.animationDuration=dur+'ms';
 const titleEl=document.createElement('div');
 titleEl.className='kn-fx-title';
 if(fx.icon){
  const iconEl=document.createElement('span');
  iconEl.className='kn-fx-icon';
  iconEl.setAttribute('aria-hidden','true');
  iconEl.textContent=fx.icon;
  titleEl.appendChild(iconEl);
  titleEl.appendChild(document.createTextNode(' '));
 }
 titleEl.appendChild(document.createTextNode(fx.title));
 banner.appendChild(titleEl);
 if(fx.sub){
  const subEl=document.createElement('div');
  subEl.className='kn-fx-sub';
  subEl.textContent=fx.sub;
  banner.appendChild(subEl);
 }
 if(!reduced&&!isOpp){
  if(isDopa){
   const ring=document.createElement('span');
   ring.className='kn-fx-ring is-dopa kn-fx-tier-'+tier;
   host.appendChild(ring);
   if(tier==='epic'||tier==='kniffel'||tier==='extreme'){
    const ring2=document.createElement('span');
    ring2.className='kn-fx-ring is-dopa is-delayed kn-fx-tier-'+tier;
    host.appendChild(ring2);
   }
   if(tier==='kniffel'||tier==='extreme'){
    const ring3=document.createElement('span');
    ring3.className='kn-fx-ring is-dopa is-delayed-2 kn-fx-tier-'+tier;
    host.appendChild(ring3);
   }
   knSpawnParticles(host,tier,true);
  }else if(tier==='extreme'||tier==='kniffel'||tier==='epic'){
   const ring=document.createElement('span');
   ring.className='kn-fx-ring';
   host.appendChild(ring);
   if(tier==='extreme'){
    const ring2=document.createElement('span');
    ring2.className='kn-fx-ring is-delayed';
    host.appendChild(ring2);
   }
   knSpawnParticles(host,tier,false);
  }
 }
 host.appendChild(banner);
 app.appendChild(host);
 knPositionFxHost(host);
 const glowTier=fx.noGlow?'':(isOpp?'opp':tier);
 knActiveFxTier=glowTier;
 if(glowTier)knSetDiceStickyGlow(glowTier);
 if(isDopa&&!reduced&&!fx.noGlow&&(tier==='strong'||tier==='epic'||tier==='kniffel'||tier==='extreme')){
  const sticky=out.querySelector('.kn-dice-sticky');
  if(sticky){
   const punchCls=(tier==='kniffel'||tier==='extreme')?'kn-tray-punch-max':'kn-tray-punch';
   sticky.classList.remove('kn-tray-punch','kn-tray-punch-max');
   void sticky.offsetWidth;
   sticky.classList.add(punchCls);
   knTrayPunchTimer=setTimeout(()=>knClearTrayPunch(),460);
  }
 }
 if((knHighlightMode==='plus'||knHighlightMode==='dopamine')&&!fx.noGlow&&Array.isArray(fx.match)&&fx.match.length){
  knActiveDieFx={
   tier,
   isOpponent:isOpp,
   match:fx.match,
   alt:fx.alt||[],
   sweep:fx.sweep||'shine',
   waveOrder:fx.waveOrder||fx.match,
   spec:(isDopa&&!reduced&&fx.key&&KN_SPEC_BY_KEY[fx.key])?KN_SPEC_BY_KEY[fx.key]:'',
   long:isLong
  };
  const sig=knRollSig(g);
  const doAnim=sig!==knDieFxAnimSig;
  if(doAnim)knDieFxAnimSig=sig;
  knApplyDieFxDom(doAnim);
  const nSteps=Math.max(1,(fx.waveOrder||fx.match).length);
  const dieDur=reduced?850:(isOpp?850:(isLong?(fx.key==='extremeKniffel'?2550:(fx.key==='highway'?2450:2300)):Math.min(1150,Math.max(920,740+Math.max(0,nSteps-1)*75))));
  knDieFxTimer=setTimeout(()=>knClearDieFx(),dieDur);
 }
 if(!isOpp&&!fx.noSfx){
  knPlaySfx(fx.sfx||('highlight-'+tier),false,isDopa);
  if(isDopa&&!reduced){
   const pat=tier==='extreme'?[50,28,60,28,90,35,110]:(tier==='kniffel'?[40,30,55,30,80]:(tier==='epic'?[30,28,45]:(tier==='strong'?35:(tier==='nice'?22:0))));
   if(pat)buzz(pat);
  }
 }
 knFxTimer=setTimeout(()=>knClearFx(),reduced?Math.min(dur,1500):dur);
}
function knDetectRollHighlight(game,includeAll=false){
 if(!game||!['digital','online'].includes(game.mode)||!game.hasRolled||game.over)return null;
 const sheet=game.sheets?.[game.current];
 if(!sheet||!validDice(game.dice,sheet))return null;
 const ext=isExtremeKniffel(sheet);
 const d10=isD10Kniffel(sheet);
 const counts=Array(10).fill(0);let sum=0;
 for(const d of game.dice){counts[d]++;sum+=d;}
 const hasRun=len=>{for(let s=0;s<=10-len;s++){let ok=true;for(let k=0;k<len;k++)if(counts[s+k]<=0){ok=false;break;}if(ok)return true;}return false;};
 const canTarget=cat=>isTopDown(sheet)?nextTopDownCat(sheet)===cat:sheet[cat]===null;
 const usedRolls=Math.max(1,(game.extraRollUsed?4:3)-game.rollsLeft);
 const rollSub=usedRolls===1
  ?L('Mit einem Wurf!','In 1 roll!','Mit eenen Worp!')
  :(usedRolls===2
   ?L('Mit zwei Würfen!','In 2 rolls!','Mit twee Wörp!')
   :(usedRolls===3
    ?L('Im 3. Wurf','In 3 rolls','In’n 3. Worp')
    :L('Mit Extra-Chip!','With extra chip!','Mit Extra-Chip!')));
 const joinSub=(...parts)=>parts.filter(Boolean).join(' · ');
 const allIdx=game.dice.map((_,i)=>i);
 const idxOf=face=>allIdx.filter(i=>game.dice[i]===face);
 const runIdx=len=>{for(let s=0;s<=10-len;s++){let ok=true;for(let k=0;k<len;k++)if(counts[s+k]<=0){ok=false;break;}if(ok){const out=[];for(let k=0;k<len;k++){const fi=game.dice.indexOf(s+k);if(fi>=0)out.push(fi);}return out.sort((a,b)=>a-b);}}return allIdx;};
 if(ext&&counts.includes(6)){
  const eBonus=extremeBonusPoints(sheet);
  if(sheet.extremeKniffel===75&&eBonus>0){
   return {key:'extremeKniffel',tier:'extreme',icon:'💥',title:L('Folge-Kniffel Extrem! +'+eBonus,'Extra Yahtzee Extreme! +'+eBonus,'Folge-Kniffel Extrem! +'+eBonus),sub:rollSub,match:allIdx,sweep:'shine'};
  }
  if(canTarget('extremeKniffel')){
   return {key:'extremeKniffel',tier:'extreme',icon:'💥',title:L('Kniffel Extrem!','Yahtzee Extreme!','Kniffel Extrem!'),sub:joinSub(rollSub,L('75 Pkt.','75 pts','75 Pkt.')),match:allIdx,sweep:'shine'};
  }
 }
 if(counts.some(n=>n>=5)){
  const f5=counts.findIndex(n=>n>=5);
  const m5=idxOf(f5);
  const fBonus=extraYahtzeePoints(sheet);
  if(!d10&&sheet.yahtzee===50&&fBonus>0){
   return {key:'yahtzee',tier:'kniffel',icon:'👑',title:L('Folge-Kniffel! +'+fBonus,'Extra Yahtzee! +'+fBonus,'Folge-Kniffel! +'+fBonus),sub:rollSub,match:m5,sweep:'shine'};
  }
  if(canTarget('yahtzee')){
   return {key:'yahtzee',tier:'kniffel',icon:'👑',title:L('Kniffel!','Yahtzee!','Kniffel!'),sub:joinSub(rollSub,L('50 Pkt.','50 pts','50 Pkt.')),match:m5,sweep:'shine'};
  }
 }
 const isHighway=ext&&hasRun(6);
 if(isHighway&&canTarget('highway')){
  return {key:'highway',tier:'epic',icon:'🛣️',title:L('Highway!','Highway!','Highway!'),sub:joinSub(rollSub,L('50 Pkt.','50 pts','50 Pkt.')),match:allIdx,sweep:'wave',waveOrder:allIdx};
 }
 if(ext&&counts.includes(4)&&counts.includes(2)&&canTarget('bigFullHouse')){
  const f4=counts.indexOf(4),f2=counts.indexOf(2);
  return {key:'bigFullHouse',tier:'epic',icon:'🏰',title:L('Großes Full House!','Big Full House!','Groot Full House!'),sub:joinSub(rollSub,L('45 Pkt.','45 pts','45 Pkt.')),match:idxOf(f4),alt:idxOf(f2),sweep:'shine'};
 }
 if(d10&&counts.filter(n=>n>=3).length>=2&&canTarget('twoTriples')){
  const trFaces=[];counts.forEach((n,v)=>{if(n>=3)trFaces.push(v);});
  return {key:'twoTriples',tier:'epic',icon:'💎',title:L('Zwei Dreier!','Two Triples!','Twee Dreiers!'),sub:joinSub(rollSub,L('45 Pkt.','45 pts','45 Pkt.')),match:idxOf(trFaces[0]),alt:idxOf(trFaces[1]),sweep:'shine'};
 }
 if(hasRun(5)&&canTarget('largeStraight')){
  const sr=runIdx(5);
  return {key:'largeStraight',tier:'epic',icon:'✨',title:L('Große Straße!','Large Straight!','Grote Straat!'),sub:joinSub(rollSub,L('40 Pkt.','40 pts','40 Pkt.')),match:sr,sweep:'wave',waveOrder:sr};
 }
 if(d10&&sum<=10&&canTarget('tenOrLess')){
  return {key:'tenOrLess',tier:'strong',icon:'🧊',title:L('10 oder weniger!','10 or Less!','10 oder weniger!'),sub:joinSub(L('Summe ','Sum ','Summ ')+sum,rollSub,L('40 Pkt.','40 pts','40 Pkt.')),match:allIdx,sweep:'shine'};
 }
 if(d10&&sum>=33&&canTarget('thirtyThreeOrMore')){
  return {key:'thirtyThreeOrMore',tier:'strong',icon:'🔥',title:L('33 oder mehr!','33 or More!','33 oder mehr!'),sub:joinSub(L('Summe ','Sum ','Summ ')+sum,rollSub,L('40 Pkt.','40 pts','40 Pkt.')),match:allIdx,sweep:'shine'};
 }
 if(ext&&counts.filter(n=>n>=2).length>=3&&canTarget('threePairs')){
  return {key:'threePairs',tier:'strong',icon:'⚡',title:L('Drei Paare!','Three Pairs!','Dree Paare!'),sub:joinSub(rollSub,L('35 Pkt.','35 pts','35 Pkt.')),match:allIdx,sweep:'shine'};
 }
 if((!ext||includeAll)&&counts.some(n=>n>=4)&&canTarget('fourKind')){
  const f4=counts.findIndex(n=>n>=4);
  return {key:'fourKind',tier:'strong',icon:'💪',title:L('Viererpasch!','4 of a Kind!','Veererpasch!'),sub:joinSub(sum+' '+L('Augen','pips','Ogen'),rollSub),match:idxOf(f4),sweep:'shine'};
 }
 if(includeAll){
  if(counts.some(n=>n>=3)&&counts.filter(n=>n>=2).length>=2&&canTarget('fullHouse')){
   const f3=counts.findIndex(n=>n>=3);
   const f2=counts.findIndex((n,v)=>v!==f3&&n>=2);
   return {key:'fullHouse',tier:'nice',icon:'🏠',title:L('Full House!','Full House!','Full House!'),sub:joinSub(rollSub,L('25 Pkt.','25 pts','25 Pkt.')),match:idxOf(f3),alt:f2>=0?idxOf(f2):[],sweep:'shine'};
  }
  if(hasRun(4)&&canTarget('smallStraight')){
   const sr4=runIdx(4);
   return {key:'smallStraight',tier:'nice',icon:'🏃',title:L('Kleine Straße!','Small Straight!','Lütte Straat!'),sub:joinSub(rollSub,L('30 Pkt.','30 pts','30 Pkt.')),match:sr4,sweep:'wave',waveOrder:sr4};
  }
  if(counts.some(n=>n>=3)&&canTarget('threeKind')){
   const f3=counts.findIndex(n=>n>=3);
   return {key:'threeKind',tier:'nice',icon:'🎯',title:L('Dreierpasch!','3 of a Kind!','Dreierpasch!'),sub:joinSub(sum+' '+L('Augen','pips','Ogen'),rollSub),match:idxOf(f3),sweep:'shine'};
  }
  if(ext&&counts.filter(n=>n>=2).length>=2&&canTarget('twoPairs')){
   const pf=[];counts.forEach((n,v)=>{if(n>=2)pf.push(v);});
   return {key:'twoPairs',tier:'nice',icon:'✌️',title:L('Zwei Paare!','Two Pairs!','Twee Paare!'),sub:joinSub(sum+' '+L('Augen','pips','Ogen'),rollSub),match:idxOf(pf[0]),alt:pf.slice(1).flatMap(f=>idxOf(f)),sweep:'shine'};
  }
 }
 return null;
}
function knMaybeCheckRollHighlight(){
 if(!g||!['digital','online'].includes(g.mode)||!g.hasRolled||g.over||rolling)return;
 knSyncShownTurn(g);
 const sig=knRollSig(g);
 if(!sig||sig===knLastHighlightSig)return;
 knLastHighlightSig=sig;
 const isOpp=knIsOpponentTurn(g);
 const fx=knDetectRollHighlight(g,!isOpp);
 if(!fx)return;
 const rank=knTierRank(fx.tier);
 if(knShownTurnKeys.has(fx.key)||rank<knShownTurnMaxTier)return;
 knShownTurnKeys.add(fx.key);
 if(rank>knShownTurnMaxTier)knShownTurnMaxTier=rank;
 if(knHighlightMode==='off')return;
 if(isOpp){
  const oppLabel=pName(g.current);
  knShowFxBanner({...fx,sub:[oppLabel,fx.sub].filter(Boolean).join(' · '),isOpponent:true,noSfx:true});
 }else{
  knShowFxBanner(fx);
 }
}

const KN_ROOM_SLOTS=['1000','1001','1002','1003'];
const KN_ROOM_PREFIX='KNIF66-423-';
const KN_PROTOCOL=423;
const KN_RETRY_WINDOW=45000,KN_ACT_RETRY_MS=1800,KN_ACT_RETRY2_MS=3800,KN_ACT_TIMEOUT_MS=6000;
function knSeatToken(){
 return Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
}
let knOnline=null;

function knDefaultOnlineName(){return window.PartygamesNet.getOnlineName(24);}
function knPersistOnlineName(raw){return window.PartygamesNet.setOnlineName(raw,24);}
function knRequireOnlineName(){
 const inp=document.getElementById('kn-online-name');
 const val=knPersistOnlineName(inp?inp.value:knOnline?.onlineName||'');
 if(!val){
  if(knOnline){knOnline.status=L('Bitte zuerst deinen Namen eingeben.','Please enter your name first.','Bitte zuerst dienen Namen eingeben.');render();}
  document.getElementById('kn-online-name')?.focus();
  return '';
 }
 if(knOnline)knOnline.onlineName=val;
 return val;
}
function knClearPendingAct(){
 const p=knOnline?.pendingAct;
 if(!p)return;
 if(p.retryTimer){clearTimeout(p.retryTimer);p.retryTimer=null;}
 if(p.retryTimer2){clearTimeout(p.retryTimer2);p.retryTimer2=null;}
 if(p.timeoutTimer){clearTimeout(p.timeoutTimer);p.timeoutTimer=null;}
 knOnline.pendingAct=null;
}
function knIsGuestPending(){
 return !!(g&&g.mode==='online'&&knOnline&&!knOnline.isHost&&knOnline.pendingAct);
}
function knClearHostVisualRoll(){
 knHostVisualRoll=false;
 knHostDisplayDice=null;
}
function knNetRoom(code){
 return window.PartygamesNet?.roomOf?window.PartygamesNet.roomOf(code):(code||'unknown');
}
function knRememberAct(dedupKey){
 if(!knOnline?.processedActs||!dedupKey)return;
 const m=knOnline.processedActs;
 if(m.has(dedupKey))m.delete(dedupKey);
 m.set(dedupKey,Date.now());
 while(m.size>80){const oldest=m.keys().next().value;m.delete(oldest);}
}
function knBumpStateRev(){
 if(knOnline&&knOnline.isHost)knOnline.stateRev=(knOnline.stateRev||0)+1;
}
function knNetPillHtml(){
 if(!g||g.mode!=='online'||!knOnline||knOnline.isHost)return '';
 const p=knOnline.pendingAct;
 if(p&&(p.slowLabel||p.attempts>1||p.action!=='roll')){
  const txt=p.attempts>1?L('Warte (Vers. '+p.attempts+')','Wait (try '+p.attempts+')','Wacht ('+p.attempts+')'):L('Warte …','Waiting …','Wacht …');
  return ' <span class="kn-net-pill is-wait" role="status">'+esc(txt)+'</span>';
 }
 const rtt=knOnline.rttMs;
 if(!Number.isFinite(rtt)||rtt<0)return '';
 const cls=rtt>=1000?' is-slow':(rtt>=400?' is-mid':'');
 const lbl=rtt>=1000?('⚠ '+(rtt/1000).toFixed(1).replace('.',window.gameLanguage==='en'?'.':',')+' s'):('● '+Math.round(rtt)+' ms');
 return ' <span class="kn-net-pill'+cls+'" title="'+esc(L('Antwortzeit zum Host','Round-trip time to host','Antwoordtiet to’n Host'))+'">'+esc(lbl)+'</span>';
}
function knUpdateNetPill(){
 const noteEl=out.querySelector('.kn-note');
 if(!noteEl)return;
 const oldEl=noteEl.querySelector('.kn-net-pill');
 const html=knNetPillHtml();
 if(!html){oldEl?.remove();return;}
 if(oldEl)oldEl.outerHTML=html.trim();
 else noteEl.insertAdjacentHTML('beforeend',html);
}
function knResetOnline(destroyPeer=true){
 knClearPendingAct();
 knClearHostVisualRoll();
 if(knOnline){
  if(knOnline.scanController){knOnline.scanController.cancel('reset');knOnline.scanController=null;}
  for(const t of knOnline.timers)clearTimeout(t);
  knOnline.timers.clear();
  for(const c of knOnline.conns){if(c){c.intentionalClose=true;try{c.close();}catch(_){}}}
  if(destroyPeer&&knOnline.peer){try{knOnline.peer.destroy();}catch(_){}}
 }
 knOnline={
  view:'lobby', // 'lobby' | 'host-wait' | 'join-list' | 'guest-wait'
  isHost:false,
  myIdx:0,
  roomCode:'',
  pin:'',
  hostName:'',
  players:[], // [{name,ready,peerId}]
  peer:null,
  conns:[],
  timers:new Set(),
  status:'',
  knownRooms:{},
  probeState:{},
  scanning:false,
  joinExpanded:false,pinModal:null,pinModalError:'',onlineName:knDefaultOnlineName(),
  gameNotice:'',gameNoticeTone:'',gameNoticeSeq:0,
  pendingAct:null,actSeq:0,clientTag:Math.random().toString(36).slice(2,7),
  processedActs:new Map(),stateRev:0,lastRev:-1,
  rttMs:-1,pingSeq:0,pingSentAt:0,pingInFlightSeq:-1,missedPongs:0,lastRxAt:0,lastPongAt:0
 };
}
function knSetGameNotice(msg='',tone='warn',autoClearMs=0){
 if(!knOnline)return;
 const session=knOnline;
 session.gameNotice=msg?String(msg):'';
 session.gameNoticeTone=session.gameNotice?tone:'';
 const seq=(session.gameNoticeSeq=(session.gameNoticeSeq||0)+1);
 if(session.gameNotice&&autoClearMs>0){
  knLater(()=>{
   if(knOnline===session&&session.gameNoticeSeq===seq){
    session.gameNotice='';session.gameNoticeTone='';
    if(g&&g.mode==='online')render();
   }
  },autoClearMs);
 }
}
function knHandleSendFail(actionLabel){
 if(!knOnline)return;
 knClearPendingAct();
 buzz([35,35]);
 const msg=knOnline.resumeToken
  ?L('Keine Verbindung zum Host – '+actionLabel+' nicht gesendet. Wiederverbindung läuft …','No connection to host — '+actionLabel+' not sent. Reconnecting …','Keene Verbinnen to’n Host – '+actionLabel+' nich schickt. Wedderverbinnen löppt …')
  :L('Keine Verbindung zum Host – '+actionLabel+' nicht gesendet.','No connection to host — '+actionLabel+' not sent.','Keene Verbinnen to’n Host – '+actionLabel+' nich schickt.');
 knOnline.status=msg;
 knSetGameNotice(msg,'warn');
 if(knOnline.resumeToken&&!knOnline.retryTimer){knRetryGuest(knOnline,true);}
 else render();
}
function knNotifyLeave(){
 if(!knOnline)return;
 const msg={type:'KN_LEFT',protocol:KN_PROTOCOL,name:knOnline.onlineName||knOnline.hostName||'',isHost:!!knOnline.isHost,msg:(knOnline.onlineName||knOnline.hostName||L('Ein Mitspieler','A player','Een Mitspieler'))+' '+L('hat das Spiel verlassen.','left the game.','hat das Spöl verlaten.')};
 for(const c of knOnline.conns){if(c&&c.open){try{c.send(msg);}catch(err){window.PartygamesNet?.logSendError?.('kn',err,msg.type);}}}
}
knResetOnline(false);

function saveSetup(){try{localStorage.setItem('collection-kniffeln-setup',JSON.stringify({names,edited,activeFlags,count,gameMode:gameMode==='online'?'digital':gameMode,multiYahtzeeRule,entryOrder,knVariant,ai:aiTypes,diceTheme:knDiceTheme,rollSpeed:knRollSpeed,animMode:knAnimMode,highlightMode:knHighlightMode,showHighlights:knHighlightMode!=='off',rerollGuard:knRerollGuard,preferRelay:knPreferRelay}))}catch(e){}}
try{
 const st=JSON.parse(localStorage.getItem('collection-kniffeln-setup'));
 if(st&&typeof st==='object'){
  if(KN_DICE_THEME_IDS.includes(st.diceTheme))knDiceTheme=st.diceTheme;
  if([1,2,3].includes(Number(st.rollSpeed)))knRollSpeed=Number(st.rollSpeed);
  if(KN_ANIM_MODE_IDS.includes(st.animMode))knAnimMode=st.animMode;
  if(KN_HIGHLIGHT_MODES.includes(st.highlightMode))knHighlightMode=st.highlightMode;
  else if(typeof st.showHighlights==='boolean')knHighlightMode=st.showHighlights?'plus':'off';
  if(typeof st.rerollGuard==='boolean')knRerollGuard=st.rerollGuard;
  if(typeof st.preferRelay==='boolean')knPreferRelay=st.preferRelay;
  if(Array.isArray(st.names)){
   names=names.map((n,i)=>{const v=typeof st.names[i]==='string'?st.names[i].trim().slice(0,24):'';return v||n;});
   edited=edited.map((v,i)=>st.edited?.[i]===true&&names[i]!=='Spieler '+(i+1));
   if(Array.isArray(st.activeFlags))activeFlags=activeFlags.map((_,i)=>st.activeFlags[i]!==false);
   if(Number.isInteger(st.count)&&st.count>=1&&st.count<=8)count=st.count;
   window.pgEnsureMinActive?.(activeFlags,count,count>=2?2:1);
   if(['digital','online','sheet'].includes(st.gameMode))gameMode=st.gameMode;
   if(MULTI_RULES.includes(st.multiYahtzeeRule))multiYahtzeeRule=st.multiYahtzeeRule;
   if(ENTRY_ORDERS.includes(st.entryOrder))entryOrder=st.entryOrder;if(typeof st.knVariant==='string'&&KN_VARIANTS.includes(st.knVariant))knVariant=st.knVariant;
   if(Array.isArray(st.ai))aiTypes=aiTypes.map((v,i)=>i>0?(st.ai[i]==='normal'?'normal':(st.ai[i]==='strong'||st.ai[i]===true?'strong':'human')):'human');
  }
 }
}catch(e){}

function knPal(i){return window.collectionPlayerPalette(i);}
function knSlotIdx(i){return g&&g.mode!=='online'&&Array.isArray(g.slotIndices)&&Number.isInteger(g.slotIndices[i])?g.slotIndices[i]:i;}
function knGamePal(i){return knPal(knSlotIdx(i));}
function pName(i){const raw=g?g.names[i]:names[i];const si=knSlotIdx(i);const am=/^(?:Spieler|Player|Speler) (\d+)$/.exec(raw);return (!g||g.mode!=='online')&&!edited[si]&&am?L('Spieler ','Player ','Speler ')+am[1]:raw;}
const person=i=>'<span data-no-translate style="color:'+knGamePal(i).color+';font-weight:800">'+esc(pName(i))+'</span>';

function makeEmptySheet(opts={}){
 const s={
  yahtzeeBonus:0,
  extremeBonus:0,
  extraChips:((KN_VARIANTS.includes(opts.knVariant)?opts.knVariant:knVariant)==='extreme')?3:0,
  multiRule:opts.multiRule||multiYahtzeeRule,
  knVariant:KN_VARIANTS.includes(opts.knVariant)?opts.knVariant:knVariant,
  entryOrder:ENTRY_ORDERS.includes(opts.entryOrder)?opts.entryOrder:entryOrder
 };
 for(const c of ALL_CATS)s[c]=null;
 return s;
}

function csvCell(v){ return window.pgCsvCell(v, true); }
function parseCSVRows(text){
 const clean=String(text||'').replace(/^\uFEFF/,'');
 const firstLine=clean.split(/\r?\n/).find(l=>l.trim().length>0)||'';
 const delim=(firstLine.split(';').length>=firstLine.split(',').length)?';':',';
 const rows=[];let row=[],field='',inQ=false;
 for(let i=0;i<clean.length;i++){
  const ch=clean[i];
  if(inQ){
   if(ch==='"'&&clean[i+1]==='"'){field+='"';i++;}
   else if(ch==='"')inQ=false;
   else field+=ch;
  }else if(ch==='"'){inQ=true;}
  else if(ch===delim){row.push(field);field='';}
  else if(ch==='\r'){if(clean[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field='';}
  else if(ch==='\n'){row.push(field);rows.push(row);row=[];field='';}
  else field+=ch;
 }
 if(field.length>0||row.length>0){row.push(field);rows.push(row);}
 return rows.filter(r=>r.some(c=>c.trim()!==''));
}
function buildKniffelnCSV(game){
 const totals=game.sheets.map(sheetTotals);
 const lines=[];
 lines.push(['#KNIFFELN_CSV','1',game.mode,activeMultiRule({multiRule:game.multiRule}),game.round,game.current,game.over?'1':'0',(game.knVariant==='extreme'?'extreme':(game.knVariant==='pro'?'pro':'classic')),ENTRY_ORDERS.includes(game.entryOrder)?game.entryOrder:'free'].map(csvCell).join(';'));
 lines.push(['Kategorie',...game.names].map(csvCell).join(';'));
 for(const cat of UPPER){
  lines.push([cat,...game.sheets.map(s=>s[cat]===null?'':s[cat])].map(csvCell).join(';'));
 }
 lines.push(['SUM_UPPER',...totals.map(t=>t.upper)].map(csvCell).join(';'));
 lines.push(['BONUS_63',...totals.map(t=>t.bonus)].map(csvCell).join(';'));
 for(const cat of lowerCatsForSheet(game)){
  lines.push([cat,...game.sheets.map(s=>s[cat]===null?'':s[cat])].map(csvCell).join(';'));
 }
 lines.push(['YAHTZEE_BONUS_COUNT',...game.sheets.map(s=>s.yahtzeeBonus||0)].map(csvCell).join(';'));
 if(isExtremeKniffel(game))lines.push(['EXTREME_BONUS_COUNT',...game.sheets.map(s=>s.extremeBonus||0)].map(csvCell).join(';'));
 if(isD10Kniffel(game))lines.push(['EXTRA_CHIPS',...game.sheets.map(s=>Number.isInteger(s.extraChips)?s.extraChips:0)].map(csvCell).join(';'));
 lines.push(['YAHTZEE_BONUS_PTS',...totals.map(t=>t.yBonus)].map(csvCell).join(';'));
 lines.push(['GRAND_TOTAL',...totals.map(t=>t.grand)].map(csvCell).join(';'));
 return '\uFEFF'+lines.join('\r\n');
}
async function exportKniffelnCSV(){
 if(!g)return;
 const csv=buildKniffelnCSV(g);
 const stamp=new Date().toISOString().slice(0,16).replace(/[:T]/g,'-');
 const fname=(g.knVariant==='extreme'?'Kniffel-Extreme-':(g.knVariant==='pro'?'Kniffel-Pro-':'Kniffelblock-'))+g.mode+'-'+stamp+'.csv';
 const fb=out.querySelector('[data-kn-csv-feedback]');
 let file=null,canShare=false;
 try{file=new File([csv],fname,{type:'text/csv;charset=utf-8'});canShare=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]}));}catch(_){}
 if(canShare){
  try{
   await navigator.share({files:[file],title:fname});
   if(fb)fb.textContent=L('CSV-Datei zum Speichern/Teilen übergeben.','CSV file sent to share sheet.','CSV-Datei zum Speichern/Teilen übergeben.');
   return;
  }catch(e){
   if(e&&e.name==='AbortError')return;
  }
 }
 let url=null,a=null;
 try{
  url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a=document.createElement('a');a.href=url;a.download=fname;document.body.appendChild(a);a.click();
  if(fb)fb.textContent=L('CSV-Export heruntergeladen: ','CSV exported: ','CSV-Export heruntergeladen: ')+fname;
 }catch(_){
  if(fb)fb.textContent=L('Export fehlgeschlagen.','Export failed.','Export fehlgeschlagen.');
 }finally{
  if(a)a.remove();
  if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
}
function importKniffelnCSVText(text,overrideMode){
 const rows=parseCSVRows(text);
 if(rows.length<15)throw Error(L('Ungültige oder unvollständige CSV-Datei.','Invalid or incomplete CSV file.','Ungültige oder unvollständige CSV-Datei.'));
 let metaRow=null,headerIdx=0;
 if(rows[0][0]&&rows[0][0].trim()==='#KNIFFELN_CSV'){metaRow=rows[0];headerIdx=1;}
 const header=rows[headerIdx];
 if(!header||header.length<2||header.length>9)throw Error(L('Ungültige Spieleranzahl in CSV (1–8 erlaubt).','Invalid player count in CSV (1–8 allowed).','Ungültige Spieleranzahl in CSV (1–8 erlaubt).'));
 const playerNames=header.slice(1).map((n,i)=>String(n||'').trim().slice(0,24)||('Spieler '+(i+1)));
 if(new Set(playerNames.map(n=>n.toLocaleLowerCase())).size!==playerNames.length)throw Error(L('Doppelte Spielernamen in CSV.','Duplicate player names in CSV.','Doppelte Spielernamen in CSV.'));
 const pCount=playerNames.length;
 const importedRule=(metaRow&&MULTI_RULES.includes(metaRow[3]?.trim()))?metaRow[3].trim():multiYahtzeeRule;
 const isActiveOnlineHost=!!(knOnline&&knOnline.isHost&&knOnline.players&&knOnline.players.length>=2&&knOnline.peer&&!knOnline.peer.destroyed);
 const rawMode=overrideMode||gameMode||((metaRow&&['digital','sheet'].includes(metaRow[2]?.trim()))?metaRow[2].trim():'digital');
 const targetMode=(rawMode==='online'&&isActiveOnlineHost)?'online':(rawMode==='sheet'?'sheet':'digital');
 if(targetMode==='online'&&pCount!==knOnline.players.length){
  throw Error(L('Spieleranzahl in CSV ('+pCount+') passt nicht zur Online-Lobby ('+knOnline.players.length+').','Player count in CSV ('+pCount+') does not match online lobby ('+knOnline.players.length+').','Spelertahl in CSV ('+pCount+') passt nich to de Online-Lobby ('+knOnline.players.length+').'));
 }
 const rawVar=metaRow&&metaRow[7]!==undefined?metaRow[7].trim():'classic';const importedVariant=rawVar==='extreme'?'extreme':((rawVar==='pro'||rawVar==='1')?'pro':'classic');
 const importedOrder=(metaRow&&ENTRY_ORDERS.includes(metaRow[8]?.trim()))?metaRow[8].trim():entryOrder;
 const sheets=Array.from({length:pCount},()=>makeEmptySheet({multiRule:importedRule,knVariant:importedVariant,entryOrder:importedOrder}));
 const seenCats=new Set();
 for(let r=headerIdx+1;r<rows.length;r++){
  const row=rows[r];
  const key=(row[0]||'').trim();
  if(!key||['SUM_UPPER','BONUS_63','YAHTZEE_BONUS_PTS','GRAND_TOTAL'].includes(key))continue;
  if(key==='YAHTZEE_BONUS_COUNT'){
   for(let p=0;p<pCount;p++){
    const raw=(row[p+1]||'').trim();
    const cnt=raw===''?0:Number(raw);
    if(!Number.isInteger(cnt)||cnt<0||cnt>12)throw Error(L('Ungültiger Folge-Kniffel-Zähler in CSV.','Invalid extra Yahtzee count in CSV.','Ungültiger Folge-Kniffel-Zähler in CSV.'));
    sheets[p].yahtzeeBonus=cnt;
   }
   continue;
  }
  if(key==='EXTREME_BONUS_COUNT'){
   for(let p=0;p<pCount;p++){
    const raw=(row[p+1]||'').trim();
    const cnt=raw===''?0:Number(raw);
    if(!Number.isInteger(cnt)||cnt<0||cnt>12||(cnt>0&&!isExtremeKniffel(sheets[p])))throw Error(L('Ungültiger Extrem-Bonus-Zähler in CSV.','Invalid Extreme bonus count in CSV.','Ungültiger Extrem-Bonus-Zähler in CSV.'));
    sheets[p].extremeBonus=cnt;
   }
   continue;
  }
  if(key==='EXTRA_CHIPS'){
   for(let p=0;p<pCount;p++){
    const raw=(row[p+1]||'').trim();
    const cnt=raw===''?0:Number(raw);
    if(!Number.isInteger(cnt)||cnt<0||cnt>3||(cnt>0&&!isD10Kniffel(sheets[p])))throw Error(L('Ungültige Extra-Wurf-Chips in CSV.','Invalid extra-roll chips in CSV.','Ungültige Extra-Wörp-Chips in CSV.'));
    sheets[p].extraChips=cnt;
   }
   continue;
  }
  if(!ALL_CATS.includes(key))continue;
  if(seenCats.has(key))throw Error(L('Doppelte Kategorie in CSV: ','Duplicate category in CSV: ','Doppelte Kategorie in CSV: ')+key);
  seenCats.add(key);
  const allowed=allowedOptionsForCat(key,sheets[0]);
  for(let p=0;p<pCount;p++){
   const raw=(row[p+1]||'').trim();
   if(raw===''||raw==='-'||raw==='·'){sheets[p][key]=null;continue;}
   const val=Number(raw);
   if(!Number.isInteger(val)||!allowed.includes(val))throw Error(L('Ungültiger Wert in Kategorie ','Invalid value in category ','Ungültiger Wert in Kategorie ')+L(CAT_META[key].de,CAT_META[key].en,CAT_META[key].pd)+': '+raw);
   sheets[p][key]=val;
  }
 }
 const expectedCats=activeCatsForSheet(sheets[0]);if(!expectedCats.every(c=>seenCats.has(c)))throw Error(L('Es fehlen Kategorien in der CSV-Datei.','Missing categories in CSV file.','Es fehlen Kategorien in der CSV-Datei.'));
 for(const s of sheets){
  if(s.yahtzeeBonus>0&&(isD10Kniffel(s)||s.yahtzee!==50))throw Error(L('Folge-Kniffel-Bonus ohne 50er-Kniffel nicht zulässig.','Extra Yahtzee bonus requires 50 in Yahtzee.','Folge-Kniffel-Bonus ohne 50er-Kniffel nich zulässig.'));
  if(s.extremeBonus>0&&s.extremeKniffel!==75)throw Error(L('Extrem-Bonus ohne 75er-Kniffel-Extrem nicht zulässig.','Extreme bonus requires 75 in Yahtzee Extreme.','Extrem-Bonus ahn 75er-Kniffel-Extrem nich zulässig.'));
 }
 const filledCounts=sheets.map(s=>activeCatsForSheet(s).filter(c=>s[c]!==null).length);
 const minFilled=Math.min(...filledCounts),maxFilled=Math.max(...filledCounts);
 if(maxFilled-minFilled>1)throw Error(L('Rundenzahl zwischen den Spielern weicht um mehr als 1 Zug ab.','Turn counts between players differ by more than 1.','Rundenzahl zwischen den Spelers weicht um mehr als 1 Toog ab.'));
 const over=sheets.every(s=>activeCatsForSheet(s).every(c=>s[c]!==null));
 let nextCurrent=filledCounts.findIndex(c=>c===minFilled);
 if(nextCurrent<0)nextCurrent=0;
 if(metaRow&&Number.isInteger(Number(metaRow[5]))){
  const savedCur=Number(metaRow[5]);
  if(savedCur>=0&&savedCur<pCount&&filledCounts[savedCur]===minFilled)nextCurrent=savedCur;
 }
 const expectedLen=activeCatsForSheet(sheets[0]).length;const round=over?expectedLen:Math.min(expectedLen,minFilled+1);
 cancelRoll();
 gameMode=targetMode;
 multiYahtzeeRule=importedRule;
 knVariant=importedVariant;
 entryOrder=importedOrder;
 count=pCount;
 for(let i=0;i<pCount;i++){names[i]=playerNames[i];edited[i]=true;}
 saveSetup();
 const prevTurnId=Number.isInteger(g?.turnId)?g.turnId:0;
 let effectiveNames=playerNames;
 let finalSheets=sheets;
 let finalCurrent=nextCurrent;
 if(targetMode==='online'&&knOnline?.isHost){
  const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLocaleLowerCase();
  const baseNorm=s=>norm(String(s||'').replace(/(?:\s*\([^)]*\))+\s*$/g,''));
  const wordPrefix=(a,b)=>{
   if(!a||!b)return false;
   const [sh,lo]=a.length<=b.length?[a,b]:[b,a];
   return sh.length>=2&&(lo===sh||lo.startsWith(sh+' ')||lo.startsWith(sh+'-')||lo.startsWith(sh+'_'));
  };
  const nameScore=(a,b)=>{
   const na=norm(a),nb=norm(b);
   if(!na||!nb)return 0;
   if(na===nb)return 3;
   const ba=baseNorm(a),bb=baseNorm(b);
   if(ba&&bb&&ba===bb)return 2;
   if(wordPrefix(ba,bb))return 1;
   return 0;
  };
  const hostName=knOnline.players[0]?.name||'';
  if(nameScore(hostName,playerNames[0])>=2){
   // Same host as CSV player 0: reorder lobby guests & connections to match exact CSV turn order
   const guestEntries=knOnline.players.slice(1).map((pl,idx)=>({pl,conn:knOnline.conns[idx],name:pl?.name||'',used:false}));
   const orderedGuests=Array(pCount-1).fill(null);
   for(const minScore of [3,2,1,0]){
    for(let ci=1;ci<pCount;ci++){
     if(orderedGuests[ci-1])continue;
     const match=guestEntries.find(e=>!e.used&&nameScore(e.name,playerNames[ci])>=minScore);
     if(match){match.used=true;orderedGuests[ci-1]=match;}
    }
   }
   if(orderedGuests.every(Boolean)){
    knOnline.players=[knOnline.players[0],...orderedGuests.map(e=>e.pl)];
    knOnline.conns=orderedGuests.map(e=>e.conn);
   }
   effectiveNames=knOnline.players.map((p,i)=>p.name||playerNames[i]);
  }else{
   // Different host: keep host at index 0, match each lobby player to their own CSV sheet by name
   const usedCsv=new Set();
   const mappedIdx=Array(pCount).fill(-1);
   for(const minScore of [3,2,1,0]){
    for(let li=0;li<pCount;li++){
     if(mappedIdx[li]>=0)continue;
     const lName=knOnline.players[li]?.name||'';
     const ci=playerNames.findIndex((cName,idx)=>!usedCsv.has(idx)&&nameScore(lName,cName)>=minScore);
     if(ci>=0){usedCsv.add(ci);mappedIdx[li]=ci;}
    }
   }
   effectiveNames=knOnline.players.map((p,i)=>p.name||playerNames[i]);
   finalSheets=mappedIdx.map(ci=>sheets[ci]);
   const curPos=mappedIdx.indexOf(nextCurrent);
   finalCurrent=curPos>=0?curPos:0;
  }
 }
 g={
  turnId:prevTurnId+1,manualBonusAdded:false,manualExtremeBonusAdded:false,
  mode:targetMode,multiRule:importedRule,
  knVariant:importedVariant,entryOrder:importedOrder,
  names:effectiveNames,
  ai:effectiveNames.map(()=>false),aiNote:null,
  sheets:finalSheets,
  current:finalCurrent,
  round,
  rollsLeft:3,
  extraRollUsed:false,
  dice:Array.from({length:(knVariant==='pro'||knVariant==='extreme')?6:5},(_,i)=>(i%6)+1),
  held:Array.from({length:(knVariant==='pro'||knVariant==='extreme')?6:5},()=>false),
  hasRolled:false,
  over,
  statsRecorded:!!over,
  celebrated:!!over,
  history:[],
  rollHistory:[]
 };
 knPrimeHighlightSig(g);
 if(targetMode==='online'&&knOnline?.isHost){knOnline.processedActs?.clear();knClearHostVisualRoll();knBroadcastState();}
 render(true);
 const fb=out.querySelector('[data-kn-csv-feedback]');
 if(fb)fb.textContent=over?L('Abgeschlossene Runde importiert.','Completed game imported.','Abgeschlossene Runn importiert.'):L('Spielstand importiert – weiter mit ','Game imported — continuing with ','Spielstand importiert – weiter mit ')+pName(g.current)+'.';
}

function normalizeAiLevel(v){return v==='normal'?'normal':(v==='strong'||v===true?'strong':false);}
function createGame(playerNames,mode,ai,slotIndices=null){
 if(!Array.isArray(playerNames)||playerNames.length<1||playerNames.length>8||!['digital','sheet'].includes(mode))throw Error('Invalid setup');
 const clean=playerNames.map(n=>String(n).trim().slice(0,24));
 if(clean.some(n=>!n)||new Set(clean.map(n=>n.toLocaleLowerCase())).size!==clean.length)throw Error('Invalid names');
 return {turnId:0,manualBonusAdded:false,manualExtremeBonusAdded:false,
  ...(Array.isArray(slotIndices)&&slotIndices.length===clean.length?{slotIndices:slotIndices.slice()}:{}),
  mode,multiRule:multiYahtzeeRule,
  knVariant,entryOrder,
  names:clean,
  ai:clean.map((_,i)=>mode==='digital'&&i>0&&Array.isArray(ai)?normalizeAiLevel(ai[i]):false),aiNote:null,
  sheets:playerNames.map(()=>makeEmptySheet({multiRule:multiYahtzeeRule,knVariant,entryOrder})),
  current:0,
  round:1,
  rollsLeft:3,
  extraRollUsed:false,
  dice:Array.from({length:(knVariant==='pro'||knVariant==='extreme')?6:5},(_,i)=>(i%6)+1),
  held:Array.from({length:(knVariant==='pro'||knVariant==='extreme')?6:5},()=>false),
  hasRolled:false,
  over:false,
  history:[],
  rollHistory:[]
 };
}

const KN_D10_PAL={die:'#86efac',cupDark:'#15803d',pip:'#052e16'};
function dieSVG(v,isD10=false){const th=knActiveDiceTheme();return window.PartygamesUI.dieSVG(v,{pal:isD10?KN_D10_PAL:th.pal,inset:4,strokeWidth:4,pipRadius:9,gloss:true});}

function knSendGuestAction(action,extraFields,label){
 if(!knOnline||knOnline.isHost||!g||g.mode!=='online')return false;
 if(knOnline.pendingAct)return false;
 const session=knOnline;
 const actionId=(session.clientTag||'g')+'-'+(++session.actSeq);
 const payload={type:'KN_ACT',protocol:KN_PROTOCOL,actionId,turnId:g.turnId,expectedRollsLeft:g.rollsLeft,action,...(extraFields||{})};
 if(!knSendToHost(payload)){knHandleSendFail(label);return false;}
 const pending={
  id:actionId,
  action,
  payload,
  label,
  sentAt:Date.now(),
  attempts:1,
  slowLabel:action!=='roll'||knReducedMotion(),
  retryTimer:null,
  retryTimer2:null,
  timeoutTimer:null
 };
 const sendRetry=attempt=>{
  if(knOnline!==session||session.pendingAct!==pending)return;
  if(!knCanSendToHost()){
   knClearPendingAct();
   if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
   if(session.resumeToken)knRetryGuest(session,true);
   else knHandleSendFail(label);
   return;
  }
  pending.attempts=attempt;
  pending.slowLabel=true;
  window.PartygamesNet?.log?.('kn.act-retry',{role:'kn-guest',room:knNetRoom(session.roomCode),action,attempt,ms:Date.now()-pending.sentAt});
  if(!knSendToHost(pending.payload)){
   knClearPendingAct();
   if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
   if(session.resumeToken)knRetryGuest(session,true);
   else knHandleSendFail(label);
   return;
  }
  render();
 };
 pending.retryTimer=setTimeout(()=>sendRetry(2),KN_ACT_RETRY_MS);
 pending.retryTimer2=setTimeout(()=>sendRetry(3),KN_ACT_RETRY2_MS);
 pending.timeoutTimer=setTimeout(()=>{
  if(knOnline!==session||session.pendingAct!==pending)return;
  const elapsed=Date.now()-pending.sentAt;
  const tries=pending.attempts;
  knClearPendingAct();
  if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
  window.PartygamesNet?.log?.('kn.act-timeout',{role:'kn-guest',room:knNetRoom(session.roomCode),action,attempt:tries,ms:elapsed});
  knSetGameNotice(L('Keine Antwort vom Host – stelle Verbindung wieder her …','No response from host — reconnecting …','Keene Antwoord vun’n Host – stell Verbinnen wedder her …'),'warn');
  if(session.resumeToken)knRetryGuest(session,true);
  else render();
 },KN_ACT_TIMEOUT_MS);
 session.pendingAct=pending;
 return true;
}
function knTriggerLocalWobble(heldMask=null,withSfx=false,isTension=false,holdForServer=false){
  knClearFx();
  if(withSfx)knPlaySfx('roll',isTension);
  const reduced=knReducedMotion();
  if(reduced){if(holdForServer)render();return;}
  if(Array.isArray(heldMask)&&g&&heldMask.length===g.dice.length){
   g.held=heldMask.map(Boolean);
  }
  const prevHeld=g?g.held.slice():null;
  rolling=true;knTensionActive=!!isTension;
  render();
  const ticket=++epoch;
  rollTimer=setTimeout(()=>{
   if(ticket!==epoch)return;
   if(holdForServer&&knIsGuestPending()&&knOnline.pendingAct.action==='roll'){
    knOnline.pendingAct.slowLabel=true;
    render();
    return;
   }
   rolling=false;knTensionActive=false;
   if(g){knTriggerLand(prevHeld);render();}
  },knRollDurationMs(false,false));
 }
function knDetectRerollRisk(game){
 if(!game||!['digital','online'].includes(game.mode)||!game.hasRolled||game.over||game.rollsLeft<=0)return null;
 const sheet=game.sheets?.[game.current];
 if(!sheet||!validDice(game.dice,sheet))return null;
 const fx=knDetectRollHighlight(game,true);
 if(!fx||!fx.key)return null;
 const dice=game.dice;
 const held=Array.isArray(game.held)?game.held:[];
 const counts=Array(10).fill(0);
 const heldCounts=Array(10).fill(0);
 for(let i=0;i<dice.length;i++){
  counts[dice[i]]++;
  if(held[i])heldCounts[dice[i]]++;
 }
 const hasHeldRun=len=>{
  for(let s=0;s<=10-len;s++){
   let ok=true;
   for(let k=0;k<len;k++)if(heldCounts[s+k]<=0){ok=false;break;}
   if(ok)return true;
  }
  return false;
 };
 const anyUnheld=dice.some((_,i)=>!held[i]);
 let preserved=true;
 const k=fx.key;
 if(k==='twoPairs')return null;
 if(k==='extremeKniffel')preserved=heldCounts.includes(6);
 else if(k==='yahtzee')preserved=heldCounts.some(n=>n>=5);
 else if(k==='highway')preserved=hasHeldRun(6);
 else if(k==='bigFullHouse')preserved=heldCounts.includes(4)&&heldCounts.includes(2);
 else if(k==='twoTriples')preserved=heldCounts.filter(n=>n>=3).length>=2;
 else if(k==='largeStraight')preserved=hasHeldRun(5);
 else if(k==='smallStraight')preserved=hasHeldRun(4);
 else if(k==='tenOrLess'||k==='thirtyThreeOrMore')preserved=!anyUnheld;
 else if(k==='threePairs')preserved=heldCounts.filter(n=>n>=2).length>=3;
 else if(k==='fourKind')preserved=heldCounts.some(n=>n>=4);
 else if(k==='fullHouse')preserved=heldCounts.some(n=>n>=3)&&heldCounts.filter(n=>n>=2).length>=2;
 else if(k==='threeKind')preserved=heldCounts.some(n=>n>=3);
 else{
  const uIdx=UPPER.indexOf(k);
  if(uIdx>=0){
   const f=uIdx+1;
   preserved=heldCounts[f]>=counts[f];
  }
 }
 if(preserved)return null;
 const contrib=new Set([...(fx.match||[]),...(fx.alt||[])]);
 let heldContrib=0,unheldContrib=0;
 contrib.forEach(idx=>{
  if(idx>=0&&idx<dice.length){
   if(held[idx])heldContrib++;
   else unheldContrib++;
  }
 });
 if(unheldContrib===0){
  unheldContrib=dice.reduce((acc,_,i)=>acc+(held[i]?0:1),0);
 }
 let pts=calcScore(k,dice,sheet);
 if(k==='extremeKniffel'&&sheet.extremeKniffel===75&&extremeBonusPoints(sheet)>0)pts=extremeBonusPoints(sheet);
 else if(k==='yahtzee'&&!isD10Kniffel(sheet)&&sheet.yahtzee===50&&extraYahtzeePoints(sheet)>0)pts=extraYahtzeePoints(sheet);
 const meta=CAT_META[k];
 const name=meta?L(meta.de,meta.en,meta.pd):k;
 return {key:k,name,pts,heldContrib,unheldContrib,allSixRisk:(k==='tenOrLess'||k==='thirtyThreeOrMore')};
}
function knConfirmReroll(risk,onConfirm){
 const pTxt=risk.pts>0?' (+'+risk.pts+')':'';
 let msg;
 if(risk.allSixRisk){
  const wTxt=risk.unheldContrib===1?L('1 Würfel','1 die','1 Wörpel'):risk.unheldContrib+' '+L('Würfel','dice','Wörpel');
  msg=L('Du hast „'+risk.name+'“'+pTxt+' gewürfelt, aber '+wTxt+' nicht gehalten. Beim Weiterwürfeln kann die Summe sich ändern – wirklich weiterwürfeln?','You rolled “'+risk.name+'”'+pTxt+', but '+wTxt+' not held. Rolling again may change the sum — roll anyway?','Du hest „'+risk.name+'“'+pTxt+' wörpelt, man '+wTxt+' nich fasthollen. Bi’t Wiederwörpeln kann sik de Summ ännern – würklich wieder wörpeln?');
 }else if(risk.heldContrib===0){
  msg=L('Du hast „'+risk.name+'“'+pTxt+' gewürfelt, aber keinen passenden Würfel gehalten! Wirklich weiterwürfeln?','You rolled “'+risk.name+'”'+pTxt+', but held no matching dice! Really roll again?','Du hest „'+risk.name+'“'+pTxt+' wörpelt, man keen passenden Wörpel fasthollen! Würklich wieder wörpeln?');
 }else{
  const uTxt=risk.unheldContrib===1?L('1 beteiligter Würfel ist','1 matching die is','1 passenden Wörpel is'):risk.unheldContrib+' '+L('beteiligte Würfel sind','matching dice are','passende Wörpel sünd');
  msg=L('Du hast „'+risk.name+'“'+pTxt+' gewürfelt, aber '+uTxt+' nicht gehalten! Wirklich weiterwürfeln?','You rolled “'+risk.name+'”'+pTxt+', but '+uTxt+' not held! Really roll again?','Du hest „'+risk.name+'“'+pTxt+' wörpelt, man '+uTxt+' nich fasthollen! Würklich wieder wörpeln?');
 }
 const title=L('⚠️ Wirklich weiterwürfeln?','⚠️ Really roll again?','⚠️ Würklich wieder wörpeln?');
 const okText=L('Trotzdem würfeln','Roll anyway','Liekers wörpeln');
 const cancelText=L('Abbrechen','Cancel','Afbreken');
 if(typeof window.pgConfirm==='function'){
  window.pgConfirm(msg,onConfirm,{title,okText,cancelText});
  return;
 }
 if(collectionConfirm(msg))onConfirm();
}
function knRequestRoll(){
 if(!g||!['digital','online'].includes(g.mode)||g.over||rolling||g.rollsLeft<=0||isAITurn()||knAllDiceHeld(g)||knIsGuestPending())return;
 if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
 if(!knRerollGuard||!g.hasRolled){triggerRoll();return;}
 const risk=knDetectRerollRisk(g);
 if(!risk){triggerRoll();return;}
 const gameRef=g,turnId=g.turnId,rollsLeft=g.rollsLeft;
 knConfirmReroll(risk,()=>{
  if(g!==gameRef||!g||g.turnId!==turnId||g.rollsLeft!==rollsLeft||rolling||g.over||isAITurn()||knAllDiceHeld(g)||knIsGuestPending())return;
  if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
  triggerRoll();
 });
}
 function triggerRoll(byAI=false){
  if(app.hidden||document.hidden||document.querySelector('dialog[open]')||!g||!['digital','online'].includes(g.mode)||g.over||rolling||g.rollsLeft<=0)return;
  if(!byAI&&isAITurn())return;
  if(g.hasRolled&&knAllDiceHeld(g))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(g.mode==='online'){
   if(!knOnline||g.current!==knOnline.myIdx)return;
   if(!g.hasRolled)g.held=Array.from({length:g.dice.length},()=>false);
   if(!knOnline.isHost){
    if(knIsGuestPending())return;
    const sent=knSendGuestAction('roll',{held:g.held.slice()},L('Wurf','roll','Worp'));
    if(!sent)return;
    const gTension=knIsTensionRoll(g,g.held);
    buzz(reduced?30:(gTension?[45,55,45,55,80]:[40,45,40,45,65]));
    knTriggerLocalWobble(g.held,true,gTension,true);
    return;
   }
   knBroadcastRollStart(g.held);
  }
  if(!g.hasRolled)g.held=Array.from({length:g.dice.length},()=>false);
  knClearFx();
  const prevHeld=g.held.slice();
  const tension=!byAI&&!knIsOpponentTurn(g)&&knIsTensionRoll(g,g.held);
  rolling=true;knTensionActive=tension;
  buzz(reduced?30:(tension?[45,55,45,55,80]:[40,45,40,45,65]));
  knPlaySfx('roll',tension);
  render();
  pushRollSnapshot();
  const ticket=++epoch;
  rollTimer=setTimeout(()=>{
   if(ticket!==epoch||!g)return;
   g.dice=g.dice.map((d,i)=>g.held[i]?d:rollDieFor(i,g));
   g.rollsLeft--;
   g.hasRolled=true;
   rolling=false;knTensionActive=false;
   knTriggerLand(prevHeld);
   if(g.mode==='online'&&knOnline?.isHost)knBroadcastState();
   render();
  },knRollDurationMs(byAI,tension&&g.mode==='digital'));
 }


let aiTimer=null,aiPlan=null;
function aiLevelOf(idx){return (g&&g.mode==='digital'&&Array.isArray(g.ai))?normalizeAiLevel(g.ai[idx]):false;}
function isAITurn(){return !!g&&!g.over&&!!aiLevelOf(g.current)}
function cancelAI(){clearTimeout(aiTimer);aiTimer=null;aiPlan=null}
function queueAI(delay){
 clearTimeout(aiTimer);aiTimer=null;
 if(!isAITurn()||app.hidden||document.hidden||rolling)return;
 const game=g,turn=g.turnId;
 aiTimer=setTimeout(()=>{aiTimer=null;if(g!==game||!g||turn!==g.turnId)return;aiStep()},delay);
}
function aiStep(){
 if(!isAITurn()||rolling)return;
 const level=aiLevelOf(g.current);if(!level)return;
 if(app.hidden||document.hidden||document.querySelector('dialog[open]')){queueAI(900);return}
 const sheet=g.sheets[g.current];
 if(!g.hasRolled){triggerRoll(true);return}
 if(aiPlan&&aiPlan.turn===g.turnId&&aiPlan.kind==='roll'){aiPlan=null;triggerRoll(true);return}
 if(g.rollsLeft>0){
  const decision=aiDecide(g.dice,sheet,g.rollsLeft,level);
  if(decision.hold){g.held=decision.hold;aiPlan={turn:g.turnId,kind:'roll'};render();queueAI(matchMedia('(prefers-reduced-motion: reduce)').matches?260:600);return}
 }else if(canUseExtraChip(g)){
  const decision=aiDecide(g.dice,sheet,1,level);
  const bestNow=aiBest(g.dice,sheet,level);
  const openLeft=activeCatsForSheet(sheet).filter(c=>sheet[c]===null).length;
  const evGain=decision.evGain||0;
  const chipNow=sheet.extraChips||0;
  const useChip=level==='strong'
   ?(evGain>=10.5||(bestNow.pts===0&&evGain>=4.0)||(bestNow.gain<-6&&evGain>=5.0)||chipNow>=openLeft)
   :(bestNow.pts===0||(bestNow.gain<-4&&evGain>=3.0)||chipNow>=openLeft);
  if(decision.hold&&useChip){
   sheet.extraChips=Math.max(0,(sheet.extraChips||0)-1);
   g.extraRollUsed=true;
   g.rollsLeft=1;
   g.held=decision.hold;
   knPrimeHighlightSig(g);
   aiPlan={turn:g.turnId,kind:'roll'};
   render();
   queueAI(matchMedia('(prefers-reduced-motion: reduce)').matches?260:600);
   return;
  }
 }
 const best=aiBest(g.dice,sheet,level);
 if(!best.cat){return}
 scoreCategoryDigital(best.cat);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(knOnline&&!knOnline.isHost){knOnline.pingInFlightSeq=-1;knOnline.missedPongs=0;}if(isAITurn()&&!rolling&&!aiTimer)queueAI(300);}});

function advanceTurn(){
 g.turnId++;g.manualBonusAdded=false;g.manualExtremeBonusAdded=false;
 const nextIdx=(g.current+1)%g.names.length;
 if(nextIdx===0)g.round++;
 g.current=nextIdx;
 g.rollsLeft=3;
 g.extraRollUsed=false;
 g.rollHistory=[];
 g.held=Array.from({length:g.dice.length},()=>false);
 g.hasRolled=false;
 if(g.sheets.every(s=>activeCatsForSheet(s).every(c=>s[c]!==null))){
  g.over=true;
  buzz([60,60,120]);
 }
}

function pushUndoSnapshot(){
 if(!g)return;
 if(!Array.isArray(g.history))g.history=[];
 g.history.push({
  playerIdx:g.current,
  round:g.round,
  rollsLeft:g.rollsLeft,
  extraRollUsed:!!g.extraRollUsed,
  dice:g.dice.slice(),
  held:g.held.slice(),
  hasRolled:g.hasRolled,
  over:g.over,
  statsRecorded:!!g.statsRecorded,
  celebrated:!!g.celebrated,
  manualBonusAdded:!!g.manualBonusAdded,
  manualExtremeBonusAdded:!!g.manualExtremeBonusAdded,
  aiNote:g.aiNote?{...g.aiNote}:null,
  sheets:g.sheets.map(sh=>({...sh}))
 });
 if(g.history.length>120)g.history.shift();
}
function pushRollSnapshot(){
 if(!g||!['digital','online'].includes(g.mode)||(g.ai||[]).some(Boolean))return;
 if(g.mode==='online'&&(!knOnline||!knOnline.isHost))return;
 if(!Array.isArray(g.rollHistory))g.rollHistory=[];
 g.rollHistory.push({dice:g.dice.slice(),held:g.held.slice(),rollsLeft:g.rollsLeft,hasRolled:g.hasRolled,extraRollUsed:!!g.extraRollUsed,extraChips:g.sheets[g.current]?.extraChips||0});
 if(g.rollHistory.length>12)g.rollHistory.shift();
}
function canUndoRoll(){
 return !!g&&['digital','online'].includes(g.mode)&&!g.over&&!rolling&&Array.isArray(g.rollHistory)&&g.rollHistory.length>0&&!(g.ai||[]).some(Boolean)&&(g.mode!=='online'||(knOnline&&knOnline.isHost));
}
function undoLastRoll(){
 if(!canUndoRoll())return;
 const snap=g.rollHistory.pop();
 g.turnId++;
 g.dice=snap.dice.slice();
 g.held=snap.held.slice();
 g.rollsLeft=snap.rollsLeft;
 g.hasRolled=snap.hasRolled;
 g.extraRollUsed=!!snap.extraRollUsed;
 if(g.sheets[g.current]&&typeof snap.extraChips==='number')g.sheets[g.current].extraChips=snap.extraChips;
 knClearFx();knClearLand();knResetShownTurn();knPrimeHighlightSig(g);
 buzz(20);
 if(g.mode==='online'&&knOnline?.isHost)knBroadcastState();
 render(true);
}
function undoLastEntry(){
 if(!g||rolling||!Array.isArray(g.history)||!g.history.length||(g.ai||[]).some(Boolean))return;
 if(g.mode==='online'&&(!knOnline||!knOnline.isHost))return;
 const snap=g.history.pop();
 g.turnId++;
 g.sheets=snap.sheets.map(sh=>({...sh}));
 g.current=snap.playerIdx;
 g.round=snap.round;
 g.rollsLeft=snap.rollsLeft;
 g.extraRollUsed=!!snap.extraRollUsed;
 g.rollHistory=[];
 g.dice=snap.dice.slice();
 g.held=snap.held.slice();
 g.hasRolled=snap.hasRolled;
 g.over=snap.over;
 g.statsRecorded=!!snap.statsRecorded;
 g.celebrated=!!snap.celebrated;
 g.manualBonusAdded=!!snap.manualBonusAdded;
 g.manualExtremeBonusAdded=!!snap.manualExtremeBonusAdded;
 g.aiNote=snap.aiNote?{...snap.aiNote}:null;
 knClearFx();knClearLand();knLastScored=null;knResetShownTurn();knPrimeHighlightSig(g);
 buzz(20);
 if(g.mode==='online'&&knOnline?.isHost)knBroadcastState();
 render(true);
}

function applyKniffelnPick(cat,isAI=false){
 if(!g||!g.hasRolled||!ALL_CATS.includes(cat))return false;
 const s=g.sheets[g.current];
 if(!s||s[cat]!==null||!scoringCategories(g.dice,s).includes(cat))return false;
 pushUndoSnapshot();
 const isSix=isSixOfAKind(g.dice,s);
 const isFive=isFiveOfAKind(g.dice);
 let bonusPts=0;
 if(isSix&&s.extremeKniffel===75&&extremeBonusPoints(s)>0){
  s.extremeBonus=(s.extremeBonus||0)+1;
  bonusPts=extremeBonusPoints(s);
 }else if(cat!=='extremeKniffel'&&!(isSix&&s.extremeKniffel===null)&&isFive&&s.yahtzee===50&&extraYahtzeePoints(s)>0){
  s.yahtzeeBonus=(s.yahtzeeBonus||0)+1;
  bonusPts=extraYahtzeePoints(s);
 }
 const prevUpperBonus=sheetTotals(s).bonus;
 const pts=calcScore(cat,g.dice,s);
 s[cat]=pts;
 const nextUpperBonus=sheetTotals(s).bonus;
 const crossedUpper=prevUpperBonus===0&&nextUpperBonus>0;
 if(g.extraRollUsed&&g.rollsLeft>0&&isD10Kniffel(s)){s.extraChips=Math.min(3,(s.extraChips||0)+1);}
 const usedRolls=Math.max(1,(g.extraRollUsed?4:3)-g.rollsLeft);
 const isOpp=!!isAI||knIsOpponentTurn(g);
 if(!isOpp){
  if(pts>0)knSpawnFloatPts(knCaptureCellRect('[data-kn-cell="'+g.current+':'+cat+'"]'),'+'+pts,false,0);
  if(crossedUpper)knSpawnFloatPts(knCaptureCellRect('[data-kn-bonus-cell="'+g.current+'"]'),'+'+nextUpperBonus+' '+L('Bonus','Bonus','Bonus'),true,pts>0?180:0);
  else if(bonusPts>0)knSpawnFloatPts(knCaptureCellRect('[data-kn-ybonus-cell="'+g.current+'"]'),'+'+bonusPts+' '+L('Bonus','Bonus','Bonus'),true,pts>0?180:0);
 }
 g.aiNote={player:g.current,cat,pts,rolls:usedRolls,bonus:bonusPts,isAI:!!isAI};
 knMarkScored(g.current,cat,crossedUpper,bonusPts>0);
 buzz(pts>0?(isOpp?15:35):15);
 if(crossedUpper){
  knShowFxBanner({tier:'kniffel',icon:'🎉',title:L('Oberer Bonus! +'+nextUpperBonus,'Upper Bonus! +'+nextUpperBonus,'Baven-Bonus! +'+nextUpperBonus),sub:pName(g.current),sfx:'bonus',noGlow:true,isOpponent:isOpp,noSfx:isOpp,durationMs:isOpp?1550:1900});
 }else if(bonusPts>0){
  if(!isOpp)knPlaySfx('bonus');
 }else if(!isOpp){
  knPlaySfx(pts>0?'pick':'scratch');
 }
 advanceTurn();
 return true;
}

function scoreCategoryDigital(cat){
 if(!g||!['digital','online'].includes(g.mode)||!g.hasRolled||rolling||g.over||!ALL_CATS.includes(cat))return;
 const s=g.sheets[g.current];
 if(s[cat]!==null||!scoringCategories(g.dice,s).includes(cat))return;
 if(g.mode==='online'){
  if(!knOnline||g.current!==knOnline.myIdx)return;
  if(!knOnline.isHost){
   if(knIsGuestPending())return;
   if(knSendGuestAction('pick',{cat},L('Eintrag','entry','Indrag')))render();
   return;
  }
 }
 if(!applyKniffelnPick(cat,!!isAITurn()))return;
 if(g.mode==='online'&&knOnline?.isHost)knBroadcastState();
 render(true);
}
function knConfirmScratch(cat,msg,onConfirm,onCancel=null){
 const title=L('Feld wirklich streichen?','Scratch this box?','Feld würklich strieken?');
 const okText=L('Streichen (0)','Scratch (0)','Strieken (0)');
 const cancelText=L('Abbrechen','Cancel','Afbreken');
 if(typeof window.pgConfirm==='function'){
  window.pgConfirm(msg,onConfirm,{title,okText,cancelText,onCancel:typeof onCancel==='function'?onCancel:undefined});
  return;
 }
 if(collectionConfirm(msg))onConfirm();
 else if(typeof onCancel==='function')onCancel();
}
function knScratchConfirmMessage(cat,sheet,isDigital=true){
 const meta=CAT_META[cat];
 const catName=meta?L(meta.de,meta.en,meta.pd):cat;
 const parts=[L('„'+catName+'“ wirklich mit 0 Punkten streichen?','Really scratch “'+catName+'” for 0 points?','„'+catName+'“ würklich mit 0 Punkten strieken?')];
 if(isDigital&&g&&sheet){
  let bestAlt=null;
  for(const other of scoringCategories(g.dice,sheet)){
   if(other===cat)continue;
   const op=calcScore(other,g.dice,sheet);
   if(op>0&&(!bestAlt||op>bestAlt.pts))bestAlt={cat:other,pts:op};
  }
  const rTxt=g.rollsLeft===1?L('1 Wurf','1 roll','1 Worp'):g.rollsLeft+' '+L('Würfe','rolls','Wörp');
  const altName=bestAlt&&CAT_META[bestAlt.cat]?L(CAT_META[bestAlt.cat].de,CAT_META[bestAlt.cat].en,CAT_META[bestAlt.cat].pd):'';
  if(g.rollsLeft>0&&bestAlt){
   parts.push(L('Du hast noch '+rTxt+' übrig und könntest z. B. '+altName+' (+'+bestAlt.pts+') eintragen.','You still have '+rTxt+' left and could score e.g. '+altName+' (+'+bestAlt.pts+').','Du hest noch '+rTxt+' över un kunnst t. B. '+altName+' (+'+bestAlt.pts+') indregen.'));
  }else if(bestAlt){
   parts.push(L('Du könntest noch Punkte eintragen (z. B. '+altName+' +'+bestAlt.pts+').','You could still score points (e.g. '+altName+' +'+bestAlt.pts+').','Du kunnst noch Punkte indregen (t. B. '+altName+' +'+bestAlt.pts+').'));
  }else if(g.rollsLeft>0){
   parts.push(L('Du hast noch '+rTxt+' übrig.','You still have '+rTxt+' left.','Du hest noch '+rTxt+' över.'));
  }else if(canUseExtraChip(g)){
   parts.push(L('Du hast noch einen Extra-Wurf-Chip übrig.','You still have an extra-roll chip left.','Du hest noch een Extra-Wörp-Chip över.'));
  }
 }
 return parts.join(' ');
}
const KN_DOWNGRADE_UPGRADES={
 smallStraight:['highway','largeStraight'],
 largeStraight:['highway'],
 fullHouse:['extremeKniffel','yahtzee','bigFullHouse','twoTriples'],
 twoPairs:['bigFullHouse','twoTriples','threePairs','fullHouse'],
 threeKind:['extremeKniffel','yahtzee','bigFullHouse','twoTriples','fourKind','fullHouse'],
 fourKind:['extremeKniffel','yahtzee','bigFullHouse'],
 yahtzee:['extremeKniffel'],
 chance:['extremeKniffel','yahtzee','highway','bigFullHouse','twoTriples','largeStraight','tenOrLess','thirtyThreeOrMore','threePairs','smallStraight'],
 superChance:['extremeKniffel','yahtzee','highway','bigFullHouse','twoTriples','largeStraight','tenOrLess','thirtyThreeOrMore']
};
function knFindUpgradeForPick(cat,dice,sheet){
 if(!sheet||isTopDown(sheet)||jokerActive(dice,sheet))return null;
 const cands=KN_DOWNGRADE_UPGRADES[cat];
 if(!cands||!cands.length)return null;
 const catPts=calcScore(cat,dice,sheet);
 if(catPts<=0)return null;
 const allowed=scoringCategories(dice,sheet);
 let best=null;
 for(const up of cands){
  if(sheet[up]!==null||!allowed.includes(up))continue;
  const upPts=calcScore(up,dice,sheet);
  if(upPts<=0)continue;
  const allowEqual=(cat==='threeKind'&&up==='fourKind'&&upPts===catPts);
  if(upPts>catPts||allowEqual){
   if(!best||upPts>best.pts)best={cat:up,pts:upPts,catPts};
  }
 }
 return best;
}
function knConfirmDowngrade(cat,up,onConfirm){
 const cMeta=CAT_META[cat],uMeta=CAT_META[up.cat];
 const cName=cMeta?L(cMeta.de,cMeta.en,cMeta.pd):cat;
 const uName=uMeta?L(uMeta.de,uMeta.en,uMeta.pd):up.cat;
 const msg=up.pts>up.catPts
  ?L('Du hast „'+uName+'“ (+'+up.pts+') gewürfelt. Wirklich nur „'+cName+'“ (+'+up.catPts+') eintragen?','You rolled “'+uName+'” (+'+up.pts+'). Really score “'+cName+'” (+'+up.catPts+') instead?','Du hest „'+uName+'“ (+'+up.pts+') wörpelt. Würklich bloots „'+cName+'“ (+'+up.catPts+') indregen?')
  :L('Du hast „'+uName+'“ (+'+up.pts+') gewürfelt. Wirklich im kleineren Feld „'+cName+'“ (+'+up.catPts+') eintragen?','You rolled “'+uName+'” (+'+up.pts+'). Really score in the smaller box “'+cName+'” (+'+up.catPts+')?','Du hest „'+uName+'“ (+'+up.pts+') wörpelt. Würklich in’t lüttjere Feld „'+cName+'“ (+'+up.catPts+') indregen?');
 const title=L('Höhere Kategorie möglich!','Higher box available!','Höhere Kategorie mööglich!');
 const okText=L('Trotzdem eintragen','Score anyway','Liekers indregen');
 const cancelText=L('Abbrechen','Cancel','Afbreken');
 if(typeof window.pgConfirm==='function'){
  window.pgConfirm(msg,onConfirm,{title,okText,cancelText});
  return;
 }
 if(collectionConfirm(msg))onConfirm();
}
function knRequestPickDigital(cat){
 if(!g||!['digital','online'].includes(g.mode)||!g.hasRolled||rolling||g.over||isAITurn()||knIsGuestPending()||!ALL_CATS.includes(cat))return;
 const s=g.sheets[g.current];
 if(!s||s[cat]!==null||!scoringCategories(g.dice,s).includes(cat))return;
 if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
 const gameRef=g,turnId=g.turnId;
 const runPick=()=>{
  if(g!==gameRef||!g||g.turnId!==turnId||rolling||g.over||isAITurn()||knIsGuestPending())return;
  if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
  scoreCategoryDigital(cat);
 };
 if(calcScore(cat,g.dice,s)>0){
  const up=knFindUpgradeForPick(cat,g.dice,s);
  if(up){knConfirmDowngrade(cat,up,runPick);return;}
  scoreCategoryDigital(cat);
  return;
 }
 knConfirmScratch(cat,knScratchConfirmMessage(cat,s,true),runPick);
}

function scoreCategoryManual(cat,val){
 if(!g||g.mode!=='sheet'||g.over||!ALL_CATS.includes(cat)||val===null||val===undefined||String(val).trim()==='')return;
 const s=g.sheets[g.current];
 if(s[cat]!==null)return;
 if(isTopDown(s)&&nextTopDownCat(s)!==cat)return;
 const num=Number(val);
 const scratchOnly=activeMultiRule(s)==='scratch-100'&&!!(g.manualBonusAdded||g.manualExtremeBonusAdded);
 const allowed=scratchOnly?[0]:allowedOptionsForCat(cat,s);
 if(!allowed.includes(num))return;
 pushUndoSnapshot();
 const prevUpperBonus=sheetTotals(s).bonus;
 s[cat]=num;
 const nextUpperBonus=sheetTotals(s).bonus;
 const crossedUpper=prevUpperBonus===0&&nextUpperBonus>0;
 if(num>0)knSpawnFloatPts(knCaptureCellRect('[data-kn-cell="'+g.current+':'+cat+'"]'),'+'+num,false,0);
 if(crossedUpper)knSpawnFloatPts(knCaptureCellRect('[data-kn-bonus-cell="'+g.current+'"]'),'+'+nextUpperBonus+' '+L('Bonus','Bonus','Bonus'),true,num>0?180:0);
 knMarkScored(g.current,cat,crossedUpper,false);
 buzz(num>0?30:15);
 if(crossedUpper){
  knShowFxBanner({tier:'kniffel',icon:'🎉',title:L('Oberer Bonus! +'+nextUpperBonus,'Upper Bonus! +'+nextUpperBonus,'Baven-Bonus! +'+nextUpperBonus),sub:pName(g.current),sfx:'bonus',noGlow:true,durationMs:1900});
 }else{
  knPlaySfx(num>0?'pick':'scratch');
 }
 advanceTurn();
 render(true);
}

function addManualYahtzeeBonus(){
 if(!g||g.mode!=='sheet'||g.over||g.manualBonusAdded||g.manualExtremeBonusAdded)return;
 const sheet=g.sheets[g.current];if(sheet.yahtzee!==50||extraYahtzeePoints(sheet)<=0)return;
 const bPts=extraYahtzeePoints(sheet);knSpawnFloatPts(knCaptureCellRect('[data-kn-ybonus-cell="'+g.current+'"]'),'+'+bPts+' '+L('Bonus','Bonus','Bonus'),true,0);sheet.yahtzeeBonus++;g.manualBonusAdded=true;knMarkScored(g.current,'',false,true);buzz(45);knShowFxBanner({tier:'kniffel',icon:'👑',title:L('Folge-Kniffel! +'+bPts,'Extra Yahtzee! +'+bPts,'Folge-Kniffel! +'+bPts),sub:pName(g.current),sfx:'bonus',noGlow:true,durationMs:1950});render();
}
function undoManualYahtzeeBonus(){
 if(!g||g.mode!=='sheet'||g.over||!g.manualBonusAdded)return;
 const sheet=g.sheets[g.current];sheet.yahtzeeBonus=Math.max(0,sheet.yahtzeeBonus-1);g.manualBonusAdded=false;render();
}
function addManualExtremeBonus(){
 if(!g||g.mode!=='sheet'||g.over||g.manualBonusAdded||g.manualExtremeBonusAdded)return;
 const sheet=g.sheets[g.current];if(sheet.extremeKniffel!==75||extremeBonusPoints(sheet)<=0)return;
 const bPts=extremeBonusPoints(sheet);knSpawnFloatPts(knCaptureCellRect('[data-kn-ybonus-cell="'+g.current+'"]'),'+'+bPts+' '+L('Bonus','Bonus','Bonus'),true,0);sheet.extremeBonus=(sheet.extremeBonus||0)+1;g.manualExtremeBonusAdded=true;knMarkScored(g.current,'',false,true);buzz(45);knShowFxBanner({tier:'extreme',icon:'💥',title:L('Folge-Kniffel Extrem! +'+bPts,'Extra Yahtzee Extreme! +'+bPts,'Folge-Kniffel Extrem! +'+bPts),sub:pName(g.current),sfx:'bonus',noGlow:true,durationMs:2100});render();
}
function undoManualExtremeBonus(){
 if(!g||g.mode!=='sheet'||g.over||!g.manualExtremeBonusAdded)return;
 const sheet=g.sheets[g.current];sheet.extremeBonus=Math.max(0,(sheet.extremeBonus||0)-1);g.manualExtremeBonusAdded=false;render();
}

function aiNoteHTML(){
 const n=g&&g.aiNote;if(!n||!CAT_META[n.cat])return '';
 const isAi=typeof n.isAI==='boolean'?n.isAI:!!aiLevelOf(n.player);
 const prefix=isAi?('🤖 '+esc(L('Letzter KI-Zug: ','Last AI move: ','Letzter KI-Toog: '))):('🎲 '+esc(L('Letzter Zug: ','Last move: ','Letzter Toog: ')));
 const rTxt=n.rolls?' ('+n.rolls+' '+esc(n.rolls===1?L('Wurf','roll','Worp'):L('Würfe','rolls','Wörp'))+')':'';
 return '<p class="kn-note kn-ai-note" role="status">'+prefix+person(n.player)+' → '+esc(L(CAT_META[n.cat].de,CAT_META[n.cat].en,CAT_META[n.cat].pd))+': '+n.pts+(n.bonus?' (+'+n.bonus+' '+esc(L('Bonus','bonus','Bonus'))+')':'')+rTxt+'</p>';
}
function canUndoEntries(){return !!g&&Array.isArray(g.history)&&g.history.length>0&&!(g.ai||[]).some(Boolean)&&(g.mode!=='online'||(knOnline&&knOnline.isHost))}
function renderScoreSheet(){
 const active=g.current;
 const totals=g.sheets.map(sheetTotals);
 const totalRounds=activeCatsForSheet(g.sheets[0]).length;
 const showChips=isD10Kniffel(g)&&['digital','online'].includes(g.mode);
 const activeChipReady=canUseExtraChip(g)&&!rolling&&!knIsGuestPending()&&!isAITurn()&&(g.mode!=='online'||(knOnline&&g.current===knOnline.myIdx));
 const curHighlight=((knHighlightMode==='plus'||knHighlightMode==='dopamine')&&['digital','online'].includes(g.mode)&&g.hasRolled&&!rolling&&!g.over&&!isAITurn()&&(g.mode!=='online'||(knOnline&&g.current===knOnline.myIdx)))?knDetectRollHighlight(g,true):null;
 const colOrder=g.names.map((_,i)=>i);
 if(g.mode==='online'&&knOnline&&Number.isInteger(knOnline.myIdx)&&knOnline.myIdx>0&&knOnline.myIdx<colOrder.length){
  colOrder.splice(knOnline.myIdx,1);colOrder.unshift(knOnline.myIdx);
 }
 let html='<div class="kn-sheet-wrap"><table class="kn-sheet"><thead><tr><th>'+esc(L('Kategorie','Category','Kategorie'))+'</th>';
 colOrder.forEach(i=>{
  const isAct=i===active&&!g.over;
  const pChips=showChips?Math.max(0,g.sheets[i]?.extraChips||0):0;
  const isReady=isAct&&activeChipReady;
  const pChipHTML=(showChips&&pChips>0)
   ?'<button type="button" data-kn="extra-chip" class="kn-chips-btn'+(isReady?' kn-chips-ready':'')+'"'+(isReady?'':' disabled')+' title="'+esc(L('Extra-Wurf (4. Wurf)','Extra roll (4th roll)','Extra-Wörp (4. Worp)'))+'"><span>'+esc(L('Extra-Wurf','Extra roll','Extra-Wörp'))+'</span><span class="kn-chip-dots">'+'<span class="kn-chip-dot"></span>'.repeat(pChips)+'</span></button>'
   :'';
  html+='<th class="'+(isAct?'kn-active-col':'')+'" style="border-top:3px solid '+knGamePal(i).color+'"><div class="kn-player-head">'+(isAct?'<span class="kn-col-pill">'+person(i)+'</span>':'<span>'+person(i)+'</span>')+pChipHTML+'</div></th>';
 });
 html+='</tr></thead><tbody>';

 const renderRow=(cat)=>{
  const meta=CAT_META[cat];
  const fullDesc=L(meta.fullDe||meta.hintDe,meta.fullEn||meta.hintEn,meta.fullPd||meta.hintPd);
  html+='<tr><td class="kn-cat-cell" data-kn-cat-tip="'+cat+'" title="'+esc(fullDesc)+'" tabindex="0" role="button" aria-label="'+esc(L(meta.de,meta.en,meta.pd)+': '+fullDesc)+'">'+esc(L(meta.de,meta.en,meta.pd))+'<div class="kn-cat-hint">'+esc(L(meta.hintDe,meta.hintEn,meta.hintPd))+'</div></td>';
  colOrder.forEach(pIdx=>{const s=g.sheets[pIdx];
   const val=s[cat];
   const isMyOnlineTurn=g.mode!=='online'||(knOnline&&g.current===knOnline.myIdx);
   const isCurrent=!g.over&&pIdx===active&&isMyOnlineTurn;
   html+='<td data-kn-cell="'+pIdx+':'+cat+'" class="'+(isCurrent?'kn-active-col':'')+'">';
   if(val!==null){
    const isJustScored=knLastScored&&knLastScored.player===pIdx&&knLastScored.cat===cat&&(Date.now()-knLastScored.ts<950);
    html+='<span class="kn-filled'+(val===0?' kn-struck':'')+(isJustScored?' kn-score-pop'+(val>0?' kn-score-hit':''):'')+'">'+val+'</span>';
   }else if(isCurrent&&(g.mode==='digital'||g.mode==='online')){
    if(g.hasRolled&&!rolling&&!isAITurn()){
     if(!rowActiveCats(s).includes(cat)){html+='<span class="kn-note">'+esc(L('Reihenfolge','Order','Reihenfolge'))+'</span>';html+='</td>';return;}
     const preview=calcScore(cat,g.dice,s);
     if(!scoringCategories(g.dice,s).includes(cat)){html+='<span class="kn-note">'+esc(L('Jokerregel','Joker rule','Jokerregel'))+'</span>';html+='</td>';return;}
     const isHitBtn=!!(curHighlight&&curHighlight.key===cat&&preview>0);
     const hitCls=isHitBtn?(' kn-pick-hit kn-pick-tier-'+curHighlight.tier+(knIsFlashMode()?' is-dopa':'')):'';
     const pickLabel=preview===0?L('Streichen (0)','Scratch (0)','Streichen (0)'):(isHitBtn&&curHighlight.icon?curHighlight.icon+' +'+preview:'+'+preview);
     html+='<button type="button" class="kn-pick-btn'+(preview===0?' kn-zero':'')+hitCls+'" data-kn-turn="'+g.turnId+'" data-kn-pick="'+cat+'"'+(knIsGuestPending()?' disabled':'')+'>'+esc(pickLabel)+'</button>';
    }else{
     html+='<span class="kn-note">—</span>';
    }
   }else if(isCurrent&&g.mode==='sheet'){
    if(!rowActiveCats(s).includes(cat)){html+='<span class="kn-note">'+esc(L('Reihenfolge','Order','Reihenfolge'))+'</span>';html+='</td>';return;}
    const scratchOnly=activeMultiRule(s)==='scratch-100'&&!!(g.manualBonusAdded||g.manualExtremeBonusAdded);
    const opts=scratchOnly?[0]:allowedOptionsForCat(cat,s);
    html+='<select class="kn-manual-select" data-kn-turn="'+g.turnId+'" data-kn-manual-select="'+cat+'" aria-label="'+esc(L(meta.de,meta.en,meta.pd))+'">'
     +'<option value="">'+esc(L('Wählen …','Select …','Wählen …'))+'</option>'
     +opts.map(v=>'<option value="'+v+'">'+(v===0?L('0 (Streichen)','0 (Scratch)','0 (Streichen)'):v)+'</option>').join('')
     +'</select>';
   }else{
    html+='<span class="kn-note">·</span>';
   }
   html+='</td>';
  });
  html+='</tr>';
 };

 UPPER.forEach(renderRow);
 html+='<tr class="kn-sum"><td>'+esc(L(isExtremeKniffel(g)?'Oben (Bonus +45 ab 73)':'Oben (Bonus +35 ab 63)',isExtremeKniffel(g)?'Upper (Bonus +45 at 73)':'Upper (Bonus +35 at 63)',isExtremeKniffel(g)?'Baven (Bonus +45 af 73)':'Baven (Bonus +35 af 63)'))+'</td>'+colOrder.map(i=>{const t=totals[i];const target=isExtremeKniffel(g)?73:63;const bPts=isExtremeKniffel(g)?45:35;const pct=Math.min(100,Math.round((t.upper/target)*100));const done=t.bonus>0;const ubPop=knLastScored&&knLastScored.player===i&&knLastScored.upperBonus&&(Date.now()-knLastScored.ts<950);const pace=knUpperBonusPace(g.sheets[i],target);let paceHtml='';if(done){paceHtml=' <span class="kn-bonus-badge">✓ +'+bPts+'</span>';}else if(!pace.reachable){paceHtml=' <span class="kn-bonus-pace is-missed" title="'+esc(L('Bonus nicht mehr erreichbar','Bonus no longer reachable','Bonus nich mehr to kriegen'))+'">×</span>';}else if(pace.filledCnt>0){const pCls=pace.delta>0?'is-pos':(pace.delta<0?'is-neg':'is-even');const pTxt=pace.delta>0?'+'+pace.delta:(pace.delta<0?'−'+Math.abs(pace.delta):'±0');paceHtml=' <span class="kn-bonus-pace '+pCls+'" title="'+esc(L('Bonus-Kurs zum Schnitt ('+pace.par+' Pkt.)','Bonus pace vs. target ('+pace.par+' pts)','Bonus-Kurs to’n Snitt ('+pace.par+' Pkt.)'))+'">'+pTxt+'</span>';}return '<td data-kn-bonus-cell="'+i+'" class="'+(!g.over&&i===active?'kn-active-col':'')+(ubPop?' kn-bonus-pop':'')+'"><div class="kn-bonus-val">'+t.upper+' / '+target+paceHtml+'</div><div class="kn-bonus-bar'+(done?' is-done':(!pace.reachable?' is-missed':''))+'" aria-hidden="true"><span style="width:'+pct+'%"></span></div></td>';}).join('')+'</tr>';
 lowerCatsForSheet(g).forEach(renderRow);
 html+='<tr class="kn-sum"><td>'+esc(L('Folge-Kniffel-Bonus','Extra Yahtzee Bonus','Folge-Kniffel-Bonus'))+'</td>'+colOrder.map(pIdx=>{const s=g.sheets[pIdx];
  const step=extraYahtzeePoints(s);
  const bonusPts=(s.yahtzeeBonus||0)*step+(s.extremeBonus||0)*extremeBonusPoints(s);
  const eStep=extremeBonusPoints(s);
  if(!g.over&&pIdx===active&&g.mode==='sheet'&&((s.yahtzee===50&&step>0)||(s.extremeKniffel===75&&eStep>0))){
   let btns='';
   if(s.yahtzee===50&&step>0&&!g.manualExtremeBonusAdded)btns+=' <button type="button" class="kn-pick-btn" style="width:auto!important;margin-left:4px" data-kn-turn="'+g.turnId+'" data-kn="'+(g.manualBonusAdded?'undo-ybonus':'add-ybonus')+'">'+esc(g.manualBonusAdded?L('Zurücknehmen','Undo','Zurücknehmen'):(isExtremeKniffel(s)?'5er +'+step:'+'+step))+'</button>';
   if(s.extremeKniffel===75&&eStep>0&&!g.manualBonusAdded)btns+=' <button type="button" class="kn-pick-btn" style="width:auto!important;margin-left:4px" data-kn-turn="'+g.turnId+'" data-kn="'+(g.manualExtremeBonusAdded?'undo-ebonus':'add-ebonus')+'">'+esc(g.manualExtremeBonusAdded?L('Zurücknehmen','Undo','Zurücknehmen'):'6er +'+eStep)+'</button>';
   return '<td data-kn-ybonus-cell="'+pIdx+'" class="kn-active-col">'+bonusPts+btns+'</td>';
  }
  const ybPop=knLastScored&&knLastScored.player===pIdx&&knLastScored.yBonus&&(Date.now()-knLastScored.ts<950);return '<td data-kn-ybonus-cell="'+pIdx+'" class="'+(!g.over&&pIdx===active?'kn-active-col':'')+(ybPop?' kn-bonus-pop':'')+'">'+bonusPts+'</td>';
 }).join('')+'</tr>';
 html+='<tr class="kn-grand"><td>'+esc(L('Gesamtpunkte','Grand Total','Gesamtpunkte'))+'</td>'+colOrder.map(i=>'<td>'+totals[i].grand+'</td>').join('')+'</tr>';
 html+='</tbody></table></div>';
 return html;
}


function knIceConfig(){
 const base=window.PartygamesNet?.ICE_CFG||{iceServers:[{urls:'stun:stun.l.google.com:19302'}],iceTransportPolicy:'all',iceCandidatePoolSize:0};
 const hasTurn=Array.isArray(base.iceServers)&&base.iceServers.some(s=>(Array.isArray(s.urls)?s.urls:[s.urls]).some(u=>/^turns?:/i.test(String(u||''))));
 return (knPreferRelay&&hasTurn)?{...base,iceTransportPolicy:'relay'}:base;
}
function knPeerOpts(){
 return window.PartygamesNet?.peerOptions?window.PartygamesNet.peerOptions({forceRelay:knPreferRelay}):{debug:0,secure:true,pingInterval:5000,config:knIceConfig()};
}
function knMakePeer(role,id){
 if(window.PartygamesNet?.createDiagnosticPeer)return window.PartygamesNet.createDiagnosticPeer(role,id,knPeerOpts());
 return id?new Peer(id,knPeerOpts()):new Peer(knPeerOpts());
}
function knLater(fn,ms){
 if(!knOnline)return null;
 const id=setTimeout(()=>{knOnline?.timers.delete(id);fn();},ms);
 knOnline.timers.add(id);
 return id;
}
function knCanSendToHost(){
 return !!(knOnline&&!knOnline.isHost&&knOnline.conns[0]&&knOnline.conns[0].open);
}
function knSendToHost(payload){
 if(knCanSendToHost()){
  try{knOnline.conns[0].send(payload);return true;}catch(err){window.PartygamesNet?.logSendError?.('kn',err,payload?.type);return false;}
 }
 return false;
}
function knBuildStateSnap(){
 return JSON.parse(JSON.stringify({...g,history:[],rollHistory:[]}));
}
function knSendStateToConn(conn,idx,ackId=''){
 if(!knOnline||!knOnline.isHost||!g||!conn||!conn.open)return false;
 const msg={type:'KN_STATE',protocol:KN_PROTOCOL,rev:knOnline.stateRev||0,idx,state:knBuildStateSnap()};
 if(ackId)msg.ackId=ackId;
 try{conn.send(msg);return true;}catch(err){window.PartygamesNet?.logSendError?.('kn',err,msg.type);return false;}
}
function knBroadcastState(targetConn=null,targetAckId='',excludeConn=null,bump=true){
 if(!knOnline||!knOnline.isHost||!g)return;
 if(bump)knBumpStateRev();
 const snap=knBuildStateSnap();
 const rev=knOnline.stateRev||0;
 knOnline.conns.forEach((c,i)=>{
  if(c&&c!==excludeConn&&c.open){
   const msg={type:'KN_STATE',protocol:KN_PROTOCOL,rev,idx:i+1,state:snap};
   if(targetConn&&c===targetConn&&targetAckId)msg.ackId=targetAckId;
   try{c.send(msg);}catch(err){window.PartygamesNet?.logSendError?.('kn',err,msg.type);}
  }
 });
}
 function knBroadcastRollStart(heldMask,excludeConn=null){
  if(!knOnline||!knOnline.isHost||!g)return;
  const held=Array.isArray(heldMask)&&(heldMask.length===5||heldMask.length===6)?heldMask.map(Boolean):g.held.map(Boolean);
  for(const c of knOnline.conns){
   if(c&&c!==excludeConn&&c.open){
    try{c.send({type:'KN_ROLLING',protocol:KN_PROTOCOL,turnId:g.turnId,held});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ROLLING');}
   }
  }
 }
function knBroadcastLobby(){
 if(!knOnline||!knOnline.isHost)return;
 const list=knOnline.players.map(p=>({name:p.name,ready:p.ready!==false}));
 knOnline.conns.forEach((c,i)=>{
  if(c&&c.open){
   try{c.send({type:'KN_LOBBY',protocol:KN_PROTOCOL,idx:i+1,resumeToken:knOnline.players[i+1].resumeToken,roomCode:knOnline.roomCode,pin:knOnline.pin,hostName:knOnline.hostName,knVariant,multiYahtzeeRule,entryOrder,players:list});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_LOBBY');}
  }
 });
}
function knApplyRemoteAction(msg,fromIdx,fromConn=null){
  if(!knOnline||!knOnline.isHost||!g||g.over)return;
  const actId=(typeof msg.actionId==='string'&&msg.actionId.length>0&&msg.actionId.length<=64)?msg.actionId:'';
  const dedupKey=actId?(fromIdx+':'+actId):'';
  if(dedupKey&&knOnline.processedActs?.has(dedupKey)){
   window.PartygamesNet?.log?.('kn.act-dedup',{role:'kn-host',room:knNetRoom(knOnline.roomCode),action:window.PartygamesNet?.safeWord?.(msg.action)||'unknown'});
   knSendStateToConn(fromConn,fromIdx,actId);
   return;
  }
  let interruptedVisualRoll=false;
  if(rolling&&knHostVisualRoll){
   interruptedVisualRoll=true;
   epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;knClearHostVisualRoll();
  }else if(rolling){
   knSendStateToConn(fromConn,fromIdx,actId);
   return;
  }
  const flushIfInterrupted=()=>{if(interruptedVisualRoll)knBroadcastState(null,'',fromConn,false);};
  if(g.current!==fromIdx||msg.turnId!==g.turnId){
   knSendStateToConn(fromConn,fromIdx,actId);
   flushIfInterrupted();
   return;
  }
  if(msg.action==='extra-chip'){
   if(!canUseExtraChip(g)){knSendStateToConn(fromConn,fromIdx,actId);flushIfInterrupted();return;}
   pushRollSnapshot();
   const sh=g.sheets[g.current];
   sh.extraChips=Math.max(0,(sh.extraChips||0)-1);
   g.extraRollUsed=true;
   g.rollsLeft=1;
   if(dedupKey)knRememberAct(dedupKey);
   knPrimeHighlightSig(g);
   buzz(30);
   knBroadcastState(fromConn,actId);
   render();
   return;
  }
  if(msg.action==='roll'){
   if(g.rollsLeft<=0||(Number.isInteger(msg.expectedRollsLeft)&&msg.expectedRollsLeft!==g.rollsLeft)){
    knSendStateToConn(fromConn,fromIdx,actId);
    flushIfInterrupted();
    return;
   }
   if(Array.isArray(msg.held)&&msg.held.length===g.dice.length&&msg.held.every(x=>typeof x==='boolean'))g.held=msg.held.slice();
   if(!g.hasRolled)g.held=Array.from({length:g.dice.length},()=>false);
   if(g.hasRolled&&knAllDiceHeld(g)){knSendStateToConn(fromConn,fromIdx,actId);flushIfInterrupted();return;}
   knClearFx();
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const prevDice=g.dice.slice();
   const prevHeld=g.held.slice();
   pushRollSnapshot();
   g.dice=g.dice.map((d,i)=>g.held[i]?d:rollDieFor(i,g));
   g.rollsLeft--;
   g.hasRolled=true;
   if(dedupKey)knRememberAct(dedupKey);
   knBumpStateRev();
   knSendStateToConn(fromConn,fromIdx,actId);
   if(reduced){
    knBroadcastState(null,'',fromConn,false);
    render();
    return;
   }
   knBroadcastRollStart(prevHeld,fromConn);
   knHostVisualRoll=true;
   knHostDisplayDice=prevDice;
   rolling=true;
   buzz([40,45,40,45,65]);
   knPlaySfx('roll');
   render();
   const ticket=++epoch;
   rollTimer=setTimeout(()=>{
    if(ticket!==epoch||!g)return;
    knClearHostVisualRoll();
    rolling=false;
    knTriggerLand(prevHeld);
    knBroadcastState(null,'',fromConn,false);
    render();
   },knRollDurationMs(false));
   return;
  }
  if(msg.action==='pick'){
   const cat=String(msg.cat||'');
   if(!applyKniffelnPick(cat,false)){knSendStateToConn(fromConn,fromIdx,actId);flushIfInterrupted();return;}
   if(dedupKey)knRememberAct(dedupKey);
   knBroadcastState(fromConn,actId);
   render(true);
  }
 }
async function knCreateRoom(){
 if(!knOnline)return;
 const rawPin=(document.getElementById('kn-pin-input')?.value||'').trim();
 if(rawPin&&!/^\d{4}$/.test(rawPin)){
  knOnline.status=L('Der Zugangscode muss aus 4 Ziffern bestehen.','The access code must be 4 digits.','Der Togangscode muss ut 4 Ziffern bestehen.');
  render();return;
 }
 const hostName=knRequireOnlineName();
 if(!hostName)return;
 knOnline.onlineName=hostName;
 knResetOnline(true);
 knOnline.onlineName=hostName;
 window.PartygamesNet?.resetPinAttempts?.('kn');
 knOnline.isHost=true;
 knOnline.myIdx=0;
 knOnline.hostName=hostName;
 knOnline.pin=rawPin||String(1000+(()=>{const a=new Uint32Array(1),lim=Math.floor(4294967296/9000)*9000;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%9000;})());
 if(!/^\d{4}$/.test(knOnline.pin))knOnline.pin='1111';
 knOnline.players=[{name:hostName,ready:true,peerId:'host'}];
 knOnline.view='host-wait';
 knOnline.status=L('Verbinde mit Vermittlungsdienst …','Connecting to signaling service …','Verbinde mit Vermittlungsdienst …');
 render();
 try{
  if(window.PartygamesNet?.loadPeerLib)await window.PartygamesNet.loadPeerLib();
  if(typeof window.Peer!=='function')throw new Error('PeerJS missing');
 }catch(_){
  knOnline.status=L('Online-Bibliothek konnte nicht geladen werden. Internetverbindung prüfen.','Online library could not load. Check internet connection.','Online-Bibliothek konnte nich laden warrt. Internetverbindung prüfen.');
  render();return;
 }
 const trySlot=i=>{
  if(!knOnline||!knOnline.isHost||knOnline.view!=='host-wait')return;
  if(i>=KN_ROOM_SLOTS.length){
   knOnline.status=L('Alle 4 Räume sind belegt. Bitte später erneut versuchen.','All 4 room slots are busy. Please try again later.','All 4 Rüüm sünd belegt. Bitte später erneut versuchen.');
   render();return;
  }
  const slot=KN_ROOM_SLOTS[i];
  const p=knMakePeer('kn-host',KN_ROOM_PREFIX+slot);
  knOnline.peer=p;
  let opened=false;
  const t=knLater(()=>{if(!opened&&knOnline?.peer===p){try{p.destroy();}catch(_){}knOnline.view='lobby';knOnline.status=L('Zeitüberschreitung beim Raumaufbau.','Room setup timed out.','Zeitüberschreitung beim Raumaufbau.');render();}},15000);
  p.on('open',()=>{
   if(knOnline?.peer!==p)return;
   opened=true;if(t)clearTimeout(t);
   knOnline.roomCode=slot;
   knOnline.status=L('Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.','Room ready. Share code with friends. Keep page open.','Ruum bereit. Code an Freunde weitergeben. Seite upmaakt lassen.');
   render();
  });
  p.on('connection',conn=>{
   if(!knOnline||!knOnline.isHost){try{conn.close();}catch(_){}return;}
   conn.on('data',d=>{
    if(!d||typeof d!=='object'||d.protocol!==KN_PROTOCOL)return;
    if(d.type==='KN_DISCOVER'){
     try{
      conn.send({
       type:'KN_ROOM_INFO',
       protocol:KN_PROTOCOL,
       hostName:knOnline.hostName||'Host',
       count:knOnline.players.length,
       started:!!g
      });
     }catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ROOM_INFO');}
     knLater(()=>{if(!knOnline?.conns.includes(conn)){try{conn.close();}catch(_){}}},3500);
     return;
    }
    if(d.type==='KN_PING'){
     const pong={type:'KN_PONG',protocol:KN_PROTOCOL,rev:knOnline.stateRev||0};
     if(Number.isFinite(Number(d.t)))pong.t=Number(d.t);
     if(Number.isInteger(d.seq))pong.seq=d.seq;
     try{conn.send(pong);}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_PONG');}
     return;
    }
    if(d.type==='KN_SYNC'){
     const sIdx=knOnline.conns.indexOf(conn);
     if(sIdx>=0&&g&&!knOnline.players[sIdx+1]?.offline)knSendStateToConn(conn,sIdx+1);
     return;
    }
    if(d.type==='KN_LEFT'){
     const li=knOnline.conns.indexOf(conn);
     if(li>=0){
      const seat=knOnline.players[li+1];
      const leftName=String(d.name||seat?.name||L('Ein Mitspieler','A player','Een Mitspieler')).slice(0,24);
      const note=leftName+' '+L('hat das Spiel verlassen.','left the game.','hat das Spöl verlaten.');
      conn.intentionalClose=true;try{conn.close();}catch(_){}
      if(!g){
       knOnline.conns.splice(li,1);knOnline.players.splice(li+1,1);
       knOnline.leftNotice=note;knOnline.status=note;
       for(const rem of knOnline.conns){if(rem&&rem.open){try{rem.send({type:'KN_LEFT',protocol:KN_PROTOCOL,name:leftName,msg:note});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_LEFT');}}}
       knBroadcastLobby();
      }else{
       if(seat){seat.offline=true;seat.resumeToken='';}
       knOnline.leftNotice=note;knOnline.status=note;knSetGameNotice(note,'warn');
       for(const rem of knOnline.conns){if(rem&&rem!==conn&&rem.open){try{rem.send({type:'KN_LEFT',protocol:KN_PROTOCOL,name:leftName,msg:note});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_LEFT');}}}
      }
      render(true);
     }
     return;
    }
    if(d.type==='KN_RESUME'){
     if(knOnline.conns.includes(conn)||typeof d.token!=='string'||!d.token)return;
     const i=knOnline.players.findIndex((seat,index)=>index>0&&seat.resumeToken===d.token);
     if(i<1)return;
     const old=knOnline.conns[i-1];
     try{conn.send({type:'KN_RESUMED',protocol:KN_PROTOCOL,rev:knOnline.stateRev||0,idx:i,state:g?knBuildStateSnap():null});}
     catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_RESUMED');return;}
     knOnline.conns[i-1]=conn;
     knOnline.players[i].offline=false;
     if(old&&old!==conn){old.intentionalClose=true;try{old.close();}catch(_){}}
     knOnline.status=L('Spieler wieder verbunden.','Player reconnected.','Speler wieder verbunden.');
     if(!knOnline.players.some(p=>p.offline))knSetGameNotice(knOnline.status,'ok',4000);
     else knSetGameNotice(L('Mitspieler wieder verbunden – mindestens ein anderer Spieler ist noch getrennt.','Player reconnected — at least one other player is still disconnected.','Mitspieler wieder verbunden – tominst een anner Speler is noch trennt.'),'warn');
     if(!g)knBroadcastLobby();
     render(true);return;
    }
    if(d.type==='KN_JOIN'){
     if(knOnline.conns.includes(conn)){if(!g)knBroadcastLobby();return;}
     if(knOnline.conns.length>=7){try{conn.send({type:'KN_ERR',protocol:KN_PROTOCOL,msg:L('Raum ist bereits voll (max. 8 Spieler).','Room is already full (max 8 players).','Ruum is bereits voll (max. 8 Speler).')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ERR');}return;}
     if(g){try{conn.send({type:'KN_ERR',protocol:KN_PROTOCOL,msg:L('Partie läuft bereits.','Game already in progress.','Partie läuft bereits.')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ERR');}return;}
     const knPinChk=window.PartygamesNet?.checkPinAttempt?window.PartygamesNet.checkPinAttempt('kn',conn.peer,String(d.pin||'')===knOnline.pin):{allowed:String(d.pin||'')===knOnline.pin,locked:false,retryAfterSec:0};if(!knPinChk.allowed){const wait=knPinChk.retryAfterSec;const msg=knPinChk.locked?L('Zu viele falsche Zugangscodes. Bitte '+wait+' Sek. warten.','Too many wrong access codes. Please wait '+wait+'s.','To vele verkehrte Togangscodes. Bitte '+wait+' Sek. töven.'):L('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.');try{conn.send({type:'KN_ERR',protocol:KN_PROTOCOL,reason:knPinChk.locked?'pin-locked':'pin',retryAfterSec:knPinChk.locked?wait:0,msg});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ERR');}return;}
     const guestName=String(d.name||'').trim().slice(0,24)||('Spieler '+(knOnline.players.length+1));
     if(knOnline.players.some(pl=>String(pl.name||'').trim().toLocaleLowerCase()===guestName.toLocaleLowerCase())){
      try{conn.send({type:'KN_ERR',protocol:KN_PROTOCOL,msg:L('Dieser Name ist in der Lobby bereits vergeben. Bitte einen anderen Namen wählen.','That name is already taken in this lobby. Please pick another name.','Disse Naam is in de Lobby al vergeven. Bitte eenen annern Naam wählen.')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_ERR');}
      return;
     }
     if(!knOnline.conns.includes(conn))knOnline.conns.push(conn);
     knOnline.players.push({name:guestName,ready:true,peerId:conn.peer,resumeToken:knSeatToken(),offline:false});
     knBroadcastLobby();
     render();
     return;
    }
    const cIdx=knOnline.conns.indexOf(conn);
    if(cIdx>=0&&!knOnline.players[cIdx+1]?.offline&&d.type==='KN_ACT'){knApplyRemoteAction(d,cIdx+1,conn);}
   });
   const drop=()=>{
     if(!knOnline||conn.intentionalClose)return;
     const idx=knOnline.conns.indexOf(conn);
     if(idx>=0){
      const leftName=knOnline.players[idx+1]?.name||L('Ein Mitspieler','A player','Een Mitspieler');
      const note=leftName+' '+L('hat das Spiel verlassen.','left the game.','hat das Spöl verlaten.');
      knOnline.conns.splice(idx,1);
      knOnline.players.splice(idx+1,1);
      knOnline.leftNotice=note;
      knOnline.status=note;
      if(g)knSetGameNotice(note,'warn');
      for(const rem of knOnline.conns){
       if(rem&&rem.open){try{rem.send({type:'KN_LEFT',protocol:KN_PROTOCOL,name:leftName,msg:note});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_LEFT');}}
      }
      knBroadcastLobby();
      render();
     }
    };
   const reserve=()=>{
    if(conn.intentionalClose)return;
    const session=knOnline;
    const i=session?.conns.indexOf(conn)??-1;
    if(i<0)return;
    const seat=session.players[i+1];
    if(!seat||seat.offline)return;
    seat.offline=true;
    session.status=L('Mitspieler getrennt – Sitz bleibt reserviert.','Player disconnected — seat reserved.','Mitspieler getrennt – Sitz bleibt reserviert.');
    if(g)knSetGameNotice(seat.name+': '+L('Verbindung getrennt – Sitz bleibt reserviert.','Disconnected — seat reserved.','Verbindung trennt – Sitz blifft reserviert.'),'warn');
    knLater(()=>{
     if(knOnline!==session||!seat.offline||!session.conns.includes(conn))return;
     if(!g){drop();}
     else{
      const note=seat.name+' '+L('ist dauerhaft getrennt (Wiederverbindung abgelaufen).','disconnected permanently (reconnect timed out).','is op Duur trennt (Wedderverbindung aflopen).');
      session.status=note;knSetGameNotice(note,'warn');if(g.over)session.leftNotice=note;render(true);
     }
    },KN_RETRY_WINDOW);
    render(true);
   };
   conn.on('close',reserve);
   conn.on('error',reserve);
  });
  p.on('disconnected',()=>{
   if(knOnline?.peer===p&&!p.destroyed){
    try{p.reconnect();}catch(_){}
   }
  });
  p.on('error',err=>{
   if(knOnline?.peer!==p)return;
   if(!opened){
    if(t)clearTimeout(t);
    try{p.destroy();}catch(_){}
    if(err?.type==='unavailable-id')trySlot(i+1);
    else{knOnline.status=L('Verbindungsfehler beim Aufbau des Raums.','Error creating room.','Verbindungsfehler beim Aufbau des Raums.');render();}
   }
  });
 };
 trySlot(0);
}
async function knScanRooms(){
 if(!knOnline||knOnline.scanning)return;
 const guestName=knRequireOnlineName();
 if(!guestName)return;
 knOnline.onlineName=guestName;
 knOnline.joinExpanded=true;knOnline.view='lobby';
 knOnline.knownRooms={};
 knOnline.probeState=Object.fromEntries(KN_ROOM_SLOTS.map(s=>[s,'searching']));
 knOnline.scanning=true;
 knOnline.status=L('Prüfe Räume 1–4 (max. 2 parallel, mit Wiederholungsversuch) …','Checking rooms 1–4 (max. 2 parallel, with retry) …','Prüfe Rüüm 1–4 (max. 2 parallel, mit Wiederholungsversuch) …');
 render();
 const session=knOnline;
 session.scanController=window.PartygamesNet.scanRooms({
  role:'kn-scan',
  slots:KN_ROOM_SLOTS,
  prefix:KN_ROOM_PREFIX,
  protocol:KN_PROTOCOL,
  queryType:'KN_DISCOVER',
  probeTimeoutMs:22000,
  regTimeoutMs:15000,
  retryDelayMs:300,
  parallel:2,
  onPeerCreated:p=>{if(knOnline===session)session.peer=p;},
  parseReply:(d,code)=>d&&d.protocol===KN_PROTOCOL&&d.type==='KN_ROOM_INFO'
   ?{slot:code,num:Number(code)-999,hostName:String(d.hostName||'Host').slice(0,24),count:Math.max(1,Math.min(8,Number.isInteger(Number(d.count))?Number(d.count):1)),started:!!d.started}
   :null,
  onState:(code,st,room)=>{
   if(knOnline!==session)return;
   session.probeState[code]=st;
   if(st==='found'&&room)session.knownRooms[code]=room;
   render();
  },
  onFinish:reason=>{
   if(knOnline!==session)return;
   session.scanning=false;
   session.scanController=null;
   for(const s of KN_ROOM_SLOTS)if(session.probeState[s]==='searching')session.probeState[s]='unreachable';
   const msgs={
    'library-failed':L('Online-Bibliothek nicht erreichbar.','Online library unreachable.','Online-Bibliothek nich erreichbar.'),
    'webrtc-failed':L('WebRTC konnte nicht gestartet werden.','Could not start WebRTC.','WebRTC kunn nich starten warrn.'),
    'reg-timeout':L('Vermittlungsdienst antwortet nicht.','Signaling service not responding.','Vermittlungsdienst antwortet nich.'),
    'peer-error':L('Verbindungsfehler bei der Raumsuche.','Connection error during room scan.','Verbindungsfehler bi der Raumsuche.'),
    'peer-disconnected':L('Verbindung zum Vermittlungsdienst getrennt.','Disconnected from signaling service.','Verbindung zum Vermittlungsdienst getrennt.'),
    'peer-closed':L('Verbindung zum Vermittlungsdienst getrennt.','Disconnected from signaling service.','Verbindung zum Vermittlungsdienst getrennt.')
   };
   session.status=msgs[reason]||(Object.keys(session.knownRooms).length+' '+L('von 4 Räumen aktiv.','of 4 rooms active.','van 4 Räumen aktiv.'));
   { const blocked = KN_ROOM_SLOTS.filter(s => session.probeState[s] === 'unreachable').length; if (blocked && !msgs[reason]) session.status += ' · ' + L('Raum gefunden, aber keine Direktverbindung möglich (Mobilfunk oder strenges WLAN?). Beide Geräte ins selbe WLAN oder einen TURN-Server in ice-config.js eintragen.','Room found, but no direct connection is possible (mobile data or strict Wi-Fi?). Use the same Wi-Fi or add a TURN server in ice-config.js.','Ruum funnen, man keen Direktverbinnen mööglich (Mobilfunk oder strengt WLAN?). Beide Geräte int sülvige WLAN oder een TURN-Server in ice-config.js indregen.'); }
   render();
  }
 });
}
function knRetryGuest(session,keepNotice=false){
 if(knOnline!==session||!session.resumeToken||session.retryTimer)return;
 session.retryDeadline ||= Date.now()+KN_RETRY_WINDOW;
 if(Date.now()>=session.retryDeadline){
  knClearPendingAct();
  if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
  session.status=L('Wiederverbindung nicht gelungen.','Could not reconnect.','Wiederverbindung nich gelungen.');
  if(g)knSetGameNotice(session.status,'warn');
  render(true);return;
 }
 session.status=L('Verbindung unterbrochen – erneuter Versuch …','Connection lost — retrying …','Verbindung unterbrochen – erneuter Versuch …');
 if(g&&(!keepNotice||!session.gameNotice))knSetGameNotice(session.status,'warn');
 session.retryTimer=knLater(()=>{
  session.retryTimer=null;
  if(knOnline===session)knJoinRoom(session.roomCode,session.pin,session);
 },1200);
 render(true);
}
async function knJoinRoom(slot,pin,resume=null){
 if(!knOnline)return;
 if(!KN_ROOM_SLOTS.includes(String(slot))||!/^\d{4}$/.test(String(pin))){
  knOnline.pinModalError=L('Bitte einen 4-stelligen Zugangscode eingeben.','Please enter a 4-digit access code.','Bitte eenen 4-stelligen Togangscode eingeben.');
  render();return;
 }
 const guestName=resume?resume.onlineName:knRequireOnlineName();
 if(!guestName)return;
 knOnline.onlineName=guestName;
 if(!resume)knResetOnline(true);
 else{
  const old=resume.peer;resume.peer=null;
  for(const c of resume.conns){c.intentionalClose=true;try{c.close();}catch(_){}}
  resume.conns=[];try{old?.destroy();}catch(_){}
 }
 const session=knOnline;
 knOnline.onlineName=guestName;
 knOnline.isHost=false;
 knOnline.roomCode=String(slot);
 knOnline.pin=String(pin);
 knOnline.pinModalCode=null;
 knOnline.pinModalError='';
 knOnline.view='guest-wait';
 knOnline.status=L('Verbinde mit Raum ','Connecting to room ','Verbinde mit Ruum ')+(Number(slot)-999)+' …';
 render();
 try{
  if(window.PartygamesNet?.loadPeerLib)await window.PartygamesNet.loadPeerLib();
  if(typeof window.Peer!=='function')throw new Error('PeerJS missing');
 }catch(_){
  if(knOnline!==session)return;
  if(resume){knRetryGuest(session);return;}
  knOnline.status=L('Online-Bibliothek nicht erreichbar.','Online library unreachable.','Online-Bibliothek nich erreichbar.');
  render();return;
 }
 if(knOnline!==session)return;
 const p=knMakePeer('kn-guest',null);
 knOnline.peer=p;
 let joined=false;
 const joinTimer=knLater(()=>{if(!joined&&knOnline?.peer===p){if(resume){knRetryGuest(session);return;}knOnline.status=L('Zeitüberschreitung beim Beitreten. Raum-Nr. und Code prüfen.','Join timed out. Check room number and code.','Zeitüberschreitung beim Beitreten. Ruum-Nr. un Code prüfen.');render();}},resume?5000:25000);
 p.on('open',()=>{
  if(!knOnline||knOnline.peer!==p)return;
  const conn=p.connect(KN_ROOM_PREFIX+knOnline.roomCode,{reliable:true});
  knOnline.conns=[conn];
  if(window.PartygamesNet?.watchTransportFailure){
   window.PartygamesNet.watchTransportFailure(conn,()=>{
    if(knOnline!==session||session.peer!==p||conn.intentionalClose)return;
    try{conn.close();}catch(_){}
    if(session.resumeToken)knRetryGuest(session);
   });
  }
  conn.on('open',()=>{
   if(knOnline!==session||session.peer!==p)return;
   session.lastPongAt=Date.now();session.missedPongs=0;
   try{conn.send(resume?{type:'KN_RESUME',protocol:KN_PROTOCOL,token:session.resumeToken}:{type:'KN_JOIN',protocol:KN_PROTOCOL,name:session.onlineName,pin:session.pin});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,resume?'KN_RESUME':'KN_JOIN');if(resume)knRetryGuest(session);return;}
   knOnline.status=L('Mit Host verbunden – warte auf Lobby-Bestätigung …','Connected to host — waiting for lobby confirmation …','Mit Host verbunden – warte up Lobby-Bestätigung …');
   render();
  });
  conn.on('data',d=>{
   if(!d||typeof d!=='object'||d.protocol!==KN_PROTOCOL||knOnline!==session||session.peer!==p)return;
   if(d.type!=='KN_PING')session.lastRxAt=Date.now();
   if(d.type==='KN_RESUMED'&&resume){
    knClearPendingAct();
    if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
    joined=true;clearTimeout(joinTimer);session.retryDeadline=0;
    if(session.retryTimer){clearTimeout(session.retryTimer);session.retryTimer=null;}
    session.myIdx=d.idx;
    if(typeof d.rev==='number'&&Number.isFinite(d.rev))session.lastRev=d.rev;
    if(d.state){g=d.state;g.mode='online';}
    session.status=L('Wieder verbunden.','Reconnected.','Wieder verbunden.');
    knSetGameNotice(session.status,'ok',4000);
    render(true);return;
   }
   if(d.type==='KN_PONG'){
    session.lastPongAt=Date.now();session.missedPongs=0;
    const prevRtt=session.rttMs;
    if(Number.isFinite(Number(d.t))&&(d.seq===undefined||d.seq===session.pingInFlightSeq)){
     const rtt=Math.max(0,Date.now()-Number(d.t));
     session.rttMs=rtt;
     session.pingInFlightSeq=-1;
     if(rtt>=1000)window.PartygamesNet?.log?.('ping.slow',{role:'kn-guest',room:knNetRoom(session.roomCode),rttMs:rtt});
     const bucket=v=>v<0?-1:(v>=1000?2:(v>=400?1:0));
     if(g&&(prevRtt<0||bucket(prevRtt)!==bucket(rtt)))knUpdateNetPill();
    }
    if(g&&typeof d.rev==='number'&&Number.isFinite(d.rev)&&d.rev>(session.lastRev??-1)&&!session.pendingAct){
     knSendToHost({type:'KN_SYNC',protocol:KN_PROTOCOL});
    }
    return;
   }
   if(d.type==='KN_ERR'){
    if(joinTimer)clearTimeout(joinTimer);
    knOnline.view='join-list';
    const wSec=Math.max(1,Number(d.retryAfterSec)||15);knOnline.status=d.reason==='pin-locked'?L('Zu viele falsche Zugangscodes. Bitte '+wSec+' Sek. warten.','Too many wrong access codes. Please wait '+wSec+'s.','To vele verkehrte Togangscodes. Bitte '+wSec+' Sek. töven.'):(d.reason==='pin'?L('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.'):String(d.msg||L('Beitritt abgelehnt.','Join rejected.','Bitritt aflehnt.')));
    render();return;
   }
   if(d.type==='KN_LEFT'){
     const leftName=String(d.name||'').slice(0,24)||L('Ein Mitspieler','A player','Een Mitspieler');
     const note=String(d.msg||(leftName+' '+L('hat das Spiel verlassen.','left the game.','hat das Spöl verlaten.'))).slice(0,160);
     if(d.isHost){session.resumeToken='';session.retryDeadline=0;if(session.retryTimer){clearTimeout(session.retryTimer);session.retryTimer=null;}knClearPendingAct();if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}}
     knOnline.leftNotice=note;
     knOnline.status=note;
     knSetGameNotice(note,'warn');
     render(true);
     return;
    }
    if(d.type==='KN_LOBBY'){
    joined=true;if(joinTimer)clearTimeout(joinTimer);
    knOnline.myIdx=Number(d.idx)||1;
    if(typeof d.resumeToken==='string')session.resumeToken=d.resumeToken;
    knOnline.hostName=String(d.hostName||'Host');
    if(KN_VARIANTS.includes(d.knVariant))knVariant=d.knVariant;
    if(MULTI_RULES.includes(d.multiYahtzeeRule))multiYahtzeeRule=d.multiYahtzeeRule;
    if(ENTRY_ORDERS.includes(d.entryOrder))entryOrder=d.entryOrder;
    knOnline.players=Array.isArray(d.players)?d.players:[];
    knOnline.view='guest-wait';
    knOnline.status=L('In der Lobby – warte auf Spielstart durch den Host …','In lobby — waiting for host to start game …','In der Lobby – warte up Spielstart durch den Host …');
    render();return;
   }
   if(d.type==='KN_ROLLING'&&g&&!g.over&&Number(d.turnId)===g.turnId){
     if(g.current!==knOnline.myIdx){
      knTriggerLocalWobble(d.held,true);
     }
     return;
    }
    if(d.type==='KN_STATE'&&d.state){
     const hasRev=typeof d.rev==='number'&&Number.isFinite(d.rev);
     if(hasRev&&d.rev<(session.lastRev??-1))return;
     const isDupRev=hasRev&&d.rev===session.lastRev;
     if(hasRev)session.lastRev=d.rev;
     const pend=session.pendingAct;
     if(pend){
      const ackMatch=(typeof d.ackId==='string'&&d.ackId===pend.id)
       ||(d.state.turnId!==pend.payload.turnId)
       ||(pend.action==='roll'&&d.state.rollsLeft!==pend.payload.expectedRollsLeft)
       ||(pend.action==='extra-chip'&&d.state.extraRollUsed)
       ||(!hasRev&&d.ackId===undefined);
      if(ackMatch){
       const actMs=Date.now()-pend.sentAt;
       if(actMs>=900)window.PartygamesNet?.log?.('kn.act-slow',{role:'kn-guest',room:knNetRoom(session.roomCode),action:pend.action,attempt:pend.attempts,ms:actMs});
       knClearPendingAct();
      }
     }
     if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
     if(Number.isInteger(d.idx)&&d.idx>=1)knOnline.myIdx=d.idx;
     const prevG=g;
     const wasOver=!!prevG?.over;
     const prevTurn=prevG?.turnId;
     const prevHeld=(prevG&&Array.isArray(prevG.held))?prevG.held.slice():null;
     const prevSheets=(prevG&&Array.isArray(prevG.sheets))?prevG.sheets.map(sh=>({...sh})):null;
     const prevCur=prevG?.current;
     joined=true;if(joinTimer)clearTimeout(joinTimer);
     g=d.state;
     g.mode='online';
     if(!g.over)knOnline.leftNotice='';
     if(knOnline.gameNotice&&knOnline.gameNoticeTone==='warn'&&knOnline.gameNotice!==knOnline.leftNotice)knSetGameNotice('','');
     if(wasOver&&!g.over&&window.PartygamesCelebration)window.PartygamesCelebration.stop();
     if(isDupRev){
      render(false);
     }else if(prevTurn===undefined&&g.hasRolled){
      knResetShownTurn();knPrimeHighlightSig(g);
     }else if(prevTurn!==undefined&&prevTurn===g.turnId&&g.hasRolled&&!prevG.extraRollUsed&&g.extraRollUsed&&g.rollsLeft>0){
      knPrimeHighlightSig(g);
     }else if(prevTurn!==undefined&&prevTurn===g.turnId&&g.hasRolled&&prevG.rollsLeft!==g.rollsLeft&&!wasOver){
      knTriggerLand(prevHeld);
     }else if(prevSheets&&prevCur!==undefined&&prevTurn!==g.turnId&&!wasOver&&g.sheets?.[prevCur]){
      const oldS=prevSheets[prevCur],newS=g.sheets[prevCur];
      const oldTot=sheetTotals(oldS),newTot=sheetTotals(newS);
      const scoredCat=ALL_CATS.find(c=>oldS[c]===null&&newS[c]!==null)||'';
      const crossedUpper=oldTot.bonus===0&&newTot.bonus>0;
      const gotYBonus=newTot.yBonus>oldTot.yBonus;
      if(scoredCat||crossedUpper||gotYBonus){
       const isOppPick=prevCur!==knOnline.myIdx;
       if(!isOppPick){
        if(scoredCat&&newS[scoredCat]>0)knSpawnFloatPts(knCaptureCellRect('[data-kn-cell="'+prevCur+':'+scoredCat+'"]'),'+'+newS[scoredCat],false,0);
        if(crossedUpper)knSpawnFloatPts(knCaptureCellRect('[data-kn-bonus-cell="'+prevCur+'"]'),'+'+newTot.bonus+' '+L('Bonus','Bonus','Bonus'),true,(scoredCat&&newS[scoredCat]>0)?180:0);
        else if(gotYBonus)knSpawnFloatPts(knCaptureCellRect('[data-kn-ybonus-cell="'+prevCur+'"]'),'+'+(newTot.yBonus-oldTot.yBonus)+' '+L('Bonus','Bonus','Bonus'),true,(scoredCat&&newS[scoredCat]>0)?180:0);
       }
       knMarkScored(prevCur,scoredCat,crossedUpper,gotYBonus);
       if(crossedUpper){
        knShowFxBanner({tier:'kniffel',icon:'🎉',title:L('Oberer Bonus! +'+newTot.bonus,'Upper Bonus! +'+newTot.bonus,'Baven-Bonus! +'+newTot.bonus),sub:pName(prevCur),sfx:'bonus',noGlow:true,isOpponent:isOppPick,noSfx:isOppPick,durationMs:isOppPick?1550:1900});
       }else if(gotYBonus){
        if(!isOppPick)knPlaySfx('bonus');
       }else if(scoredCat&&!isOppPick){
        knPlaySfx(newS[scoredCat]>0?'pick':'scratch');
       }
      }
      if(!g.hasRolled){knResetShownTurn();knLastHighlightSig='';}
     }else if(wasOver&&!g.over){
      knClearFx();knResetShownTurn();knLastHighlightSig='';
     }
     render(wasOver||prevTurn!==g.turnId);
    }
  });
  const lost=()=>{
   if(knOnline!==session||session.peer!==p||conn.intentionalClose)return;
   if(session.resumeToken){knRetryGuest(session);return;}
   knClearPendingAct();
   if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
   knOnline.status=L('Verbindung zum Host getrennt.','Connection to host lost.','Verbindung zum Host getrennt.');
   if(g)knSetGameNotice(knOnline.status,'warn');
   render();
  };
  conn.on('close',lost);conn.on('error',lost);
 });
 p.on('error',err=>{
  if(!knOnline||knOnline.peer!==p)return;
  if(joinTimer)clearTimeout(joinTimer);
  if(session.resumeToken){knRetryGuest(session);return;}
  knClearPendingAct();
  if(rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}
  knOnline.status=err?.type==='peer-unavailable'
   ?L('Raum ist nicht geöffnet. Host muss zuerst „Lobby erstellen“ wählen.','Room is not open. Host must select “Create lobby” first.','Ruum is nich upmaakt. Host muss zuerst „Lobby erstellen“ wählen.')
   :L('Verbindung zum Raum fehlgeschlagen.','Failed to connect to room.','Verbindung zum Ruum fehlgeschlagen.');
  if(g)knSetGameNotice(knOnline.status,'warn');
  render();
 });
}
function knStartOnlineHostGame(){
 if(!knOnline||!knOnline.isHost)return;
 if(knOnline.players.some(p=>p.offline))return;
 if(knOnline.players.length<2){
  knOnline.status=L('Mindestens 2 Spieler werden für Online mit Freunden benötigt.','At least 2 players are required for Online with friends.','Mindestens 2 Speler warrt för Online mit Freunden benötigt.');
  render();return;
 }
 const playerNames=knOnline.players.slice(0,8).map((p,i)=>p.name||('Spieler '+(i+1)));
 const aiNone=playerNames.map(()=>false);
 knOnline.status='';knOnline.leftNotice='';knOnline.processedActs?.clear();knClearHostVisualRoll();knSetGameNotice('','');
 g=createGame(playerNames,'digital',aiNone);
 g.mode='online';
 knBroadcastState();
 render(true);
}
setInterval(()=>{
 if(!knOnline||app.hidden||document.hidden)return;
 if(knOnline.isHost){
  for(const c of knOnline.conns){
   if(c&&c.open){try{c.send({type:'KN_PING',protocol:KN_PROTOCOL});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_PING');}}
  }
 }else if(knOnline.conns[0]?.open){
  const s=knOnline;
  const lastAck=Math.max(s.lastPongAt||0,s.lastRxAt||0);
  if(s.pingInFlightSeq>=0&&lastAck>0&&(Date.now()-lastAck)>=15000&&!s.retryTimer&&s.resumeToken){
   s.missedPongs=(s.missedPongs||0)+1;
   if(s.missedPongs>=2){
    window.PartygamesNet?.log?.('ping.timeout',{role:'kn-guest',room:knNetRoom(s.roomCode),ms:Date.now()-s.lastRxAt,streak:s.missedPongs});
    knRetryGuest(s,true);
    return;
   }
  }
  const seq=++s.pingSeq;
  s.pingSentAt=Date.now();
  s.pingInFlightSeq=seq;
  try{s.conns[0].send({type:'KN_PING',protocol:KN_PROTOCOL,t:s.pingSentAt,seq});}catch(err){window.PartygamesNet?.logSendError?.('kn',err,'KN_PING');}
 }
},8000);
window.knOnlineSnapshot=()=>knOnline?{view:knOnline.view,isHost:knOnline.isHost,myIdx:knOnline.myIdx,roomCode:knOnline.roomCode,registered:!!knOnline.peer?.open,playersCount:knOnline.players.length,scanning:knOnline.scanning,probeState:knOnline.probeState,inGame:!!g,status:knOnline.status}:null;
function knOpenPinOverlay(opts){
 if(!knOnline)return;
 knOnline.pinModal=opts;
 knOnline.pinModalError='';
 render();
 setTimeout(()=>{
  const inp=document.getElementById('kn-join-pin-modal');
  if(inp){inp.focus();try{inp.setSelectionRange(0,inp.value.length);}catch(_){}}
 },30);
}
async function knCopyOnlineCode(fromHostRoom=false){
 const pinInput=document.getElementById('kn-pin-input');
 let pin=fromHostRoom?String(knOnline?.pin||''):String(pinInput?.value||knOnline?.pin||'').trim();
 if(!fromHostRoom&&!pin){pin='1111';if(pinInput)pinInput.value=pin;if(knOnline)knOnline.pin=pin;}
 if(!/^\d{4}$/.test(pin)){
  if(knOnline){knOnline.status=L('Der Zugangscode muss aus 4 Ziffern bestehen.','The access code must be 4 digits.','Der Togangscode muss ut 4 Ziffern bestehen.');render();}
  return;
 }
 const hostName=knRequireOnlineName();
 if(!hostName)return;
 const roomLabel=fromHostRoom&&knOnline?.roomCode?(L('Raum ','Room ','Ruum ')+(Number(knOnline.roomCode)-999)):L('Raum 1–4','Room 1–4','Ruum 1–4');
 const activeVar=g?g.knVariant:knVariant;
 const varTitle=activeVar==='extreme'?L('Kniffel Extreme','Yahtzee Extreme','Kniffel Extreme'):(activeVar==='pro'?L('Kniffel Pro','Yahtzee Pro','Kniffel Pro'):L('Kniffeln','Yahtzee','Kniffeln'));
 const text=varTitle+' · '+hostName+' · '+roomLabel+' · '+L('Zugangscode ','Access code ','Togangscode ')+pin+'\n'+window.PartygamesNet.APP_URL+'\n'+L('Code in der Lobby eingeben und beitreten.','Enter the code in the lobby and join.','Code in der Lobby eingeben un beitreten.');
 const res=await window.PartygamesNet.shareOrCopy('Partygames – '+varTitle,text);
 if(res==='aborted')return;
 if(knOnline){
  knOnline.status=res==='shared'
   ?L('Einladung geteilt ✓','Invitation shared ✓','Inladung deelt ✓')
   :(res==='copied'?L('Zugangscode & Einladung in Zwischenablage kopiert ✓','Access code & invite copied to clipboard ✓','Togangscode & Einladung in Zwischenablage kopiert ✓'):text);
  render();
 }
}
function renderOnlineSetup(){
 const o=knOnline;
 const nameVal=esc(o.onlineName||knDefaultOnlineName());
 const pinVal=esc(o.pin||'1111');
 let body='';
 if(o.view==='host-wait'){
  body='<div class="kn-online-box">'
   +'<p class="kn-note">'+esc(L('Raum ','Room ','Ruum '))+'<strong>'+(o.roomCode?(Number(o.roomCode)-999):'…')+'</strong> · '+esc(L('Zugangscode','Access code','Togangscode'))+'</p>'
   +'<div class="kn-code-box">'+esc(o.pin)+'</div>'
   +'<button type="button" class="pg-share-btn" data-kn="online-copy-host" style="width:100%;margin-top:4px"><svg aria-hidden="true"><use href="#fa-share"></use></svg><span>'+esc(L('Code teilen & einladen','Share code & invite','Code delen & inladen'))+'</span></button>'
   +'<p class="kn-note">'+esc((knVariant==='extreme'?L('Kniffel Extreme','Yahtzee Extreme','Kniffel Extreme'):knVariant==='pro'?L('Kniffel Pro','Yahtzee Pro','Kniffel Pro'):L('Kniffel','Yahtzee','Kniffel'))+' · '+(entryOrder==='top-down'?L('Von oben nach unten','Top to bottom','Van baven na ünnen'):L('Freie Wahl','Free choice','Freie Wahl'))+' · '+(multiYahtzeeRule==='none'?L('Ohne Zusatzbonus','No extra bonus','Ahn Zusatzbonus'):multiYahtzeeRule==='joker-100'?L('Joker','Joker','Joker'):multiYahtzeeRule==='bonus-50-free'?L('Freies Feld (Max.)','Open box (max)','Freies Feld (Max.)'):L('Feld streichen (0)','Scratch box (0)','Feld strieken (0)')))+'</p>'
   +knRenderStyleButtonHtml()
   +'<p class="kn-note">'+esc(L('Spieler in der Lobby: ','Players in lobby: ','Speler in der Lobby: '))+o.players.length+'/8</p>'
   +'<ul style="padding-left:18px;margin:8px 0">'+o.players.map((p,i)=>'<li><span style="color:'+knPal(i).color+';font-weight:800">'+esc(p.name)+'</span>'+(i===0?' ('+esc(L('Host','Host','Host'))+')':'')+'</li>').join('')+'</ul>'
   +'<button type="button" data-kn="online-start" class="kn-primary" style="width:100%;margin-top:8px" '+(o.players.length<2?'disabled':'')+'>'+esc(L('Spiel jetzt starten','Start game now','Spöl jetzt starten'))+'</button>'
   +'<button type="button" data-kn="online-leave" style="width:100%;margin-top:8px">'+esc(L('Raum verlassen','Leave room','Ruum verlaten'))+'</button>'
   +'</div>';
 }else if(o.view==='guest-wait'){
  body='<div class="kn-online-box">'
   +'<p><strong>'+esc(L('Raum ','Room ','Ruum '))+(Number(o.roomCode)-999)+'</strong> · '+esc(L('Host: ','Host: ','Host: '))+esc(o.hostName||'')+' · '+esc(knVariant==='extreme'?L('Kniffel Extreme','Yahtzee Extreme','Kniffel Extreme'):(knVariant==='pro'?L('Kniffel Pro','Yahtzee Pro','Kniffel Pro'):L('Kniffel','Yahtzee','Kniffel')))+'</p>'
   +'<p class="kn-note">'+esc((entryOrder==='top-down'?L('Von oben nach unten','Top to bottom','Van baven na ünnen'):L('Freie Wahl','Free choice','Freie Wahl'))+' · '+(multiYahtzeeRule==='none'?L('Ohne Zusatzbonus','No extra bonus','Ahn Zusatzbonus'):multiYahtzeeRule==='joker-100'?L('Joker','Joker','Joker'):multiYahtzeeRule==='bonus-50-free'?L('Freies Feld (Max.)','Open box (max)','Freies Feld (Max.)'):L('Feld streichen (0)','Scratch box (0)','Feld strieken (0)')))+'</p>'
   +knRenderStyleButtonHtml()
   +'<ul style="padding-left:18px;margin:8px 0">'+o.players.map((p,i)=>'<li><span style="color:'+knPal(i).color+';font-weight:800">'+esc(p.name)+'</span></li>').join('')+'</ul>'
   +'<button type="button" data-kn="online-leave" style="width:100%;margin-top:8px">'+esc(L('Raum verlassen','Leave room','Ruum verlaten'))+'</button>'
   +'</div>';
 }else{
  let joinPanel='';
  if(o.joinExpanded||o.view==='join-list'){
   const rows=KN_ROOM_SLOTS.map(slot=>{
    const num=Number(slot)-999;
    const info=o.knownRooms[slot];
    const st=o.probeState[slot]||'idle';
    const disabled=!info||info.started||info.count>=8;
    const desc=!info?(o.scanning?L('Wird geprüft …','Checking …','Wird geprüft …'):L('Kein aktiver Raum gefunden','No active room found','Keen aktiver Ruum gefunden')):(info.started?L('Partie läuft','Game in progress','Partie läuft'):info.count+'/8 '+L('Spieler · Beitreten','players · Join','Speler · Beitreten'));
    return '<button type="button" class="kn-room-btn" data-kn="online-pick-room" data-kn-room="'+slot+'" '+(disabled?'disabled':'')+'>'
     +'<div style="display:flex;justify-content:space-between;gap:8px"><strong>'+esc(L('Raum ','Room ','Ruum ')+num)+'</strong><span class="kn-note">'+esc(info?info.hostName:st)+'</span></div>'
     +'<div class="kn-note">'+esc(desc)+'</div>'
     +'</button>';
   }).join('');
   joinPanel='<div class="kn-online-box" style="margin-top:10px">'
    +'<div class="pg-rooms-bar">'
    +'<strong>'+esc(L('Räume (1–4)','Rooms (1–4)','Rüüm (1–4)'))+'</strong>'
    +'<div class="pg-rooms-bar-actions">'
    +'<button type="button" data-kn="online-open-manual-modal" class="kn-primary" style="width:auto;margin:0;min-height:38px;padding:6px 10px">'+esc(L('Code eingeben','Enter code','Code eingeben'))+'</button>'
    +'<button type="button" data-kn="online-scan" style="width:auto;margin:0;min-height:38px;padding:6px 10px">'+esc(L('Aktualisieren','Refresh','Aktualisieren'))+'</button>'
    +'</div></div>'
    +'<div class="kn-room-list">'+rows+'</div>'
    +'</div>';
  }
  let pinModalHtml='';
  if(o.pinModal){
   const isManual=o.pinModal.mode==='manual';
   const roomNum=isManual?(o.pinModal.roomNum||1):(Number(o.pinModal.slot)-999);
   pinModalHtml='<div class="kn-fixed-modal" role="dialog" aria-modal="true" aria-labelledby="kn-pin-modal-title">'
    +'<div class="kn-fixed-modal-card">'
    +'<h3 id="kn-pin-modal-title">'+esc(L('Zugangscode','Access code','Togangscode'))+'</h3>'
    +'<p class="kn-note">'+esc(isManual?L('Raumnummer (1–4) und 4-stelligen Zugangscode eingeben:','Enter room number (1–4) and 4-digit access code:','Raumnummer (1–4) un 4-stelligen Togangscode eingeben:'):L('4-stelligen Zugangscode für Raum ','Enter 4-digit access code for room ','4-stelligen Togangscode för Ruum ')+roomNum+L(' eingeben:',' :',' eingeben:'))+'</p>'
    +(isManual?'<label for="kn-join-room-modal">'+esc(L('Raumnummer (1–4)','Room number (1–4)','Raumnummer (1–4)'))+'</label><input id="kn-join-room-modal" type="number" min="1" max="4" value="'+roomNum+'" style="margin-bottom:8px">':'')
    +'<label for="kn-join-pin-modal">'+esc(L('Zugangscode (4 Ziffern)','Access code (4 digits)','Togangscode (4 Ziffern)'))+'</label>'
    +'<input id="kn-join-pin-modal" type="text" inputmode="numeric" maxlength="4" value="" placeholder="0000" style="text-align:center;font-family:ui-monospace,monospace;font-size:22px;letter-spacing:.18em">'
    +(o.pinModalError?'<p id="kn-pin-error" role="alert" style="color:#fecaca">'+esc(o.pinModalError)+'</p>':'')
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
    +'<button type="button" data-kn="online-confirm-pin" class="kn-primary">'+esc(L('Beitreten','Join','Beitreten'))+'</button>'
    +'<button type="button" data-kn="online-cancel-pin">'+esc(L('Abbrechen','Cancel','Afbreken'))+'</button>'
    +'</div></div></div>';
  }
  body=knRenderStyleButtonHtml()
   +'<div class="kn-online-box" style="margin-top:8px">'
   +'<div class="kn-setup-grid">'
   +'<div><label for="kn-multi-rule-online">'+esc(L('Mehrere Kniffel','Multiple Yahtzees','Mehrere Kniffel'))+'</label><select id="kn-multi-rule-online" data-kn-setting="multi-rule">'
   +'<option value="scratch-100"'+(multiYahtzeeRule==='scratch-100'?' selected':'')+'>'+esc(knVariant==='pro'?L('+50 Pkt. & Feld streichen (0) · 2× Extrem: +100','+50 pts & scratch (0) · 2× Extreme: +100','+50 Pkt. & Feld strieken (0) · 2× Extrem: +100'):knVariant==='extreme'?L('Nur 2× Extrem (+100) · kein 5er-Bonus','2× Extreme only (+100) · no 5× bonus','Bloots 2× Extrem (+100) · keen 5er-Bonus'):L('+100 Pkt. & Feld streichen (0)','+100 pts & scratch box (0)','+100 Pkt. & Feld strieken (0)'))+'</option>'
   +'<option value="joker-100"'+(multiYahtzeeRule==='joker-100'?' selected':'')+'>'+esc(knVariant==='pro'?L('Joker + 50 Pkt. · 2× Extrem: +100','Joker + 50 pts · 2× Extreme: +100','Joker + 50 Pkt. · 2× Extrem: +100'):knVariant==='extreme'?L('Joker · nur 2× Extrem (+100)','Joker · 2× Extreme only (+100)','Joker · bloots 2× Extrem (+100)'):L('Joker + 100 Pkt.','Joker + 100 pts','Joker + 100 Pkt.'))+'</option>'
   +'<option value="bonus-50-free"'+(multiYahtzeeRule==='bonus-50-free'?' selected':'')+'>'+esc(knVariant==='extreme'?L('2× Extrem: +100 & freies Feld (Max.)','2× Extreme: +100 & any open box (max)','2× Extrem: +100 & freies Feld (Max.)'):L('+50 Pkt. & freies Feld (Höchstpunktzahl)','+50 pts & any open box (max score)','+50 Pkt. & freies Feld (Höchstpunktzahl)'))+'</option>'
   +'<option value="none"'+(multiYahtzeeRule==='none'?' selected':'')+'>'+esc(L('Ohne Zusatzbonus / Joker','No extra bonus / joker','Ohne Zusatzbonus / Joker'))+'</option>'
   +'</select></div>'
   +'<div><label for="kn-entry-order-online">'+esc(L('Eintragereihenfolge','Entry order','Eintragereihenfolge'))+'</label><select id="kn-entry-order-online" data-kn-setting="entry-order">'
   +'<option value="free"'+(entryOrder==='free'?' selected':'')+'>'+esc(L('Freie Wahl','Free choice','Freie Wahl'))+'</option>'
   +'<option value="top-down"'+(entryOrder==='top-down'?' selected':'')+'>'+esc(L('Von oben nach unten','Top to bottom','Van baven na ünnen'))+'</option>'
   +'</select></div></div>'
   +'<div style="margin-top:8px"><label for="kn-variant-online">'+esc(L('Variante','Variant','Variante'))+'</label>'+'<select id="kn-variant-online" data-kn-setting="variant">'+'<option value="classic"'+(knVariant==='classic'?' selected':'')+'>'+esc(L('Kniffel','Yahtzee','Kniffel'))+'</option>'+'<option value="pro"'+(knVariant==='pro'?' selected':'')+'>'+esc(L('Kniffel Pro','Yahtzee Pro','Kniffel Pro'))+'</option>'+'<option value="extreme"'+(knVariant==='extreme'?' selected':'')+'>'+esc(L('Kniffel Extreme','Yahtzee Extreme','Kniffel Extreme'))+'</option>'+'</select></div>'
   +(()=>{const ns=window.PartygamesNet?.getConnectionStatus?.();const turnOk=!!(ns?.turnConfigured||ns?.turnEndpointConfigured);const subTxt=turnOk?L('Nutzt durchgehend das Relay gegen Funkzellen-Hänger.','Stays on the relay to avoid mobile cell-handover stalls.','Blifft op’t Relay gegen Funkzellen-Hänger.'):L('Kein TURN-Server aktiv – Verbindung nutzt Direktweg.','No TURN server active — connection uses direct path.','Keen TURN-Server aktiv – Verbinnen löppt direkt.');return '<label class="kn-relay-row" for="kn-prefer-relay"><input id="kn-prefer-relay" type="checkbox" data-kn-setting="prefer-relay"'+(knPreferRelay?' checked':'')+(turnOk?'':' disabled')+'><span><strong>'+esc(L('TURN-Relay bevorzugen (Mobilfunk / Zug)','Prefer TURN relay (mobile / train)','TURN-Relay vörtrecken (Mobilfunk / Toog)'))+'</strong><span class="kn-relay-sub">'+esc(subTxt)+'</span></span></label>';})()
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'
   +'<button type="button" data-kn="online-create" class="kn-primary pg-lobby-action-btn"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-circle-plus"></use></svg><span>'+esc(L('Lobby Erstellen','Create lobby','Lobby Erstellen'))+'</span></span><span class="pg-lobby-action-sub">'+esc(L('Du wirst Host','You become host','Du wirst Host'))+'</span></button>'
   +'<button type="button" data-kn="online-join-menu" class="pg-lobby-action-btn"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-right-to-bracket"></use></svg><span>'+esc(L('Lobby beitreten','Join lobby','Lobby beitreten'))+'</span></span><span class="pg-lobby-action-sub">'+esc(L('Raum1 bis Raum4 anzeigen','Show Room1 to Room4','Raum1 bis Raum4 anzeigen'))+'</span></button>'
   +'</div>'
   +joinPanel
   +pinModalHtml
   +'</div>';
 }
 out.innerHTML='<p class="kn-note">'+esc(L('Online mit Freunden · 2–8 Spieler · Eigene Geräte','Online with friends · 2–8 players · Own devices','Online mit Freunden · 2–8 Speler · Eigene Geräte'))+'</p>'
  +'<div class="kn-box"><div class="pg-setup-head-row"><h2>'+esc(L('Online mit Freunden','Online with friends','Online mit Freunden'))+'</h2></div>'
  +(o.status?'<p role="status" aria-live="polite" style="text-align:center;font-size:12.5px;font-weight:700;color:#bee4cc;margin:2px 0 8px">'+esc(o.status)+'</p>':'')
  +'<label for="kn-online-name">'+esc(L('Dein Name','Your name','Dien Name'))+'</label>'
  +'<input id="kn-online-name" type="text" maxlength="24" value="'+nameVal+'" autocomplete="off" spellcheck="false">'
  +'<div class="online-pin-diag-row">'
  +'<div class="online-pin-field-wrap">'
  +'<label for="kn-pin-input">'+esc(L('Zugangscode (4 Ziffern)','Access code (4 digits)','Togangscode (4 Ziffern)'))+'</label>'
  +'<input id="kn-pin-input" class="online-pin-input" type="text" inputmode="numeric" maxlength="4" value="'+pinVal+'" placeholder="1111" autocomplete="off">'
  +'</div>'
  +'<button type="button" data-kn="online-diag" class="online-inline-diag-btn">'+esc(L('Netzwerkdiagnose','Network diagnostics','Nettwarkdiagnose'))+'</button>'
  +'</div>'
  +(o.view==='lobby'?'<button type="button" class="pg-share-btn" data-kn="online-copy-code" style="width:100%;margin-top:8px"><svg aria-hidden="true"><use href="#fa-share"></use></svg><span>'+esc(L('Code teilen & einladen','Share code & invite','Code delen & inladen'))+'</span></button>':'')
  +body
  +'</div>';
}
function render(focus=false){
 knCloseCatTip();
 const activeVar=g?g.knVariant:knVariant;
 const baseTitle=L('Kniffeln','Yahtzee','Kniffeln');
 const varSuffix=activeVar==='pro'?' <span class="kn-title-pro">Pro</span>':(activeVar==='extreme'?' <span class="kn-title-extreme">Extreme</span>':'');
 document.getElementById('kn-title').innerHTML=esc(baseTitle)+varSuffix;
 app.setAttribute('aria-label',baseTitle+(activeVar==='pro'?' Pro':(activeVar==='extreme'?' Extreme':'')));
 const diagBtn=document.getElementById('kn-net-diag-button');
 if(diagBtn){diagBtn.hidden=true;diagBtn.textContent=L('Netzwerkdiagnose','Network diagnostics','Nettwarkdiagnose');}
 document.getElementById('kn-rules-button').textContent=L('Spielregeln','Rules','Spölregeln');
 document.getElementById('kn-exit').textContent=L('Zum Menü','Main menu','To’n Menü');
 app.dataset.navPage=g?'play':'setup';app.dataset.knVariant=knVariant;

 if(!g){
  if(gameMode==='online'){const ae=document.activeElement;if(!focus&&ae&&out.contains(ae)&&(ae.id==='kn-online-name'||ae.id==='kn-pin-input'||ae.id==='kn-join-pin-modal'||ae.id==='kn-join-room-modal'))return;renderOnlineSetup();if(focus){app.scrollTop=0;out.focus({preventScroll:true});}window.CollectionNav?.sync();return;}
  out.innerHTML='<p class="kn-note">'+esc(L('Offline · 1–8 Spieler · Digital oder mit echten Würfeln','Offline · 1–8 players · Digital or with physical dice','Offline · 1–8 Speler · Digital oder mit echten Wörpeln'))+'</p>'
  +'<div class="kn-box"><div class="pg-setup-head-row"><h2>'+esc(L('Auf einem Gerät spielen','Play on one device','Up een Gerät spölen'))+'</h2></div>'
  +'<div class="kn-setup-grid">'
  +'<div><label for="kn-count">'+esc(L('Spieleranzahl','Players','Spieleranzahl'))+'</label><select id="kn-count">'
  +Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'"'+(count===i+1?' selected':'')+'>'+(i+1)+'</option>').join('')
  +'</select></div>'
  +'<div><label for="kn-multi-rule">'+esc(L('Mehrere Kniffel','Multiple Yahtzees','Mehrere Kniffel'))+'</label><select id="kn-multi-rule" data-kn-setting="multi-rule">'
  +'<option value="scratch-100"'+(multiYahtzeeRule==='scratch-100'?' selected':'')+'>'+esc(knVariant==='pro'?L('+50 Pkt. & Feld streichen (0) · 2× Extrem: +100','+50 pts & scratch (0) · 2× Extreme: +100','+50 Pkt. & Feld strieken (0) · 2× Extrem: +100'):knVariant==='extreme'?L('Nur 2× Extrem (+100) · kein 5er-Bonus','2× Extreme only (+100) · no 5× bonus','Bloots 2× Extrem (+100) · keen 5er-Bonus'):L('+100 Pkt. & Feld streichen (0)','+100 pts & scratch box (0)','+100 Pkt. & Feld strieken (0)'))+'</option>'
  +'<option value="joker-100"'+(multiYahtzeeRule==='joker-100'?' selected':'')+'>'+esc(knVariant==='pro'?L('Joker + 50 Pkt. · 2× Extrem: +100','Joker + 50 pts · 2× Extreme: +100','Joker + 50 Pkt. · 2× Extrem: +100'):knVariant==='extreme'?L('Joker · nur 2× Extrem (+100)','Joker · 2× Extreme only (+100)','Joker · bloots 2× Extrem (+100)'):L('Joker + 100 Pkt.','Joker + 100 pts','Joker + 100 Pkt.'))+'</option>'
  +'<option value="bonus-50-free"'+(multiYahtzeeRule==='bonus-50-free'?' selected':'')+'>'+esc(knVariant==='extreme'?L('2× Extrem: +100 & freies Feld (Max.)','2× Extreme: +100 & any open box (max)','2× Extrem: +100 & freies Feld (Max.)'):L('+50 Pkt. & freies Feld (Höchstpunktzahl)','+50 pts & any open box (max score)','+50 Pkt. & freies Feld (Höchstpunktzahl)'))+'</option>'
  +'<option value="none"'+(multiYahtzeeRule==='none'?' selected':'')+'>'+esc(L('Ohne Zusatzbonus / Joker','No extra bonus / joker','Ohne Zusatzbonus / Joker'))+'</option>'
  +'</select></div></div>'
  +'<div class="kn-setup-grid" style="margin-top:8px">'
  +'<div><label for="kn-entry-order">'+esc(L('Eintragereihenfolge','Entry order','Eintragereihenfolge'))+'</label><select id="kn-entry-order" data-kn-setting="entry-order">'
  +'<option value="free"'+(entryOrder==='free'?' selected':'')+'>'+esc(L('Freie Wahl','Free choice','Freie Wahl'))+'</option>'
  +'<option value="top-down"'+(entryOrder==='top-down'?' selected':'')+'>'+esc(L('Von oben nach unten','Top to bottom','Van baven na ünnen'))+'</option>'
  +'</select></div>'
  +'<div><label for="kn-variant">'+esc(L('Variante','Variant','Variante'))+'</label><select id="kn-variant" data-kn-setting="variant"><option value="classic"'+(knVariant==='classic'?' selected':'')+'>'+esc(L('Kniffel','Yahtzee','Kniffel'))+'</option><option value="pro"'+(knVariant==='pro'?' selected':'')+'>'+esc(L('Kniffel Pro','Yahtzee Pro','Kniffel Pro'))+'</option><option value="extreme"'+(knVariant==='extreme'?' selected':'')+'>'+esc(L('Kniffel Extreme','Yahtzee Extreme','Kniffel Extreme'))+'</option></select></div></div>'
  +'<p class="kn-note">'+esc(entryOrder==='top-down'?L('Reihenfolge: streng von oben nach unten.','Order: strictly top to bottom.','Reihenfolge: streng van baven na ünnen.'):L('Reihenfolge: freie Wahl.','Order: free choice.','Reihenfolge: freie Wahl.'))+' · '+esc(knVariant==='extreme'?L('Variante: Kniffel Extreme (5× W6 + 1× W10 [0–9]).','Variant: Yahtzee Extreme (5× d6 + 1× d10 [0–9]).','Variante: Kniffel Extreme (5× W6 + 1× W10 [0–9]).'):knVariant==='pro'?L('Variante: Kniffel Pro (6× W6).','Variant: Yahtzee Pro (6× d6).','Variante: Kniffel Pro (6× W6).'):L('Variante: Kniffel.','Variant: Yahtzee.','Variante: Kniffel.'))+'</p>'
  +'<p class="kn-note">'+esc(multiYahtzeeRule==='scratch-100'?(knVariant==='pro'?L('Mehrere Kniffel: +50 Pkt. & freies Feld streichen (0) · 2× 6er (Extrem): +100 Pkt.','Extra Yahtzees: +50 pts & scratch open box (0) · 2× 6-of-a-kind: +100 pts.','Mehrere Kniffel: +50 Pkt. & freies Feld strieken (0) · 2× 6er (Extrem): +100 Pkt.'):knVariant==='extreme'?L('Mehrere Kniffel: 5er ohne Bonus · 2× 6er (Extrem): +100 Pkt.','Extra Yahtzees: no 5-of-a-kind bonus · 2× 6-of-a-kind: +100 pts.','Mehrere Kniffel: 5er ahn Bonus · 2× 6er (Extrem): +100 Pkt.'):L('Mehrere Kniffel: +100 Pkt. & freies Feld streichen (0).','Extra Yahtzees: +100 pts & scratch open box (0).','Mehrere Kniffel: +100 Pkt. & freies Feld strieken (0).')):multiYahtzeeRule==='joker-100'?(knVariant==='pro'?L('Mehrere Kniffel: +50 Pkt. & Joker-Regel · 2× 6er (Extrem): +100 Pkt.','Extra Yahtzees: +50 pts & Joker rule · 2× 6-of-a-kind: +100 pts.','Mehrere Kniffel: +50 Pkt. & Joker-Regel · 2× 6er (Extrem): +100 Pkt.'):knVariant==='extreme'?L('Mehrere Kniffel: Joker-Regel nur bei 2× 6er (Extrem: +100 Pkt.) · 5er ohne Bonus.','Extra Yahtzees: Joker rule for 2× 6-of-a-kind only (+100 pts) · no 5-of-a-kind bonus.','Mehrere Kniffel: Joker-Regel bloots bi 2× 6er (Extrem: +100 Pkt.) · 5er ahn Bonus.'):L('Mehrere Kniffel: +100 Pkt. & Joker-Regel.','Extra Yahtzees: +100 pts & Joker rule.','Mehrere Kniffel: +100 Pkt. & Joker-Regel.')):multiYahtzeeRule==='bonus-50-free'?(knVariant==='extreme'?L('Mehrere Kniffel: 5er ohne Bonus · 2× 6er (Extrem): +100 Pkt. & freies Feld (Max.).','Extra Yahtzees: no 5-of-a-kind bonus · 2× 6-of-a-kind: +100 pts & any open box (max).','Mehrere Kniffel: 5er ahn Bonus · 2× 6er (Extrem): +100 Pkt. & freies Feld (Max.).'):L('Mehrere Kniffel: +50 Pkt. & freies Feld mit Höchstpunktzahl.','Extra Yahtzees: +50 pts & any open box at max score.','Mehrere Kniffel: +50 Pkt. & freies Feld mit Höchstpunktzahl.')):L('Mehrere Kniffel: kein Zusatzbonus.','Extra Yahtzees: no extra bonus.','Mehrere Kniffel: keen Zusatzbonus.'))+'</p>'
  +knRenderStyleButtonHtml()
  +'<h3 style="margin:14px 0 6px;font-size:15px;color:#fcd34d">'+esc(L('Spielernamen & Farben','Player names & colors','Spielernamen & Farben'))+'</h3>'
  +'<div class="kn-name-grid">'+(()=>{const minAct=count>=2?2:1,activeCount=window.pgCountActive(activeFlags,count),minLock=window.pgMinActiveTitle(minAct);return names.slice(0,count).map((_,i)=>{const pal=knPal(i);const isAct=activeFlags[i]!==false;const lockPause=isAct&&activeCount<=minAct;const isDig=gameMode==='digital';const isAiRow=isDig&&i>0&&aiTypes[i]!=='human';const blkSlot0=isDig&&i===0&&count>1&&aiTypes[1]!=='human';const posTitle=blkSlot0?L('Platz 1 muss ein Mensch bleiben','Slot 1 must remain human','Platz 1 mutt en Minsch blieven'):L('Position ändern','Change position','Positschoon ännern');const posOpts=Array.from({length:count},(_,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+((isAiRow&&k===0)?' disabled':'')+'>'+(k+1)+'.</option>').join('');const rowHtml='<span class="kn-swatch" style="background:'+pal.color+'"></span>'+'<select class="pg-roster-pos" data-kn-pos="'+i+'" data-no-translate'+(blkSlot0?' disabled':'')+' title="'+esc(posTitle)+'" aria-label="'+esc(blkSlot0?posTitle:(L('Position von Spieler ','Position of player ','Positschoon vun Speler ')+(i+1)))+'">'+posOpts+'</select>'+'<input id="kn-name-'+i+'" data-kn-name="'+i+'" value="'+esc(pName(i))+'" size="1" maxlength="24" autocomplete="off" spellcheck="false" aria-label="'+esc(L('Spieler ','Player ','Speler ')+(i+1))+'">'+'<button type="button" class="pg-roster-toggle'+(isAct?'':' is-inactive')+'" data-kn-toggle="'+i+'" aria-pressed="'+isAct+'"'+(lockPause?' disabled title="'+esc(minLock)+'" aria-label="'+esc(minLock)+'"':'')+'>'+(isAct?L('Aktiv','Active','Aktiv'):L('Pause','Paused','Pause'))+'</button>';const aiSel=isDig?'<select id="kn-type-'+i+'" class="kn-player-type pg-roster-sub" data-kn-type="'+i+'" aria-label="'+esc(L('Spielertyp von Spieler ','Player type of player ','Spielertyp van Speler ')+(i+1))+'"'+(i===0?' disabled':'')+'><option value="human"'+(i===0||aiTypes[i]==='human'||!aiTypes[i]?' selected':'')+'>'+esc(L('Mensch','Human','Mensch'))+'</option><option value="normal"'+(i>0&&aiTypes[i]==='normal'?' selected':'')+'>'+esc(L('KI (normal)','AI (normal)','KI (normal)'))+'</option><option value="strong"'+(i>0&&(aiTypes[i]==='strong'||aiTypes[i]===true)?' selected':'')+'>'+esc(L('KI (stark)','AI (strong)','KI (stark)'))+'</option></select>':'';return isDig?'<div class="kn-player-setup pg-roster-has-sub'+(isAct?'':' pg-player-inactive')+'" style="--p-color:'+pal.color+'"><div class="pg-roster-row">'+rowHtml+'</div>'+aiSel+'</div>':'<div class="kn-player-setup'+(isAct?'':' pg-player-inactive')+'" style="--p-color:'+pal.color+'">'+rowHtml+'</div>';}).join('');})()+'</div>'
  +'<p id="kn-error" role="alert"></p>'
  +'<button type="button" data-kn="start" class="kn-primary" style="width:100%;margin-top:10px">'+esc(L('Spiel starten','Start game','Spöl starten'))+'</button>'
  +'<div style="margin-top:12px;padding-top:12px;border-top:1px solid #3f7c5c">'
  +'<button type="button" data-kn="import-csv" style="width:100%">'+esc(L('📂 Spielstand aus CSV laden / fortsetzen','📂 Import / resume from CSV','📂 Spielstand ut CSV laden / fortsetzen'))+'</button>'
  +'<input type="file" id="kn-csv-file" data-kn-csv-input accept=".csv,text/csv" hidden>'
  +'<p class="kn-note" id="kn-csv-feedback" data-kn-csv-feedback role="status" style="margin:6px 0 0"></p>'
  +'</div>'
  +'</div>';
 }else{
  const totalRounds=activeCatsForSheet(g.sheets[0]).length;
  let topHTML='';
  if(g.over){
   const totals=g.sheets.map(sheetTotals);
   if(!g.statsRecorded&&window.PartygamesStats){
    g.statsRecorded=true;
    const maxS=Math.max(...totals.map(t=>t.grand));
    let knCount=0,extKnCount=0,hwCount=0,bonCount=0;
    const pRows=g.names.map((nm,idx)=>{
     const sh=g.sheets[idx]||{};
     const tot=totals[idx];
     knCount+=(sh.yahtzee===50?1:0)+(isD10Kniffel(sh)?0:(Number(sh.yahtzeeBonus)||0));
     extKnCount+=(sh.extremeKniffel===75?1:0)+(Number(sh.extremeBonus)||0);
     if(sh.highway===50)hwCount+=1;
     if(tot.bonus>0)bonCount+=1;
     return {name:nm,won:tot.grand===maxS,score:tot.grand};
    });
    const winners=pRows.filter(p=>p.won).map(p=>p.name).join(', ');
    window.PartygamesStats.recordMultiGame(g.knVariant==='extreme'?'kniffeln_extreme':(g.knVariant==='pro'?'kniffeln_pro':'kniffeln'),{
     winner:winners,
     topScore:maxS,
     kniffels:knCount,
     extremeKniffels:extKnCount,
     highways:hwCount,
     bonuses:bonCount,
     detail:maxS+' '+L('Pkt.','pts','Pkt.')+' ('+g.names.length+' '+L('Spieler','players','Speler')+')',
     players:pRows
    });
   }
   if(!g.celebrated){g.celebrated=true;window.PartygamesCelebration?.celebrate(app,['🎲','★']);}
   const maxScore=Math.max(...totals.map(t=>t.grand));
   const winnerIndices=g.names.map((_,i)=>totals[i].grand===maxScore?i:-1).filter(i=>i>=0);
   const winBorder=winnerIndices.length===1?';border-color:'+knGamePal(winnerIndices[0]).color:'';
   const goSub=g.names.length===1
    ?esc(L('Dein Endergebnis','Your final score','Dien Endergebnis'))
    :(winnerIndices.length>1
     ?esc(L('Gleichstand: ','Tie: ','Gliekstand: '))+winnerIndices.map(i=>person(i)).join(', ')
     :esc(L('Sieger: ','Winner: ','Winner: '))+person(winnerIndices[0]));
   topHTML='<div class="kn-box kn-gameover-box" style="text-align:center'+winBorder+'"><div style="font-size:36px;margin-bottom:2px" aria-hidden="true">👑</div><h2>'+esc(L('Spiel beendet!','Game over!','Spöl beendt!'))+'</h2>'
   +'<p class="kn-gameover-sub">'+goSub+'</p>'
   +knRenderPodiumHtml(totals)
   +(g.mode==='online'&&knOnline&&!knOnline.isHost
    ?'<p class="kn-note" style="margin:10px 0 0">'+esc(L('Nur der Host kann eine Revanche im gleichen Raum starten.','Only the host can start a rematch in the same room.','Nur der Host kann eene Revanche im gleichen Ruum starten.'))+'</p>'
    :'')
   +(g.mode==='online'&&knOnline?.leftNotice
    ?'<p class="kn-note" role="status" style="margin:10px 0 0;color:#fde68a">⚠ '+esc(knOnline.leftNotice)+'</p>'
    :'')
   +'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">'
   +'<button type="button" data-kn="rematch" class="kn-primary"'+(g.mode==='online'&&(!knOnline||!knOnline.isHost||knOnline.players.length<2)?' disabled':'')+'>↻ '+esc(L('Revanche','Rematch','Revanche'))+'</button>'
   +'<button type="button" onclick="window.PartygamesStats?.open(\''+(g.knVariant==='extreme'?'kniffeln_extreme':(g.knVariant==='pro'?'kniffeln_pro':'kniffeln'))+'\')">▤ '+esc(L('Statistik','Stats','Statistik'))+'</button>'
   +'<button type="button" data-kn="setup">'+esc(g.mode==='online'?L('Raum verlassen','Leave room','Ruum verlaten'):L('Einstellungen','Setup','Einstellungen'))+'</button>'
   +'</div>'
   +(canUndoEntries()?'<button type="button" data-kn="undo-entry" style="width:100%;margin-top:8px">'+esc(L('↩ Letzten Eintrag korrigieren','↩ Undo last entry','↩ Letzten Eintrag korrigieren'))+'</button>':'')
   +'</div>';
  }else if(g.mode==='digital'||g.mode==='online'){
   const curSheet=g.sheets[g.current];
   const tdCat=isTopDown(curSheet)?nextTopDownCat(curSheet):null;
   const tdHint=tdCat?'<p class="kn-note" style="margin:6px 0 0">'+esc(L('Von oben nach unten – nächstes Feld: ','Top to bottom — next box: ','Van baven na ünnen – nächstes Feld: '))+esc(L(CAT_META[tdCat].de,CAT_META[tdCat].en,CAT_META[tdCat].pd))+'</p>':'';
   topHTML='<div class="kn-box'+(rolling?' kn-rolling':'')+'" style="border-color:'+knGamePal(g.current).color+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h2 style="margin:0">'+person(g.current)+'</h2>'
   +'<span class="kn-note">'+esc(L('Runde ','Round ','Runn ')+g.round+'/'+totalRounds+' · '+L('Versuche übrig: ','Rolls left: ','Versuche übrig: ')+g.rollsLeft)+knNetPillHtml()+'</span>'
   +'</div>'
   +tdHint
   +aiNoteHTML()
   +'</div>'
   +'<div class="kn-dice-sticky '+knDiceStickyClasses()+(rolling?' kn-rolling':'')+(rolling&&knTensionActive?' kn-tension':'')+'" style="border-color:'+knGamePal(g.current).color+'"><div class="kn-dice-row'+(isExtremeKniffel(g)?' kn-dice-extreme':'')+'">'
   +((knHostVisualRoll&&Array.isArray(knHostDisplayDice)&&knHostDisplayDice.length===g.dice.length)?knHostDisplayDice:g.dice).map((d,idx)=>{
    const held=g.held[idx]&&g.hasRolled;
    const gPend=knIsGuestPending();
    const description=[L('Würfel ','Die ','Wörpel ')+(idx+1),String(d),held?L('gehalten','held','gehalten'):''].filter(Boolean).join(' · ');
    const landed=knLandMask&&knLandMask[idx]&&!held&&!rolling;const tenHeld=rolling&&knTensionActive&&held;const tenRoll=rolling&&knTensionActive&&!held;return '<button type="button" class="kn-die-btn'+(held?' kn-held':'')+(landed?' kn-die-land':'')+(tenHeld?' kn-die-tension':'')+(tenRoll?' kn-tension-roll':'')+((isD10Kniffel(g)&&idx===5)?' kn-die-d10':'')+'" data-kn-turn="'+g.turnId+'" data-kn-hold="'+idx+'"'+((g.hasRolled&&!rolling&&!gPend&&g.rollsLeft>0&&!isAITurn()&&(g.mode!=='online'||(knOnline&&g.current===knOnline.myIdx)))?'':' disabled')+' aria-pressed="'+held+'" aria-label="'+esc(description)+'">'+dieSVG(d,isD10Kniffel(g)&&idx===5)+(held?KN_LOCK_SVG:'')+'<span class="kn-die-tag">'+(held?esc(L('Gehalten','Held','Gehalten')):'')+'</span></button>';
   }).join('')
   +'</div></div>'
   +(()=>{const pend=knIsGuestPending()?knOnline.pendingAct:null;const isWait=!!(pend&&(pend.slowLabel||pend.action!=='roll'||knReducedMotion()));const waitTxt=pend?(pend.attempts>1?L('Warte auf Host … (Versuch '+pend.attempts+')','Waiting for host … (try '+pend.attempts+')','Wacht op Host … (Versöök '+pend.attempts+')'):L('Warte auf Host …','Waiting for host …','Wacht op Host …')):'';return '<div class="kn-box kn-roll-bar" style="padding:10px 12px;margin-top:0;border-color:'+knGamePal(g.current).color+'"><button type="button" data-kn-turn="'+g.turnId+'" data-kn="roll" class="kn-primary'+(isWait?' is-waiting':'')+'" style="min-width:0"'+((rolling||!!pend||g.rollsLeft<=0||knAllDiceHeld(g)||isAITurn()||(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx)))?' disabled':'')+'>'
   +esc((g.mode==='online'&&knOnline&&g.current!==knOnline.myIdx)?(pName(g.current)+' '+L('ist am Zug …','is taking their turn …','is am Toog …')):isAITurn()?L('KI-Zug: ','AI turn: ','KI-Toog: ')+pName(g.current)+(rolling?L(' würfelt …',' is rolling …',' wörpelt …'):' …'):isWait?waitTxt:rolling?L('Würfelt …','Rolling …','Würfelt …'):!g.hasRolled?L('1. Wurf ausführen','Roll dice (1st roll)','1. Worp ausführen'):g.rollsLeft>0?(knAllDiceHeld(g)?L('Alle gehalten – erst einen lösen','All held — unhold a die','All fasthollen – eerst eenen lösen'):(g.extraRollUsed?L('4. Wurf ausführen (Extra-Wurf)','Roll 4th time (Extra roll)','4. Worp ausführen (Extra-Wörp)'):L('Erneut würfeln ('+g.rollsLeft+' übrig)','Roll again ('+g.rollsLeft+' left)','Nochmaal wörpeln ('+g.rollsLeft+' över)'))):(canUseExtraChip(g)?L('Extra-Wurf oben oder Kategorie wählen','Use extra roll above or pick a box','Extra-Wörp baven oder Feld wählen'):L('Keine Würfe mehr – Kategorie wählen','No rolls left — choose a category','Keene Wörp mehr – Kategorie wählen')));})()
   +'</button><button type="button" class="kn-style-icon-btn" data-kn="open-style" aria-label="'+esc(L('Würfel & Effekte','Dice & effects','Wörpel & Effekten'))+'" title="'+esc(L('Würfel & Effekte','Dice & effects','Wörpel & Effekten'))+'">🎨</button></div>';
  }else{
   const curSheet=g.sheets[g.current];
   const tdCat=isTopDown(curSheet)?nextTopDownCat(curSheet):null;
   topHTML='<div class="kn-box" style="border-color:'+knGamePal(g.current).color+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h2 style="margin:0">'+person(g.current)+'</h2>'
   +'<span class="kn-note">'+esc(L('Runde ','Round ','Runn ')+g.round+'/'+totalRounds+' · '+L('Kniffel-Block','Score sheet','Kniffel-Block'))+'</span>'
   +'</div>'
   +'<p class="kn-note">'+(tdCat?esc(L('Von oben nach unten – nächstes Feld: ','Top to bottom — next box: ','Van baven na ünnen – nächstes Feld: '))+esc(L(CAT_META[tdCat].de,CAT_META[tdCat].en,CAT_META[tdCat].pd)):esc(L('Würfle mit echten Würfeln und wähle unten dein Feld zum Eintragen aus.','Roll your physical dice and pick a category below to enter your score.','Würfle mit echten Wörpeln un wähle ünnen dien Feld zum Eintragen ut.')))+'</p>'
   +'</div>';
  }
  const jokerInfo=['digital','online'].includes(g.mode)&&g.hasRolled&&!g.over&&!isAITurn()&&(g.mode!=='online'||(knOnline&&g.current===knOnline.myIdx))&&jokerActive(g.dice,g.sheets[g.current]);
  const jokerFace=(()=>{if(!jokerInfo)return -1;const c=Array(10).fill(0);g.dice.forEach(d=>c[d]++);return c.findIndex(n=>n>=5);})();
  const matching=jokerFace>=1&&jokerFace<=6?UPPER[jokerFace-1]:null;
  const curSh=g.sheets[g.current];
  const followPts=isSixOfAKind(g.dice,curSh)&&curSh.extremeKniffel===75?extremeBonusPoints(curSh):extraYahtzeePoints(curSh);
  const hint=jokerInfo?'<p class="kn-note" role="status">'+esc(activeMultiRule(curSh)==='scratch-100'?L('Folge-Kniffel (+'+followPts+' Pkt.): ein beliebiges freies Feld mit 0 streichen.','Extra Yahtzee (+'+followPts+' pts): scratch any open box for 0.','Folge-Kniffel (+'+followPts+' Pkt.): een beliebiges freies Feld mit 0 strieken.'):activeMultiRule(curSh)==='bonus-50-free'?L('Folge-Kniffel (+'+followPts+' Pkt.): ein beliebiges freies Feld mit Höchstpunktzahl wählen.','Extra Yahtzee (+'+followPts+' pts): choose any open box at its maximum score.','Folge-Kniffel (+'+followPts+' Pkt.): een beliebiges freies Feld mit Höchstpunktzahl wählen.'):matching&&curSh[matching]===null?L('Joker: zuerst im Feld ','Joker: first score in ','Joker: zuerst im Feld ')+L(CAT_META[matching].de,CAT_META[matching].en,CAT_META[matching].pd):lowerCatsForSheet(curSh).some(c=>curSh[c]===null)?L('Joker: ein freies Feld im unteren Block wählen','Joker: choose an open lower-section box','Joker: een freies Feld im unteren Block wählen'):L('Joker: ein freies oberes Feld mit 0 streichen.','Joker: scratch an open upper-section box for 0.','Joker: een freies oberes Feld mit 0 strieken.'))+'</p>':'';
  const undoBtns=[];
  if(canUndoRoll())undoBtns.push('<button type="button" data-kn="undo-roll">'+esc(L('↩ Wurf rückgängig','↩ Undo roll','↩ Worp trüggnehmen'))+'</button>');
  if(canUndoEntries())undoBtns.push('<button type="button" data-kn="undo-entry">'+esc(L('↩ Eintrag rückgängig','↩ Undo entry','↩ Indrag trüggnehmen'))+'</button>');
  const undoBtn=undoBtns.length?'<div style="display:grid;grid-template-columns:'+(undoBtns.length>1?'1fr 1fr':'1fr')+';gap:8px;margin-bottom:8px">'+undoBtns.join('')+'</div>':'';
   const canCsvImport=g.mode!=='online'||(knOnline&&knOnline.isHost);
   const csvBar='<div class="kn-box" style="padding:12px;margin-top:12px">'+undoBtn
    +'<div style="display:grid;grid-template-columns:'+(canCsvImport?'1fr 1fr':'1fr')+';gap:8px">'
    +'<button type="button" data-kn="export-csv">'+esc(L('⤓ Block als CSV sichern','⤓ Export sheet (CSV)','⤓ Block als CSV sichern'))+'</button>'
    +(canCsvImport?'<button type="button" data-kn="import-csv">'+esc(L('📂 CSV laden / fortsetzen','📂 Import CSV','📂 CSV laden / fortsetzen'))+'</button>':'')
    +'</div>'
    +'<input type="file" id="kn-csv-file-play" data-kn-csv-input accept=".csv,text/csv" hidden>'
    +'<p class="kn-note" id="kn-csv-feedback-play" data-kn-csv-feedback role="status" style="margin:6px 0 0"></p>'
    +'</div>';
   const connBanner=(g.mode==='online'&&knOnline?.gameNotice&&!(g.over&&knOnline.gameNotice===knOnline.leftNotice))
    ?'<p class="kn-conn-banner'+(knOnline.gameNoticeTone==='ok'?' kn-conn-ok':'')+'" role="status" aria-live="polite">'+esc(knOnline.gameNotice)+'</p>'
    :'';
   out.innerHTML=connBanner+topHTML+hint+renderScoreSheet()+csvBar;
   if(knActiveFxTier)knSetDiceStickyGlow(knActiveFxTier);
   if(knActiveDieFx&&(knHighlightMode==='plus'||knHighlightMode==='dopamine'))knApplyDieFxDom(false);
   knPositionFxHost();
   knMaybeCheckRollHighlight();
 }
 if(focus){app.scrollTop=0;out.focus({preventScroll:true});}
 window.CollectionNav?.sync();
 if(g&&isAITurn()&&!rolling&&!aiTimer)queueAI(knReducedMotion()?260:(g.hasRolled?600:650));
}

function cancelRoll(){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;knClearHostVisualRoll();knClearPendingAct();cancelAI();knClearFx();knClearLand();knClearFloatPts();knClearPreviewRoll();if(knLastScoredTimer){clearTimeout(knLastScoredTimer);knLastScoredTimer=null;}knLastScored=null;knLastHighlightSig='';knResetShownTurn();}

function startGame(){
 if(g||app.hidden||!Number.isInteger(count)||count<1||count>8)return;
 const minAct=count>=2?2:1;
 const activeSlots=names.slice(0,count).map((_,i)=>({idx:i,nm:pName(i).trim().slice(0,24),act:activeFlags[i]!==false})).filter(x=>x.act);
 if(activeSlots.length<minAct){
  const err=document.getElementById('kn-error');
  if(err)err.textContent=minAct===1?L('Bitte mindestens 1 aktiven Spieler auswählen.','Select at least 1 active player.','Bitte tominnst 1 aktiven Speler wählen.'):L('Bitte mindestens 2 aktive Spieler auswählen.','Select at least 2 active players.','Bitte tominnst 2 aktive Spelers wählen.');
  return;
 }
 const clean=activeSlots.map(x=>x.nm);
 if(clean.some(n=>!n)||new Set(clean.map(n=>n.toLocaleLowerCase())).size!==clean.length){
  const err=document.getElementById('kn-error');
  if(err)err.textContent=L('Bitte unterschiedliche, nicht leere Spielernamen eingeben.','Please enter distinct, non-empty player names.','Bitte unterschiedliche, nich leere Spielernamen eingeben.');
  return;
 }
 const types=activeSlots.map((s,pos)=>gameMode==='digital'&&pos>0&&s.idx>0?normalizeAiLevel(aiTypes[s.idx]):false);
 const finalNames=clean.map((n,i)=>{const base=n.replace(/\s*\(KI\s+(?:normal|stark)\)\s*$/i,'').trim()||n;return types[i]==='normal'?base.slice(0,11)+' (KI normal)':types[i]==='strong'?base.slice(0,12)+' (KI stark)':n;});
 if(new Set(finalNames.map(n=>n.toLocaleLowerCase())).size!==finalNames.length){
  const err=document.getElementById('kn-error');
  if(err)err.textContent=L('Bitte unterschiedliche, nicht leere Spielernamen eingeben.','Please enter distinct, non-empty player names.','Bitte unterschiedliche, nich leere Spielernamen eingeben.');
  return;
 }
 saveSetup();knClearFx();knResetShownTurn();knLastHighlightSig='';
 g=createGame(finalNames,gameMode,types,activeSlots.map(x=>x.idx));
 
 render(true);
}

function leave(destination,force=false){
 const active=(g&&!g.over||(knOnline&&(knOnline.view==='host-wait'||knOnline.view==='guest-wait')));
 if(!force&&active&&typeof window.pgConfirm==='function'){window.pgConfirm(L('Kniffeln-Lobby/Partie verlassen?','Leave Yahtzee lobby/game?','Kniffeln-Lobby/Partie verlaten?'),()=>leave(destination,true));return false;}
 if(!force&&active&&!collectionConfirm(L('Kniffeln-Lobby/Partie verlassen?','Leave Yahtzee lobby/game?','Kniffeln-Lobby/Partie verlaten?')))return false;
 cancelRoll();knNotifyLeave();g=null;knResetOnline(true);
 if(destination==='setup')render(true);
 else{app.hidden=true;out.replaceChildren();menu.inert=false;previousFocus?.focus();}
 return true;
}

window.openKniffeln=(mode)=>{if(!app||!app.hidden)return;try{cancelRoll();previousFocus=document.activeElement;g=null;if(mode==='digital'||mode==='online'||mode==='sheet'){gameMode=mode;if(mode==='online')knResetOnline(true);saveSetup();}app.hidden=false;app.removeAttribute('hidden');menu.inert=true;render(true)}catch(error){app.hidden=true;menu.inert=false;window.PartygamesHealth?.fail(error);window.PartygamesHealth?.show();}};

window.CollectionGameNav??={};
window.CollectionGameNav.kn={within(){const sd=document.getElementById('kn-style-modal');if(sd?.open){knCloseStyleModal();return true;}return false},leave,open(){window.openKniffeln(gameMode)}};
window.CollectionNameSources.push(()=>g?g.names:names.slice(0,count).filter((_,i)=>activeFlags[i]!==false));

document.getElementById('kn-exit').onclick=()=>leave('hide');
out.addEventListener('input',e=>{
 if(e.target.matches('[data-kn-name]')){const i=Number(e.target.dataset.knName);names[i]=e.target.value;edited[i]=true;saveSetup();}
 if(e.target.id==='kn-online-name'&&knOnline){knOnline.onlineName=e.target.value;if(e.target.value.trim())knPersistOnlineName(e.target.value);}
 if(e.target.id==='kn-pin-input'&&knOnline){knOnline.pin=e.target.value.replace(/[^0-9]/g,'').slice(0,4);}
});
out.addEventListener('change',e=>{
 if(!out.contains(e.target))return;
 if(e.target.matches?.('[data-kn-csv-input]')){
  const file=e.target.files?.[0];e.target.value='';
  if(!file||(gameMode==='online'&&knOnline&&!knOnline.isHost))return;
  const reader=new FileReader();
  reader.onload=()=>{
   try{importKniffelnCSVText(String(reader.result||''),gameMode);}
   catch(err){
    const msg=String(err?.message||err);
    const errEl=document.getElementById('kn-error'),fb=out.querySelector('[data-kn-csv-feedback]');
    if(errEl)errEl.textContent=msg;
    if(fb)fb.textContent=msg;
   }
  };
  reader.readAsText(file,'utf-8');
  return;
 }
 if(e.target.matches?.('[data-kn-manual-select]')){
  if(!g||Number(e.target.dataset.knTurn)!==g.turnId)return;
  const cat=e.target.dataset.knManualSelect;
  const raw=e.target.value;
  if(raw==='')return;
  const val=Number(raw);
  const s=g.sheets[g.current];
  const scratchOnly=activeMultiRule(s)==='scratch-100'&&!!(g.manualBonusAdded||g.manualExtremeBonusAdded);
  const allowed=scratchOnly?[0]:allowedOptionsForCat(cat,s);
  if(!allowed.includes(val))return;
  if(val===0){
   const sel=e.target,gameRef=g,turnId=g.turnId;
   knConfirmScratch(cat,knScratchConfirmMessage(cat,s,false),()=>{
    if(g!==gameRef||!g||g.turnId!==turnId||g.over)return;
    scoreCategoryManual(cat,0);
   },()=>{
    if(sel?.isConnected&&g===gameRef&&g.turnId===turnId)sel.value='';
   });
   return;
  }
  scoreCategoryManual(cat,val);
  return;
 }
 if(g)return;
 if(e.target.matches?.('[data-kn-pos]')&&!g){const i=Number(e.target.dataset.knPos),j=Number(e.target.value);if(Number.isInteger(i)&&Number.isInteger(j)&&i!==j&&i>=0&&i<count&&j>=0&&j<count){const nextAi=aiTypes.slice(0,count);window.pgMoveItem(nextAi,i,j);if(gameMode==='digital'&&nextAi[0]!=='human'){e.target.value=String(i);return;}const top=app.scrollTop,wt=window.scrollY;const nmSlice=names.slice(0,count),edSlice=edited.slice(0,count),acSlice=activeFlags.slice(0,count),aiSlice=aiTypes.slice(0,count);window.pgMoveItem(nmSlice,i,j);window.pgMoveItem(edSlice,i,j);window.pgMoveItem(acSlice,i,j);window.pgMoveItem(aiSlice,i,j);nmSlice.forEach((v,k)=>{names[k]=v;});edSlice.forEach((v,k)=>{edited[k]=v;});acSlice.forEach((v,k)=>{activeFlags[k]=v;});aiSlice.forEach((v,k)=>{aiTypes[k]=k===0?'human':v;});saveSetup();render();const el=out.querySelector(`[data-kn-pos="${j}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}return;}
 if(e.target.matches?.('[data-kn-type]')){const i=Number(e.target.dataset.knType);if(Number.isInteger(i)&&i>0&&i<8){aiTypes[i]=['normal','strong'].includes(e.target.value)?e.target.value:'human';saveSetup();if(gameMode==='digital'){const pSel=out.querySelector(`[data-kn-pos="${i}"]`),opt0=pSel?.querySelector('option[value="0"]');if(opt0)opt0.disabled=aiTypes[i]!=='human';if(i===1){const blk=aiTypes[1]!=='human',s0=out.querySelector('[data-kn-pos="0"]');if(s0){s0.disabled=count<=1||blk;const t=blk?L('Platz 1 muss ein Mensch bleiben','Slot 1 must remain human','Platz 1 mutt en Minsch blieven'):L('Position ändern','Change position','Positschoon ännern');s0.title=t;s0.setAttribute('aria-label',blk?t:(L('Position von Spieler ','Position of player ','Positschoon vun Speler ')+'1'));}}}}return;}
 if(e.target.id==='kn-count'){const next=Number(e.target.value);if(Number.isInteger(next)&&next>=1&&next<=8){count=next;window.pgEnsureMinActive?.(activeFlags,count,count>=2?2:1);}saveSetup();render();document.getElementById('kn-count')?.focus();}
 if(e.target.dataset.knSetting==='multi-rule'){const fid=e.target.id;if(MULTI_RULES.includes(e.target.value))multiYahtzeeRule=e.target.value;saveSetup();render();document.getElementById(fid)?.focus();}
 if(e.target.dataset.knSetting==='entry-order'){const fid=e.target.id;if(ENTRY_ORDERS.includes(e.target.value))entryOrder=e.target.value;saveSetup();render();document.getElementById(fid)?.focus();}if(e.target.dataset.knSetting==='variant'){const fid=e.target.id;if(KN_VARIANTS.includes(e.target.value))knVariant=e.target.value;saveSetup();render();document.getElementById(fid)?.focus();}if(e.target.dataset.knSetting==='prefer-relay'){const fid=e.target.id;knPreferRelay=!!e.target.checked;saveSetup();render();document.getElementById(fid)?.focus();}
});
out.addEventListener('focusin',e=>{const t=e.target;if(t.matches('[data-kn-name],#kn-online-name,#kn-pin-input,#kn-join-pin-modal')){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}requestAnimationFrame(()=>{if(document.activeElement===t){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}}})}});
let knTipEl=null,knTipCat=null;
function knCloseCatTip(){if(knTipEl){knTipEl.remove();knTipEl=null;}knTipCat=null;}
function knToggleCatTip(cell,cat){
 const meta=CAT_META[cat];if(!meta)return;
 if(knTipCat===cat&&knTipEl){knCloseCatTip();return;}
 knCloseCatTip();
 const el=document.createElement('div');
 el.className='kn-cat-tip';el.setAttribute('role','tooltip');
 el.innerHTML='<strong>'+esc(L(meta.de,meta.en,meta.pd))+'</strong>'+esc(L(meta.fullDe||meta.hintDe,meta.fullEn||meta.hintEn,meta.fullPd||meta.hintPd));
 el.addEventListener('click',knCloseCatTip);
 app.appendChild(el);
 const r=cell.getBoundingClientRect();
 const tw=el.offsetWidth,th=el.offsetHeight;
 const left=Math.max(12,Math.min(window.innerWidth-tw-12,r.left));
 let top=r.top-th-8;
 if(top<12)top=Math.min(window.innerHeight-th-12,r.bottom+8);
 el.style.left=left+'px';el.style.top=top+'px';
 knTipEl=el;knTipCat=cat;
}
document.addEventListener('click',e=>{if(knTipEl&&!e.target.closest('[data-kn-cat-tip],.kn-cat-tip'))knCloseCatTip();});
window.addEventListener('scroll',knCloseCatTip,{passive:true,capture:true});
out.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&knTipEl){knCloseCatTip();return;}
 if((e.key==='Enter'||e.key===' ')&&e.target?.matches?.('[data-kn-cat-tip]')){
  e.preventDefault();knToggleCatTip(e.target,e.target.dataset.knCatTip);
 }
});
out.addEventListener('click',async e=>{
 const tg=e.target.closest('[data-kn-toggle]');if(tg&&!g){const i=Number(tg.dataset.knToggle);if(i>=0&&i<count){const minAct=count>=2?2:1;if(activeFlags[i]!==false&&window.pgCountActive(activeFlags,count)<=minAct)return;const top=app.scrollTop,wt=window.scrollY;activeFlags[i]=activeFlags[i]===false?true:false;saveSetup();render();const el=out.querySelector(`[data-kn-toggle="${i}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}return}
 const tipCell=e.target.closest('[data-kn-cat-tip]');
 if(tipCell){knToggleCatTip(tipCell,tipCell.dataset.knCatTip);return;}
 const btn=e.target.closest('button');if(!btn||btn.disabled||!out.contains(btn))return;
 const act=btn.dataset.kn;
 if(g&&btn.dataset.knTurn!==undefined&&Number(btn.dataset.knTurn)!==g.turnId)return;
 if(act==='open-style'){knOpenStyleModal();return;}
 if(act==='import-csv'){out.querySelector('[data-kn-csv-input]')?.click();return;}
 if(act==='online-diag'){if(typeof openNetDiagnostics==='function')openNetDiagnostics();return;}
 if(act==='online-create'){knCreateRoom();return;}
 if(act==='online-copy-code'){knCopyOnlineCode(false);return;}
 if(act==='online-copy-host'){knCopyOnlineCode(true);return;}
 if(act==='online-join-menu'){
  if(knOnline){
   if(knOnline.joinExpanded){knOnline.joinExpanded=false;render();return;}
   knOnline.joinExpanded=true;
  }
  knScanRooms();return;
 }
 if(act==='online-scan'){knScanRooms();return;}
 if(act==='online-open-manual-modal'){knOpenPinOverlay({mode:'manual',roomNum:1});return;}
 if(act==='online-leave'){knNotifyLeave();knResetOnline(true);render(true);return;}
 if(act==='online-start'){knStartOnlineHostGame();return;}
 if(act==='online-pick-room'){knOpenPinOverlay({mode:'room',slot:btn.dataset.knRoom||''});return;}
 if(act==='online-cancel-pin'){if(knOnline){knOnline.pinModal=null;knOnline.pinModalError='';render();}return;}
 if(act==='online-confirm-pin'){
  const m=knOnline?.pinModal;
  const pin=(document.getElementById('kn-join-pin-modal')?.value||'').trim();
  if(m?.mode==='manual'){
   const num=Number(document.getElementById('kn-join-room-modal')?.value||0);
   if(!Number.isInteger(num)||num<1||num>4){
    knOnline.pinModalError=L('Bitte eine Raumnummer von 1 bis 4 eingeben.','Please enter a room number from 1 to 4.','Bitte eene Raumnummer van 1 bis 4 eingeben.');
    render();return;
   }
   knJoinRoom(String(999+num),pin);
  }else if(m?.slot){
   knJoinRoom(m.slot,pin);
  }
  return;
 }
 if(act==='start'&&!g){startGame();return;}
 if(!g)return;
 if(act==='export-csv'){exportKniffelnCSV();return;}
 if(act==='undo-entry'){undoLastEntry();return;}
 if(act==='undo-roll'){undoLastRoll();return;}
 if(act==='ready-to-roll'&&g.phase==='pass'){g.phase='handoff';rollReadyAt=Date.now()+500;render(true);return;}
 if(act==='roll'){knRequestRoll();return;}
 if(act==='extra-chip'){
  if(!canUseExtraChip(g)||rolling||isAITurn()||knIsGuestPending())return;
  if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
  if(g.mode==='online'&&!knOnline.isHost){
   if(knSendGuestAction('extra-chip',{},L('Extra-Wurf','extra roll','Extra-Wörp')))render();
   return;
  }
  pushRollSnapshot();
  const sh=g.sheets[g.current];
  sh.extraChips=Math.max(0,(sh.extraChips||0)-1);
  g.extraRollUsed=true;
  g.rollsLeft=1;
  knPrimeHighlightSig(g);
  buzz(30);
  if(g.mode==='online'&&knOnline?.isHost)knBroadcastState();
  render();
  return;
 }
 if(act==='undo-ybonus'){undoManualYahtzeeBonus();return;}
 if(act==='add-ybonus'){addManualYahtzeeBonus();return;}
 if(act==='undo-ebonus'){undoManualExtremeBonus();return;}
 if(act==='add-ebonus'){addManualExtremeBonus();return;}
 if(act==='rematch'&&g.over){
  if(g.mode==='online'){
   if(!knOnline||!knOnline.isHost)return;
   if(knOnline.players.length<2){
    knOnline.leftNotice=L('Alle Mitspieler haben den Raum verlassen – eine Revanche ist nicht mehr möglich.','All other players left the room — a rematch is no longer possible.','All Mitspieler haben den Ruum verlaten – eene Revanche is nich mehr möglich.');
    render(true);return;
   }
   cancelRoll();
   if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
   knOnline.leftNotice='';knOnline.status='';knOnline.processedActs?.clear();knClearHostVisualRoll();knSetGameNotice('','');
   const playerNames=knOnline.players.slice(0,8).map((p,i)=>p.name||('Spieler '+(i+1)));
   const aiNone=playerNames.map(()=>false);
   g=createGame(playerNames,'digital',aiNone);
   g.mode='online';
   knBroadcastState();
   render(true);
   return;
  }
  cancelRoll();g=createGame(g.names,g.mode,g.ai,g.slotIndices||null);render(true);return;
 }
 if(act==='setup'&&g.over){
  cancelRoll();
  if(g.mode==='online'){knResetOnline(true);}
  g=null;render(true);return;
 }
 if(btn.dataset.knHold!==undefined&&g.hasRolled&&!rolling&&!knIsGuestPending()&&g.rollsLeft>0){
  const idx=Number(btn.dataset.knHold);if(!Number.isInteger(idx)||idx<0||idx>=g.dice.length)return;
  if(g.mode==='online'&&(!knOnline||g.current!==knOnline.myIdx))return;
  g.held[idx]=!g.held[idx];
  knClearLand();knClearDieFx();
  buzz(15);knPlaySfx('hold');
  render();
  return;
 }
 if(btn.dataset.knPick){if(Number(btn.dataset.knTurn)!==g.turnId||isAITurn())return;knRequestPickDigital(btn.dataset.knPick);return;}
});

function rulesHTML(){return L(
`<p>Klassisches Würfelspiel für 1–8 Personen – wahlweise komplett digital mit Würfeln oder als reiner Punkteblock für echte Würfel am Tisch.</p>
<h3>1. Spielablauf</h3>
<ul>
<li>Pro Zug hat man bis zu <strong>3 Würfe</strong>.</li>
<li>Nach dem 1. und 2. Wurf dürfen beliebig viele Würfel zum Halten angetippt (gesperrt) werden; mit den übrigen wird weitergewürfelt.</li>
<li>Nach spätestens dem 3. Wurf muss genau ein noch freies Feld auf dem Block gewählt werden. Passt kein Ergebnis, muss ein Feld mit <strong>0 Punkten</strong> gestrichen werden.</li>
</ul>
<h3>2. Oberer Block & Bonus</h3>
<ul>
<li><strong>Einser bis Sechser:</strong> Es zählen nur die Augen der jeweiligen Zahl.</li>
<li><strong>Bonus (+35 Punkte):</strong> Erreicht die Summe im oberen Block mindestens <strong>63 Punkte</strong> (entspricht im Schnitt drei Würfeln pro Zahl), gibt es 35 Bonuspunkte.</li>
</ul>
<h3>3. Unterer Block & Zusatzoptionen</h3>
<ul>
<li><strong>Dreierpasch:</strong> Mindestens 3 gleiche Würfel → alle 5 Würfel werden addiert.</li>
<li><strong>Viererpasch:</strong> Mindestens 4 gleiche Würfel → alle 5 Würfel werden addiert.</li>
<li><strong>Full House:</strong> Drei Gleiche und zwei Gleiche → <strong>25 Punkte</strong>.</li>
<li><strong>Kleine Straße:</strong> Vier aufeinanderfolgende Zahlen (z. B. 1-2-3-4) → <strong>30 Punkte</strong>.</li>
<li><strong>Große Straße:</strong> Fünf aufeinanderfolgende Zahlen (1-2-3-4-5 oder 2-3-4-5-6) → <strong>40 Punkte</strong>.</li>
<li><strong>Kniffel:</strong> Fünf gleiche Würfel → <strong>50 Punkte</strong>.</li>
<li><strong>Chance:</strong> Beliebiger Wurf → alle 5 Würfel werden addiert.</li>
<li><strong>Von oben nach unten (optional):</strong> Jede Person füllt den Block streng von oben nach unten aus (Einser bis Chance); passt der Wurf nicht, wird das aktuell fällige Feld mit <strong>0 Punkten</strong> gestrichen.</li>
</ul>
<h3>4. Kniffel-Bonus & Zusatzregeln</h3>
<ul>
<li>In den Einstellungen wählt ihr das Verhalten bei weiteren Kniffeln: <strong>+100 Pkt. &amp; Feld streichen (0)</strong> (Standard im klassischen Kniffel), <strong>Joker + 100 Pkt.</strong>, <strong>+50 Pkt. &amp; freies Feld (Höchstpunktzahl)</strong> oder <strong>Ohne Zusatzbonus / Joker</strong>.</li>
<li><strong>Joker-Regel:</strong> Ist das Kniffel-Feld bereits mit 50 oder 0 belegt, muss ein weiterer Fünferpasch zuerst im passenden freien oberen Zahlenfeld eingetragen werden. Ist dieses belegt, muss ein freies unteres Feld gewählt werden: Pasche und Chance zählen die Augensumme, Full House 25, kleine Straße 30 und große Straße 40. Erst wenn alle unteren Felder belegt sind, wird ein beliebiges freies oberes Feld mit 0 gestrichen. Nach gestrichenem Kniffel gibt es keinen Zusatzbonus. Ein erstmaliger Fünferpasch ist ohne Joker kein Full House.</li>
</ul><p>Im manuellen Block wird die Wertung mit echten Würfeln von euch kontrolliert. Den Folge-Bonus (Klassisch: +100/+50, Pro: 5er +50 / 6er +100, Extreme: nur 6er +100) könnt ihr vor dem Eintrag einmal je Zug hinzufügen und bis zum Eintrag zurücknehmen.</p><h3>5. Varianten: Kniffel Pro &amp; Kniffel Extreme</h3><ul><li><strong>Kniffel Pro (6× W6):</strong> Gespielt wird mit 6 normalen Würfeln und 18 Kategorien. Der Bonus oben startet ab <strong>73 Punkten (+45)</strong>. Zusätzliche Felder: <strong>Zwei Paare</strong> (alle Augen), <strong>Drei Paare</strong> (35), <strong>Großes Full House</strong> (4+2 Gleiche, 45), <strong>Highway</strong> (6er-Straße, 50) und <strong>Kniffel Extrem</strong> (6 Gleiche, 75). Folge-Kniffel (5 Gleiche) bringen <strong>+50 Punkte</strong>; jeder weitere Kniffel Extrem (6 Gleiche) bringt <strong>+100 Punkte</strong>.</li><li><strong>Kniffel Extreme (5× W6 + grüner W10):</strong> 22 Kategorien mit 10-seitigem grünem 6. Würfel (<strong>0 bis 9</strong> – 0 = leer, 7–9 mit zusätzlichen Mittelpunkten) für erweiterte Straßen/Highway (0–9). Zusätzliche Felder gegenüber Pro: <strong>Zwei Dreier</strong> (3+3 Gleiche, 45), <strong>10 oder weniger</strong> (40), <strong>33 oder mehr</strong> (40) und <strong>Super Chance</strong> (alle Augen × 2). Kein Folge-Bonus für normale 5er-Kniffel; jeder weitere Kniffel Extrem (6 Gleiche) bringt <strong>+100 Punkte</strong>. Außerdem hat jeder Spieler <strong>3 Extra-Wurf-Chips</strong> (max. 1 Chip pro Runde für einen 4. Wurf nach dem 3. Wurf).</li></ul><h3>6. CSV-Export &amp; Import</h3><p>In allen Varianten und Spielmodi lässt sich der aktuelle Kniffelblock jederzeit als <strong>CSV-Datei</strong> sichern und vor Spielstart oder (offline bzw. als Online-Host) während einer Partie wieder laden, um gespielte Runden zu archivieren oder unterbrochene Spiele fortzusetzen.</p>`,
`<p>Classic dice game for 1–8 players — either fully digital with built-in dice or as a digital score sheet for physical dice.</p>
<h3>1. Gameplay</h3>
<ul>
<li>On each turn you may roll up to <strong>3 times</strong>.</li>
<li>After the 1st and 2nd rolls, tap any dice you want to hold and reroll the rest.</li>
<li>After at most 3 rolls, you must score in one open category. If nothing fits, you must enter <strong>0</strong> in an open box.</li>
</ul>
<h3>2. Upper Section & Bonus</h3>
<ul>
<li><strong>Aces through Sixes:</strong> Sum only the dice showing that number.</li>
<li><strong>Bonus (+35 points):</strong> If the upper section totals <strong>63 points or more</strong> (an average of three of each number), you earn a 35-point bonus.</li>
</ul>
<h3>3. Lower Section & Options</h3>
<ul>
<li><strong>3 of a Kind:</strong> At least 3 matching dice → sum of all 5 dice.</li>
<li><strong>4 of a Kind:</strong> At least 4 matching dice → sum of all 5 dice.</li>
<li><strong>Full House:</strong> Three of one number and two of another → <strong>25 points</strong>.</li>
<li><strong>Small Straight:</strong> Four sequential dice (e.g. 1-2-3-4) → <strong>30 points</strong>.</li>
<li><strong>Large Straight:</strong> Five sequential dice (1-2-3-4-5 or 2-3-4-5-6) → <strong>40 points</strong>.</li>
<li><strong>Yahtzee:</strong> Five of a kind → <strong>50 points</strong>.</li>
<li><strong>Chance:</strong> Any combination → sum of all 5 dice.</li>
<li><strong>Top to bottom (optional):</strong> Each player completes categories strictly from top to bottom (Aces through Chance); if no score fits, the current box is scratched with <strong>0 points</strong>.</li>
</ul>
<h3>4. Yahtzee Bonus & Extra-Roll Rules</h3>
<ul>
<li>In Setup you can choose how extra Yahtzees are handled: <strong>+100 pts &amp; scratch box (0)</strong> (default in Classic), <strong>Joker + 100 pts</strong>, <strong>+50 pts &amp; any open box (max score)</strong>, or <strong>No extra bonus / joker</strong>.</li>
<li><strong>Joker rule:</strong> once the Yahtzee box contains 50 or 0, another five-of-a-kind must first fill its matching open upper box. If that box is filled, choose an open lower box: kinds and Chance score the dice sum, Full House 25, Small Straight 30 and Large Straight 40. Only when every lower box is filled may an open upper box be scratched for 0. A scratched Yahtzee earns no extra bonus. Without an active Joker, a first five-of-a-kind is not a Full House.</li>
</ul><p>In manual mode you verify the physical dice yourselves. Add an eligible extra bonus (Classic: +100/+50, Pro: 5× +50 / 6× +100, Extreme: 6× +100 only) at most once per turn before entering a category; undo it before committing if needed.</p><h3>5. Variants: Yahtzee Pro &amp; Yahtzee Extreme</h3><ul><li><strong>Yahtzee Pro (6× d6):</strong> Played with 6 standard dice and 18 categories. Upper bonus starts at <strong>73 points (+45)</strong>. Extra boxes: <strong>Two Pairs</strong> (sum of all dice), <strong>Three Pairs</strong> (35), <strong>Big Full House</strong> (4+2 of a kind, 45), <strong>Highway</strong> (6-die straight, 50), and <strong>Yahtzee Extreme</strong> (6 of a kind, 75). Extra 5-of-a-kind Yahtzees award <strong>+50 pts</strong>; each additional Yahtzee Extreme awards <strong>+100 pts</strong>.</li><li><strong>Yahtzee Extreme (5× d6 + green d10):</strong> 22 categories with a green 10-sided 6th die (<strong>0 to 9</strong> — 0 is blank, 7–9 add center pips) for expanded 0–9 straights/Highway. Extra boxes over Pro: <strong>Two Triples</strong> (3+3 of a kind, 45), <strong>10 or Less</strong> (40), <strong>33 or More</strong> (40), and <strong>Super Chance</strong> (sum × 2). No extra bonus for 5-of-a-kind Yahtzees; each additional Yahtzee Extreme awards <strong>+100 pts</strong>. Each player also gets <strong>3 Extra-roll chips</strong> (max 1 per turn for a 4th roll after the 3rd roll).</li></ul><h3>6. CSV Export &amp; Import</h3><p>In all variants and modes you can export the score sheet as a <strong>CSV file</strong> at any time and import it before starting or mid-game (offline or as online host) to archive completed games or resume interrupted sessions.</p>`,
`<p>Klassisch Wörpelspöl för 1–8 Personen – wahlwies kumplett digital mit Wörpeln oder as reinen Punkteblock för echte Wörpel an’n Disch.</p>
<h3>1. Spölabloop</h3>
<ul>
<li>Pro Toog hett een bet to <strong>3 Wörp</strong>.</li>
<li>Na den 1. un 2. Worp dröffst du so veel Wörpel as du wullt to’n Holen antippen (sperren); mit de annern warrt wieder wörpelt.</li>
<li>Na hööchstens den 3. Worp mutt genau een noch fre’et Feld up’n Block wählt warrn. Passt keen Ergebnis, mutt een Feld mit <strong>0 Punkten</strong> streken warrn.</li>
</ul>
<h3>2. Böverer Block & Bonus</h3>
<ul>
<li><strong>Eener bet Sösser:</strong> Dat tellt bloots de Ogen vun de jeweilige Tall.</li>
<li><strong>Bonus (+35 Punkte):</strong> Kummt de Summ in’n bövern Block up tominnst <strong>63 Punkte</strong> (in’n Snitt dree Wörpel pro Tall), gifft dat 35 Bonuspunkte.</li>
</ul>
<h3>3. Ünnerer Block & Tosatzoptschoonen</h3>
<ul>
<li><strong>Dreierpasch:</strong> Tominnst 3 glieke Wörpel → all 5 Wörpel warrt torekent.</li>
<li><strong>Veererpasch:</strong> Tominnst 4 glieke Wörpel → all 5 Wörpel warrt torekent.</li>
<li><strong>Full House:</strong> Dree Glieke un twee Glieke → <strong>25 Punkte</strong>.</li>
<li><strong>Lütte Straat:</strong> Veer up’nannerfolgeln Tallen (t. B. 1-2-3-4) → <strong>30 Punkte</strong>.</li>
<li><strong>Grote Straat:</strong> Fiev up’nannerfolgeln Tallen (1-2-3-4-5 oder 2-3-4-5-6) → <strong>40 Punkte</strong>.</li>
<li><strong>Kniffel:</strong> Fiev glieke Wörpel → <strong>50 Punkte</strong>.</li>
<li><strong>Chance:</strong> Beliebigen Worp → all 5 Wörpel warrt torekent.</li>
<li><strong>Van baven na ünnen (optional):</strong> Jede Person füllt den Block streng van baven na ünnen ut (Eener bet Chance); passt de Worp nich, warrt dat aktuell fällige Feld mit <strong>0 Punkten</strong> streken.</li>
</ul>
<h3>4. Kniffel-Bonus & Tosatzregeln</h3>
<ul>
<li>In de Instellungen wählt ji dat Verholen bi wiedere Kniffels: <strong>+100 Pkt. &amp; Feld strieken (0)</strong> (Standard in’t klassische Kniffel), <strong>Joker + 100 Pkt.</strong>, <strong>+50 Pkt. &amp; freies Feld (Höchstpunktzahl)</strong> oder <strong>Ahn Tosatzbonus / Joker</strong>.</li>
<li><strong>Joker-Regel:</strong> Is dat Kniffel-Feld al mit 50 oder 0 beleggt, mutt een wiedern Fieverpasch toeerst in’t passende freie bövere Tallenfeld indragen warrn. Is dat beleggt, mutt een fre’et ünnere Feld wählt warrn: Pasche un Chance tellt de Ogensumm, Full House 25, lütte Straat 30 un grote Straat 40. Eerst wenn all ünneren Felder beleggt sünd, warrt een beliebig fre’et bövert Feld mit 0 streken. Na een streken Kniffel gifft dat keen Tosatzbonus. Een eersten Fieverpasch is ahn Joker keen Full House.</li>
</ul><p>In’n manuellen Block pröövt ji de Weertung mit echten Wörpeln sülvst. Den Folge-Bonus (Klassisch: +100/+50, Pro: 5er +50 / 6er +100, Extreme: bloots 6er +100) köönt ji vör den Indrag eenmal pro Toog tofögen un bet to’n Indrag trüggnehmen.</p><h3>5. Varianten: Kniffel Pro &amp; Kniffel Extreme</h3><ul><li><strong>Kniffel Pro (6× W6):</strong> Spölt warrt mit 6 normalen Wörpeln un 18 Kategorien. De Bonus baven start af <strong>73 Punkten (+45)</strong>. Tosätzliche Felder: <strong>Twee Paare</strong> (all Ogen), <strong>Dree Paare</strong> (35), <strong>Groot Full House</strong> (4+2 Glieke, 45), <strong>Highway</strong> (6er-Straat, 50) un <strong>Kniffel Extrem</strong> (6 Glieke, 75). Folge-Kniffels (5 Glieke) bringt <strong>+50 Punkte</strong>; jeden wiedern Kniffel Extrem (6 Glieke) bringt <strong>+100 Punkte</strong>.</li><li><strong>Kniffel Extreme (5× W6 + grönen W10):</strong> 22 Kategorien mit 10-sietigen grönen 6. Wörpel (<strong>0 bet 9</strong> – 0 = leddig, 7–9 mit tosätzlichen Middelpunkten) för utwietete Straten/Highway (0–9). Tosätzliche Felder gegenöver Pro: <strong>Twee Dreiers</strong> (3+3 Glieke, 45), <strong>10 oder weniger</strong> (40), <strong>33 oder mehr</strong> (40) un <strong>Super Chance</strong> (all Ogen × 2). Keen Folge-Bonus för normale 5er-Kniffels; jeden wiedern Kniffel Extrem (6 Glieke) bringt <strong>+100 Punkte</strong>. Butendem hett jeden Speler <strong>3 Extra-Worp-Chips</strong> (max. 1 Chip pro Runn för een 4. Worp na den 3. Worp).</li></ul><h3>6. CSV-Export &amp; Import</h3><p>In all Varianten un Spölmodi lett sik de aktuelle Kniffelblock jiedertied as <strong>CSV-Datei</strong> sekern un vör’n Spölstart oder (offline bzw. as Online-Host) wiel eene Partie wedder laden, üm spölte Runnen to archiveren oder unnerbroken Spöle wieder to maken.</p>`
);}

function renderRules(){
 document.getElementById('kn-rules-title').textContent=L('Kniffeln – Spielregeln','Yahtzee – Rules','Kniffeln – Spölregeln');
 document.getElementById('kn-rules-close').textContent=L('Schließen','Close','Tomaken');
 document.getElementById('kn-rules-content').innerHTML=rulesHTML();
}
window.openKniffelnRules=()=>{rulesFocus=document.activeElement;renderRules();if(!rules.open)rules.showModal();};
document.getElementById('kn-rules-button').onclick=window.openKniffelnRules;
document.getElementById('kn-rules-close').onclick=()=>rules.close();
rules.addEventListener('close',()=>{if(rulesFocus?.isConnected)rulesFocus.focus();else document.getElementById('kn-rules-button')?.focus();});
window.addEventListener('collection-languagechange',()=>{if(!app.hidden)render();if(rules.open)renderRules();if(knStyleDlg?.open)knRenderStyleModal(false);});
app.addEventListener('scroll',()=>{if(knActiveFxTier||app.querySelector('#kn-fx-host'))knPositionFxHost();},{passive:true});
window.addEventListener('resize',()=>{if(knActiveFxTier||app.querySelector('#kn-fx-host'))knPositionFxHost();},{passive:true});
window.addEventListener('pagehide',()=>{cancelAI();if(knHostVisualRoll&&knOnline?.isHost&&g){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;knClearHostVisualRoll();knBroadcastState(null,'',null,false);}else if(knOnline&&!knOnline.isHost&&rolling){epoch++;clearTimeout(rollTimer);rollTimer=null;rolling=false;knTensionActive=false;}knClearPendingAct();knClearHostVisualRoll();knClearFx();knClearLand();knClearFloatPts();knClearPreviewRoll();knCloseAudioCtx();});
window.addEventListener('beforeunload',e=>{if((g&&!g.over||(knOnline&&(knOnline.view==='host-wait'||knOnline.view==='guest-wait')))&&!window.partygamesExitApproved&&!window.partygamesUpdateApproved){e.preventDefault();e.returnValue='';}});
const knStyleDlg=document.getElementById('kn-style-modal');
const KN_SPEED_ICONS=[
 '',
 '<svg class="kn-spd-ico" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 2L10 6L2.5 10Z" fill="currentColor"/></svg>',
 '<svg class="kn-spd-ico kn-spd-2" viewBox="0 0 20 12" aria-hidden="true" focusable="false"><path d="M1.5 2L9 6L1.5 10Z M10.5 2L18 6L10.5 10Z" fill="currentColor"/></svg>',
 '<svg class="kn-spd-ico kn-spd-3" viewBox="0 0 28 12" aria-hidden="true" focusable="false"><path d="M1 2L8 6L1 10Z M9.5 2L16.5 6L9.5 10Z M18 2L25 6L18 10Z" fill="currentColor"/></svg>'
];
const KN_PREVIEW_SPECS=[
 {key:'extremeKniffel',spec:'fire',tier:'extreme',sfx:'highlight-extreme',name:()=>L('Kniffel Extrem (Flammen)','Yahtzee Extreme (Flames)','Kniffel Extrem (Flammen)')},
 {key:'highway',spec:'tires',tier:'epic',sfx:'highlight-epic',name:()=>L('Highway (Reifenspuren)','Highway (Tire tracks)','Highway (Reifensporen)')},
 {key:'yahtzee',spec:'crown',tier:'kniffel',sfx:'highlight-kniffel',name:()=>L('Kniffel (Sternenfunkeln)','Yahtzee (Gold sparkles)','Kniffel (Steernfunkeln)')},
 {key:'largeStraight',spec:'streak',tier:'epic',sfx:'highlight-epic',name:()=>L('Große Straße (Tempo-Spur)','Large Straight (Speed trail)','Grote Straat (Tempo-Spoor)')},
 {key:'bigFullHouse',spec:'castle',tier:'epic',sfx:'highlight-epic',name:()=>L('Großes Full House (Juwelen)','Big Full House (Jewels)','Groot Full House (Juwelen)')},
 {key:'twoTriples',spec:'prism',tier:'epic',sfx:'highlight-epic',name:()=>L('Zwei Dreier (Kristall-Prisma)','Two Triples (Crystal prism)','Twee Dreiers (Kristall-Prisma)')},
 {key:'threePairs',spec:'bolt',tier:'strong',sfx:'highlight-strong',name:()=>L('Drei Paare (Blitze)','Three Pairs (Bolts)','Dree Paare (Blitze)')},
 {key:'thirtyThreeOrMore',spec:'ember',tier:'strong',sfx:'highlight-strong',name:()=>L('33 oder mehr (Glut)','33 or More (Embers)','33 oder mehr (Gloot)')},
 {key:'tenOrLess',spec:'frost',tier:'strong',sfx:'highlight-strong',name:()=>L('10 oder weniger (Frost)','10 or Less (Frost)','10 oder weniger (Frost)')},
 {key:'fourKind',spec:'impact',tier:'strong',sfx:'highlight-strong',name:()=>L('Viererpasch (Schockstern)','4 of a Kind (Shock star)','Veererpasch (Schocksteern)')}
];
function knClearPreviewDom(){
 const pv=document.getElementById('kn-style-preview');
 if(!pv)return;
 pv.classList.remove('kn-rolling','kn-pv-shine','kn-pv-dopa');
 pv.querySelectorAll('.kn-pv-spark,.kn-die-spec,.kn-tray-fx').forEach(el=>el.remove());
}
function knClearPreviewRoll(){
 if(knPreviewTimer){clearTimeout(knPreviewTimer);knPreviewTimer=null;}
 if(knPvShineTimer){clearTimeout(knPvShineTimer);knPvShineTimer=null;}
 knClearPreviewDom();
}
function knTriggerPreviewSpec(specObj,withSfx=true){
 if(withSfx&&specObj?.sfx)knPlaySfx(specObj.sfx,false,true);
 if(knPvShineTimer){clearTimeout(knPvShineTimer);knPvShineTimer=null;}
 if(knReducedMotion()||knHighlightMode!=='dopamine'||!specObj)return;
 const pv=document.getElementById('kn-style-preview');
 if(!pv)return;
 knClearPreviewDom();
 void pv.offsetWidth;
 pv.classList.add('kn-pv-dopa');
 const cols=specObj.tier==='extreme'
  ?['#fde047','#fb923c','#f472b6','#38bdf8','#86efac','#fff']
  :(specObj.tier==='kniffel'
   ?['#fde047','#fbbf24','#fef08a','#fb923c','#fff']
   :(specObj.tier==='epic'
    ?['#c084fc','#38bdf8','#fde047','#f472b6','#67e8f9']
    :['#38bdf8','#7dd3fc','#fde047','#60a5fa','#fff']));
 for(let i=0;i<22;i++){
  const a=(Math.PI*2*i)/22+0.15;
  const dist=44+(i%4)*20;
  const sp=document.createElement('span');
  sp.className='kn-pv-spark'+(i%2?' is-dot':'');
  sp.setAttribute('aria-hidden','true');
  sp.style.background=cols[i%cols.length];
  sp.style.setProperty('--dx',Math.round(Math.cos(a)*dist*1.45)+'px');
  sp.style.setProperty('--dy',Math.round(Math.sin(a)*dist*0.42)+'px');
  pv.appendChild(sp);
 }
 const sKey=specObj.spec;
 if(sKey&&KN_DIE_SPEC_HTML[sKey]){
  const twoTone=sKey==='castle'||sKey==='prism';
  pv.querySelectorAll('.kn-pv-die').forEach((dieEl,idx)=>{
   const sp=document.createElement('span');
   sp.className='kn-die-spec kn-spec-'+sKey+(twoTone&&idx>=4?' is-alt':'');
   sp.setAttribute('aria-hidden','true');
   sp.innerHTML=KN_DIE_SPEC_HTML[sKey];
   dieEl.appendChild(sp);
  });
 }
 if(sKey&&KN_TRAY_FX_HTML[sKey]){
  const ov=document.createElement('div');
  ov.className='kn-tray-fx kn-tray-fx-'+sKey;
  ov.setAttribute('aria-hidden','true');
  ov.innerHTML=KN_TRAY_FX_HTML[sKey];
  pv.appendChild(ov);
 }
 knPvShineTimer=setTimeout(()=>{
  knPvShineTimer=null;
  knClearPreviewDom();
 },1250);
}
function knTriggerPreviewShine(){
 if(knPvShineTimer){clearTimeout(knPvShineTimer);knPvShineTimer=null;}
 if(knReducedMotion()||(knHighlightMode!=='plus'&&knHighlightMode!=='dopamine'))return;
 if(knHighlightMode==='dopamine'&&knPvSpecIdx>=0){knTriggerPreviewSpec(KN_PREVIEW_SPECS[knPvSpecIdx],false);return;}
 const pv=document.getElementById('kn-style-preview');
 if(!pv)return;
 const dopa=knIsFlashMode();
 knClearPreviewDom();
 void pv.offsetWidth;
 pv.classList.add(dopa?'kn-pv-dopa':'kn-pv-shine');
 if(dopa){
  const cols=['#fde047','#fb923c','#f472b6','#38bdf8','#86efac','#fff'];
  for(let i=0;i<22;i++){
   const a=(Math.PI*2*i)/22+0.15;
   const dist=44+(i%4)*20;
   const sp=document.createElement('span');
   sp.className='kn-pv-spark'+(i%2?' is-dot':'');
   sp.setAttribute('aria-hidden','true');
   sp.style.background=cols[i%cols.length];
   sp.style.setProperty('--dx',Math.round(Math.cos(a)*dist*1.45)+'px');
   sp.style.setProperty('--dy',Math.round(Math.sin(a)*dist*0.42)+'px');
   pv.appendChild(sp);
  }
 }
 knPvShineTimer=setTimeout(()=>{
  knPvShineTimer=null;
  knClearPreviewDom();
 },dopa?1200:1100);
}
function knTriggerPreviewRoll(withSfx=false){
 knClearPreviewRoll();
 if(withSfx)knPlaySfx('roll');
 if(knReducedMotion())return;
 const pv=document.getElementById('kn-style-preview');
 if(!pv)return;
 void pv.offsetWidth;
 pv.classList.add('kn-rolling');
 knPreviewTimer=setTimeout(()=>{
  knPreviewTimer=null;
  const el=document.getElementById('kn-style-preview');
  if(el)el.classList.remove('kn-rolling');
  if(knHighlightMode==='dopamine'&&knPvSpecIdx>=0)knTriggerPreviewSpec(KN_PREVIEW_SPECS[knPvSpecIdx],true);
  else if(knHighlightMode==='plus'||knHighlightMode==='dopamine')knTriggerPreviewShine();
 },knRollDurationMs(false));
}
function knApplyStyleChange(opt,val){
 knStyleResetNotice=false;
 if(opt==='theme'&&KN_DICE_THEME_IDS.includes(val)){knDiceTheme=val;saveSetup();knUpdateStyleSummary();if(g)render();return true;}
 if(opt==='speed'&&[1,2,3].includes(Number(val))){knRollSpeed=Number(val);saveSetup();knUpdateStyleSummary();if(g)render();return true;}
 if(opt==='anim'&&KN_ANIM_MODE_IDS.includes(val)){knAnimMode=val;saveSetup();knUpdateStyleSummary();if(g)render();return true;}
 if(opt==='reroll-guard'){knRerollGuard=val==='on';saveSetup();knUpdateStyleSummary();return true;}
 if(opt==='highlights'&&KN_HIGHLIGHT_MODES.includes(val)){
  knHighlightMode=val;
  if(val==='off')knClearFx();
  else if(val==='on'){knClearDieFx();}
  saveSetup();knUpdateStyleSummary();if(g)render();
  return true;
 }
 return false;
}
function knResetStyleDefaults(){
 knDiceTheme='classic';knRollSpeed=2;knAnimMode='shake';knHighlightMode='plus';knRerollGuard=false;knPvSpecIdx=-1;knStyleResetNotice=true;
 saveSetup();knUpdateStyleSummary();if(g)render();
}
function knRenderStyleModal(pulsePreview=false){
 const box=document.getElementById('kn-style-content');
 const titleEl=document.getElementById('kn-style-title');
 const closeBtn=document.getElementById('kn-style-close');
 if(!knStyleDlg||!box)return;
 if(titleEl)titleEl.textContent='🎨 '+L('Würfel & Effekte','Dice & effects','Wörpel & Effekten');
 if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label',L('Schließen','Close','Tomaken'));}
 const pvDice=[1,3,4,5,6].map(v=>'<span class="kn-pv-die">'+dieSVG(v,false)+'</span>').join('');
 const pvD10='<span class="kn-pv-sep" aria-hidden="true"></span><span class="kn-pv-d10-wrap"><span class="kn-pv-die kn-pv-d10">'+dieSVG(7,true)+'</span><span class="kn-pv-d10-lbl">W10</span></span>';
 const themeBtns=KN_DICE_THEMES.map(t=>
  '<button type="button" class="kn-style-card'+(knDiceTheme===t.id?' is-active':'')+'" data-kn-style="theme" data-val="'+t.id+'">'
  +'<span class="kn-style-swatch" style="background:'+t.sw+';border-color:'+t.rim+'" aria-hidden="true"><span style="background:'+t.pip+'"></span><span style="background:'+t.pip+'"></span></span>'
  +'<span>'+esc(t.name())+'</span></button>'
 ).join('');
 const speedLabels=['',
  L('Tempo: Ruhig (~620 ms)','Speed: Slow (~620 ms)','Tempo: Ruhig (~620 ms)'),
  L('Tempo: Normal (~420 ms)','Speed: Normal (~420 ms)','Tempo: Normal (~420 ms)'),
  L('Tempo: Schnell (~230 ms)','Speed: Fast (~230 ms)','Tempo: Gau (~230 ms)')
 ];
 const speedIconBtns=[1,2,3].map(s=>
  '<button type="button" class="kn-spd-btn kn-spd-btn-'+s+(knRollSpeed===s?' is-active':'')+'" data-kn-style="speed" data-val="'+s+'" aria-pressed="'+(knRollSpeed===s)+'" aria-label="'+esc(speedLabels[s])+'" title="'+esc(speedLabels[s])+'">'+KN_SPEED_ICONS[s]+'</button>'
 ).join('');
 const activeAnim=KN_ANIM_MODES.find(m=>m.id===knAnimMode)||KN_ANIM_MODES[0];
 const animBtns=KN_ANIM_MODES.map(m=>
  '<button type="button" class="'+(knAnimMode===m.id?'is-active':'')+'" data-kn-style="anim" data-val="'+m.id+'">'+esc(m.name())+'</button>'
 ).join('');
 const isDef=knStyleAreDefaults();
 const savedTxt=knStyleResetNotice?L('Zurückgesetzt','Reset to default','Trüggsett'):L('Sofort gespeichert','Saved automatically','Foorts spiekert');
 box.innerHTML='<div class="kn-style-preview-wrap kn-table-'+knActiveDiceTheme().id+'">'
  +'<div id="kn-style-preview" class="kn-style-preview '+knDiceStickyClasses()+'" aria-hidden="true">'+pvDice+pvD10+'</div>'
  +'<div class="kn-style-demo-row">'
  +'<div class="kn-speed-icons" role="group" aria-label="'+esc(L('Würfeltempo','Roll speed','Wörpeltempo'))+'">'+speedIconBtns+'</div>'
  +'<button type="button" class="kn-style-test-btn" data-kn-style="test">↻ '+esc(L('Vorschau testen','Test preview','Vörschau testen'))+'</button>'
  +'</div>'
  +'</div>'
  +'<div class="kn-style-group"><p class="kn-style-label">'+esc(L('Würfelfarbe','Dice color','Wörpelfarv'))+'</p><div class="kn-style-theme-grid">'+themeBtns+'</div><p class="kn-style-note">'+esc(L('Der grüne W10 in Extreme bleibt immer farblich abgesetzt.','The green d10 in Extreme always stays distinct.','De gröne W10 in Extreme blifft jümmer kloor afsett.'))+'</p></div>'
  +'<div class="kn-style-group"><p class="kn-style-label">'+esc(L('Animationsmodus','Animation mode','Animatschoonsmodus'))+'</p>'
  +'<div class="kn-style-seg kn-seg-2">'+animBtns+'</div><p class="kn-style-note">'+esc(activeAnim.desc())+'</p></div>'
  +'<div class="kn-style-group"><p class="kn-style-label">'+esc(L('Highlight-Einblendungen','Highlight effects','Highlight-Effekten'))+'</p>'
  +'<div class="kn-style-seg kn-seg-2">'
  +'<button type="button" class="'+(knHighlightMode==='off'?'is-active':'')+'" data-kn-style="highlights" data-val="off">'+esc(L('Aus','Off','Ut'))+'</button>'
  +'<button type="button" class="'+(knHighlightMode==='on'?'is-active':'')+'" data-kn-style="highlights" data-val="on">'+esc(L('Dezent','Subtle','Sacht'))+'</button>'
  +'<button type="button" class="'+(knHighlightMode==='plus'?'is-active is-show':'')+'" data-kn-style="highlights" data-val="plus">✨ '+esc(L('Show','Show','Show'))+'</button>'
  +'<button type="button" class="'+(knHighlightMode==='dopamine'?'is-active is-dopa':'')+'" data-kn-style="highlights" data-val="dopamine">⚡ '+esc(L('Show+','Show+','Show+'))+'</button>'
  +'</div><p class="kn-style-note">'+esc(knHighlightMode==='dopamine'?(knPvSpecIdx>=0?L('Vorschau ('+(knPvSpecIdx+1)+'/'+KN_PREVIEW_SPECS.length+'): '+KN_PREVIEW_SPECS[knPvSpecIdx].name()+' – nochmal tippen für den nächsten.','Preview ('+(knPvSpecIdx+1)+'/'+KN_PREVIEW_SPECS.length+'): '+KN_PREVIEW_SPECS[knPvSpecIdx].name()+' — tap again for next.','Vörschau ('+(knPvSpecIdx+1)+'/'+KN_PREVIEW_SPECS.length+'): '+KN_PREVIEW_SPECS[knPvSpecIdx].name()+' – nochmaal tippen för den nächsten.'):L('Alle Treffer mit Feuerwerk & Spezialeffekten – tippe auf Show+ zum Durchschalten.','All combos with fireworks & signature effects — tap Show+ to cycle previews.','All Treffers mit Füürwark & Spezial-Effekten – tipp op Show+ to’n Dörchschalten.')):(knHighlightMode==='plus'?L('Alle Treffer-Kategorien (ab 3 Gleichen, ohne Chance) mit Banner, Würfel-Effekt & Feld-Glanz; Gegner ruhig & stumm.','All scoring combos (3+ matching, no Chance) with banner, dice glow & row highlight; opponents calm & silent.','All Treffer-Kategorien (af 3 Glieken, ahn Chance) mit Banner, Wörpel-Effekt & Feld-Glanz; Gegner ruhig & still.'):(knHighlightMode==='on'?L('Alle Treffer-Kategorien (ab 3 Gleichen, ohne Chance) als kompaktes Banner & Sound; Gegner ruhig & stumm.','All scoring combos (3+ matching, no Chance) as a compact banner & sound; opponents calm & silent.','All Treffer-Kategorien (af 3 Glieken, ahn Chance) as kompakt Banner & Sound; Gegner ruhig & still.'):L('Keine Banner, Würfel-Effekte oder Highlight-Sounds.','No banners, dice effects, or highlight sounds.','Keen Banner, Wörpel-Effekten oder Highlight-Sounds.'))))+'</p></div>'
  +'<div class="kn-style-group"><p class="kn-style-label">'+esc(L('Verwürfel-Schutz','Roll guard','Verwörpel-Schuutz'))+'</p>'
  +'<div class="kn-style-seg kn-seg-2">'
  +'<button type="button" class="'+(!knRerollGuard?'is-active':'')+'" data-kn-style="reroll-guard" data-val="off">'+esc(L('Aus','Off','Ut'))+'</button>'
  +'<button type="button" class="'+(knRerollGuard?'is-active':'')+'" data-kn-style="reroll-guard" data-val="on">'+esc(L('An','On','An'))+'</button>'
  +'</div><p class="kn-style-note">'+esc(knRerollGuard?L('Fragt vor dem Weiterwürfeln nach, wenn du eine offene Kombination (z. B. Highway, Straße, Full House) dabei auflöst.','Asks before rolling again if it would break an open combo (e.g. Highway, Straight, Full House).','Fraagt vör’t Wiederwörpeln na, wenn du eene opene Kombinatschoon (t. B. Highway, Straat, Full House) oplööst.'):L('Optional: Schützt vor versehentlichem Weiterwürfeln bei guten Würfen.','Optional: Protects against accidentally rolling away good combos.','Optional: Schuult vör versehentlichem Wiederwörpeln bi goode Wörp.'))+'</p></div>'
  +'<div class="kn-style-footer">'
  +'<button type="button" class="kn-style-reset-btn" data-kn-style="reset"'+(isDef?' disabled':'')+'>↺ '+esc(L('Standard','Default','Standard'))+'</button>'
  +'<span class="kn-style-saved">✓ '+esc(savedTxt)+'</span>'
  +'<button type="button" class="kn-primary" data-kn-style="done">✓ '+esc(L('Fertig','Done','Klaar'))+'</button>'
  +'</div>';
 if(pulsePreview)knTriggerPreviewRoll(false);
}
function knOpenStyleModal(){
 if(!knStyleDlg)return;
 knStyleFocus=document.activeElement;
 knStyleResetNotice=false;
 knPvSpecIdx=-1;
 knRenderStyleModal(false);
 if(!knStyleDlg.open)knStyleDlg.showModal();
}
function knCloseStyleModal(){
 knClearPreviewRoll();
 knPvSpecIdx=-1;
 if(knStyleDlg?.open)knStyleDlg.close();
}
document.getElementById('kn-style-close')?.addEventListener('click',knCloseStyleModal);
knStyleDlg?.addEventListener('click',e=>{
 if(e.target===e.currentTarget){knCloseStyleModal();return;}
 const btn=e.target.closest?.('[data-kn-style]');
 if(!btn||btn.disabled)return;
 const opt=btn.dataset.knStyle,val=btn.dataset.val;
 if(opt==='done'){knCloseStyleModal();return;}
 if(opt==='test'){knTriggerPreviewRoll(true);return;}
 if(opt==='reset'){
  knResetStyleDefaults();
  knRenderStyleModal(false);
  knStyleDlg.querySelector('[data-kn-style="done"]')?.focus({preventScroll:true});
  return;
 }
 if(knApplyStyleChange(opt,val)){
  if(opt==='highlights'){
   if(val==='dopamine')knPvSpecIdx=(knPvSpecIdx+1)%KN_PREVIEW_SPECS.length;
   else knPvSpecIdx=-1;
  }
  knRenderStyleModal(opt==='speed'||opt==='anim');
  if(opt==='highlights'&&val==='plus')knTriggerPreviewShine();
  else if(opt==='highlights'&&val==='dopamine')knTriggerPreviewSpec(KN_PREVIEW_SPECS[knPvSpecIdx],true);
  if(opt==='speed'||opt==='anim')knPlaySfx('roll');
  knStyleDlg.querySelector('[data-kn-style="'+opt+'"][data-val="'+val+'"]')?.focus({preventScroll:true});
 }
});
knStyleDlg?.addEventListener('close',()=>{
 knClearPreviewRoll();
 knPvSpecIdx=-1;
 if(knStyleFocus?.isConnected)knStyleFocus.focus();
 knStyleFocus=null;
});
window.PartygamesHealth?.ready('kniffeln');
})();