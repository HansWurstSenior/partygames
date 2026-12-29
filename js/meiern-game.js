(()=>{ 'use strict';
const app=document.getElementById('mx-app'),out=document.getElementById('mx-content'),menu=document.getElementById('screen-menu'),rules=document.getElementById('mx-rules');
const PALETTE=window.COLLECTION_PLAYER_PALETTE;
let names=Array.from({length:12},(_,i)=>'Spieler '+(i+1)),edited=Array(12).fill(false),activeFlags=Array(12).fill(true),count=4,startLives=3,mode='lives',g=null,view='setup',rolling=false,rollTimer=null,epoch=0,previousFocus=null,rulesFocus=null;
let draftBid=null,hasRolledThisTurn=false,peekHidden=false,pendingBlindFinish=null;
const L=window.collectionL;
const drinking=()=>g?g.mode==='drinks':mode==='drinks';
const esc=window.escapeHTML;
function palOf(i){return PALETTE[i%PALETTE.length];}
function pPal(i){const si=g&&Array.isArray(g.slotIndices)&&Number.isInteger(g.slotIndices[i])?g.slotIndices[i]:i;return palOf(si);}
const buzz=window.PartygamesUI.buzz;
function name(i){if(g)return g.names[i];const raw=names[i];return !edited[i]&&/^(Spieler|Player) \d+$/.test(raw)?L('Spieler ','Player ','Speler ')+(i+1):raw}
const person=i=>'<span data-no-translate>'+esc(name(i))+'</span>';
function button(label,action,primary=false){return '<button type="button" data-mx="'+action+'"'+(primary?' class="mx-primary"':'')+'>'+esc(label)+'</button>'}
function save(){try{localStorage.setItem('collection-meiern-setup',JSON.stringify({names,edited,activeFlags,count,startLives,mode}))}catch(e){}}
try{const stored=JSON.parse(localStorage.getItem('collection-meiern-setup'));if(stored&&Array.isArray(stored.names)){names=names.map((n,i)=>{const v=typeof stored.names[i]==='string'?stored.names[i].trim().slice(0,24):'';return v||n;});edited=edited.map((v,i)=>stored.edited?.[i]===true&&names[i]!=='Spieler '+(i+1));if(Array.isArray(stored.activeFlags))activeFlags=activeFlags.map((_,i)=>stored.activeFlags[i]!==false);if(Number.isInteger(stored.count)&&stored.count>=2&&stored.count<=12)count=stored.count;window.pgEnsureMinActive?.(activeFlags,count,2);if([3,5,6].includes(stored.startLives))startLives=stored.startLives;if(['lives','drinks'].includes(stored.mode))mode=stored.mode;}}catch(e){}

function allowedBids(){
 if(!g)return MiaGame.order;
 if(g.unbeatenMia&&g.bid===21)return MiaGame.order;
 return MiaGame.order.filter(v=>g.bid===null||MiaGame.rank(v)>MiaGame.rank(g.bid));
}
function syncDraftBid(){
 if(!g){draftBid=null;return;}
 const list=allowedBids();
 if(!list.length){draftBid=null;return;}
 if(!list.includes(draftBid))draftBid=list[0];
}
function cancelRoll(){
 epoch++;
 clearTimeout(rollTimer);
 rollTimer=null;
 rolling=false;
 pendingBlindFinish=null;
 app.classList.remove('mx-rolling');
}
function canRollNow(){
 return !app.hidden&&!document.hidden&&!document.querySelector('dialog[open]')&&!rolling&&!!g&&!hasRolledThisTurn&&(g.phase==='roll'||(g.phase==='respond'&&(g.bid!==21||g.blindHigher)));
}
function triggerRoll(){
 if(!canRollNow())return;
 try{
  const missedBlindMia=g.phase==='respond'&&g.bid===21&&!!g.blindHigher;
  g.unbeatenMia=missedBlindMia;
  g.blindHigher=false;g.blindChain=0;g.blindBaseBid=null;g._allowBlindThreshold=false;
  peekHidden=false;
  g.roll();
  hasRolledThisTurn=true;
  rolling=true;
  app.classList.add('mx-rolling');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  buzz(reduced?35:[45,55,45,55,65,70,90]);
  render();
  const ticket=++epoch;
  rollTimer=setTimeout(()=>{
   if(ticket!==epoch||!g)return;
   rolling=false;
   app.classList.remove('mx-rolling');
   view='rolled';
   syncDraftBid();
   render(true);
  },reduced?90:780);
 }catch(_){cancelRoll();render(true);}
}
function triggerBlindHigherRoll(){
 if(!canRollNow()||g.phase!=='respond'||(g.bid===21&&!g.blindHigher))return;
 try{
  const missedBlindMia=g.bid===21&&!!g.blindHigher;
  const prevRank=MiaGame.rank(g.bid);
  const nextReqRank=Math.min(MiaGame.order.length-1,prevRank+1);
  const reqTargetVal=MiaGame.order[nextReqRank];
  const baseBid=(g.blindChain>0&&g.blindBaseBid!==null)?g.blindBaseBid:g.bid;
  const nextChain=(g.blindChain||0)+1;
  peekHidden=false;
  g.blind();
  g.roll();
  g.mayPeek=false;
  hasRolledThisTurn=true;
  rolling=true;
  app.classList.add('mx-rolling');
  const finishBlind=()=>{
   if(!g)return;
   pendingBlindFinish=null;
   rolling=false;
   app.classList.remove('mx-rolling');
   g.unbeatenMia=missedBlindMia;
   g.blindHigher=true;
   g.blindChain=nextChain;
   g.blindBaseBid=baseBid;
   g._allowBlindThreshold=true;
   g.announce(reqTargetVal);
   g.mayPeek=false;
   buzz(30);
   draftBid=null;
   hasRolledThisTurn=false;
   view='handoff';
   render(true);
  };
  pendingBlindFinish=finishBlind;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  buzz(reduced?35:[45,55,45,55,65,70,90]);
  render();
  const ticket=++epoch;
  rollTimer=setTimeout(()=>{
   if(ticket!==epoch||!g)return;
   finishBlind();
  },reduced?90:780);
 }catch(_){cancelRoll();render(true);}
}
function label(value){return value===21?L('21 – Mäxchen','21 – Mia','21 – Mäxchen'):value%11===0?value+' – '+L('Pasch','double','Pasch'):String(value)}
function shortLabel(value){return value===21?'21 ★':String(value)}
function dieSVG(v,pal){return window.PartygamesUI.dieSVG(v,{pal,className:'mx-die',inset:3,strokeWidth:4,pipRadius:8.5,ariaLabel:L('Würfel ','Die ','Wörpel ')+v});}
function hiddenDieSVG(pal){return window.PartygamesUI.hiddenDieSVG({pal,className:'mx-die',inset:3,strokeWidth:4,textY:65});}
function diceRowHTML(open=false,dice=null,wobbleHidden=false,pal=null){
 const vals=open&&Array.isArray(dice)&&dice.length===2?dice:[1,2];
 const borderStyle=pal?';border-color:'+pal.die:'';
 return '<div class="mx-dice-row" aria-label="'+esc(open?L('Deine Würfel','Your dice','Diene Wörpel'):L('Verdeckte Würfel','Hidden dice','Verdeckte Wörpel'))+'">'
  +vals.map((v,idx)=>open
   ?'<div class="mx-die-slot" style="--mx-die-border:'+(pal?pal.die:'#5c9c79')+borderStyle+'" title="'+esc(L('Würfel ','Die ','Wörpel ')+(idx+1)+': '+v)+'">'+dieSVG(v,pal)+'</div>'
   :'<div class="mx-die-slot mx-die-hidden" style="--mx-die-border:'+(pal?pal.die:'#5c9c79')+borderStyle+'" aria-label="'+esc(L('Würfel ','Die ','Wörpel ')+(idx+1))+'">'+(wobbleHidden?hiddenDieSVG(pal):'?')+'</div>'
  ).join('')
  +'</div>';
}
function renderPlayersStrip(){
 return '<div class="mx-players-strip">'+g.names.map((_,i)=>{
  const pal=pPal(i);
  const out=!drinking()&&g.lives[i]===0;
  const isTurn=g.phase!=='over'&&i===g.current;
  const statText=drinking()?(g.drinks[i]+' '+L('verloren','lost','verloren')):(out?L('Ausgeschieden','Eliminated','Utscheeden'):g.lives[i]+' '+L('Leben','lives','Leven'));
  const chipStat=out?L('Raus','Out','Rut'):statText;
  const tip=name(i)+' · '+statText;
  return '<div class="mx-player-chip'+(isTurn?' mx-is-turn':'')+(out?' mx-is-out':'')+'" style="--mx-p-color:'+pal.die+'" title="'+esc(tip)+'" aria-label="'+esc(tip)+'">'
   +'<strong class="mx-chip-name">'+person(i)+'</strong>'
   +'<div class="mx-chip-stat">'+esc(chipStat)+'</div></div>';
 }).join('')+'</div>';
}
function bidSelectorHTML(){
 const choices=allowedBids();
 if(!choices.length)return '';
 syncDraftBid();
 const activeVal=draftBid??choices[0];
 return '<div class="mx-bid-wrap">'
  +'<label class="mx-bid-label">'+((g.bid===null||(g.unbeatenMia&&g.bid===21))?L('Ansage wählen','Choose bid','Ansage utsöken'):L('Höher ansagen als ','Bid higher than ','Hööger anseggen as ')+label(g.bid))+'</label>'
  +'<div class="mx-val-grid" role="group" aria-label="'+esc(L('Ansage wählen','Choose bid','Ansag utsöken'))+'">'
  +choices.map(v=>{const extra=v===21?' mx-val-mia':(v%11===0?' mx-val-pasch':'');return '<button type="button" class="mx-val-btn'+extra+'" data-mx="pick-'+v+'" aria-pressed="'+(activeVal===v)+'"'+(rolling?' disabled':'')+'>'+esc(shortLabel(v))+'</button>';}).join('')
  +'</div>'
  +'<button type="button" data-mx="announce" class="mx-primary mx-announce-btn"'+(rolling?' disabled':'')+'>'+esc(L('Ansagen & weitergeben: ','Bid & pass: ','Anseggen & wiedergeven: ')+label(activeVal))+'</button>'
  +'</div>';
}
function heading(){
 return '<p class="mx-note mx-round-meta">'+L('Runde ','Round ','Runn ')+g.round+' · '+(drinking()?L('Trinken (18+)','Drinking (18+)','Drinken (18+)'):L('Leben','Lives','Leven'))+'</p>';
}
function render(focus=false){
 document.getElementById('mx-title').textContent=L('Meiern','Mia','Meiern');app.setAttribute('aria-label',L('Meiern','Mia','Meiern'));
 document.getElementById('mx-rules-button').textContent=L('Spielregeln','Rules','Spölregeln');document.getElementById('mx-exit').textContent=L('Zum Menü','Main menu','Zum Menü');
 app.dataset.navPage=g?'play':'setup';app.classList.toggle('mx-playing',!!(g&&view!=='handoff'&&g.phase==='claim'));
 if(!g){
  out.innerHTML='<p class="mx-note">'+L('Offline · 2–12 Menschen · ein Gerät','Offline · 2–12 people · one device','Offline · 2–12 Minschen · een Gerät')+'</p><div class="mx-box"><div class="pg-setup-head-row"><h2>'+L('Auf einem Gerät spielen','Play on one device','Up een Gerät spölen')+'</h2></div><p>'+L('Setzt euch in der Reihenfolge eurer Namen im Uhrzeigersinn. Nur die Person am Zug darf ihren Wurf sehen.','Sit clockwise in the order of your names. Only the current player may see their roll.','Setzt euch in der Reihenfolge eurer Namen im Uhrzeigersinn. Nur die Minsch am Toog darf ihren Worp sehen.')+'</p><label for="mx-mode">'+L('Spielmodus','Game mode','Spölmodus')+'</label><select id="mx-mode"><option value="lives"'+(mode==='lives'?' selected':'')+'>'+L('Leben','Lives','Leven')+'</option><option value="drinks"'+(mode==='drinks'?' selected':'')+'>'+L('Trinken (18+)','Drinking (18+)','Drinken (18+)')+'</option></select>'+(drinking()?'<p class="mx-note">'+L('Nur für Volljährige: Wer die Runde verliert, muss einen trinken. Freiwillig und auch alkoholfrei möglich. Kein Ausscheiden, auch bei Mäxchen nur eine Trinkaufforderung.','Adults only: whoever loses the round takes a drink. Participation is voluntary and alcohol-free drinks are welcome. Nobody is eliminated; even Mia means just one drinking prompt.','Bloots för Volljährige: Wokeen de Runn verleert, mutt eenen drinken. Freewillig un ok alkoholfrie mööglich. Keen Utscheden, ok bi Mäxchen bloots een Drinken-Opforderung.')+'</p>':'')+'<div class="mx-setup-options"><div><label for="mx-count">'+L('Spieleranzahl','Number of players','Spelertahl')+'</label><select id="mx-count">'+Array.from({length:11},(_,i)=>'<option value="'+(i+2)+'"'+(count===i+2?' selected':'')+'>'+(i+2)+'</option>').join('')+'</select></div><div'+(drinking()?' hidden':'')+'><label for="mx-lives">'+L('Leben pro Person','Lives per player','Leven pro Minsch')+'</label><select id="mx-lives">'+[3,5,6].map(v=>'<option'+(v===startLives?' selected':'')+'>'+v+'</option>').join('')+'</select></div></div>'+'<h3>'+esc(L('Spieler & Würfelfarben','Players & dice colors','Spelers & Wörpelfarven'))+'</h3>'+(()=>{const activeCount=window.pgCountActive(activeFlags,count),minLock=window.pgMinActiveTitle(2);return names.slice(0,count).map((_,i)=>{const pal=palOf(i);const isAct=activeFlags[i]!==false;const lockPause=isAct&&activeCount<=2;return '<div class="mx-player-setup'+(isAct?'':' pg-player-inactive')+'"><span class="mx-swatch" style="background:'+pal.die+'" aria-hidden="true"></span><select class="pg-roster-pos" data-mx-pos="'+i+'" data-no-translate aria-label="'+esc(L('Position von Spieler ','Position of player ','Positschoon vun Speler ')+(i+1))+'" title="'+esc(L('Position ändern','Change position','Positschoon ännern'))+'">'+Array.from({length:count},(_,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+(k+1)+'.</option>').join('')+'</select><input id="mx-name-'+i+'" data-mx-name="'+i+'" value="'+esc(name(i))+'" size="1" maxlength="24" autocomplete="off" spellcheck="false" aria-label="'+esc(L('Spieler ','Player ','Speler ')+(i+1))+'"><button type="button" class="pg-roster-toggle'+(isAct?'':' is-inactive')+'" data-mx-toggle="'+i+'" aria-pressed="'+isAct+'"'+(lockPause?' disabled title="'+esc(minLock)+'" aria-label="'+esc(minLock)+'"':'')+'>'+(isAct?L('Aktiv','Active','Aktiv'):L('Pause','Paused','Pause'))+'</button></div>';}).join('');})()+'<p id="mx-error" role="alert"></p>'+button(L('Spiel starten','Start game','Spöl starten'),'start',true)+'<p class="mx-note">'+L('Nur menschliche Mitspieler. Offline an einem Gerät – keine echten Würfel nötig.','Human players only. Offline on one device — no physical dice needed.','Bloots minschliche Mitspelers. Offline an een Gerät – keene echten Wörpel nödig.')+'</p></div>';
 }
 else if(view==='handoff'){
  const pal=pPal(g.current);
  const prevBidLine=g.bid!==null
   ?'<p style="font-size:17px;font-weight:900;color:#fde68a;margin:10px 0">'+person(g.bidder)+(g.blindHigher?esc(L(' hat „höher“ angesagt.',' called “higher”.',' hett „hööger“ anseggt.')):(esc(L(' hat ',' announced ',' hett '))+esc(label(g.bid))+esc(L(' angesagt.','.',' anseggt.'))))+'</p>'
   :'<p class="mx-note" style="margin:10px 0">'+esc(L('Neue Runde – noch kein Wert angesagt.','New round — no bid announced yet.','Neeje Runn – noch keen Wert anseggt.'))+'</p>';
  out.innerHTML=heading()+renderPlayersStrip()+'<div class="mx-box mx-private-gate" style="border-color:'+pal.die+'">'
   +'<p class="mx-note" style="text-transform:uppercase;letter-spacing:.06em;font-weight:800">'+esc(L('Gerät übergeben','Pass the device','Gerät övergeven'))+'</p>'
   +prevBidLine
   +'<h2 style="margin:8px 0 6px">'+esc(L('Nächster Spieler ist ','Next player is ','Nächster Speler is '))+person(g.current)+'</h2>'
   +button(L('Weiter','Continue','Wieder'),'ready',true)
   +'</div>';
 }
 else if(g.phase==='claim'){
  const pal=pPal(g.current);
  const open=!rolling&&!peekHidden&&!!g.mayPeek&&Array.isArray(g.dice)&&g.dice.length===2;
  const claimBidText=(g.unbeatenMia&&g.bid===21)?L('„höher“','“higher”','„hööger“'):label(g.bid);
  out.innerHTML=heading()+renderPlayersStrip()+'<div class="mx-box mx-play-box" style="border-color:'+pal.die+'">'
   +'<div class="mx-play-head"><h2>'+person(g.current)+'</h2></div>'
   +(g.bid!==null?'<p class="mx-play-sub" style="font-weight:900;color:#fde68a">'+esc(L('Zu überbieten: ','Bid to beat: ','To övertrumpfen: '))+esc(claimBidText)+' <span class="mx-note" style="font-weight:600">('+esc(name(g.bidder))+')</span></p>':'<p class="mx-note mx-play-sub">'+esc(L('Erste Ansage ist frei.','Opening bid can be any value.','Eerste Ansage is free.'))+'</p>')
   +diceRowHTML(open,open?g.dice:null,rolling,pal)
   +(rolling?'<p class="mx-note" style="text-align:center;font-weight:800;color:#fde68a" role="status">'+L('Würfelt …','Rolling …','Wörpelt …')+'</p>':'')
   +(peekHidden
    ?'<p class="mx-note" style="text-align:center">'+esc(L('Würfel zum Schutz verdeckt.','Dice hidden for privacy.','Wörpel to’n Schuul verdeckt.'))+'</p>'
     +'<button type="button" data-mx="unpeek" class="mx-primary" style="width:100%">'+esc(L('Würfel wieder aufdecken','Show dice again','Wörpel wedder updecken'))+'</button>'
    :(open?'<p class="mx-roll-value" role="status">'+esc(label(MiaGame.value(...g.dice)))+'</p>':'')+bidSelectorHTML())
   +'</div>';
 }
 else if(g.phase==='roll'){
  const pal=pPal(g.current);
  out.innerHTML=heading()+renderPlayersStrip()+'<div class="mx-box" style="border-color:'+pal.die+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">'+person(g.current)+'</h2></div>'
   +'<p class="mx-note">'+esc(L('Runde eröffnen: verdeckt würfeln und danach ansagen.','Open the round: roll secretly and announce afterward.','Runn eröffnen: verdeckt wörpeln un danach ansagen.'))+'</p>'
   +diceRowHTML(false,null,rolling,pal)
   +(rolling?'<p class="mx-note" style="text-align:center;font-weight:800;color:#fde68a" role="status">'+L('Würfelt …','Rolling …','Wörpelt …')+'</p>':'')
   +'<button type="button" data-mx="roll" class="mx-primary" style="width:100%"'+(rolling||hasRolledThisTurn?' disabled':'')+'>'+esc(L('Würfeln','Roll dice','Wörpeln'))+'</button>'
   +'</div>';
 }
 else if(g.phase==='respond'){
  const pal=pPal(g.current);
  const canAct=!rolling&&!hasRolledThisTurn;
  const showOpenMia=g.bid===21&&!g.blindHigher;
  const canReroll=canAct&&!showOpenMia;
  const bidCallText=g.blindHigher?esc(L('„höher“','“higher”','„hööger“')):esc(label(g.bid));
  out.innerHTML=heading()+renderPlayersStrip()+'<div class="mx-box" style="border-color:'+pal.die+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">'+person(g.current)+'</h2></div>'
   +'<p style="font-size:16px;font-weight:900;color:#fde68a">'+esc(L('Zu überbieten: ','Bid to beat: ','To övertrumpfen: '))+bidCallText+' <span class="mx-note" style="font-weight:600">('+esc(name(g.bidder))+')</span></p>'
   +diceRowHTML(false,null,rolling,pal)
   +(rolling?'<p class="mx-note" style="text-align:center;font-weight:800;color:#fde68a" role="status">'+L('Würfelt …','Rolling …','Wörpelt …')+'</p>':'')
   +(showOpenMia
    ?'<p class="mx-note">'+(drinking()?L('Mäxchen kann nicht überboten werden. Akzeptieren oder anzweifeln: Wer die Runde verliert, muss einen trinken.','Mia cannot be beaten. Accept or challenge: whoever loses the round takes a drink.','Mäxchen kann nich övertrumpft warrn. Annehmen oder anzwiefeln: Wokeen de Runn verleert, mutt eenen drinken.'):L('Mäxchen kann nicht überboten werden. Akzeptieren kostet ein Leben; beim Aufdecken verliert die unterlegene Person zwei Leben.','Mia cannot be beaten. Accepting costs one life; on a challenge the losing player loses two lives.','Mäxchen kann nich övertrumpft warrn. Annehmen kostet een Leven; bi’t Updecken verleert de ünnerlegene Minsch twee Leven.'))+'</p>'
     +'<div class="mx-action-row">'
     +'<button type="button" data-mx="accept" class="mx-primary"'+(rolling?' disabled':'')+'>'+esc(drinking()?L('Akzeptieren · trinken','Accept · drink','Annehmen · drinken'):L('Akzeptieren · −1 Leben','Accept · −1 life','Annehmen · −1 Leven'))+'</button>'
     +'<button type="button" data-mx="challenge" class="mx-challenge"'+(canAct?'':' disabled')+'>'+esc(L('Anzweifeln & aufdecken','Challenge & reveal','Anzwiefeln & updecken'))+'</button>'
     +'</div>'
    :'<button type="button" data-mx="roll" class="mx-primary" style="width:100%"'+(canReroll?'':' disabled')+'>'+esc(L('Glauben & neu würfeln','Believe & reroll','Glöven & nee wörpeln'))+'</button>'
     +'<button type="button" data-mx="blind-higher" class="mx-primary" style="width:100%;margin-top:8px"'+(canReroll?'':' disabled')+'>'+esc(L('Blind höher sagen – würfeln und weitergeben','Bid blind higher – roll and pass','Blind hööger seggen – wörpeln un wiedergeven'))+'</button>'
     +'<button type="button" data-mx="challenge" class="mx-challenge" style="width:100%;margin-top:8px"'+(canAct?'':' disabled')+'>'+esc(L('Anzweifeln & aufdecken','Challenge & reveal','Anzwiefeln & updecken'))+'</button>'
     )
   +'</div>';
 }
 else if(g.phase==='round'||g.phase==='over'){
  const r=g.result;
  const isDrinkOver=g.phase==='over'&&drinking();
  const minDrinks=isDrinkOver?Math.min(...g.drinks):0;
  const drinkWinners=isDrinkOver?g.names.map((_,i)=>g.drinks[i]===minDrinks?i:-1).filter(i=>i>=0):[];
  const loserPal=pPal(r.loser);
  const winPal=g.phase==='over'?(isDrinkOver?(drinkWinners.length?pPal(drinkWinners[0]):loserPal):(typeof g.winner==='number'?pPal(g.winner):loserPal)):loserPal;
  if(g.phase==='over'&&!g.celebrated){
   g.celebrated=true;
   window.PartygamesCelebration?.celebrate(app,isDrinkOver?['🍻','🎲']:['🎲','★']);
   if(!g.statsRecorded&&window.PartygamesStats&&Array.isArray(g.names)){
    g.statsRecorded=true;
    const hist=Array.isArray(g.history)?g.history:[];
    const mias=hist.filter(h=>h.bid===21||h.actual===21).length;
    const bluffs=hist.filter(h=>!h.accepted&&!h.truth).length;
    if(isDrinkOver){
     const drinkSummary=g.names.map((nm,idx)=>nm+': '+(g.drinks[idx]||0)+'×').join(', ');
     const wLabel=drinkWinners.length===g.names.length?L('Trinkrunde (alle gleich)','Drinking round (all tied)','Drinkrunn (all liek)'):(drinkWinners.map(i=>g.names[i]).join(', ')+' ('+minDrinks+'×)');
     window.PartygamesStats.recordMultiGame('meiern',{
      winner:wLabel,
      mias,
      bluffsCaught:bluffs,
      detail:hist.length+' Runden · '+drinkSummary,
      players:g.names.map((nm,idx)=>({name:nm,won:drinkWinners.includes(idx)&&drinkWinners.length<g.names.length,extra1:g.drinks[idx]||0}))
     });
    }else{
     const wName=typeof g.winner==='number'?g.names[g.winner]:'';
     window.PartygamesStats.recordMultiGame('meiern',{
      winner:wName,
      mias,
      bluffsCaught:bluffs,
      detail:hist.length+' Runden · '+g.names.length+' Spieler',
      players:g.names.map((nm,idx)=>({name:nm,won:idx===g.winner,extra1:0}))
     });
    }
   }
  }
  const histHTML=(g.phase==='over'&&Array.isArray(g.history)&&g.history.length)?'<details style="margin:14px 0;text-align:left"><summary style="cursor:pointer;font-weight:700;color:#fde68a">'+esc(L('Rundenverlauf ('+g.history.length+')','Round history ('+g.history.length+')','Runnenverloop ('+g.history.length+')'))+'</summary><ol style="padding-left:20px;margin-top:8px">'+g.history.map(h=>'<li>'+esc(L('Runde ','Round ','Runn ')+h.round+': ')+person(h.bidder)+' '+((h.blindChain&&h.blindChain>0&&h.blindBaseBid!==null)?esc(L('Basis ','base ','Basis ')+label(h.blindBaseBid)+' · '+h.blindChain+'× '+L('„höher“ (mind. ','“higher” (min. ','„hööger“ (min. ')+label(h.bid)+')'):esc(L('sagt ','bids ','seggt ')+label(h.bid)))+(h.accepted?esc(L(' → Mäxchen akzeptiert',' → Mia accepted',' → Mäxchen annahmen')):esc((h.unbeatenMia?L(' → Vorher schon Mäxchen (21)',' → Previous bid was already Mia (21)',' → Vörher al Mäxchen (21)'):'')+' · '+L('Gewürfelt: ','Rolled: ','Wörpelt: ')+label(h.actual)))+' · '+person(h.loser)+(h.drinks?esc(L(' (1× trinken)',' (1 drink)',' (1× drinken)')):esc(L(' (−'+h.penalty+' Leben)',' (−'+h.penalty+' life)',' (−'+h.penalty+' Leven)')))+'</li>').join('')+'</ol></details>':'';
  const drinkSummaryHTML=isDrinkOver?'<div style="margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.4)"><strong>'+esc(L('Trinkbilanz dieser Runde:','Drinking tally this session:','Drinkbilanz vun disse Runn:'))+'</strong><ul style="margin:6px 0 0;padding-left:18px">'+g.names.map((_,idx)=>'<li>'+person(idx)+': <strong>'+(g.drinks[idx]||0)+'×</strong> '+esc(L('getrunken','drinks','drunken'))+'</li>').join('')+'</ul></div>':'';
  const overTitle=isDrinkOver?L('Trinkrunde beendet','Drinking session ended','Drinkrunn to Enn'):(L('Gewonnen: ','Winner: ','Winner: ')+person(g.winner));
  out.innerHTML='<div class="mx-box" style="border-color:'+(g.phase==='over'?winPal.die:loserPal.die)+'">'+(g.phase==='over'?'<div style="font-size:42px;text-align:center;margin-bottom:4px" aria-hidden="true">'+(isDrinkOver?'🍻':'👑')+'</div>':'')+'<h2'+(g.phase==='over'?' style="text-align:center"':'')+'>'+ (g.phase==='over'?overTitle:r.accepted?L('Mäxchen akzeptiert','Mia accepted','Mäxchen annahmen'):r.unbeatenMia?L('Mäxchen war bereits erreicht!','Previous bid was already Mia!','Mäxchen weer al reckt!'):r.truth?L('Die Ansage war gedeckt','The dice supported the bid','De Ansage weer deckt'):L('Bluff aufgedeckt!','Bluff caught!','Bluff updeckt!'))+'</h2>'+(isDrinkOver?drinkSummaryHTML:(r.accepted?diceRowHTML(false,null,false,loserPal)+'<p>'+L('Die Würfel bleiben ungeprüft.','The dice remain unchecked.','De Wörpel blievt unpröövt.')+'</p>':diceRowHTML(true,r.dice,false,loserPal)+(r.unbeatenMia?'<p>'+L('Die vorherige blinde Ansage war bereits Mäxchen (21) und konnte nicht überboten werden.','The previous blind call was already Mia (21) and could not be beaten.','De vörherige blinne Ansage weer al Mäxchen (21) un kunn nich övertrumpft warrn.')+'</p><p>'+L('Angesagt: ','Bid: ','Anseggt: ')+label(r.bid)+' · '+L('Gewürfelt: ','Rolled: ','Wörpelt: ')+label(r.actual)+'</p>':((r.blindChain&&r.blindChain>0&&r.blindBaseBid!==null)?'<p>'+L('Basis: ','Base: ','Basis: ')+label(r.blindBaseBid)+' · '+r.blindChain+'× '+L('„höher“ (mind. ','“higher” (min. ','„hööger“ (min. ')+label(r.bid)+') · '+L('Gewürfelt: ','Rolled: ','Wörpelt: ')+label(r.actual)+'</p>':'<p>'+L('Angesagt: ','Bid: ','Anseggt: ')+label(r.bid)+' · '+L('Gewürfelt: ','Rolled: ','Wörpelt: ')+label(r.actual)+'</p><p>'+L('Ein mindestens gleich hoher Wurf deckt die Ansage – Untertreiben ist erlaubt.','A roll at least as high supports the bid — understating is allowed.','Een tomindst gliek hogen Worp deckt de Ansage – Ünnerdrieven is verlöövt.')+'</p>')))+'<p role="status">'+person(r.loser)+(drinking()?L(' muss einen trinken.',' takes a drink.',' mutt eenen drinken.'):L(' verliert ',' loses ',' verleert ')+r.lost+' '+L('Leben.',r.lost===1?'life.':'lives.','Leven.')+(g.lives[r.loser]===0?' '+L('Ausgeschieden.','Eliminated.','Utscheeden.'):''))+'</p>')+histHTML+(g.phase==='over'?'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'+button('↻ '+L('Revanche','Rematch','Revanche'),'rematch',true)+'<button type="button" onclick="window.PartygamesStats?.open(\'meiern\')">▤ '+esc(L('Statistik','Stats','Statistik'))+'</button><div style="grid-column:1 / -1">'+button(L('Spieler ändern','Change players','Spelers ännern'),'setup')+'</div></div>':button(L('Nächste Runde','Next round','Nächste Runn'),'next',true)+(drinking()?button(L('Spiel beenden','End game','Spöl beenen'),'end'):''))+'</div>'+renderPlayersStrip();
 }
 if(focus){app.scrollTop=0;out.focus({preventScroll:true})}window.CollectionNav?.sync();
}
function cover(){
 if(!app||app.hidden||!g)return;
 if(pendingBlindFinish){const fn=pendingBlindFinish;pendingBlindFinish=null;cancelRoll();fn();return;}
 if(rolling){cancelRoll();if(g.phase==='claim'&&g.mayPeek)peekHidden=true;render();return;}
 if(g.phase==='claim'&&g.mayPeek&&!peekHidden){peekHidden=true;render();}
}
function startGame(){
 cancelRoll();window.PartygamesCelebration?.stop();draftBid=null;hasRolledThisTurn=false;peekHidden=false;
 try{const activeSlots=names.slice(0,count).map((_,i)=>({idx:i,nm:name(i),act:activeFlags[i]!==false})).filter(x=>x.act);if(activeSlots.length<2){const error=document.getElementById('mx-error');if(error)error.textContent=L('Bitte mindestens 2 aktive Spieler auswählen.','Select at least 2 active players.','Bitte tominnst 2 aktive Spelers wählen.');return;}g=new MiaGame(activeSlots.map(x=>x.nm),startLives,MiaGame.random,mode);if(g){g.blindHigher=false;g.slotIndices=activeSlots.map(x=>x.idx);}save();view='handoff';render(true)}catch(e){g=null;const error=document.getElementById('mx-error');if(error)error.textContent=L('Bitte 2–12 unterschiedliche, nicht leere Namen eingeben.','Please enter 2–12 different, non-empty names.','Bitte 2–12 ünnerscheedliche, nich leddige Naams ingeven.')}
}
function leave(destination,force=false){if(!force&&g&&g.phase!=='over'&&typeof window.pgConfirm==='function'){window.pgConfirm(L('Meiern-Partie verlassen? Der Spielstand geht verloren.','Leave Mia? The current game will be lost.','Meiern-Partie verlaten? De Spölstand geiht verloren.'),()=>leave(destination,true));return false}if(!force&&g&&g.phase!=='over'&&!collectionConfirm(L('Meiern-Partie verlassen? Der Spielstand geht verloren.','Leave Mia? The current game will be lost.','Meiern-Partie verlaten? De Spölstand geiht verloren.')))return false;cancelRoll();window.PartygamesCelebration?.stop();draftBid=null;hasRolledThisTurn=false;peekHidden=false;g=null;view='setup';if(destination==='setup')render(true);else{app.hidden=true;out.replaceChildren();menu.inert=false;previousFocus?.focus()}return true}
window.openMeiern=()=>{if(!app.hidden)return;cancelRoll();window.PartygamesCelebration?.stop();draftBid=null;hasRolledThisTurn=false;peekHidden=false;previousFocus=document.activeElement;g=null;view='setup';app.hidden=false;menu.inert=true;render(true)};
window.CollectionGameNav??={};window.CollectionGameNav.mx={within(){return false;},leave,open(){window.openMeiern()}};
window.CollectionNameSources.push(()=>g?g.names:names.slice(0,count).filter((_,i)=>activeFlags[i]!==false));
document.getElementById('mx-exit').onclick=()=>leave('hide');
out.addEventListener('input',e=>{if(e.target.matches('[data-mx-name]')){const i=Number(e.target.dataset.mxName);names[i]=e.target.value;edited[i]=true;save()}});
out.addEventListener('change',e=>{
 if(g)return;
 if(e.target.id==='mx-mode'){mode=e.target.value==='drinks'?'drinks':'lives';save();render();document.getElementById('mx-mode')?.focus()}
 if(e.target.id==='mx-count'){const n=Number(e.target.value);if(Number.isInteger(n)&&n>=2&&n<=12){count=n;window.pgEnsureMinActive?.(activeFlags,count,2);save();render();document.getElementById('mx-count')?.focus();}}
 if(e.target.id==='mx-lives'){startLives=Number(e.target.value);save()}
 if(e.target.matches?.('[data-mx-pos]')){const i=Number(e.target.dataset.mxPos),j=Number(e.target.value);if(Number.isInteger(i)&&Number.isInteger(j)&&i!==j&&i>=0&&i<count&&j>=0&&j<count){const top=app.scrollTop,wt=window.scrollY;window.pgMoveItem(names,i,j);window.pgMoveItem(edited,i,j);window.pgMoveItem(activeFlags,i,j);save();render();const el=out.querySelector(`[data-mx-pos="${j}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}}
});
out.addEventListener('focusin',e=>{const t=e.target;if(t.matches('[data-mx-name]')){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}requestAnimationFrame(()=>{if(document.activeElement===t){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}}})}});
out.addEventListener('click',e=>{
 const tg=e.target.closest('[data-mx-toggle]');if(tg&&!g){const i=Number(tg.dataset.mxToggle);if(i>=0&&i<count){if(activeFlags[i]!==false&&window.pgCountActive(activeFlags,count)<=2)return;const top=app.scrollTop,wt=window.scrollY;activeFlags[i]=activeFlags[i]===false?true:false;save();render();const el=out.querySelector(`[data-mx-toggle="${i}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}return}
 const target=e.target.closest('button[data-mx]');if(!target||target.disabled)return;const a=target.dataset.mx;
 if(a==='start'&&!g){startGame();return}if(!g)return;
 if(a==='ready'&&view==='handoff'){hasRolledThisTurn=false;peekHidden=false;view='turn';render(true);return;}
 else if(a==='unpeek'&&g.phase==='claim'&&peekHidden){peekHidden=false;render(true);return;}
 else if(a==='roll'&&!hasRolledThisTurn&&(g.phase==='roll'||(g.phase==='respond'&&(g.bid!==21||g.blindHigher)))){triggerRoll();}
 else if(a==='blind-higher'&&!hasRolledThisTurn&&g.phase==='respond'&&(g.bid!==21||g.blindHigher)){triggerBlindHigherRoll();}
 else if(a&&a.startsWith('pick-')&&!rolling&&!peekHidden){
  const val=Number(a.slice(5));
  if(allowedBids().includes(val)){draftBid=val;render();return;}
 }
 else if(a==='announce'&&!rolling&&!peekHidden){
  const list=allowedBids();
  const chosen=list.includes(draftBid)?draftBid:list[0];
  if(!chosen)return;
  if(g.phase==='claim'){g.blindHigher=false;g.announce(chosen);buzz(30);draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='handoff';render(true);return;}
 }
 else if(a==='challenge'&&!hasRolledThisTurn&&g.phase==='respond'&&!rolling){g.challenge();buzz([80,50,120]);draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='result';render(true);return;}
 else if(a==='accept'&&g.phase==='respond'&&g.bid===21&&!g.blindHigher&&!rolling){g.acceptMia();buzz(60);draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='result';render(true);return;}
 else if(a==='next'&&g.phase==='round'){g.nextRound();draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='handoff';render(true);return;}
 else if(a==='rematch'&&g.phase==='over'){window.PartygamesCelebration?.stop();const previous=g;g=null;try{g=new MiaGame(previous.names,startLives,MiaGame.random,previous.mode);if(g&&Array.isArray(previous.slotIndices))g.slotIndices=previous.slotIndices.slice();draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='handoff';render(true)}catch(e){g=previous}}
 else if(a==='end'&&drinking()&&g.phase==='round'){g.phase='over';render(true);return;}
 else if(a==='setup'&&g.phase==='over'){window.PartygamesCelebration?.stop();g=null;draftBid=null;hasRolledThisTurn=false;peekHidden=false;view='setup';render(true)}
});
function rulesHTML(){return L(
`<p>Auch Mäxchen, Mäxle oder Lügenmax. Offline für 2–12 Menschen an einem Gerät. Keine KI. Wählt den Lebensmodus oder den optionalen Trinkmodus für Volljährige.</p>
<h3>1. Vorbereitung</h3><p>Namen in Sitzreihenfolge eingeben. Gespielt wird im Uhrzeigersinn, ausgeschiedene Personen werden übersprungen. Im Lebensmodus wählt ihr 3, 5 oder 6 Leben pro Person (Standard: 3). Im Trinkmodus gibt es keine Leben und kein Ausscheiden. Die Startperson wird zufällig bestimmt.</p>
<h3>2. Rangfolge – niedrig nach hoch</h3><p class="mx-rank">31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65 · 11, 22, 33, 44, 55, 66 · 21</p><p>Der höhere Würfel ist die Zehnerstelle: 5 und 3 ergeben 53. Pasche schlagen alle normalen Würfe; 21 (Mäxchen) schlägt alles. Keine „kleines Mäxchen“-Sonderregel für 31.</p>
<h3>3. Übergabe, Würfeln und ansagen</h3><p>Nach der Übergabe und Bestätigung über „Weiter“ würfelst du (per Button „Würfeln“). Nach dem Würfeln ist Anzweifeln nicht mehr möglich; deine Würfel werden direkt aufgedeckt, damit du deinen Wert ansagen und weitergeben kannst.</p>
<h3>4. Glauben, blind ansagen oder anzweifeln</h3><p>Wer dran ist, kann nach „Weiter“ entweder glauben und neu würfeln, „Blind höher sagen – würfeln und weitergeben“ wählen (mindestens einen Rang höher als zuvor; beim nächsten Spieler steht nur „hat „höher“ angesagt“ – auch nach 66 bleibt das neutral, sodass unaufmerksames Weiterwürfeln bei Anzweifeln zum Verlust führt) oder anzweifeln und aufdecken (nur vor dem eigenen Würfeln).</p>
<h3>5. Mäxchen und Rundenende</h3><p>Im Lebensmodus gilt: 21 lässt sich nicht überbieten. Entweder ungeprüft akzeptieren (ein Leben verlieren) oder anzweifeln: Ist es wirklich 21, verliert die zweifelnde Person zwei Leben; andernfalls verliert die ansagende Person zwei Leben. Leben sinken nie unter null.</p>
<h3>6. Trinkmodus (18+)</h3><p>Wer die Runde verliert, muss einen trinken. Das gilt auch bei Mäxchen: Akzeptieren, ein enttarnter Bluff oder ein gescheiterter Zweifel lösen genau eine Trinkaufforderung aus, keine Verdopplung. Es gibt keine Leben, kein Ausscheiden und keinen automatischen Gesamtsieg. Die betroffene Person beginnt die nächste Runde. Ihr beendet das Spiel selbst über „Spiel beenden“ (inkl. Trinkbilanz und Statistik-Eintrag) oder verlasst es über „Zum Menü“.</p>
<p>Der Trinkmodus ist für Volljährige. Teilnahme bleibt freiwillig; alkoholfreie Getränke sind genauso möglich. Trinkaufforderungen sind keine Pflicht und können ausgelassen werden.</p><h3>7. Privatsphäre und unsere Variante</h3><p>Nach der Ansage bleiben die Würfel verdeckt und ein Übergabe-Bildschirm verhindert versehentliche Aktionen beim Weitergeben. Bei App-Wechsel oder Öffnen von Dialogen werden offene Würfel zusätzlich verdeckt und lassen sich per Tippen wieder aufdecken. Namen und Einstellungen werden lokal gespeichert, geheime Würfe und laufende Partien nicht. Neuladen beendet die Partie. Schützt euren Bildschirm beim Nachsehen vor neugierigen Blicken.</p>
<p>Es gibt viele Hausregeln. Diese App verwendet ausdrücklich: strikt steigende Ansagen, erlaubtes Untertreiben und blindes Höherwürfeln mit Weitergabe, im Lebensmodus zwei Strafleben bei angezweifeltem Mäxchen für die unterlegene Person, Ausscheiden bei null Leben und Sieg für die letzte verbleibende Person. Im Trinkmodus verwenden wir stattdessen genau eine Trinkaufforderung pro verlorener Runde ohne Ausscheiden. Der Zweipersonenmodus ist unsere Anpassung.</p>`,
`<p>Known in German as Meiern, Mäxchen, Mäxle or Lügenmax. Offline for 2–12 human players on one device. No AI. Choose lives mode or the optional adults-only drinking mode.</p>
<h3>1. Setup</h3><p>Enter names in seating order. Play clockwise, skipping eliminated players. In lives mode, choose 3, 5 or 6 lives each (default: 3). Drinking mode has no lives or elimination. The starting player is chosen at random.</p>
<h3>2. Ranking – low to high</h3><p class="mx-rank">31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65 · 11, 22, 33, 44, 55, 66 · 21</p><p>The higher die is the tens digit: 5 and 3 make 53. Doubles beat ordinary rolls; 21 (Mia) beats everything. There is no special “little Mia” rule for 31.</p>
<h3>3. Handoff, roll and bid</h3><p>After passing the device and tapping “Continue”, roll (tap “Roll dice”). Challenging is disabled once you roll; your dice are revealed directly so you can announce your value and pass.</p>
<h3>4. Believe, bid blind or challenge</h3><p>After tapping “Continue”, you can believe and reroll, choose “Bid blind higher – roll and pass” (at least one rank higher than before; the next player only sees “called “higher”” — even after 66 it stays neutral, so rolling on carelessly loses the round if challenged), or challenge and reveal (only before rolling yourself).</p>
<h3>5. Mia and round end</h3><p>In lives mode: 21 cannot be beaten. Accept without looking and lose one life, or challenge: a real 21 costs the challenger two lives; a false Mia costs the bidder two lives. Lives never fall below zero.</p>
<h3>6. Drinking mode (18+)</h3><p>Whoever loses the round takes a drink. This also applies to Mia: accepting, a caught bluff or a failed challenge triggers exactly one drinking prompt, never a double penalty. There are no lives, eliminations or automatic overall winner. The losing player starts the next round. End the game yourself using “End game” (recording the drinking tally in statistics) or leave via “Main menu”.</p>
<p>This mode is for adults. Participation is voluntary and alcohol-free drinks are welcome. Prompts are not an obligation and may be skipped.</p><h3>7. Privacy and our ruleset</h3><p>After announcing a bid, the dice stay covered and a handoff screen prevents accidental taps while passing the device. Switching apps or opening dialogs also hides open dice behind a tap-to-reveal button. Names and setup are stored locally; secret rolls and games in progress are not. Reloading ends the game. Keep other people from viewing the screen while peeking.</p>
<p>Many house rules exist. This app explicitly uses strictly increasing bids, permitted understating and blind higher rolling with pass, in lives mode a two-life penalty for the losing side of a Mia challenge, elimination at zero lives and a last-survivor win. Drinking mode instead uses exactly one drinking prompt per round lost, with no elimination. Two-player play is our adaptation.</p>`,
`<p>Ok Mäxchen, Mäxle oder Lügenmax nöömt. Offline för 2–12 Minschen an een Gerät. Keene KI. Wählt den Levensmodus oder den optionalen Drinkmodus för Volljährige.</p>
<h3>1. Vörbereiden</h3><p>Naams in Sitzreeg ingeven. Spölt warrt in Klockenrichtung, utscheedene Lüüd warrt översprungen. In’n Levensmodus wählt ji 3, 5 oder 6 Leven pro Person (Standard: 3). In’n Drinkmodus gifft dat keene Leven un keen Utscheden. De Startperson warrt tofällig bestimmt.</p>
<h3>2. Reeg – vun leeg na hoog</h3><p class="mx-rank">31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65 · 11, 22, 33, 44, 55, 66 · 21</p><p>De högere Wörpel is de Teihnersteed: 5 un 3 geevt 53. Pasche slaht all normalen Wörp; 21 (Mäxchen) sleiht allens. Keene „lüttje Mäxchen“-Sünnerregel för 31.</p>
<h3>3. Övergaav, Wörpeln un anseggen</h3><p>Na de Övergaav un dat Bestätigen över „Wieder“ wörpelst du (mit’n Knoop „Wörpeln“). Na dat Wörpeln is Anzwiefeln nich mehr mööglich; diene Wörpel warrt direkt updeckt, dormit du dienen Weert anseggen un wiedergeven kannst.</p>
<h3>4. Glöven, blinn anseggen oder anzwiefeln</h3><p>Wokeen dran is, kann na „Wieder“ entweder glöven un nee wörpeln, „Blind hööger seggen – wörpeln un wiedergeven“ wählen (tominnst eenen Rang hööger as vörher; bi’n nächsten Speler steiht bloots „hett ‚hööger‘ anseggt“ – ok na 66 blifft dat neutral, so dat unupmerksam Wiederwörpeln bi’t Anzwiefeln to’n Verlust föhrt) oder anzwiefeln un updecken (bloots vör dat egen Wörpeln).</p>
<h3>5. Mäxchen un Runnenenn</h3><p>In’n Levensmodus gellt: 21 lett sik nich övertrumpfen. Entweder unpröövt annehmen (een Leven verleren) oder anzwiefeln: Is dat würklich 21, verleert de zwiefelnde Person twee Leven; anners verleert de anseggende Person twee Leven. Leven fallt nie ünner null.</p>
<h3>6. Drinkmodus (18+)</h3><p>Wokeen de Runn verleert, mutt eenen drinken. Dat gellt ok bi Mäxchen: Annehmen, een opdeckten Bluff oder een fehlslagen Twiefel lööst genau eene Drinken-Opforderung ut, keene Verdubbeln. Dat gifft keene Leven, keen Utscheden un keenen automaatschen Gesamtsieg. De bedropene Person fangt de nächste Runn an. Ji maakt dat Spöl sülvst to Enn över „Spöl beenen“ (inkl. Drinkbilanz un Statistik-Indrag) oder verlaat dat över „To’n Menü“.</p>
<p>De Drinkmodus is för Volljährige. Mitmaken blifft freewillig; alkoholfreeje Getränke sünd jüstso mööglich. Drinken-Opfordern sünd keene Pflicht un könnt utlaten warrn.</p><h3>7. Privatheit un uns Variant</h3><p>Na de Ansag blievt de Wörpel verdeckt un een Övergaav-Bildschirm schütt vör versehentliche Akschoonen bi’t Wiedergeven. Bi App-Wessel oder Upmaken vun Dialogen warrt apene Wörpel tosätzlich verdeckt un laat sik per Tipp wedder updecken. Naams un Instellungen warrt lokal spiekert, geheime Wörp un lopende Partien nich. Neeladen maakt de Partie to Enn. Schütt juggen Bildschirm bi’t Nakieken vör nieschierige Blicke.</p>
<p>Dat gifft vele Huusregeln. Disse App bruukt utdrücklich: strikt stiegende Ansagen, verlöövt Ünnerdrieven un blind Höögerwörpeln mit Wiedergaav, in’n Levensmodus twee Straafleven bi anzwiefelt Mäxchen för de ünnerlegene Person, Utscheden bi null Leven un Sieg för de letzte överblievene Person. In’n Drinkmodus bruukt wi stattdessen genau eene Drinken-Opforderung pro verloren Runn ahn Utscheden. De Tweespelermodus is uns Anpassung.</p>`)+
 '<h3>'+L('Regelquellen','Rule sources','Regelquellen')+'</h3><ul><li><a href="https://mmsi.ch/meiern" target="_blank" rel="noopener noreferrer">Meiern – mmsi</a></li><li><a href="https://en.doc.boardgamearena.com/Gamehelpmia" target="_blank" rel="noopener noreferrer">Mia – Board Game Arena</a></li><li><a href="https://en.wikipedia.org/wiki/Mia_(game)" target="_blank" rel="noopener noreferrer">Mia (game)</a></li></ul><p>'+L('Die vollständige Anleitung oben ist offline verfügbar; nur die Quellenlinks brauchen Internet.','The complete rules above are available offline; only source links require internet.','De vullstännige Anleiden baven is offline verfögbar; bloots de Quellenlinks bruukt Internet.')+'</p>'}
function renderRules(){document.getElementById('mx-rules-title').textContent=L('Meiern – Spielregeln','Mia – Rules','Meiern – Spölregeln');document.getElementById('mx-rules-close').textContent=L('Schließen','Close','Tomaken');document.getElementById('mx-rules-content').innerHTML=rulesHTML()}
window.openMeiernRules=()=>{rulesFocus=document.activeElement;cover();renderRules();if(!rules.open)rules.showModal()};
document.getElementById('mx-rules-button').onclick=window.openMeiernRules;document.getElementById('mx-rules-close').onclick=()=>rules.close();rules.addEventListener('close',()=>{if(rulesFocus?.isConnected)rulesFocus.focus();else document.getElementById('mx-rules-button')?.focus()});
document.getElementById('update-bell').addEventListener('click',cover,true);
window.addEventListener('collection-languagechange',()=>{if(!app.hidden)render();if(rules.open)renderRules()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cover()});window.addEventListener('pagehide',cover);window.addEventListener('blur',cover);
window.addEventListener('beforeunload',e=>{if(g&&g.phase!=='over'&&!window.partygamesExitApproved&&!window.partygamesUpdateApproved){e.preventDefault();e.returnValue=''}});
})();
