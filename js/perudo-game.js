(()=>{
'use strict';
const app=document.getElementById('pr-app'),out=document.getElementById('pr-content'),menu=document.getElementById('screen-menu'),rules=document.getElementById('pr-rules');
if(!app||!out||!menu||!rules)return;
const L=window.collectionL;
const esc=window.escapeHTML;
const PALETTE=window.COLLECTION_PLAYER_PALETTE.slice(0,6);
const MAX_DICE=5;
let names=PALETTE.map((_,i)=>'Spieler '+(i+1));
let edited=Array(6).fill(false);
let count=4;
let activeFlags=Array(6).fill(true);
let rulePalifico=true;
let ruleCalza=true;
let ruleWildOnes=true;
function savePerudoSetup(){try{localStorage.setItem('collection-perudo-setup',JSON.stringify({names,edited,activeFlags,count,rulePalifico,ruleCalza,ruleWildOnes}))}catch(_){}}
try{
 const st=JSON.parse(localStorage.getItem('collection-perudo-setup'));
 if(st&&Array.isArray(st.names)){names=names.map((n,i)=>{const v=typeof st.names[i]==='string'?st.names[i].trim().slice(0,24):'';return v||n;});}
 if(st&&Array.isArray(st.edited)){edited=edited.map((v,i)=>st.edited[i]===true&&names[i]!=='Spieler '+(i+1));}
 if(st&&Array.isArray(st.activeFlags)){activeFlags=activeFlags.map((_,i)=>st.activeFlags[i]!==false);}
 if(st&&Number.isInteger(st.count)&&st.count>=2&&st.count<=6)count=st.count;
 window.pgEnsureMinActive?.(activeFlags,count,2);
 if(st&&typeof st.rulePalifico==='boolean')rulePalifico=st.rulePalifico;
 if(st&&typeof st.ruleCalza==='boolean')ruleCalza=st.ruleCalza;
 if(st&&typeof st.ruleWildOnes==='boolean')ruleWildOnes=st.ruleWildOnes;
}catch(_){}
let g=null,previousFocus=null,rulesFocus=null,rolling=false,rollTimer=null,epoch=0;

function rand(n){
 const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;
 do{crypto.getRandomValues(a)}while(a[0]>=limit);
 return a[0]%n;
}
function rollDice(n){return Array.from({length:n},()=>rand(6)+1);}
function pName(i){
 if(g)return g.players[i].name;
 const raw=names[i];
 return !edited[i]&&/^(Spieler|Player) \d+$/.test(raw)?L('Spieler ','Player ','Speler ')+(i+1):raw;
}
const person=i=>'<span data-no-translate>'+esc(pName(i))+'</span>';
const buzz=window.PartygamesUI.buzz;

function cancelRoll(){
 epoch++;
 clearTimeout(rollTimer);
 rollTimer=null;
 rolling=false;
 app.classList.remove('pr-rolling');
}

function dieSVG(val,pal){return window.PartygamesUI.dieSVG(val,{pal,highlightOne:true,inset:4,strokeWidth:5,pipRadius:8.8});}

function hiddenDieSVG(pal){return window.PartygamesUI.hiddenDieSVG({pal,inset:4,strokeWidth:5,textY:64});}

function canRollNow(){
 return !!g&&!app.hidden&&!document.hidden&&!document.querySelector('dialog[open]')&&!rolling&&g.phase==='handoff'&&!g.roundRolled&&!g.currentBid&&g.current===g.starter;
}
function triggerRoll(){
 if(!canRollNow())return;
 const p=g.players[g.current];
 if(!p||p.out||p.dice.length<=0)return;
 rolling=true;
 app.classList.add('pr-rolling');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 buzz(reduced?30:[40,45,40,45,65]);
 render();
 const ticket=++epoch;
 rollTimer=setTimeout(()=>{
  if(ticket!==epoch||!g)return;
  for(const player of g.players){if(!player.out)player.dice=rollDice(player.dice.length)}
  g.roundRolled=true;
  g.revealed=false;
  g.draftBid=defaultNextBid(g);
  g.phase='turn';
  rolling=false;
  app.classList.remove('pr-rolling');
  render(true);
 },reduced?90:780);
}

function totalActiveDice(state){
 return state.players.reduce((sum,p)=>sum+(p.out?0:p.dice.length),0);
}

function countMatchingDice(state,face){
 const wild=state.ruleWildOnes&&!state.palificoActive&&face!==1;
 let total=0;
 for(const p of state.players){
  if(p.out)continue;
  for(const d of p.dice){
   if(d===face||(wild&&d===1))total++;
  }
 }
 return total;
}

function isBidValid(nextQty,nextFace,state){
 if(!Number.isInteger(nextQty)||!Number.isInteger(nextFace)||nextQty<1||nextFace<1||nextFace>6)return false;
 const maxDice=totalActiveDice(state);
 if(nextQty>maxDice)return false;
 const cur=state.currentBid;
 if(!cur){
  if(state.palificoActive||!state.ruleWildOnes)return true;
  return nextFace>=2&&nextFace<=6;
 }
 if(state.palificoActive){
  return nextFace===cur.face&&nextQty>cur.qty;
 }
 const wild=state.ruleWildOnes;
 if(!wild){
  if(nextQty>cur.qty)return true;
  if(nextQty===cur.qty&&nextFace>cur.face)return true;
  return false;
 }
 const curIsOne=cur.face===1;
 const nextIsOne=nextFace===1;
 if(!curIsOne&&!nextIsOne){
  if(nextQty>cur.qty)return true;
  if(nextQty===cur.qty&&nextFace>cur.face)return true;
  return false;
 }
 if(!curIsOne&&nextIsOne){
  const minOnes=Math.ceil(cur.qty/2);
  return nextQty>=Math.max(1,minOnes);
 }
 if(curIsOne&&!nextIsOne){
  const minNormal=cur.qty*2+1;
  return nextQty>=minNormal;
 }
 return nextQty>cur.qty;
}

function defaultNextBid(state){
 const maxDice=Math.max(1,totalActiveDice(state));
 if(!state.currentBid){
  return {qty:1,face:(state.palificoActive||!state.ruleWildOnes)?1:2};
 }
 const cur=state.currentBid;
 if(state.palificoActive){
  return {qty:Math.min(maxDice,cur.qty+1),face:cur.face};
 }
 if(state.ruleWildOnes&&cur.face!==1){
  if(cur.face<6&&isBidValid(cur.qty,cur.face+1,state))return {qty:cur.qty,face:cur.face+1};
  return {qty:Math.min(maxDice,cur.qty+1),face:cur.face};
 }
 if(state.ruleWildOnes&&cur.face===1){
  const minN=cur.qty*2+1;
  if(minN<=maxDice)return {qty:minN,face:2};
  return {qty:Math.min(maxDice,cur.qty+1),face:1};
 }
 if(cur.face<6)return {qty:cur.qty,face:cur.face+1};
 return {qty:Math.min(maxDice,cur.qty+1),face:2};
}

function minValidQtyForFace(face,state){
 const maxDice=totalActiveDice(state);
 for(let q=1;q<=maxDice;q++){if(isBidValid(q,face,state))return q;}
 return 0;
}
function nextAliveIndex(players,fromIdx){
 const n=players.length;
 for(let step=1;step<=n;step++){
  const idx=(fromIdx+step)%n;
  if(!players[idx].out&&players[idx].dice.length>0)return idx;
 }
 return -1;
}

function aliveCount(players){
 return players.filter(p=>!p.out&&p.dice.length>0).length;
}

function startNewMatch(reuseNames=null){
 cancelRoll();
 window.PartygamesCelebration?.stop();
 const activeSlots=Array.isArray(reuseNames)&&reuseNames.length>=2
  ?reuseNames.map((entry,i)=>typeof entry==='object'&&entry?{name:String(entry.name||'').trim().slice(0,24)||L('Spieler ','Player ','Speler ')+(i+1),slotIdx:Number.isInteger(entry.slotIdx)?entry.slotIdx:i}:{name:String(entry||'').trim().slice(0,24)||L('Spieler ','Player ','Speler ')+(i+1),slotIdx:i})
  :names.slice(0,count).map((_,i)=>({i,act:activeFlags[i]!==false})).filter(x=>x.act).map(({i})=>{
   const t=pName(i).trim();
   return {name:t?t.slice(0,24):L('Spieler ','Player ','Speler ')+(i+1),slotIdx:i};
  });
 if(activeSlots.length<2){const err=document.getElementById('pr-error');if(err)err.textContent=L('Bitte mindestens 2 aktive Spieler auswählen.','Select at least 2 active players.','Bitte tominnst 2 aktive Spelers wählen.');return;}
 const active=activeSlots.map(s=>s.name);
 if(new Set(active.map(n=>n.toLocaleLowerCase())).size!==active.length){
  const err=document.getElementById('pr-error');
  if(err)err.textContent=L('Bitte für jeden Spieler einen eindeutigen Namen eingeben.','Please enter a unique name for each player.','Bitte för jeden Speler eenen eendüdigen Naam ingeven.');
  return;
 }
 const firstStarter=rand(active.length);
 g={
  round:1,
  starter:firstStarter,
  current:firstStarter,
  lastBidder:null,
  currentBid:null,
  palificoActive:false,
  palificoUsedBy:Array(active.length).fill(false),
  phase:'pass',
  roundRolled:false,
  revealed:false,
  showdown:null,
  winner:null,
  history:[],
  rulePalifico,
  ruleCalza,
  ruleWildOnes,
  players:activeSlots.map(s=>({
   name:s.name,
   slotIdx:s.slotIdx,
   pal:PALETTE[s.slotIdx%PALETTE.length],
   dice:Array(MAX_DICE).fill(null),
   out:false
  }))
 };
 g.draftBid=defaultNextBid(g);
 playSoundCue();
 render(true);
}

function startNextRound(openIdx){
 if(!g||g.phase!=='showdown')return;
 cancelRoll();
 const alive=aliveCount(g.players);
 if(alive<=1){
  const wIdx=g.players.findIndex(p=>!p.out&&p.dice.length>0);
  g.phase='gameOver';
  g.winner=wIdx>=0?wIdx:0;
  render(true);
  return;
 }
 let starter=typeof openIdx==='number'&&openIdx>=0&&!g.players[openIdx].out?openIdx:nextAliveIndex(g.players,g.starter);
 if(starter<0)starter=g.players.findIndex(p=>!p.out);
 const prevLostToOne=g.showdown?.palificoTriggeredBy;
 const triggerPalifico=g.rulePalifico&&alive>=3&&typeof prevLostToOne==='number'&&!g.players[prevLostToOne].out&&g.players[prevLostToOne].dice.length===1&&!g.palificoUsedBy[prevLostToOne];
 if(triggerPalifico){
  g.palificoActive=true;
  g.palificoUsedBy[prevLostToOne]=true;
  starter=prevLostToOne;
 }else{
  g.palificoActive=false;
 }
 g.round++;
 g.starter=starter;
 g.current=starter;
 g.lastBidder=null;
 g.currentBid=null;
 g.showdown=null;
 g.roundRolled=false;
 g.revealed=false;
 for(const p of g.players){
  if(!p.out&&p.dice.length>0){
   p.dice=Array(p.dice.length).fill(null);
  }else{
   p.out=true;p.dice=[];
  }
 }
 g.draftBid=defaultNextBid(g);
 g.phase='pass';
 render(true);
}

function playSoundCue(){
 try{if(typeof playKnock==='function')playKnock();}catch(_){}
}

function resolveBid(){
 if(!g||g.phase!=='turn'||!g.roundRolled||rolling)return;
 const qty=Number(g.draftBid?.qty);
 const face=Number(g.draftBid?.face);
 if(!isBidValid(qty,face,g))return;
 g.currentBid={qty,face,by:g.current};
 g.lastBidder=g.current;
 playSoundCue();
 const nxt=nextAliveIndex(g.players,g.current);
 if(nxt<0){
  g.phase='gameOver';g.winner=g.current;render(true);return;
 }
 g.current=nxt;
 g.revealed=false;
 g.draftBid=defaultNextBid(g);
 g.phase='pass';
 render(true);
}

function canChallenge(){
 return !!g&&g.phase==='turn'&&g.roundRolled&&!rolling&&!!g.currentBid&&Number.isInteger(g.lastBidder)&&g.current!==g.lastBidder&&!g.players[g.current].out;
}
function canCallCalza(){
 return canChallenge()&&!!g.ruleCalza&&!g.palificoActive&&aliveCount(g.players)>=3;
}
function snapshotDice(){return g.players.map(p=>p.dice.slice())}

function resolveDudo(){
 if(!canChallenge())return;
 const challenger=g.current;
 const bidder=g.lastBidder;
 const bid=g.currentBid;
 const diceBefore=snapshotDice();
 const actual=countMatchingDice(g,bid.face);
 const wildNote=(!g.palificoActive&&g.ruleWildOnes&&bid.face!==1)?L(' (inkl. 1er als Joker)',' (incl. 1s wild)',' (inkl. 1er as Joker)'):'';
 const challengerLost=actual>=bid.qty;
 const challengerWon=!challengerLost;
 const loserIdx=challengerLost?challenger:bidder;
 const loser=g.players[loserIdx];
 const prevCount=loser.dice.length;
 loser.dice.pop();
 if(loser.dice.length===0)loser.out=true;
 const palificoTriggered=(!loser.out&&loser.dice.length===1&&prevCount>1&&g.rulePalifico&&aliveCount(g.players)>=3&&!g.palificoUsedBy[loserIdx])?loserIdx:null;
 const nextStarter=!loser.out?loserIdx:nextAliveIndex(g.players,loserIdx);
 g.showdown={
  type:'dudo',diceBefore,
  caller:challenger,
  bidder,
  bid,
  actual,
  wildNote,
  challengerWon,
  loser:loserIdx,
  gained:null,
  palificoTriggeredBy:palificoTriggered,
  nextStarter
 };
 g.history.push({round:g.round,type:'Dudo',caller:challenger,bidder,bid:{...bid},actual,wildNote,challengerWon,loser:loserIdx,diceBefore});g.phase='showdown';
 playSoundCue();
 render(true);
}

function resolveCalza(){
 if(!canCallCalza())return;
 const caller=g.current;
 const bid=g.currentBid;
 const diceBefore=snapshotDice();
 const actual=countMatchingDice(g,bid.face);
 const wildNote=(!g.palificoActive&&g.ruleWildOnes&&bid.face!==1)?L(' (inkl. 1er als Joker)',' (incl. 1s wild)',' (inkl. 1er as Joker)'):'';
 const exact=actual===bid.qty;
 const pCaller=g.players[caller];
 const previousCount=pCaller.dice.length;
 let loserIdx=null,gained=false;
 if(exact){
  if(pCaller.dice.length<MAX_DICE){
   pCaller.dice.push(null);
   gained=true;
  }
 }else{
  pCaller.dice.pop();
  if(pCaller.dice.length===0)pCaller.out=true;
  loserIdx=caller;
 }
 g.showdown={
  type:'calza',diceBefore,
  caller,
  bidder:g.lastBidder,
  bid,
  actual,
  wildNote,
  exact,
  gained,
  loser:loserIdx,
  palificoTriggeredBy:(!exact&&!pCaller.out&&pCaller.dice.length===1&&previousCount>1&&g.rulePalifico&&aliveCount(g.players)>=3&&!g.palificoUsedBy[caller])?caller:null,
  nextStarter:pCaller.out?nextAliveIndex(g.players,caller):caller
 };
 g.history.push({round:g.round,type:'Calza',caller,bidder:g.lastBidder,bid:{...bid},actual,wildNote,exact,gained,loser:loserIdx,diceBefore});
 g.phase='showdown';
 playSoundCue();
 render(true);
}

function bidSummaryText(bid){
 if(!bid)return L('Noch kein Gebot in dieser Runde.','No bid yet this round.','Noch keen Gebot in dieser Runn.');
 const faceLabel=bid.face===1?L('Einsen (Paco)','Ones (Paco)','Einsen (Paco)'):String(bid.face);
 return bid.qty+'× '+faceLabel;
}

function renderSetup(){
 out.innerHTML='<p class="pr-note">'+esc(L('2–6 Spieler · Ein Gerät · Farbige Würfel · Dudo, Palifico & Calza','2–6 players · One device · Colored dice · Dudo, Palifico & Calza','2–6 Speler · Een Gerät · Farbige Wörpel · Dudo, Palifico & Calza'))+'</p>'
  +'<div class="pr-box"><div class="pg-setup-head-row"><h2>'+esc(L('Auf einem Gerät spielen','Play on one device','Up een Gerät spölen'))+'</h2></div>'
  +'<div class="pr-setup-grid">'
  +'<div><label for="pr-count">'+esc(L('Spieleranzahl (2–6)','Players (2–6)','Spelertahl (2–6)'))+'</label><select id="pr-count">'
  +[2,3,4,5,6].map(n=>'<option value="'+n+'"'+(count===n?' selected':'')+'>'+n+'</option>').join('')
  +'</select></div>'
  +'<div><label for="pr-wild">'+esc(L('Einsen (Paco) als Joker','Ones (Paco) wild','Einsen (Paco) als Joker'))+'</label><select id="pr-wild">'
  +'<option value="1"'+(ruleWildOnes?' selected':'')+'>'+esc(L('Ja (Standard)','Yes (Standard)','Ja (Standard)'))+'</option>'
  +'<option value="0"'+(!ruleWildOnes?' selected':'')+'>'+esc(L('Nein (keine Joker)','No (no wilds)','Nee (keene Joker)'))+'</option>'
  +'</select></div>'
  +'<div><label for="pr-palifico">'+esc(L('Sonderrunde Palifico','Palifico special round','Sünnerrunn Palifico'))+'</label><select id="pr-palifico">'
  +'<option value="1"'+(rulePalifico?' selected':'')+'>'+esc(L('Aktiv (bei 1 Würfel)','Enabled (at 1 die)','Aktiv (bi 1 Wörpel)'))+'</option>'
  +'<option value="0"'+(!rulePalifico?' selected':'')+'>'+esc(L('Aus','Disabled','Ut'))+'</option>'
  +'</select></div>'
  +'<div><label for="pr-calza">'+esc(L('Sonderruf Calza (Punktlandung)','Calza exact call','Sünnerroop Calza (Nipp drop)'))+'</label><select id="pr-calza">'
  +'<option value="1"'+(ruleCalza?' selected':'')+'>'+esc(L('Aktiv (ab 3 Sp., nicht in Palifico)','Enabled (3+ players, not in Palifico)','Aktiv (af 3 Sp., nich bi Palifico)'))+'</option>'
  +'<option value="0"'+(!ruleCalza?' selected':'')+'>'+esc(L('Aus','Disabled','Ut'))+'</option>'
  +'</select></div>'
  +'</div>'
  
  +'<h3>'+esc(L('Spieler & Würfelfarben','Players & dice colors','Spelers & Wörpelfarven'))+'</h3>'
  +(()=>{const activeCount=window.pgCountActive(activeFlags,count),minLock=window.pgMinActiveTitle(2);return Array.from({length:count},(_,i)=>{
   const pal=PALETTE[i%PALETTE.length];
   const isAct=activeFlags[i]!==false;
   const lockPause=isAct&&activeCount<=2;
   return '<div class="pr-player-setup'+(isAct?'':' pg-player-inactive')+'">'
    +'<span class="pr-swatch" style="background:'+pal.die+'" aria-hidden="true"></span>'
    +'<select class="pg-roster-pos" data-pr-pos="'+i+'" data-no-translate aria-label="'+esc(L('Position von Spieler ','Position of player ','Positschoon vun Speler ')+(i+1))+'" title="'+esc(L('Position ändern','Change position','Positschoon ännern'))+'">'+Array.from({length:count},(_,k)=>'<option value="'+k+'"'+(k===i?' selected':'')+'>'+(k+1)+'.</option>').join('')+'</select>'
    +'<input id="pr-name-'+i+'" data-pr-name="'+i+'" value="'+esc(pName(i))+'" size="1" maxlength="24" autocomplete="off" spellcheck="false" aria-label="'+esc(L('Spieler ','Player ','Speler ')+(i+1))+'">'
    +'<button type="button" class="pg-roster-toggle'+(isAct?'':' is-inactive')+'" data-pr-toggle="'+i+'" aria-pressed="'+isAct+'"'+(lockPause?' disabled title="'+esc(minLock)+'" aria-label="'+esc(minLock)+'"':'')+'>'+(isAct?L('Aktiv','Active','Aktiv'):L('Pause','Paused','Pause'))+'</button>'
    +'</div>';
  }).join('');})()
  +'<p id="pr-error" role="alert"></p>'
  +'<button type="button" data-pr="start" class="pr-primary" style="width:100%;margin-top:12px">'+esc(L('Runde starten','Start game','Runn starten'))+'</button>'
  +'</div>';
}

function renderPlayersStrip(){
 return '<div class="pr-players-strip">'+g.players.map((p,i)=>{
  const isTurn=g.phase!=='gameOver'&&g.phase!=='showdown'&&i===g.current;
  return '<div class="pr-player-chip'+(isTurn?' pr-is-turn':'')+(p.out?' pr-is-out':'')+'" style="--pr-p-color:'+p.pal.die+'">'
   +'<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">'
   +'<strong style="overflow-wrap:anywhere">'+person(i)+'</strong>'
   +'</div>'
   +'<div style="margin-top:4px;font-weight:800;color:#fde68a">'
   +(p.out?esc(L('Ausgeschieden','Eliminated','Utscheeden')):p.dice.length+' '+esc(p.dice.length===1?L('Würfel','die','Wörpel'):L('Würfel','dice','Wörpel')))
   +'</div></div>';
 }).join('')+'</div>';
}

function renderPlay(){
 const curP=g.players[g.current];
 const totalDice=totalActiveDice(g);
 const statusBadges=[
  L('Runde ','Round ','Runn ')+g.round,
  L('Würfel im Spiel: ','Dice in play: ','Wörpel im Spöl: ')+totalDice,
  g.palificoActive?L('⚡ PALIFICO (1er normal, Zahl fix, kein Calza)','⚡ PALIFICO (1s not wild, face locked, no Calza)','⚡ PALIFICO (1er normal, Tall fast, keen Calza)'):(g.ruleWildOnes?L('★ 1er = Joker','★ 1s wild','★ 1er = Joker'):L('1er normal','1s normal','1er normal'))
 ].filter(Boolean).join(' · ');


 if(g.phase==='pass'){
  const prevBidLine=g.currentBid
   ?'<p style="font-size:17px;font-weight:900;color:#fde68a;margin:10px 0">'+person(g.lastBidder)+esc(L(' hat ',' bid ',' hett '))+esc(bidSummaryText(g.currentBid))+esc(L(' angesagt.','.',' anseggt.'))+'</p>'
   :'<p class="pr-note" style="margin:10px 0">'+esc(L('Neue Runde – noch kein Gebot angesagt.','New round — no bid yet.','Neeje Runn – noch keen Gebot anseggt.'))+'</p>';
  out.innerHTML='<p class="pr-note">'+esc(statusBadges)+'</p>'
   +renderPlayersStrip()
   +'<div class="pr-box" style="text-align:center;border-color:'+curP.pal.die+'">'
   +'<p class="pr-note" style="text-transform:uppercase;letter-spacing:.06em;font-weight:800">'+esc(L('Gerät übergeben','Pass the device','Gerät övergeven'))+'</p>'
   +prevBidLine
   +'<h2 style="margin:8px 0 6px">'+esc(L('Nächster Spieler ist ','Next player is ','Nächster Speler is '))+person(g.current)+'</h2>'
   +'<p class="pr-note">'+esc(curP.dice.length+' '+(curP.dice.length===1?L('Würfel','die','Wörpel'):L('Würfel','dice','Wörpel')))+'</p>'
   
   +'<button type="button" data-pr="ready-to-roll" class="pr-primary" style="width:100%;margin-top:14px">'+esc(L('Ich bin bereit','I’m ready','Ik bün klaar'))+'</button>'
   +'</div>';
  return;
 }

 if(g.phase==='handoff'){
  out.innerHTML='<p class="pr-note">'+esc(statusBadges)+'</p>'
   +renderPlayersStrip()
   +'<div class="pr-box" style="border-color:'+curP.pal.die+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h2 style="margin:0">'+person(g.current)+'</h2>'
   +'<span class="pr-note">'+esc(curP.dice.length+' '+(curP.dice.length===1?L('Würfel','die','Wörpel'):L('Würfel','dice','Wörpel')))+'</span>'
   +'</div>'
   +(g.currentBid?'<p style="font-size:16px;font-weight:800;color:#fde68a">'+esc(L('Zu überbieten: ','Bid to beat: ','To övertrumpfen: '))+esc(bidSummaryText(g.currentBid))+' <span class="pr-note">('+esc(pName(g.lastBidder))+')</span></p>':'<p class="pr-note">'+esc(L('Rundenstart: Alle verbliebenen Würfel werden einmal verdeckt geworfen.','Round start: roll all remaining dice once, face down.','Runnenstart: All Wörpels, de över sünd, warrt eenmaal verdeckt smeten.'))+'</p>')
   +'<div class="pr-dice-row" aria-label="'+esc(L('Verdeckte Würfel','Hidden dice','Verdeckte Wörpel'))+'">'
   +curP.dice.map((_,idx)=>'<div class="pr-die-slot pr-die-hidden" style="--pr-die-border:'+curP.pal.die+'" aria-label="'+esc(L('Würfel ','Die ','Wörpel ')+(idx+1))+'">'+(rolling?hiddenDieSVG(curP.pal):'?')+'</div>').join('')
   +'</div>'
   +(rolling?'<p class="pr-note" style="text-align:center;font-weight:800;color:#fde68a" role="status">'+esc(L('Würfelt …','Rolling …','Wörpelt …'))+'</p>':'')
   +'<button type="button" data-pr="roll" class="pr-primary" style="width:100%"'+(rolling?' disabled':'')+'>'+esc(L('Alle Würfel der Runde werfen','Roll all dice for this round','All Wörpels för disse Runn smieten'))+'</button>'
   
   +'</div>'
   ;
  return;
 }

 if(g.phase==='turn'){
  const draft=g.draftBid||defaultNextBid(g);
  const canReveal=g.roundRolled&&!g.revealed&&!rolling;
  const canBid=g.roundRolled&&!rolling&&isBidValid(draft.qty,draft.face,g);
  const canDudo=canChallenge();
  const canCalza=canCallCalza();
  const faceLocked=!!g.palificoActive&&!!g.currentBid;
  const canQtyDown=[1,2,3,4,5,6].some(f=>isBidValid(draft.qty-1,f,g));
  const canQtyUp=draft.qty<totalDice&&[1,2,3,4,5,6].some(f=>isBidValid(draft.qty+1,f,g));
  out.innerHTML='<p class="pr-note">'+esc(statusBadges)+'</p>'
   +renderPlayersStrip()
   +'<div class="pr-box" style="border-color:'+curP.pal.die+'">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h2 style="margin:0">'+person(g.current)+'</h2>'
   +'</div>'
   +(g.currentBid?'<p style="font-size:16px;font-weight:900;color:#fde68a">'+esc(L('Zu überbieten: ','Bid to beat: ','To övertrumpfen: '))+esc(bidSummaryText(g.currentBid))+' <span class="pr-note" style="font-weight:600">('+esc(pName(g.lastBidder))+')</span></p>':'<p class="pr-note">'+esc((g.palificoActive||!g.ruleWildOnes?L('Erstes Gebot festlegen (1–6).','Set the opening bid (1–6).','Eerst Gebot fastleggen (1–6).'):L('Erstes Gebot festlegen (2–6; 1er sind Joker).','Set the opening bid (2–6; 1s are wild).','Eerst Gebot fastleggen (2–6; 1er sünd Joker).')))+'</p>')
   +'<div class="pr-dice-row" aria-label="'+esc(g.revealed?L('Deine geheimen Würfel','Your secret dice','Diene geheimen Wörpel'):L('Verdeckte Würfel','Hidden dice','Verdeckte Wörpel'))+'">'
   +(g.revealed
    ?curP.dice.map((d,idx)=>'<div class="pr-die-slot" style="--pr-die-border:'+curP.pal.die+'" title="'+esc(L('Würfel ','Die ','Wörpel ')+(idx+1)+': '+d)+'">'+dieSVG(d,curP.pal)+'</div>').join('')
    :curP.dice.map((_,idx)=>'<div class="pr-die-slot pr-die-hidden" style="--pr-die-border:'+curP.pal.die+'" aria-label="'+esc(L('Würfel ','Die ','Wörpel ')+(idx+1))+'">?</div>').join(''))
   +'</div>'
   +(canReveal
    ?'<button type="button" data-pr="reveal" class="pr-primary" style="width:100%;margin-bottom:10px">'+esc(L('👁 Würfel aufdecken','👁 Reveal dice','👁 Wörpels updecken'))+'</button>'
    :(g.roundRolled&&g.revealed?'<button type="button" data-pr="hide" style="width:100%;margin-bottom:10px">'+esc(L('🙈 Würfel wieder verdecken','🙈 Hide dice again','🙈 Wörpels wedder todecken'))+'</button>':''))
   +'<div class="pr-bid-panel">'
   +'<div><label style="margin:0 0 4px">'+esc(L('Anzahl Würfel','Quantity','Tall Wörpels'))+'</label><div class="pr-stepper"><button type="button" data-pr="qty--1" aria-label="'+esc(L('Anzahl verringern','Decrease quantity','Anzahl verringern'))+'"'+(rolling||!canQtyDown?' disabled':'')+'>−</button><output id="pr-qty-out">'+draft.qty+'</output><button type="button" data-pr="qty-1" aria-label="'+esc(L('Anzahl erhöhen','Increase quantity','Anzahl erhöhen'))+'"'+(rolling||!canQtyUp?' disabled':'')+'>+</button></div></div>'
   +'<div><label style="margin:0 0 4px">'+esc(L('Augenzahl','Face value','Ogentall'))+'</label><div class="pr-face-grid" role="group" aria-label="'+esc(L('Augenzahl wählen','Choose face value','Augenzahl wählen'))+'">'
   +[1,2,3,4,5,6].map(f=>{
    const lockedOut=faceLocked&&f!==g.currentBid.face;
    const oneBlocked=!g.palificoActive&&g.ruleWildOnes&&!g.currentBid&&f===1;
    const impossible=minValidQtyForFace(f,g)===0;
    const dis=rolling||lockedOut||oneBlocked||impossible;
    const faceTxt=(f===1&&g.ruleWildOnes&&!g.palificoActive)?'★ 1':String(f);
    return '<button type="button" class="pr-face-btn" data-pr="face-'+f+'" aria-pressed="'+(draft.face===f)+'"'+(dis?' disabled':'')+'>'+faceTxt+'</button>';
   }).join('')
   +'</div></div>'
   +'</div>'
   +'<div class="pr-action-row'+(canCalza?' pr-has-calza':'')+'">'
   +'<button type="button" class="pr-primary" data-pr="bid"'+(canBid?'':' disabled')+'>'+esc(L('Gebot ansagen: ','Bid: ','Gebot anseggen: ')+bidSummaryText({qty:draft.qty,face:draft.face}))+'</button>'
   +'<button type="button" class="pr-challenge" data-pr="dudo"'+(canDudo?'':' disabled')+'>'+esc(L('Dudo! (Anzweifeln)','Dudo! (Doubt)','Dudo! (Anzwiefeln)'))+'</button>'
   +(canCalza?'<button type="button" class="pr-calza" data-pr="calza">'+esc(L('Calza! (Genau)','Calza! (Exact)','Calza! (Nipp)'))+'</button>':'')
   +'</div>'
   +'</div>';
  return;
 }

 if(g.phase==='showdown'&&g.showdown){
  const sd=g.showdown;
  const faceLabel=sd.bid.face===1?L('Einsen (Paco)','Ones (Paco)','Einsen (Paco)'):String(sd.bid.face);
  let headline='',detail='';
  const wildSuffix=sd.wildNote||'';
  if(sd.type==='dudo'){
   const challengerWon=typeof sd.challengerWon==='boolean'?sd.challengerWon:sd.actual<sd.bid.qty;
   headline=challengerWon?L('Dudo erfolgreich! ','Dudo succeeded! ','Dudo hett klappt! ')+pName(sd.bidder)+L(' verliert 1 Würfel.',' loses 1 die.',' verleert 1 Wörpel.'):L('Dudo fehlgeschlagen! ','Dudo failed! ','Dudo hett nich klappt! ')+pName(sd.caller)+L(' verliert 1 Würfel.',' loses 1 die.',' verleert 1 Wörpel.');
   detail=L('Gebot war ','Bid was ','Gebot weer ')+sd.bid.qty+'× '+faceLabel+wildSuffix+L(' · Gezählt: ',' · Counted: ',' · Tellt: ')+sd.actual+'.';
  }else{
   headline=sd.exact?(sd.gained?L('Calza Volltreffer! ','Calza spot on! ','Calza nipp drop! ')+pName(sd.caller)+L(' gewinnt +1 Würfel zurück!',' wins back +1 die!',' winnt +1 Wörpel trügg!'):L('Calza Volltreffer! ','Calza spot on! ','Calza nipp drop! ')+pName(sd.caller)+L(' hält bereits alle 5 Würfel.',' already holds all 5 dice.',' hett al all 5 Wörpels.')):L('Calza daneben! ','Calza missed! ','Calza vörbi! ')+pName(sd.caller)+L(' verliert 1 Würfel.',' loses 1 die.',' verleert 1 Wörpel.');
   detail=L('Exakt gefragt: ','Exact bid: ','Nipp fraagt: ')+sd.bid.qty+'× '+faceLabel+wildSuffix+L(' · Gezählt: ',' · Counted: ',' · Tellt: ')+sd.actual+'.';
  }
  const alive=aliveCount(g.players);
  out.innerHTML='<div class="pr-box"><h2>'+esc(headline)+'</h2><p>'+esc(detail)+'</p>'
   +(typeof sd.palificoTriggeredBy==='number'?'<p class="pr-note" style="color:#fde68a">⚡ '+esc(L('Nächste Runde ist eine PALIFICO-Runde für '+pName(sd.palificoTriggeredBy)+'!','Next round is a PALIFICO round for '+pName(sd.palificoTriggeredBy)+'!','Nächste Runn is een PALIFICO-Runn för '+pName(sd.palificoTriggeredBy)+'!'))+'</p>':'')
   +'<p class="pr-note">'+esc(L('Aufgedeckte Würfel der beendeten Runde – vor Würfelverlust oder Rückgewinn.','Revealed dice of the completed round — before any loss or recovery.','Updeckte Wörpels vun de beennte Runn – vör Wörpelverlust oder Trüggwinn.'))+'</p>'
   +'<div class="pr-reveal-grid">'+g.players.map((p,i)=>{
    const shown=sd.diceBefore?.[i]||p.dice;
    if(!shown.length)return '<div class="pr-reveal-card pr-is-out" style="--pr-p-color:'+p.pal.die+'"><strong>'+person(i)+'</strong><div class="pr-note">'+esc(L('Ausgeschieden','Eliminated','Utscheeden'))+'</div></div>';
    return '<div class="pr-reveal-card" style="--pr-p-color:'+p.pal.die+'">'
     +'<div><strong>'+person(i)+'</strong></div>'
     +'<div class="pr-reveal-dice">'+shown.map(d=>dieSVG(d,p.pal)).join('')+'</div>'
     +'</div>';
   }).join('')+'</div>'
   +'<button type="button" class="pr-primary" data-pr="next-round" style="width:100%;margin-top:10px">'+(alive<=1?esc(L('Sieger anzeigen','Show winner','Winner wiesen')):esc(L('Nächste Runde starten','Start next round','Nächste Runn starten')))+'</button>'
   +'</div>';
  return;
 }

 if(g.phase==='gameOver'){
  if(!g.celebrated){
   g.celebrated=true;
   window.PartygamesCelebration?.celebrate(app,['🎲','🏆']);
   if(!g.statsRecorded&&window.PartygamesStats&&Array.isArray(g.players)){
    g.statsRecorded=true;
    const wIdx=typeof g.winner==='number'&&g.winner>=0?g.winner:g.players.findIndex(p=>!p.out);
    const hist=Array.isArray(g.history)?g.history:[];
    const dudosWon=hist.filter(h=>String(h.type).toLowerCase()==='dudo'&&h.challengerWon===true).length;
    const calzasWon=hist.filter(h=>String(h.type).toLowerCase()==='calza'&&h.exact===true).length;
    window.PartygamesStats.recordMultiGame('perudo',{
     winner:g.players[wIdx]?.name||'',
     dudosWon,
     calzasWon,
     detail:hist.length+' Runden · '+g.players.length+' Spieler',
     players:g.players.map((p,idx)=>({name:p.name,won:idx===wIdx}))
    });
   }
  }
  const wIdx=typeof g.winner==='number'&&g.winner>=0?g.winner:g.players.findIndex(p=>!p.out);
  const wPal=g.players[wIdx]?.pal||PALETTE[0];
  const prHist=(Array.isArray(g.history)&&g.history.length)?'<details style="margin:14px 0;text-align:left"><summary style="cursor:pointer;font-weight:700;color:#fde68a">'+esc(L('Rundenverlauf ('+g.history.length+')','Round history ('+g.history.length+')','Runnenverloop ('+g.history.length+')'))+'</summary><ol style="padding-left:20px;margin-top:8px">'+g.history.map(h=>'<li>'+esc(L('Runde ','Round ','Runn ')+h.round+' ('+h.type+'): ')+person(h.caller)+' vs. '+person(h.bidder)+' · '+esc(bidSummaryText(h.bid)+' → '+L('tatsächlich ','actual ','würklich ')+h.actual)+(typeof h.loser==='number'?' · '+person(h.loser)+esc(L(' verliert 1 Würfel',' loses 1 die',' verleert 1 Wörpel')):(h.gained?esc(L(' · +1 Würfel',' · +1 die',' · +1 Wörpel')):esc(L(' · bleibt bei 5 Würfeln',' · stays at 5 dice',' · blifft bi 5 Wörpels'))))+'</li>').join('')+'</ol></details>':'';
  out.innerHTML='<div class="pr-box" style="text-align:center;border-color:'+wPal.die+'">'
   +'<div style="font-size:42px;margin-bottom:4px" aria-hidden="true">👑</div>'
   +'<h2>'+esc(L('Perudo-Sieger!','Perudo winner!','Perudo-Winner!'))+'</h2>'
   +'<p style="font-size:20px;font-weight:900;color:#fde68a">'+person(wIdx)+'</p>'
   +'<p class="pr-note">'+esc(L('Alle anderen Spieler haben keine Würfel mehr.','All other players have lost all their dice.','All annern Spelers hebbt keene Wörpels mehr.'))+'</p>'
   +prHist
   +'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px">'
   +'<button type="button" class="pr-primary" data-pr="rematch">↻ '+esc(L('Revanche','Rematch','Revanche'))+'</button>'
   +'<button type="button" onclick="window.PartygamesStats?.open(\'perudo\')">▤ '+esc(L('Statistik','Stats','Statistik'))+'</button>'
   +'<button type="button" data-pr="setup">'+esc(L('Einstellungen','Setup','Instelln'))+'</button>'
   +'</div></div>';
 }
}

function render(focus=false){
 document.getElementById('pr-title').textContent=L('Perudo','Perudo','Perudo');
 app.setAttribute('aria-label',L('Perudo','Perudo','Perudo'));
 document.getElementById('pr-rules-button').textContent=L('Spielregeln','Rules','Spölregeln');
 document.getElementById('pr-exit').textContent=L('Zum Menü','Main menu','Zum Menü');
 app.dataset.navPage=g?'play':'setup';
 if(!g)renderSetup();else renderPlay();
 if(focus){app.scrollTop=0;out.focus({preventScroll:true});}
 window.CollectionNav?.sync();
}

function rulesHTML(){
 return '<h3>'+esc(L('Spielziel & Material','Goal & equipment','Spölteel & Material'))+'</h3>'
  +'<p>'+esc(L('2–6 Spieler starten mit je 5 farbigen Würfeln. Wer als Letzter mindestens einen Würfel behält, gewinnt.','2–6 players start with 5 colored dice each. The last player with at least one die wins.','2–6 Speler starten mit je 5 farbigen Wörpeln. Wer als Letzter mindestens eenen Wörpel behält, wünnt.'))+'</p>'
  +'<h3>'+esc(L('Übergabe, Würfeln & Bieten','Handoff, rolling & bidding','Übergabe, Wörpeln & Bieten'))+'</h3>'
  +'<ul>'
  +'<li>'+esc(L('Am Rundenanfang wirft die App einmal alle verbliebenen Würfel verdeckt. Danach bleiben sämtliche Ergebnisse bis Dudo oder Calza unverändert. Nach „Ich bin bereit“ darfst du deine eigenen Würfel ansehen, erhöhen oder das vorherige Gebot anzweifeln. Bei der Übergabe bleiben die Würfel verdeckt. Es wird nicht bei jedem Spielerzug neu gewürfelt.','At the start of a round, the app rolls all remaining dice once, face down. Results stay unchanged until Dudo or Calza. After “I’m ready”, you may view your own dice, raise or challenge the previous bid. Dice stay hidden during handoff. There is no reroll on each player’s turn.','Am Rundenanfang wirft die App einmal all verbliebenen Wörpel verdeckt. Danach bleiben sämtliche Ergebnisse bis Dudo oder Calza unverändert. Na „Ich bin bereit“ darfst du diene eigenen Wörpel ansehen, erhöhen oder das vorherige Gebot anzweifeln. Bi der Übergabe bleiben die Wörpel verdeckt. Es warrt nich bi jedem Spielerzug nee gewürfelt.'))+'</li>'
  +'<li>'+esc(L('Ein Gebot nennt Anzahl und Augenzahl (z. B. „3× 4“) und behauptet, dass mindestens so viele Würfel dieses Werts insgesamt bei allen Spielern zusammen liegen.','A bid states a quantity and a face value (e.g. “3× 4”), claiming at least that many dice of that face exist across all players combined.','Een Gebot nennt Anzahl un Augenzahl (z. B. „3× 4“) un behauptet, dass mindestens so viele Wörpel dieses Werts insgesamt bi allen Spelers zusammen liegen.'))+'</li>'
  +'<li>'+esc(L('Der nächste Spieler erhöht entweder die Anzahl (mit beliebiger Augenzahl) oder behält die Anzahl bei und nennt eine höhere Augenzahl.','The next player either increases the quantity (with any face) or keeps the quantity and raises the face value.','Der nächste Speler erhöht entweder die Anzahl (mit beliebiger Augenzahl) oder behält die Anzahl bi un nennt eene höhere Augenzahl.'))+'</li>'
  +'<li>'+esc(L('Einsen (Paco) zählen standardmäßig als Joker für jede andere Zahl (2–6). Sind Einsen als Joker aktiv, darf in einer normalen Runde nicht mit 1 eröffnet werden (in Palifico oder ohne Joker schon). Der Startspieler der 1. Runde wird zufällig ausgelost.','By default, ones (Paco) act as wilds for any face 2–6. When ones are wild, opening bids cannot start on 1 outside Palifico (allowed during Palifico or with wilds disabled). Round 1 starts with a random player.','Eenen (Paco) tellt standardmäßig as Joker för jede annere Tall (2–6). Sünd Eenen as Joker aktiv, darf in een normale Runn nich mit 1 anfangen warrn (bi Palifico oder ahn Joker al). De Startspeler för Runn 1 warrt tofällig utloost.'))+'</li>'
  +'<li>'+esc(L('Wechsel auf Einsen: mindestens aufgerundete Hälfte der bisherigen Anzahl (z. B. nach 5× 4 mindestens 3× 1). Zurück auf Zahlen: mindestens Doppeltes + 1 (z. B. nach 3× 1 mindestens 7× beliebig).','Switching to ones: at least half rounded up (e.g. after 5× 4 at least 3× 1). Switching back to regular faces: at least double + 1 (e.g. after 3× 1 at least 7× any).','Wechsel up Einsen: mindestens aufgerundete Hälfte der bisherigen Anzahl (z. B. na 5× 4 mindestens 3× 1). Trügg up Tallen: mindestens Doppeltes + 1 (z. B. na 3× 1 mindestens 7× beliebig).'))+'</li>'
  +'</ul>'
  +'<h3>'+esc(L('Dudo, Palifico & Calza','Dudo, Palifico & Calza','Dudo, Palifico & Calza'))+'</h3>'
  +'<ul>'
  +'<li>'+esc(L('Dudo! (Anzweifeln): Alle Würfel werden aufgedeckt. Gibt es mindestens so viele passende Würfel wie geboten, verliert der Anzweifelnde 1 Würfel; sonst verliert der Bietende 1 Würfel.','Dudo! (Doubt): All dice are revealed. If there are at least as many matching dice as bid, the challenger loses 1 die; otherwise the bidder loses 1 die.','Dudo! (Anzweifeln): All Wörpel warrt aufgedeckt. Gibt es mindestens so viele passende Wörpel wie geboten, verliert der Anzweifelnde 1 Wörpel; sonst verliert der Bietende 1 Wörpel.'))+'</li>'
  +'<li>'+esc(L('Palifico: Verliert ein Spieler seinen vorletzten Würfel und hat nun genau 1 Würfel, wird die nächste Runde zur Palifico-Runde (einmal pro Spieler ab 3 Aktiven). Einsen sind keine Joker, und die Augenzahl darf nicht geändert werden (nur Anzahl erhöhen).','Palifico: When a player drops to 1 die, the next round is Palifico (once per player with 3+ active). Ones are not wild and the face value cannot be changed (only quantity may increase).','Palifico: Verliert een Speler seinen vorletzten Wörpel un hat nun genau 1 Wörpel, warrt die nächste Runn zur Palifico-Runn (einmal pro Speler ab 3 Aktiven). Einsen sünd keene Joker, un die Augenzahl darf nich geändert warrt (nur Anzahl erhöhen).'))+'</li>'
  +'<li>'+esc(L('Calza! (Punktlandung): Nach den klassischen Standardregeln nur ab 3 aktiven Spielern und nicht in Palifico-Runden erlaubt (auf einem Gerät rundenbasiert für die Person am Zug). Behauptet die genaue Anzahl des aktuellen Gebots: Stimmt sie exakt, erhält die rufende Person +1 Würfel zurück (max. 5); stimmt sie nicht, verliert sie 1 Würfel.','Calza! (Exact): Under classic standard rules, available only with 3+ active players and not during Palifico (adapted turn-based for single-device play). Claims the current bid quantity is exact: if exact, the caller regains +1 die (max 5); otherwise the caller loses 1 die.','Calza! (Nipp drop): Na de klassischen Standardregeln bloots af 3 aktive Spelers un nich bi Palifico verlöövt (op een Gerät in’e Reeg för den Speler an’n Toog). Wenn de Tall exakt stimmt, kriggt de Speler +1 Wörpel trügg (max. 5); anners verleert he 1 Wörpel.'))+'</li>'
  +'</ul>';
}

function renderRules(){
 document.getElementById('pr-rules-title').textContent=L('Perudo – Spielregeln','Perudo – Rules','Perudo – Spölregeln');
 document.getElementById('pr-rules-close').textContent=L('Schließen','Close','Tomaken');
 document.getElementById('pr-rules-content').innerHTML=rulesHTML();
}

function leave(destination,force=false){
 if(!force&&g&&g.phase!=='gameOver'&&typeof window.pgConfirm==='function'){window.pgConfirm(L('Perudo-Partie verlassen? Der Spielstand geht verloren.','Leave Perudo? Current progress will be lost.','Perudo-Partie verlaten? Der Spielstand geht verloren.'),()=>leave(destination,true));return false;}
 if(!force&&g&&g.phase!=='gameOver'&&!collectionConfirm(L('Perudo-Partie verlassen? Der Spielstand geht verloren.','Leave Perudo? Current progress will be lost.','Perudo-Partie verlaten? Der Spielstand geht verloren.')))return false;
 cancelRoll();
 window.PartygamesCelebration?.stop();
 if(destination==='setup'){g=null;render(true);return true;}
 g=null;out.replaceChildren();app.hidden=true;menu.inert=false;return true;
}

window.openPerudo=()=>{
 if(!app||!app.hidden)return;
 cancelRoll();
 window.PartygamesCelebration?.stop();
 previousFocus=document.activeElement;
 g=null;
 app.hidden=false;app.removeAttribute('hidden');
 menu.inert=true;
 render(true);
};
window.openPerudoRules=()=>{
 rulesFocus=document.activeElement;
 concealPrivateDice();
 renderRules();
 if(!rules.open)rules.showModal();
};
window.CollectionGameNav??={};
window.CollectionGameNav.pr={within(){if(g&&g.phase==='turn'&&g.revealed){g.revealed=false;render();return true}return false},leave,open(view){if(view==='rules')window.openPerudoRules();else window.openPerudo()}};

document.getElementById('pr-exit').onclick=()=>{window.PartygamesCelebration?.stop();
 if(leave('hide'))previousFocus?.focus();
};
document.getElementById('pr-rules-button').onclick=window.openPerudoRules;
document.getElementById('pr-rules-close').onclick=()=>rules.close();
rules.addEventListener('close',()=>{if(rulesFocus?.isConnected)rulesFocus.focus();else document.getElementById('pr-rules-button')?.focus();});

out.addEventListener('input',e=>{
 const t=e.target;
 if(t.matches?.('[data-pr-name]')){
  const idx=Number(t.dataset.prName);
  if(Number.isInteger(idx)&&idx>=0&&idx<names.length){names[idx]=t.value;edited[idx]=true;savePerudoSetup();}
 }
});
out.addEventListener('focusin',e=>{
 const t=e.target;
 if(t.matches?.('[data-pr-name]')){
  t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}
  requestAnimationFrame(()=>{if(document.activeElement===t){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}}});
 }
});
out.addEventListener('change',e=>{
 const t=e.target;
 if(!t)return;
 if(t.id==='pr-count'){const n=Number(t.value);if(Number.isInteger(n)&&n>=2&&n<=6){count=n;window.pgEnsureMinActive?.(activeFlags,count,2);savePerudoSetup();render();}}
 else if(t.id==='pr-wild'){ruleWildOnes=t.value==='1';savePerudoSetup();render();}
 else if(t.id==='pr-palifico'){rulePalifico=t.value==='1';savePerudoSetup();render();}
 else if(t.id==='pr-calza'){ruleCalza=t.value==='1';savePerudoSetup();render();}
 else if(t.matches?.('[data-pr-pos]')){const i=Number(t.dataset.prPos),j=Number(t.value);if(Number.isInteger(i)&&Number.isInteger(j)&&i!==j&&i>=0&&i<count&&j>=0&&j<count){const top=app.scrollTop,wt=window.scrollY;window.pgMoveItem(names,i,j);window.pgMoveItem(edited,i,j);window.pgMoveItem(activeFlags,i,j);savePerudoSetup();render();const el=out.querySelector(`[data-pr-pos="${j}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}}
});
out.addEventListener('click',async e=>{
 const tg=e.target.closest('[data-pr-toggle]');if(tg){const i=Number(tg.dataset.prToggle);if(i>=0&&i<count){if(activeFlags[i]!==false&&window.pgCountActive(activeFlags,count)<=2)return;const top=app.scrollTop,wt=window.scrollY;activeFlags[i]=activeFlags[i]===false?true:false;savePerudoSetup();render();const el=out.querySelector(`[data-pr-toggle="${i}"]`);if(el&&!el.disabled)el.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==wt)window.scrollTo(0,wt);}return}
 const b=e.target.closest('button[data-pr]');
 if(!b||b.disabled||!out.contains(b))return;
 const act=b.dataset.pr;
 if(act==='start'){startNewMatch();return;}
 if(act==='setup'){cancelRoll();window.PartygamesCelebration?.stop();g=null;render(true);return;}
 if(act==='rematch'){startNewMatch(g?.players?.map((p,i)=>({name:p.name,slotIdx:Number.isInteger(p.slotIdx)?p.slotIdx:i}))||null);return;}
 if(!g)return;
 if(act==='ready-to-roll'&&g.phase==='pass'){
  g.phase=g.roundRolled?'turn':'handoff';
  g.revealed=false;
  render(true);
  return;
 }
 if(act==='roll'){triggerRoll();return;}
 if(act==='reveal'&&g.phase==='turn'&&g.roundRolled&&!rolling){
  g.revealed=true;
  buzz(15);
  render();
  return;
 }
 if(act==='hide'&&g.phase==='turn'&&g.revealed&&!rolling){
  g.revealed=false;
  buzz(15);
  render();
  return;
 }
 if(act==='qty--1'||act==='qty-1'){
  if(g.phase!=='turn'||!g.roundRolled||rolling)return;
  const delta=act==='qty-1'?1:-1;
  const maxDice=totalActiveDice(g);
  const nextQty=Math.max(1,Math.min(maxDice,(g.draftBid?.qty||1)+delta));
  let nextFace=g.draftBid?.face||2;
  if(!isBidValid(nextQty,nextFace,g)){
   const found=[2,3,4,5,6,1].find(f=>isBidValid(nextQty,f,g));
   if(!found)return;
   nextFace=found;
  }
  g.draftBid={qty:nextQty,face:nextFace};
  render();
  return;
 }
 if(act&&act.startsWith('face-')){
  if(g.phase!=='turn'||!g.roundRolled||rolling)return;
  const f=Number(act.slice(5));
  if(f>=1&&f<=6){
   const curQty=g.draftBid?.qty||1;
   let nextQty=curQty;
   if(!isBidValid(nextQty,f,g)){
    const minQ=minValidQtyForFace(f,g);
    if(!minQ)return;
    nextQty=minQ;
   }
   g.draftBid={qty:nextQty,face:f};
   render();
  }
  return;
 }
 if(act==='bid'){resolveBid();return;}
 if(act==='dudo'){resolveDudo();return;}
 if(act==='calza'){resolveCalza();return;}
 if(act==='next-round'&&g.phase==='showdown'){
  startNextRound(g.showdown?.nextStarter);
 }
});

function concealPrivateDice(){
 if(!g||app.hidden||g.phase==='showdown'||g.phase==='gameOver'||g.phase==='pass')return;
 const mustConceal=rolling||(g.phase==='turn'&&g.revealed);
 if(!mustConceal)return;
 cancelRoll();g.revealed=false;g.phase='pass';render();
}
document.getElementById('update-bell')?.addEventListener('click',concealPrivateDice,true);
window.addEventListener('pagehide',concealPrivateDice);
window.addEventListener('blur',concealPrivateDice);
document.addEventListener('visibilitychange',()=>{if(document.hidden)concealPrivateDice()});
window.addEventListener('collection-languagechange',()=>{if(!app.hidden)render();if(rules.open)renderRules();});
window.addEventListener('beforeunload',e=>{if(g&&g.phase!=='gameOver'&&!window.partygamesExitApproved&&!window.partygamesUpdateApproved){e.preventDefault();e.returnValue='';}});
})();
