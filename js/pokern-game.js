(()=>{
'use strict';

const app=document.getElementById('pk-app');
const out=document.getElementById('pk-content');
const rules=document.getElementById('pk-rules');
const rulesOut=document.getElementById('pk-rules-content');
const menu=document.getElementById('screen-menu');

const L=window.collectionL;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const pkPal=i=>window.collectionPlayerPalette(i);
const pkColorName=(name,i)=>'<span data-no-translate style="color:'+pkPal(i).color+';font-weight:800">'+esc(name)+'</span>';

const PK_ROOM_SLOTS=['1000','1001','1002','1003'];
const PK_ROOM_PREFIX='POKR70-423-';
const PK_PROTOCOL=423;
const PK_RESUME_GRACE=45000;
function pkResumeToken(){
 return Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
}

const SUITS=['S','H','D','C'];
const RANKS=[2,3,4,5,6,7,8,9,10,11,12,13,14];
const RANK_CODE={2:'2',3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',11:'B',12:'D',13:'K',14:'A'};

function secureInt(max,a=new Uint32Array(1)){
 const lim=Math.floor(4294967296/max)*max;
 do{crypto.getRandomValues(a);}while(a[0]>=lim);
 return a[0]%max;
}
function createPokerDeck(){
 const d=[];
 for(const s of SUITS){
  for(const r of RANKS){
   d.push({suit:s,rank:RANK_CODE[r],val:r,brand:'POKERN'});
  }
 }
 const randomWord=new Uint32Array(1);
 for(let i=d.length-1;i>0;i--){
  const j=secureInt(i+1,randomWord);
  [d[i],d[j]]=[d[j],d[i]];
 }
 return d;
}
function renderCardHTML(card){
 if(!card)return '';
 if(typeof cardSvg400==='function'){
  let svg=cardSvg400({suit:card.suit,rank:card.rank,brand:'POKERN'});
  if(window.gameLanguage==='en'&&(card.rank==='B'||card.rank==='D')){
   const enRank=card.rank==='D'?'Q':'J';
   svg=svg.replace(/(<text class="deck400-index"[^>]*>)[BD](<\/text>)/g,'$1'+enRank+'$2');
  }
  return svg;
 }
 return esc(card.rank+card.suit);
}
function cardShortText(card){
 if(!card)return '';
 const rEn={11:'J',12:'Q',13:'K',14:'A'}[card.val]||String(card.val);
 const rDe={11:'B',12:'D',13:'K',14:'A'}[card.val]||String(card.val);
 const sSym={S:'♠',H:'♥',D:'♦',C:'♣'}[card.suit]||card.suit;
 return (window.gameLanguage==='en'?rEn:rDe)+sSym;
}

// =========================================================
// Exact 7-Card Texas Hold'em Hand Evaluator (Best 5 of 7)
// Categories:
// 8: Straight Flush (incl. Royal Flush)
// 7: Four of a Kind
// 6: Full House
// 5: Flush
// 4: Straight
// 3: Three of a Kind
// 2: Two Pair
// 1: One Pair
// 0: High Card
// =========================================================
function eval5(cards){
 const vals=cards.map(c=>c.val).sort((a,b)=>b-a);
 const isFlush=cards.every(c=>c.suit===cards[0].suit);
 const counts=new Map();
 for(const v of vals)counts.set(v,(counts.get(v)||0)+1);
 const groups=[...counts.entries()].sort((a,b)=>(b[1]-a[1])||(b[0]-a[0]));
 // Straight check (including A-2-3-4-5 wheel)
 const uniq=[...new Set(vals)];
 let straightHigh=0;
 if(uniq.length===5){
  if(uniq[0]-uniq[4]===4)straightHigh=uniq[0];
  else if(uniq[0]===14&&uniq[1]===5&&uniq[2]===4&&uniq[3]===3&&uniq[4]===2)straightHigh=5;
 }
 if(isFlush&&straightHigh){
  return {cat:8,tie:[straightHigh],royal:straightHigh===14,cards};
 }
 if(groups[0][1]===4){
  return {cat:7,tie:[groups[0][0],groups[1][0]],cards};
 }
 if(groups[0][1]===3&&groups[1][1]===2){
  return {cat:6,tie:[groups[0][0],groups[1][0]],cards};
 }
 if(isFlush){
  return {cat:5,tie:vals,cards};
 }
 if(straightHigh){
  return {cat:4,tie:[straightHigh],cards};
 }
 if(groups[0][1]===3){
  const kickers=groups.slice(1).map(g=>g[0]);
  return {cat:3,tie:[groups[0][0],...kickers],cards};
 }
 if(groups[0][1]===2&&groups[1][1]===2){
  const pHigh=Math.max(groups[0][0],groups[1][0]);
  const pLow=Math.min(groups[0][0],groups[1][0]);
  return {cat:2,tie:[pHigh,pLow,groups[2][0]],cards};
 }
 if(groups[0][1]===2){
  const kickers=groups.slice(1).map(g=>g[0]);
  return {cat:1,tie:[groups[0][0],...kickers],cards};
 }
 return {cat:0,tie:vals,cards};
}
function compareEval(a,b){
 if(a.cat!==b.cat)return a.cat-b.cat;
 const len=Math.max(a.tie.length,b.tie.length);
 for(let i=0;i<len;i++){
  const diff=(a.tie[i]||0)-(b.tie[i]||0);
  if(diff!==0)return diff;
 }
 return 0;
}
function evaluateBestHand(cards){
 if(!Array.isArray(cards)||cards.length<5)return null;
 if(cards.length===5)return eval5(cards);
 let best=null;
 const n=cards.length;
 for(let i=0;i<n-4;i++){
  for(let j=i+1;j<n-3;j++){
   for(let k=j+1;k<n-2;k++){
    for(let l=k+1;l<n-1;l++){
     for(let m=l+1;m<n;m++){
      const ev=eval5([cards[i],cards[j],cards[k],cards[l],cards[m]]);
      if(!best||compareEval(ev,best)>0)best=ev;
     }
    }
   }
  }
 }
 return best;
}
// Cache only the most recent preview; labels are generated in the current language.
let previewKey='', previewEval=null;
function evaluatePreview(hole,board){
 const cards=[...hole,...board];
 const key=cards.map(({val,suit})=>val+':'+suit).join(',');
 if(key!==previewKey){
  previewEval=evaluateBestHand(cards);
  previewKey=key;
 }
 return previewEval;
}
function rankWord(v,plural=false){
 const deS={14:'Ass',13:'König',12:'Dame',11:'Bube',10:'10',9:'9',8:'8',7:'7',6:'6',5:'5',4:'4',3:'3',2:'2'};
 const deP={14:'Asse',13:'Könige',12:'Damen',11:'Buben',10:'10er',9:'9er',8:'8er',7:'7er',6:'6er',5:'5er',4:'4er',3:'3er',2:'2er'};
 const enS={14:'Ace',13:'King',12:'Queen',11:'Jack',10:'10',9:'9',8:'8',7:'7',6:'6',5:'5',4:'4',3:'3',2:'2'};
 const enP={14:'Aces',13:'Kings',12:'Queens',11:'Jacks',10:'10s',9:'9s',8:'8s',7:'7s',6:'6s',5:'5s',4:'4s',3:'3s',2:'2s'};
 const pdS={14:'Aas',13:'König',12:'Daam',11:'Buer',10:'10',9:'9',8:'8',7:'7',6:'6',5:'5',4:'4',3:'3',2:'2'};
 const pdP={14:'Aasen',13:'Könige',12:'Damen',11:'Buern',10:'10er',9:'9er',8:'8er',7:'7er',6:'6er',5:'5er',4:'4er',3:'3er',2:'2er'};
 if(window.gameLanguage==='en')return (plural?enP:enS)[v]||String(v);
 if(window.gameLanguage==='pd')return (plural?pdP:pdS)[v]||String(v);
 return (plural?deP:deS)[v]||String(v);
}
function handRankLabel(ev){
 if(!ev)return '';
 switch(ev.cat){
  case 8:return ev.royal?L('Royal Flush','Royal Flush','Royal Flush'):L('Straight Flush (bis '+rankWord(ev.tie[0])+')','Straight Flush (to '+rankWord(ev.tie[0])+')','Straight Flush (bet '+rankWord(ev.tie[0])+')');
  case 7:return L('Vierling ('+rankWord(ev.tie[0],true)+')','Four of a Kind ('+rankWord(ev.tie[0],true)+')','Veerling ('+rankWord(ev.tie[0],true)+')');
  case 6:return L('Full House ('+rankWord(ev.tie[0],true)+' über '+rankWord(ev.tie[1],true)+')','Full House ('+rankWord(ev.tie[0],true)+' full of '+rankWord(ev.tie[1],true)+')','Full House ('+rankWord(ev.tie[0],true)+' över '+rankWord(ev.tie[1],true)+')');
  case 5:return L('Flush ('+rankWord(ev.tie[0])+' hoch)','Flush ('+rankWord(ev.tie[0])+' high)','Flush ('+rankWord(ev.tie[0])+' hooch)');
  case 4:return L('Straße (bis '+rankWord(ev.tie[0])+')','Straight (to '+rankWord(ev.tie[0])+')','Straat (bet '+rankWord(ev.tie[0])+')');
  case 3:return L('Drilling ('+rankWord(ev.tie[0],true)+')','Three of a Kind ('+rankWord(ev.tie[0],true)+')','Drilling ('+rankWord(ev.tie[0],true)+')');
  case 2:return L('Zwei Paare ('+rankWord(ev.tie[0],true)+' & '+rankWord(ev.tie[1],true)+')','Two Pair ('+rankWord(ev.tie[0],true)+' & '+rankWord(ev.tie[1],true)+')','Twee Paar ('+rankWord(ev.tie[0],true)+' & '+rankWord(ev.tie[1],true)+')');
  case 1:return L('Ein Paar ('+rankWord(ev.tie[0],true)+')','One Pair ('+rankWord(ev.tie[0],true)+')','Een Paar ('+rankWord(ev.tie[0],true)+')');
  default:return L('Höchste Karte ('+rankWord(ev.tie[0])+')','High Card ('+rankWord(ev.tie[0])+')','Hööchste Kort ('+rankWord(ev.tie[0])+')');
 }
}

// =========================================================
// Online Lobby & State Management
// =========================================================
let pkMode='online'; // 'online' | 'local'
let pkOnline=null;
let g=null; // Authoritative game state on host (or local match), sanitized view on guest
let raiseDraft=0;
let previousFocus=null,rulesFocus=null;
let pkAITimer=null;
let pkAILog=[];
let pkOppStats=[];
let pkHandCtx={handNum:0,preflopRaiserIdx:-1,lastAggressorIdx:-1,streetBetCount:0,streetStage:'',vpipSet:new Set(),pfrSet:new Set(),sawFlopSet:new Set()};

function pkDefaultOnlineName(){return window.PartygamesNet.getOnlineName(24);}
function pkPersistOnlineName(raw){return window.PartygamesNet.setOnlineName(raw,24);}
function pkRequireOnlineName(){
 const inp=document.getElementById('pk-online-name');
 const val=pkPersistOnlineName(inp?inp.value:pkOnline?.onlineName||'');
 if(!val){
  if(pkOnline){pkOnline.status=L('Bitte zuerst deinen Namen eingeben.','Please enter your name first.','Bitte zuerst dienen Namen eingeben.');render();}
  document.getElementById('pk-online-name')?.focus();
  return '';
 }
 if(pkOnline)pkOnline.onlineName=val;
 return val;
}

const PK_SETUP_KEY='collection-pokern-setup';
const PK_AI_LEVELS=['normal','strong','pro'];
const normAILevel=v=>PK_AI_LEVELS.includes(v)?v:'normal';
const pkAILevelLabel=lv=>lv==='pro'?L('Profi','Pro','Profi'):(lv==='strong'?L('Stark','Strong','Stark'):L('Normal','Normal','Normal'));
let cfgStartChips=1000,cfgSmallBlind=10,cfgBlindIncrease=0,cfgLocalPlayers=4,cfgAIStrength='normal';
let cfgAINames=['','','','','','',''];
let cfgAIStrengths=['normal','normal','normal','normal','normal','normal','normal'];
let pkAutoMode=false;
try{
 const saved=JSON.parse(localStorage.getItem(PK_SETUP_KEY)||'null');
 if(saved&&typeof saved==='object'){
  if([500,1000,2000,5000].includes(saved.startChips))cfgStartChips=saved.startChips;
  if([5,10,20,25,50].includes(saved.smallBlind))cfgSmallBlind=saved.smallBlind;
  if([0,3,5,8].includes(saved.blindIncrease))cfgBlindIncrease=saved.blindIncrease;
  if(Number.isInteger(saved.localPlayers)&&saved.localPlayers>=2&&saved.localPlayers<=8)cfgLocalPlayers=saved.localPlayers;
  cfgAIStrength=normAILevel(saved.aiStrength);
  if(Array.isArray(saved.aiNames)){
   cfgAINames=saved.aiNames.slice(0,7).map(n=>String(n||'').trim().slice(0,24));
   while(cfgAINames.length<7)cfgAINames.push('');
  }
  if(Array.isArray(saved.aiStrengths)){
   cfgAIStrengths=saved.aiStrengths.slice(0,7).map(v=>normAILevel(v));
   while(cfgAIStrengths.length<7)cfgAIStrengths.push(cfgAIStrength);
  }else{
   cfgAIStrengths=cfgAIStrengths.map(()=>cfgAIStrength);
  }
 }
}catch(_){}
function savePokerCfg(){
 try{localStorage.setItem(PK_SETUP_KEY,JSON.stringify({startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease,localPlayers:cfgLocalPlayers,aiStrength:cfgAIStrength,aiNames:cfgAINames,aiStrengths:cfgAIStrengths}));}catch(_){}
}
function pkDefaultAINameForLevel(lv,seatIdx){
 if(lv==='pro')return L('KI Profi ','AI Pro ','KI Profi ')+seatIdx;
 if(lv==='strong')return L('KI stark ','AI strong ','KI stark ')+seatIdx;
 return L('KI ','AI ','KI ')+seatIdx;
}
function pkDefaultAIName(seatIdx,lv=cfgAIStrength){
 return pkDefaultAINameForLevel(normAILevel(lv),seatIdx);
}
function pkIsPureAIDuel(){
 if(pkMode!=='local'||!g||!Array.isArray(g.players)||!g.players.length)return false;
 const humanSeat=g.players[0];
 const humanEliminated=!humanSeat||!!humanSeat.isAI||!!humanSeat.eliminated||!!humanSeat.departed||(humanSeat.chips<=0&&g.stage!=='gameover');
 if(!humanEliminated)return false;
 return g.players.some(p=>p&&!p.departed&&!p.eliminated&&p.chips>0&&!!p.isAI);
}
function pkClearAITimer(){
 if(pkAITimer!==null){clearTimeout(pkAITimer);pkAITimer=null;}
}

function pkResetOnline(destroyPeer=true){
 if(pkOnline){
  if(pkOnline.scanController){pkOnline.scanController.cancel('reset');pkOnline.scanController=null;}
  for(const t of pkOnline.timers)clearTimeout(t);
  pkOnline.timers.clear();
  for(const c of pkOnline.conns){c.intentionalClose=true;try{c.close();}catch(_){}}
  if(destroyPeer&&pkOnline.peer){try{pkOnline.peer.destroy();}catch(_){}}
 }
 pkOnline={
  view:'lobby', // 'lobby' | 'host-wait' | 'join-list' | 'guest-wait'
  isHost:false,
  myIdx:0,
  roomCode:'',
  pin:'',
  hostName:'',
  players:[],
  peer:null,
  conns:[],
  timers:new Set(),
  status:'',
  knownRooms:{},
  probeState:{},
  scanning:false,
  joinExpanded:false,
  pinModal:null,
  pinModalError:'',
  onlineName:pkDefaultOnlineName(),
  gameNotice:'',
  gameNoticeTone:'',
  gameNoticeSeq:0
 };
}
function pkSetGameNotice(msg='',tone='warn',autoClearMs=0){
 if(!pkOnline)return;
 const session=pkOnline;
 session.gameNotice=msg?String(msg):'';
 session.gameNoticeTone=session.gameNotice?tone:'';
 const seq=(session.gameNoticeSeq=(session.gameNoticeSeq||0)+1);
 if(session.gameNotice&&autoClearMs>0){
  pkLater(()=>{
   if(pkOnline===session&&session.gameNoticeSeq===seq){
    session.gameNotice='';session.gameNoticeTone='';
    if(g&&pkMode==='online')render(true);
   }
  },autoClearMs);
 }
}
function pkHandleSendFail(actionLabel){
 if(!pkOnline)return;
 buzz([35,35]);
 const msg=pkOnline.resumeToken
  ?L('Keine Verbindung zum Host – '+actionLabel+' nicht gesendet. Wiederverbindung läuft …','No connection to host — '+actionLabel+' not sent. Reconnecting …','Keene Verbinnen to’n Host – '+actionLabel+' nich schickt. Wedderverbinnen löppt …')
  :L('Keine Verbindung zum Host – '+actionLabel+' nicht gesendet.','No connection to host — '+actionLabel+' not sent.','Keene Verbinnen to’n Host – '+actionLabel+' nich schickt.');
 pkOnline.status=msg;
 pkSetGameNotice(msg,'warn');
 if(pkOnline.resumeToken&&!pkOnline.retryTimer)pkRetryGuest(pkOnline,true);
 else render(true);
}
pkResetOnline(false);

function pkIceConfig(){
 return window.PartygamesNet?.ICE_CFG||{iceServers:[{urls:'stun:stun.l.google.com:19302'}],iceTransportPolicy:'all',iceCandidatePoolSize:0};
}
function pkPeerOpts(){
 return window.PartygamesNet?.peerOptions?window.PartygamesNet.peerOptions():{debug:0,secure:true,pingInterval:5000,config:pkIceConfig()};
}
function pkMakePeer(role,id){
 const opts=pkPeerOpts();
 if(window.PartygamesNet?.createDiagnosticPeer)return window.PartygamesNet.createDiagnosticPeer(role,id,opts);
 return id?new Peer(id,opts):new Peer(opts);
}
function pkLater(fn,ms){
 if(!pkOnline)return null;
 const id=setTimeout(()=>{pkOnline?.timers.delete(id);fn();},ms);
 pkOnline.timers.add(id);
 return id;
}
function pkSendToHost(payload){
 if(pkOnline&&!pkOnline.isHost&&pkOnline.conns[0]?.open){
  try{pkOnline.conns[0].send(payload);return true;}catch(err){window.PartygamesNet?.logSendError?.('pk',err,payload?.type);return false;}
 }
 return false;
}

// =========================================================
// Texas Hold'em Core Engine (Authoritative on Host)
// =========================================================
function nextActiveSeat(players,fromIdx,predicate){
 const n=players.length;
 for(let step=1;step<=n;step++){
  const idx=(fromIdx+step)%n;
  if(predicate(players[idx],idx))return idx;
 }
 return -1;
}
function computeSidePots(players){
 // Each player has totalCommitted in current hand and folded boolean
 const contributors=players.map((p,idx)=>({idx,committed:p.totalCommitted||0,folded:!!p.folded})).filter(x=>x.committed>0);
 if(!contributors.length)return [];
 const levels=[...new Set(contributors.map(x=>x.committed))].sort((a,b)=>a-b);
 const pots=[];
 let prev=0;
 for(const lvl of levels){
  const slice=lvl-prev;
  if(slice<=0)continue;
  let amount=0;
  const eligible=[];
  for(const c of contributors){
   if(c.committed>=lvl){
    amount+=slice;
    if(!c.folded)eligible.push(c.idx);
   }
  }
  if(amount>0){
   // Merge with previous pot if identical eligible set
   const prevPot=pots[pots.length-1];
   if(prevPot&&prevPot.eligible.length===eligible.length&&prevPot.eligible.every((v,i)=>v===eligible[i])){
    prevPot.amount+=amount;
   }else{
    pots.push({amount,eligible});
   }
  }
  prev=lvl;
 }
 return pots;
}

function refundUnpayableCommitments(players){
 const levels=[...new Set(players.map(p=>p.totalCommitted).filter(n=>n>0))].sort((a,b)=>b-a);
 for(let i=0;i<levels.length;i++){
  const contributors=players.filter(p=>p.totalCommitted>=levels[i]);
  if(contributors.length>1&&contributors.some(p=>!p.folded&&!p.eliminated))break;
  const amount=levels[i]-(levels[i+1]||0);
  for(const p of contributors){p.totalCommitted-=amount;p.bet=Math.max(0,p.bet-amount);p.chips+=amount;}
 }
}
function createPokerMatch(playerNames,opts){
 const n=playerNames.length;
 const startChips=opts.startChips||1000;
 const baseSb=opts.smallBlind||10;
 const blindInc=opts.blindIncrease||0;
 const game={
  turnId:1,
  handNum:0,
  startChips,
  baseSb,
  blindIncrease:blindInc,
  sb:baseSb,
  bb:baseSb*2,
  dealerIdx:0,
  sbIdx:0,
  bbIdx:1,
  currentIdx:0,
  stage:'preflop', // 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'gameover'
  deck:[],
  board:[],
  currentBet:0,
  minRaise:baseSb*2,
  logText:'',
  biggestPot:0,
  showdownInfo:null,
  winnerName:'',
  players:playerNames.map((name,i)=>{
   const isAI=pkMode==='local'&&i>0;
   const defaultLabel=isAI?(L('KI ','AI ','KI ')+i):(String(name||'').trim().slice(0,24)||L('Spieler 1','Player 1','Speler 1'));
   const seatStrength=isAI?normAILevel(cfgAIStrengths[i-1]??cfgAIStrength):'normal';
   return {
    idx:i,
    name:isAI?(String(name||'').trim().slice(0,24)||defaultLabel):defaultLabel,
    isAI,
    aiStrength:seatStrength,
    chips:startChips,
    bet:0,
    totalCommitted:0,
    folded:false,
    allIn:false,
    eliminated:false,
    acted:false,
    hole:[],
    lastAction:''
   };
  })
 };
 startNewHand(game,true);
 if(pkMode==='local')pkResetOppStats(game.players.length);
 return game;
}

function startNewHand(game,isFirst=false){
 const survivors=game.players.filter(p=>!p.departed&&p.chips>0);
 if(survivors.length<=1){
  game.stage='gameover';
  game.winnerName=survivors[0]?survivors[0].name:L('Unentschieden','Draw','Unentschieden');
  game.turnId++;
  return;
 }
 game.handNum++;
 // Blind escalation if configured
 if(game.blindIncrease>0&&game.handNum>1){
  const level=Math.floor((game.handNum-1)/game.blindIncrease);
  game.sb=game.baseSb*Math.pow(2,level);
  game.bb=game.sb*2;
 }else{
  game.sb=game.baseSb;
  game.bb=game.baseSb*2;
 }
 // Rotate dealer button among players with chips
 if(isFirst){
  game.dealerIdx=0;
 }else{
  game.dealerIdx=nextActiveSeat(game.players,game.dealerIdx,p=>!p.departed&&p.chips>0);
 }
 game.deck=createPokerDeck();
 game.board=[];
 game.stage='preflop';
 game.showdownInfo=null;
 game.turnId++;
 if(pkMode==='local'){
  pkHandCtx={handNum:game.handNum,preflopRaiserIdx:-1,lastAggressorIdx:-1,streetBetCount:0,streetStage:'preflop',vpipSet:new Set(),pfrSet:new Set(),sawFlopSet:new Set()};
  if(!pkOppStats.length||pkOppStats.length!==game.players.length)pkResetOppStats(game.players.length);
  for(const pl of game.players)if(!pl.departed&&pl.chips>0&&pkOppStats[pl.idx])pkOppStats[pl.idx].hands++;
 }

 for(const p of game.players){
  p.bet=0;
  p.totalCommitted=0;
  p.folded=!!p.departed||p.chips<=0;
  p.allIn=false;
  p.eliminated=!!p.departed||p.chips<=0;
  p.acted=false;
  p.hole=[];
  p.lastAction='';
 }

 // Determine SB and BB (Heads-up rule: Dealer = SB, other player = BB)
 if(survivors.length===2){
  game.sbIdx=game.dealerIdx;
  game.bbIdx=nextActiveSeat(game.players,game.dealerIdx,p=>!p.eliminated);
 }else{
  game.sbIdx=nextActiveSeat(game.players,game.dealerIdx,p=>!p.eliminated);
  game.bbIdx=nextActiveSeat(game.players,game.sbIdx,p=>!p.eliminated);
 }

 // Deal 2 hole cards to each non-eliminated player
 for(let r=0;r<2;r++){
  let seat=game.dealerIdx;
  for(let k=0;k<game.players.length;k++){
   seat=(seat+1)%game.players.length;
   if(!game.players[seat].eliminated){
    game.players[seat].hole.push(game.deck.pop());
   }
  }
 }

 // Post Small Blind & Big Blind
 const postBlind=(idx,amount,label)=>{
  const p=game.players[idx];
  const paid=Math.min(p.chips,amount);
  p.chips-=paid;
  p.bet+=paid;
  p.totalCommitted+=paid;
  if(p.chips===0)p.allIn=true;
  p.lastAction=label+' ('+paid+')';
 };
 postBlind(game.sbIdx,game.sb,'SB');
 postBlind(game.bbIdx,game.bb,'BB');

 game.currentBet=Math.max(game.players[game.sbIdx].bet,game.players[game.bbIdx].bet);
 game.minRaise=game.bb;

 // First to act pre-flop: UTG (left of BB); in Heads-Up, Dealer/SB acts first pre-flop
 const firstPreflop=nextActiveSeat(game.players,game.bbIdx,p=>!p.folded&&!p.allIn);
 game.currentIdx=firstPreflop;
 game.logText=L('Hand #'+game.handNum+' · Blinds '+game.sb+'/'+game.bb,'Hand #'+game.handNum+' · Blinds '+game.sb+'/'+game.bb,'Hand #'+game.handNum+' · Blinds '+game.sb+'/'+game.bb);

 // Edge case: if blinds put everyone (or all but one) all-in immediately
 if(firstPreflop===-1||(countCanAct(game)===1&&game.players[firstPreflop].bet===game.currentBet)){
  runOutBoardAndShowdown(game);
 }
}

function countCanAct(game){return game.players.filter(p=>!p.folded&&!p.eliminated&&!p.allIn).length;}
function allMatchedOrAllIn(game){
 for(const p of game.players){
  if(p.folded||p.eliminated||p.allIn)continue;
  if(!p.acted||p.bet!==game.currentBet)return false;
 }
 return true;
}

function advanceBettingOrStreet(game){
 // 1. Only 1 player left un-folded -> immediate win without showdown
 const remaining=game.players.filter(p=>!p.folded&&!p.eliminated);
 if(remaining.length===1){
  awardUncontestedWinner(game,remaining[0]);
  return;
 }
 // 2. Check if betting round is complete
 if(allMatchedOrAllIn(game)){
  if(countCanAct(game)<=1){
   runOutBoardAndShowdown(game);
   return;
  }
  advanceStreet(game);
  return;
 }
 // 3. Next player who can act
 const nxt=nextActiveSeat(game.players,game.currentIdx,p=>!p.folded&&!p.eliminated&&!p.allIn);
 if(nxt===-1){
  runOutBoardAndShowdown(game);
  return;
 }
 game.currentIdx=nxt;
 game.turnId++;
}

function advanceStreet(game){
 // Reset street bets
 for(const p of game.players){
  p.bet=0;
  p.acted=false;
  if(!p.folded&&!p.eliminated&&!p.allIn)p.lastAction='';
 }
 game.currentBet=0;
 game.minRaise=game.bb;
 if(pkMode==='local'&&pkHandCtx){
  pkHandCtx.streetBetCount=0;
  pkHandCtx.lastAggressorIdx=-1;
 }

 if(game.stage==='preflop'){
  game.stage='flop';
  if(pkMode==='local'&&pkHandCtx){pkHandCtx.streetStage='flop';for(const pl of game.players)if(!pl.folded&&!pl.eliminated&&pkOppStats[pl.idx]){pkOppStats[pl.idx].sawFlop++;pkHandCtx.sawFlopSet.add(pl.idx);}}
  game.deck.pop(); // Burn card
  game.board.push(game.deck.pop(),game.deck.pop(),game.deck.pop());
 }else if(game.stage==='flop'){
  game.stage='turn';
  game.deck.pop(); // Burn card
  game.board.push(game.deck.pop());
 }else if(game.stage==='turn'){
  game.stage='river';
  game.deck.pop(); // Burn card
  game.board.push(game.deck.pop());
 }else if(game.stage==='river'){
  resolveShowdown(game);
  return;
 }

 // Post-flop: first active player left of Dealer acts first (in Heads-Up, BB acts first post-flop)
 const firstPost=nextActiveSeat(game.players,game.dealerIdx,p=>!p.folded&&!p.eliminated&&!p.allIn);
 game.currentIdx=firstPost;
 game.turnId++;
 if(firstPost===-1||countCanAct(game)<=1){
  runOutBoardAndShowdown(game);
 }
}

function runOutBoardAndShowdown(game){
 while(game.board.length<5){
  game.deck.pop();
  game.board.push(game.deck.pop());
 }
 resolveShowdown(game);
}

function awardUncontestedWinner(game,winner){
 refundUnpayableCommitments(game.players);
 const pots=computeSidePots(game.players);
 const totalPot=pots.reduce((s,pt)=>s+pt.amount,0);
 winner.chips+=totalPot;
 game.stage='showdown';
 game.currentIdx=-1;
 game.turnId++;
 game.biggestPot=Math.max(game.biggestPot||0,totalPot);
 game.showdownInfo={
  uncontested:true,
  totalPot,
  payouts:[{idx:winner.idx,name:winner.name,amount:totalPot,handLabel:L('Alle anderen ausgestiegen','All others folded','All anderen ausgestiegen'),cards:[]}],
  revealed:[]
 };
 game.logText=winner.name+' '+L('gewinnt den Pot ('+totalPot+' Chips).','wins the pot ('+totalPot+' chips).','wünnt den Pot ('+totalPot+' Chips).');
 markEliminated(game);
}

function resolveShowdown(game){
 game.stage='showdown';
 game.currentIdx=-1;
 game.turnId++;
 refundUnpayableCommitments(game.players);
 const pots=computeSidePots(game.players);
 const totalPot=pots.reduce((s,pt)=>s+pt.amount,0);

 // Evaluate all non-folded players
 const evalMap=new Map();
 const revealed=[];
 for(const p of game.players){
  if(!p.folded&&!p.eliminated){
   const ev=evaluateBestHand([...p.hole,...game.board]);
   evalMap.set(p.idx,ev);
   revealed.push({
    idx:p.idx,
    name:p.name,
    hole:p.hole.slice(),
    handLabel:handRankLabel(ev)
   });
  }
 }

 const payoutTotals=new Map();
 const payoutReasons=new Map();

 for(let pi=0;pi<pots.length;pi++){
  const pot=pots[pi];
  if(!pot.eligible.length)continue;
  let bestEv=null;
  let winners=[];
  for(const idx of pot.eligible){
   const ev=evalMap.get(idx);
   if(!ev)continue;
   if(!bestEv||compareEval(ev,bestEv)>0){
    bestEv=ev;
    winners=[idx];
   }else if(compareEval(ev,bestEv)===0){
    winners.push(idx);
   }
  }
  if(!winners.length)continue;
  const share=Math.floor(pot.amount/winners.length);
  let remainder=pot.amount-share*winners.length;
  // Remainder chips go to earliest seat left of dealer
  const orderedWinners=winners.slice().sort((a,b)=>{
   const da=(a-game.dealerIdx-1+game.players.length*2)%game.players.length;
   const db=(b-game.dealerIdx-1+game.players.length*2)%game.players.length;
   return da-db;
  });
  for(const wIdx of orderedWinners){
   const extra=remainder>0?1:0;
   if(remainder>0)remainder--;
   const won=share+extra;
   game.players[wIdx].chips+=won;
   payoutTotals.set(wIdx,(payoutTotals.get(wIdx)||0)+won);
   if(!payoutReasons.has(wIdx))payoutReasons.set(wIdx,handRankLabel(bestEv));
  }
 }

 const payouts=[...payoutTotals.entries()].map(([idx,amount])=>({
  idx,
  name:game.players[idx].name,
  amount,
  handLabel:payoutReasons.get(idx)||''
 }));

 game.biggestPot=Math.max(game.biggestPot||0,totalPot);
 game.showdownInfo={
  uncontested:false,
  totalPot,
  payouts,
  revealed
 };
 game.logText=payouts.map(x=>x.name+' (+'+x.amount+')').join(', ');
 markEliminated(game);
}

function markEliminated(game){
 for(const p of game.players){
  if(p.chips<=0)p.eliminated=true;
 }
}

function canPlayerRaise(game,player){
 return player.bet+player.chips>game.currentBet&&(!player.acted||game.currentBet-player.bet>=game.minRaise);
}
function applyPokerAction(game,fromIdx,msg){
 if(!game||!msg||typeof msg!=='object'||game.stage==='showdown'||game.stage==='gameover')return false;
 if(game.currentIdx!==fromIdx||msg.turnId!==game.turnId)return false;
 const p=game.players[fromIdx];
 if(!p||p.folded||p.eliminated||p.allIn)return false;

 const toCall=Math.max(0,game.currentBet-p.bet);
 const act=String(msg.action||'');

 if(act==='fold'){
  if(pkMode==='local')pkTrackAction(game,fromIdx,'fold',toCall);
  p.folded=true;
  p.acted=true;
  p.lastAction=L('Fold','Fold','Fold');
  game.logText=p.name+': '+L('Fold (ausgestiegen)','Fold','Fold (ausgestiegen)');
  advanceBettingOrStreet(game);
  return true;
 }
 if(act==='check'){
  if(toCall!==0)return false;
  if(pkMode==='local')pkTrackAction(game,fromIdx,'check',0);
  p.acted=true;
  p.lastAction=L('Check','Check','Check');
  game.logText=p.name+': Check';
  advanceBettingOrStreet(game);
  return true;
 }
 if(act==='call'){
  if(toCall<=0)return false;
  if(pkMode==='local')pkTrackAction(game,fromIdx,'call',toCall);
  const pay=Math.min(p.chips,toCall);
  p.chips-=pay;
  p.bet+=pay;
  p.totalCommitted+=pay;
  if(p.chips===0)p.allIn=true;
  p.acted=true;
  p.lastAction=p.allIn?('All-in ('+p.bet+')'):('Call ('+pay+')');
  game.logText=p.name+': '+p.lastAction;
  advanceBettingOrStreet(game);
  return true;
 }
 if(act==='raise'){
  if(!canPlayerRaise(game,p))return false;
  // targetBet is the player's total bet for this street
  const maxTotal=p.bet+p.chips;
  const rawTarget=msg.targetBet;
  if(typeof rawTarget!=='number'&&typeof rawTarget!=='string')return false;
  const amount=Number(rawTarget);
  if(!Number.isFinite(amount))return false;
  const target=Math.min(Math.floor(amount),maxTotal);
  const minTarget=game.currentBet+game.minRaise;
  // Allow all-in even if below minTarget, otherwise require >= minTarget
  if(target<maxTotal&&target<minTarget)return false;
  if(target<=game.currentBet)return false;
  const added=target-p.bet;
  if(added<=0)return false;

  const raiseDiff=target-game.currentBet;
  if(raiseDiff>=game.minRaise){
   game.minRaise=raiseDiff;
   // Full raise re-opens betting for all other active players
   for(const other of game.players){
    if(other.idx!==fromIdx&&!other.folded&&!other.eliminated&&!other.allIn){
     other.acted=false;
    }
   }
  }
  p.chips-=added;
  p.bet=target;
  p.totalCommitted+=added;
  if(p.chips===0)p.allIn=true;
  if(target>game.currentBet)game.currentBet=target;
  p.acted=true;
  if(pkMode==='local')pkTrackAction(game,fromIdx,'raise',toCall);
  const verb=toCall===0?L('Bet','Bet','Bet'):L('Raise auf','Raise to','Raise up');
  p.lastAction=p.allIn?('All-in ('+target+')'):(verb+' '+target);
  game.logText=p.name+': '+p.lastAction;
  advanceBettingOrStreet(game);
  return true;
 }
 return false;
}

let pkHandJournal=[];
let pkLastTrackedHandId='';
function pkBeginnerActionLabel(raw){
 const s=String(raw||'').trim();
 if(!s)return '';
 if(/^fold$/i.test(s))return L('Fold (rausgegangen)','Fold (folded)','Fold (rausgegangen)');
 if(/^check$/i.test(s))return L('Check (geschoben)','Check (checked)','Check (geschoben)');
 const callAllIn=s.match(/^call all-in\s*\((.+)\)$/i);
 if(callAllIn)return L('Call All-in (mitgegangen · '+callAllIn[1]+')','Call All-in ('+callAllIn[1]+')','Call All-in (mitgahn · '+callAllIn[1]+')');
 const callM=s.match(/^call\s*\((.+)\)$/i);
 if(callM)return L('Call (mitgegangen · '+callM[1]+')','Call (called · '+callM[1]+')','Call (mitgahn · '+callM[1]+')');
 const raiseM=s.match(/^raise\s*\((.+)\)$/i);
 if(raiseM)return L('Raise (erhöht auf '+raiseM[1]+')','Raise (to '+raiseM[1]+')','Raise (höger up '+raiseM[1]+')');
 const betM=s.match(/^bet\s*\((.+)\)$/i);
 if(betM)return L('Bet (gesetzt · '+betM[1]+')','Bet ('+betM[1]+')','Bet (sett · '+betM[1]+')');
 const allInM=s.match(/^all-in\s*\((.+)\)$/i);
 if(allInM)return L('All-in (alle Chips · '+allInM[1]+')','All-in ('+allInM[1]+')','All-in (all Chips · '+allInM[1]+')');
 const sbM=s.match(/^sb\s*\((.+)\)$/i);
 if(sbM)return L('Small Blind ('+sbM[1]+')','Small Blind ('+sbM[1]+')','Small Blind ('+sbM[1]+')');
 const bbM=s.match(/^bb\s*\((.+)\)$/i);
 if(bbM)return L('Big Blind ('+bbM[1]+')','Big Blind ('+bbM[1]+')','Big Blind ('+bbM[1]+')');
 return s;
}
function pkSyncHandJournal(game){
 if(!game){pkHandJournal=[];pkLastTrackedHandId='';return;}
 const handKey=String(game.handNum||0)+':'+String(game.dealerIdx||0);
 if(pkLastTrackedHandId!==handKey){
  pkLastTrackedHandId=handKey;
  pkHandJournal=[];
  const blindsLine=(game.players[game.sbIdx]?game.players[game.sbIdx].name+' SB ('+game.sb+')':'')
   +(game.players[game.bbIdx]?' · '+game.players[game.bbIdx].name+' BB ('+game.bb+')':'');
  if(blindsLine)pkHandJournal.push({idx:-1,text:L('Hand #'+game.handNum+': ','Hand #'+game.handNum+': ','Hand #'+game.handNum+': ')+blindsLine});
 }
 if(game.logText){
  const lastEntry=pkHandJournal[pkHandJournal.length-1];
  const formatted=pkBeginnerActionLabel(game.logText);
  if(!lastEntry||lastEntry.raw!==game.logText){
   pkHandJournal.push({idx:-1,raw:game.logText,text:formatted});
   if(pkHandJournal.length>40)pkHandJournal.shift();
  }
 }
}

function pkIsLocalAITurn(){
 return pkMode==='local'&&g&&g.stage!=='showdown'&&g.stage!=='gameover'&&g.currentIdx>=0&&!!g.players[g.currentIdx]?.isAI;
}
function pkRecordAI(text){
 pkAILog.push(text);
 if(pkAILog.length>6)pkAILog.shift();
}
// =========================================================
// Fast Allocation-Free 7-Card Evaluator + Monte Carlo Equity +
// Range Modeling + EV / Push-Fold Engine (10.10.0)
// =========================================================
const PK_SUIT_ID={S:0,H:1,D:2,C:3};
const PK_RANK_CNT=new Int8Array(13);
const PK_STRAIGHT_HIGH=(()=>{
 const tbl=new Int8Array(8192);
 tbl.fill(-1);
 for(let m=0;m<8192;m++){
  let best=-1;
  for(let hi=12;hi>=4;hi--){
   const pat=0x1F<<(hi-4);
   if((m&pat)===pat){best=hi;break;}
  }
  if(best===-1&&(m&0x100F)===0x100F)best=3; // A-2-3-4-5 wheel
  tbl[m]=best;
 }
 return tbl;
})();

function pkEncodeCard(c){return ((c.val-2)<<2)|(PK_SUIT_ID[c.suit]??0);}

// Encodes best 5 of N (5..7) cards as monotonic 24-bit integer: (cat<<20)|(t0<<16)|(t1<<12)|(t2<<8)|(t3<<4)|t4
function pkFastEval(cards,len){
 let s0=0,s1=0,s2=0,s3=0,c0=0,c1=0,c2=0,c3=0,allM=0;
 PK_RANK_CNT.fill(0);
 for(let i=0;i<len;i++){
  const cd=cards[i];
  const r=cd>>2;
  const s=cd&3;
  const bit=1<<r;
  allM|=bit;
  PK_RANK_CNT[r]++;
  if(s===0){s0|=bit;c0++;}
  else if(s===1){s1|=bit;c1++;}
  else if(s===2){s2|=bit;c2++;}
  else{s3|=bit;c3++;}
 }
 let flM=0;
 if(c0>=5)flM=s0;else if(c1>=5)flM=s1;else if(c2>=5)flM=s2;else if(c3>=5)flM=s3;
 if(flM){
  const sf=PK_STRAIGHT_HIGH[flM];
  if(sf>=0)return (8<<20)|(sf<<16);
  let sc=5<<20,sh=16;
  for(let r=12;r>=0;r--){
   if(flM&(1<<r)){sc|=(r<<sh);sh-=4;if(sh<0)break;}
  }
  return sc;
 }
 let quad=-1,t1=-1,t2=-1,p1=-1,p2=-1;
 for(let r=12;r>=0;r--){
  const cnt=PK_RANK_CNT[r];
  if(cnt===4)quad=r;
  else if(cnt===3){if(t1<0)t1=r;else if(t2<0)t2=r;}
  else if(cnt===2){if(p1<0)p1=r;else if(p2<0)p2=r;}
 }
 if(quad>=0){
  let kick=0;
  for(let r=12;r>=0;r--)if(r!==quad&&PK_RANK_CNT[r]>0){kick=r;break;}
  return (7<<20)|(quad<<16)|(kick<<12);
 }
 if(t1>=0&&(t2>=0||p1>=0)){
  const pair=t2>=p1?t2:p1;
  return (6<<20)|(t1<<16)|(pair<<12);
 }
 const st=PK_STRAIGHT_HIGH[allM];
 if(st>=0)return (4<<20)|(st<<16);
 if(t1>=0){
  let sc=(3<<20)|(t1<<16),sh=12;
  for(let r=12;r>=0;r--)if(r!==t1&&PK_RANK_CNT[r]>0){sc|=(r<<sh);sh-=4;if(sh<8)break;}
  return sc;
 }
 if(p1>=0&&p2>=0){
  let kick=0;
  for(let r=12;r>=0;r--)if(r!==p1&&r!==p2&&PK_RANK_CNT[r]>0){kick=r;break;}
  return (2<<20)|(p1<<16)|(p2<<12)|(kick<<8);
 }
 if(p1>=0){
  let sc=(1<<20)|(p1<<16),sh=12;
  for(let r=12;r>=0;r--)if(r!==p1&&PK_RANK_CNT[r]>0){sc|=(r<<sh);sh-=4;if(sh<4)break;}
  return sc;
 }
 let sc=0,sh=16;
 for(let r=12;r>=0;r--)if(PK_RANK_CNT[r]>0){sc|=(r<<sh);sh-=4;if(sh<0)break;}
 return sc;
}

// Precomputed Chen/Sklansky-inspired preflop strength [0..1] for any 2 cards (encoded 0..12)
function pkPfScorePair(rA,rB,suited){
 const hi=rA>=rB?rA:rB,lo=rA>=rB?rB:rA;
 const gap=hi-lo;
 if(hi===lo){
  return Math.min(1.0,0.49+hi*0.036+(hi>=7?0.04:0)+(hi===12?0.04:0));
 }
 const hv=hi+2,lv=lo+2;
 let s=((hv-2)/12)*0.44+((lv-2)/12)*0.24;
 if(suited)s+=0.075;
 if(gap===1)s+=0.06;
 else if(gap===2)s+=0.035;
 else if(gap===3)s+=0.01;
 else if(gap>=5)s-=0.06;
 if(hi===12&&lo>=8)s+=0.05;
 if(hi===12&&lo===11)s+=0.03;
 if(hi<=5&&!suited&&gap>=2)s-=0.07;
 return Math.max(0.05,Math.min(0.86,s));
}
const PK_PF_TBL=(()=>{
 const t=new Float32Array(52*52);
 for(let a=0;a<52;a++){
  for(let b=0;b<52;b++){
   t[a*52+b]=pkPfScorePair(a>>2,b>>2,(a&3)===(b&3));
  }
 }
 return t;
})();

function pkResetOppStats(n){
 pkOppStats=Array.from({length:n},()=>({
  hands:0,vpip:0,pfr:0,sawFlop:0,postBets:0,postCalls:0,facedBet:0,foldedToBet:0
 }));
 pkHandCtx={handNum:0,preflopRaiserIdx:-1,lastAggressorIdx:-1,streetBetCount:0,streetStage:'preflop',vpipSet:new Set(),pfrSet:new Set(),sawFlopSet:new Set()};
}
function pkTrackAction(game,seatIdx,act,toCall){
 if(!pkOppStats||!pkOppStats[seatIdx])return;
 const st=pkOppStats[seatIdx];
 if(game.stage==='preflop'){
  if((act==='call'||act==='raise')&&!pkHandCtx.vpipSet.has(seatIdx)){
   pkHandCtx.vpipSet.add(seatIdx);st.vpip++;
  }
  if(act==='raise'){
   if(!pkHandCtx.pfrSet.has(seatIdx)){pkHandCtx.pfrSet.add(seatIdx);st.pfr++;}
   pkHandCtx.preflopRaiserIdx=seatIdx;
   pkHandCtx.lastAggressorIdx=seatIdx;
   pkHandCtx.streetBetCount++;
  }
 }else{
  if(toCall>0){
   st.facedBet++;
   if(act==='fold')st.foldedToBet++;
  }
  if(act==='raise'){
   st.postBets++;
   pkHandCtx.lastAggressorIdx=seatIdx;
   pkHandCtx.streetBetCount++;
  }else if(act==='call'){
   st.postCalls++;
  }
 }
}
function pkGetOppProfile(seatIdx){
 const st=pkOppStats?.[seatIdx];
 if(!st||st.hands<5)return {known:false,vpip:0.28,pfr:0.17,af:1.6,foldToBet:0.42};
 const vpip=Math.max(0.08,Math.min(0.88,(st.vpip+2.2)/(st.hands+8)));
 const pfr=Math.max(0.04,Math.min(0.65,(st.pfr+1.3)/(st.hands+8)));
 const af=(st.postBets+1.6)/(st.postCalls+1.0);
 const ftb=(st.foldedToBet+2.1)/(st.facedBet+5.0);
 return {known:true,vpip,pfr,af,foldToBet:Math.max(0.18,Math.min(0.75,ftb))};
}

function pkGetPositionInfo(game,seatIdx){
 const live=game.players.filter(p=>!p.departed&&!p.eliminated);
 const n=live.length;
 const isSB=seatIdx===game.sbIdx;
 const isBB=seatIdx===game.bbIdx;
 const isBTN=seatIdx===game.dealerIdx;
 // Count seats clockwise from dealer to seatIdx
 let distFromBTN=0,s=game.dealerIdx,guard=0;
 while(s!==seatIdx&&guard<game.players.length){
  s=(s+1)%game.players.length;
  if(!game.players[s].departed&&!game.players[s].eliminated)distFromBTN++;
  guard++;
 }
 const isCO=n>=4&&distFromBTN===n-1;
 const isLate=isBTN||isCO;
 const isEarly=n>=5&&distFromBTN>=3&&distFromBTN<=Math.floor(n/2)+1&&!isLate&&!isSB&&!isBB;
 // Check IP postflop: no non-folded player behind seatIdx before/including button
 let actingBehind=0;
 if(game.stage!=='preflop'){
  let cur=seatIdx,g2=0;
  while(cur!==game.dealerIdx&&g2<game.players.length){
   cur=(cur+1)%game.players.length;
   const pl=game.players[cur];
   if(pl&&!pl.folded&&!pl.eliminated&&!pl.allIn)actingBehind++;
   g2++;
  }
 }
 const oppSeats=game.players.filter(p=>p.idx!==seatIdx&&!p.folded&&!p.eliminated).map(p=>p.idx);
 const behindPreflop=game.stage==='preflop'?game.players.filter(p=>p.idx!==seatIdx&&!p.folded&&!p.eliminated&&!p.acted).length:actingBehind;
 return {n,isBTN,isCO,isSB,isBB,isLate,isEarly,isIP:actingBehind===0,oppSeats,behindPreflop};
}

function pkAnalyzeBoard(hole,board){
 const res={
  boardFlush:0,boardPaired:false,boardTrips:false,boardConnected:0,boardHigh:0,
  heroCat:0,hasTopPair:false,hasOverPair:false,hasSecondPair:false,hasStrongKicker:false,
  hasFlushDraw:false,hasNutFlushDraw:false,hasOESD:false,hasGutshot:false,
  hasBackdoorFlush:false,hasNutFlushBlocker:false,outs:0
 };
 if(!Array.isArray(hole)||hole.length<2||!Array.isArray(board)||board.length<3)return res;
 const h0=hole[0],h1=hole[1];
 const all=[h0,h1,...board];
 const bSuitCnt=[0,0,0,0],allSuitCnt=[0,0,0,0];
 const bRankCnt=new Int8Array(13);
 let bMask=0,allMask=0;
 for(const c of board){
  const r=c.val-2,s=PK_SUIT_ID[c.suit]??0;
  bSuitCnt[s]++;bRankCnt[r]++;bMask|=1<<r;
  if(c.val>res.boardHigh)res.boardHigh=c.val;
 }
 for(const c of all){
  const r=c.val-2,s=PK_SUIT_ID[c.suit]??0;
  allSuitCnt[s]++;allMask|=1<<r;
 }
 res.boardFlush=Math.max(bSuitCnt[0],bSuitCnt[1],bSuitCnt[2],bSuitCnt[3]);
 let maxBR=0;
 for(let r=0;r<13;r++)if(bRankCnt[r]>maxBR)maxBR=bRankCnt[r];
 res.boardPaired=maxBR>=2;
 res.boardTrips=maxBR>=3;
 // Board connectedness (count close rank spans within 4)
 let conn=0;
 for(let i=0;i<=8;i++){
  let cIn=0;for(let k=0;k<5;k++)if(bMask&(1<<(i+k)))cIn++;
  if(cIn>conn)conn=cIn;
 }
 if((bMask&0x100F)){let wc=0;for(const b of [12,0,1,2,3])if(bMask&(1<<b))wc++;if(wc>conn)conn=wc;}
 res.boardConnected=conn>=4?3:(conn===3?2:(conn===2?1:0));

 const encAll=all.map(pkEncodeCard);
 const ev=pkFastEval(encAll,encAll.length);
 res.heroCat=ev>>20;

 const hiH=Math.max(h0.val,h1.val),loH=Math.min(h0.val,h1.val);
 const pairedHole=h0.val===h1.val;
 if(res.heroCat===1){
  const pRank=((ev>>16)&0xF)+2;
  if(pairedHole&&h0.val>res.boardHigh)res.hasOverPair=true;
  if(pRank>=res.boardHigh){res.hasTopPair=true;res.hasStrongKicker=(loH>=11||hiH===14);}
  else if(pRank>=Math.max(2,board.map(c=>c.val).sort((a,b)=>b-a)[1]||2)){res.hasSecondPair=true;}
 }
 // Draws (only before river)
 if(board.length<5){
  for(let s=0;s<4;s++){
   if(allSuitCnt[s]===4&&bSuitCnt[s]<4){
    res.hasFlushDraw=true;
    const heroHasAce=(PK_SUIT_ID[h0.suit]===s&&h0.val===14)||(PK_SUIT_ID[h1.suit]===s&&h1.val===14);
    if(heroHasAce)res.hasNutFlushDraw=true;
   }else if(board.length===3&&allSuitCnt[s]===3&&bSuitCnt[s]<3){
    res.hasBackdoorFlush=true;
   }
  }
  // Exact straight-draw out counting (distinguishes true 8-out OESD/double-gutter from 4-out gutshot incl. AKQJ & wheel)
  if(res.heroCat<4){
   let stOuts=0;
   for(let r=0;r<13;r++){
    if((allMask&(1<<r))===0&&PK_STRAIGHT_HIGH[allMask|(1<<r)]>=0)stOuts++;
   }
   res.hasOESD=stOuts>=2;
   res.hasGutshot=stOuts===1;
  }
  res.outs=(res.hasFlushDraw?9:0)+(res.hasOESD?8:(res.hasGutshot?4:0))-(res.hasFlushDraw&&res.hasOESD?2:0);
 }
 // Flush blocker on 3+ flush boards
 if(res.boardFlush>=3){
  const flSuit=[0,1,2,3].find(s=>bSuitCnt[s]>=3);
  if(flSuit!==undefined&&res.heroCat<5){
   if((PK_SUIT_ID[h0.suit]===flSuit&&h0.val===14)||(PK_SUIT_ID[h1.suit]===flSuit&&h1.val===14)){
    res.hasNutFlushBlocker=true;
   }
  }
 }
 return res;
}

function pkEstimateEquityMC(game,hole,board,oppSeats,level,maxMs){
 const nOpp=oppSeats.length;
 if(nOpp<=0)return 1.0;
 const encH0=pkEncodeCard(hole[0]),encH1=pkEncodeCard(hole[1]);
 const encBoard=board.map(pkEncodeCard);
 const dead=new Uint8Array(52);
 dead[encH0]=1;dead[encH1]=1;
 for(const bc of encBoard)dead[bc]=1;
 const deck=[];
 for(let c=0;c<52;c++)if(!dead[c])deck.push(c);
 const nDeck=deck.length;

 // Range minimum preflop percentile per opponent based on level & observed action
 const oppMinScore=oppSeats.map(oidx=>{
  if(level==='normal')return (pkHandCtx.preflopRaiserIdx===oidx?0.36:0.0);
  const prof=pkGetOppProfile(oidx);
  const isPFR=pkHandCtx.preflopRaiserIdx===oidx;
  const isAgg=pkHandCtx.lastAggressorIdx===oidx;
  const bc=pkHandCtx.streetBetCount||0;
  let thr=0.0;
  if(isPFR||isAgg){
   thr=bc>=3?0.78:(bc===2?0.64:0.46);
  }else if(game.stage!=='preflop'){
   thr=bc>=2?0.50:0.25;
  }
  if(level==='pro'&&prof.known){
   if(prof.vpip>0.45)thr=Math.max(0,thr-0.16);
   else thr+=(0.28-prof.vpip)*0.55;
   if(isAgg&&prof.af>2.8)thr-=0.10;
  }
  return Math.max(0.0,Math.min(0.84,thr));
 });

 const targetTrials=level==='pro'?750:(level==='strong'?380:160);
 const needBoard=5-encBoard.length;
 let seed=(secureInt(0x7fffffff)^(game.turnId*2654435761))>>>0;
 const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};

 const hero7=new Int8Array(7);
 const opp7=new Int8Array(7);
 hero7[0]=encH0;hero7[1]=encH1;
 for(let i=0;i<encBoard.length;i++){hero7[2+i]=encBoard[i];opp7[2+i]=encBoard[i];}

 const t0=performance.now();
 let eqSum=0,done=0;
 for(let tr=0;tr<targetTrials;tr++){
  if(tr>=64&&(tr&31)===0&&performance.now()-t0>maxMs)break;
  // Rejection-sample opponent hole cards with light range weighting (capped tries)
  let pos=0;
  const swapPick=i=>{const j=i+((rnd()*(nDeck-i))|0);const tmp=deck[i];deck[i]=deck[j];deck[j]=tmp;return deck[i];};
  // Draw opponent hands first using quick range acceptance
  let ok=true;
  const oh0=new Int8Array(nOpp),oh1=new Int8Array(nOpp);
  for(let oi=0;oi<nOpp;oi++){
   const thr=oppMinScore[oi];
   let cA=0,cB=0;
   if(thr<=0.01){
    cA=swapPick(pos++);cB=swapPick(pos++);
   }else{
    let accepted=false;
    for(let tries=0;tries<4;tries++){
     const jA=pos+((rnd()*(nDeck-pos))|0);
     let jB=pos+((rnd()*(nDeck-pos-1))|0);
     if(jB>=jA)jB++;
     const candA=deck[jA],candB=deck[jB];
     if(PK_PF_TBL[candA*52+candB]>=thr||tries===3){
      let tmp=deck[pos];deck[pos]=deck[jA];deck[jA]=tmp;
      const newJB=jB===pos?jA:jB;
      tmp=deck[pos+1];deck[pos+1]=deck[newJB];deck[newJB]=tmp;
      cA=deck[pos];cB=deck[pos+1];pos+=2;accepted=true;break;
     }
    }
    if(!accepted){ok=false;break;}
   }
   oh0[oi]=cA;oh1[oi]=cB;
  }
  if(!ok||pos+needBoard>nDeck)continue;
  for(let k=0;k<needBoard;k++){
   const bc=swapPick(pos++);
   hero7[2+encBoard.length+k]=bc;
   opp7[2+encBoard.length+k]=bc;
  }
  const hScore=pkFastEval(hero7,7);
  let ties=0,lost=false;
  for(let oi=0;oi<nOpp;oi++){
   opp7[0]=oh0[oi];opp7[1]=oh1[oi];
   const os=pkFastEval(opp7,7);
   if(os>hScore){lost=true;break;}
   if(os===hScore)ties++;
  }
  if(!lost)eqSum+=(ties>0?(1/(ties+1)):1);
  done++;
 }
 return done>0?eqSum/done:0.5;
}

function pkPreflopDecision(game,p,lv,pos,toCall,potTotal,maxTotal,minTarget,canRaise){
 const rA=p.hole[0].val-2,rB=p.hole[1].val-2,rHi=rA>=rB?rA:rB,rLo=rA>=rB?rB:rA,suited=p.hole[0].suit===p.hole[1].suit;
 const pf=PK_PF_TBL[pkEncodeCard(p.hole[0])*52+pkEncodeCard(p.hole[1])];
 const bb=Math.max(1,game.bb);
 const effBB=(p.bet+p.chips)/bb;
 const betCount=pkHandCtx.streetBetCount||0;
 const roll=secureInt(100)/100;
 const openTo=mult=>{
  return Math.min(maxTotal,Math.max(minTarget,Math.round(bb*mult)));
 };
 const raiseTo=mult=>{
  return Math.min(maxTotal,Math.max(minTarget,Math.round(game.currentBet+bb*mult)));
 };
 const potOdds=toCall/Math.max(1,potTotal+toCall);

 // Short-stack Push/Fold (Strong <= 10 BB, Pro <= 12 BB)
 const pushLimit=lv==='pro'?12:(lv==='strong'?10:0);
 if(pushLimit>0&&effBB<=pushLimit&&canRaise){
  const nBehind=Math.max(1,pos.behindPreflop);
  let pushThr=0.40+(nBehind-1)*0.055+(betCount>=1?0.12:0);
  if(effBB<=6)pushThr-=0.08;
  if(lv==='pro'&&betCount>=1&&pkHandCtx.lastAggressorIdx>=0){
   const pr=pkGetOppProfile(pkHandCtx.lastAggressorIdx);
   if(pr.known)pushThr+=(0.26-pr.vpip)*0.22;
  }
  if(pf>=pushThr){
   return {turnId:game.turnId,action:'raise',targetBet:maxTotal};
  }
  if(toCall===0)return {turnId:game.turnId,action:'check'};
  if(toCall>=p.chips&&pf>=0.52)return {turnId:game.turnId,action:'call'};
  if(toCall<=bb*1.5&&pf>=0.42)return {turnId:game.turnId,action:'call'};
  return {turnId:game.turnId,action:'fold'};
 }

 // Normal preflop: solid, avoids trash OOP & never folds monsters
 if(lv==='normal'){
  if(toCall===0){
   if(canRaise&&pf>=0.56&&roll<0.82)return {turnId:game.turnId,action:'raise',targetBet:openTo(2.5)};
   return {turnId:game.turnId,action:'check'};
  }
  if(pf>=0.74&&canRaise&&roll<0.78)return {turnId:game.turnId,action:'raise',targetBet:betCount>=1?raiseTo(3.5):openTo(2.5)};
  if(betCount<=1){
   if(pf>=0.45)return {turnId:game.turnId,action:'call'};
   if(pf>=0.36&&(toCall<=bb*2.5||pos.isLate||pos.isBB)&&potOdds<=0.34)return {turnId:game.turnId,action:'call'};
  }else{
   if(pf>=0.60)return {turnId:game.turnId,action:'call'};
   if(pf>=0.52&&potOdds<=0.28)return {turnId:game.turnId,action:'call'};
  }
  return toCall<=bb*0.5&&pf>=0.30?{turnId:game.turnId,action:'call'}:{turnId:game.turnId,action:'fold'};
 }

 // Strong & Pro position-aware preflop ranges
 const isStealPos=pos.isBTN||pos.isCO||pos.isSB;
 const openThr=pos.isEarly?0.52:(isStealPos?0.36:0.46);
 const openSize=pos.isEarly?2.6:(pos.isBTN?2.2:(pos.isSB?3.0:2.5));
 if(betCount===0){
  // Unopened or limped pot
  if(toCall===0){
   if(canRaise&&(pf>=openThr||(lv==='pro'&&pos.isSB&&pf>=0.34&&roll<0.55))){
    return {turnId:game.turnId,action:'raise',targetBet:openTo(openSize)};
   }
   return {turnId:game.turnId,action:'check'};
  }
  if(canRaise&&pf>=openThr&&roll<(lv==='pro'?0.88:0.82)){
   const extraLimps=Math.max(0,Math.floor(potTotal/bb)-2);
   return {turnId:game.turnId,action:'raise',targetBet:openTo(openSize+extraLimps*0.8)};
  }
  if(toCall<=bb&&(pf>=0.30||(pos.isBB&&pf>=0.20)||pos.isLate&&pf>=0.32))return {turnId:game.turnId,action:'call'};
  return {turnId:game.turnId,action:'fold'};
 }
 // Facing a raise (betCount === 1) or 3-bet+ (betCount >= 2)
 const aggProf=pkGetOppProfile(pkHandCtx.lastAggressorIdx);
 const looseAdj=(lv==='pro'&&aggProf.known)?(aggProf.vpip-0.27)*0.22:0;
 if(betCount===1){
  const threeBetThr=(pos.isBTN||pos.isBB)?0.68:0.72;
  const bluff3Bet=lv==='pro'&&pos.isBTN&&suited&&rHi===12&&rLo<=3&&roll<0.28; // A2s-A5s blocker 3-bet
  if(canRaise&&(pf>=threeBetThr+looseAdj||bluff3Bet)&&roll<(lv==='pro'?0.82:0.72)){
   const mult3=pos.isIP?3.0:3.7;
   const t3=Math.min(maxTotal,Math.max(minTarget,Math.round(game.currentBet*mult3)));
   return {turnId:game.turnId,action:'raise',targetBet:t3};
  }
  const callThr=(pos.isBB?0.32:(pos.isLate?0.36:0.46))+looseAdj;
  if(pf>=callThr&&toCall<=bb*4.5)return {turnId:game.turnId,action:'call'};
  if(pf>=callThr-0.05&&potOdds<=0.28)return {turnId:game.turnId,action:'call'};
  return {turnId:game.turnId,action:'fold'};
 }
 // Facing 3-bet / 4-bet+
 const fourBetThr=betCount===2?0.78:0.87;
 if(canRaise&&pf>=fourBetThr&&roll<0.85){
  const t4=Math.min(maxTotal,Math.max(minTarget,Math.round(game.currentBet*2.5)));
  return {turnId:game.turnId,action:'raise',targetBet:t4};
 }
 const call3Thr=(betCount===2?0.58:0.72)+(lv==='pro'&&aggProf.known?(0.20-aggProf.pfr)*0.25:0);
 if(pf>=call3Thr&&potOdds<=0.34)return {turnId:game.turnId,action:'call'};
 if(pf>=0.60&&pos.isIP&&potOdds<=0.25&&effBB>=35)return {turnId:game.turnId,action:'call'}; // set-mining / deep implied odds
 return {turnId:game.turnId,action:'fold'};
}

function pkChooseAIMove(game,actorIdx){
 const p=game.players[actorIdx];
 const lv=normAILevel(p.aiStrength||cfgAIStrength);
 const toCall=Math.max(0,game.currentBet-p.bet);
 const maxTotal=p.bet+p.chips;
 const minTarget=game.currentBet+game.minRaise;
 const canRaise=maxTotal>game.currentBet&&canPlayerRaise(game,p);
 const pots=computeSidePots(game.players);
 const potTotal=Math.max(game.bb,pots.reduce((s,pt)=>s+pt.amount,0));
 const pos=pkGetPositionInfo(game,actorIdx);
 const oppSeats=pos.oppSeats;

 if(game.stage==='preflop'){
  return pkPreflopDecision(game,p,lv,pos,toCall,potTotal,maxTotal,minTarget,canRaise);
 }

 // Postflop: board texture + fast range-weighted Monte Carlo equity
 const fastCap=pkAutoMode?(lv==='pro'?20:(lv==='strong'?12:7)):(lv==='pro'?42:(lv==='strong'?24:12));
 const eq=pkEstimateEquityMC(game,p.hole,game.board,oppSeats,lv,fastCap);
 const tex=pkAnalyzeBoard(p.hole,game.board);
 const nOpps=Math.max(1,oppSeats.length);
 const potOdds=toCall/Math.max(1,potTotal+toCall);
 const roll=secureInt(100)/100;
 const betSizeTarget=frac=>{
  const added=Math.max(game.minRaise,Math.round((potTotal+toCall)*frac));
  return Math.min(maxTotal,Math.max(minTarget,game.currentBet+added));
 };
 const isWet=tex.boardFlush>=2||tex.boardConnected>=2;
 const isPFR=pkHandCtx.preflopRaiserIdx===actorIdx;
 const effBB=(p.bet+p.chips)/Math.max(1,game.bb);
 const spr=(p.bet+p.chips)/Math.max(1,potTotal);

 // ===== NORMAL: solid equity-driven recreational player =====
 if(lv==='normal'){
  if(toCall===0){
   if(canRaise){
    if(eq>=0.62&&roll<0.84)return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(isWet?0.66:0.52)};
    if(isPFR&&game.stage==='flop'&&nOpps<=2&&roll<0.42)return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(0.45)};
    if((tex.hasFlushDraw||tex.hasOESD)&&roll<0.24)return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(0.50)};
   }
   return {turnId:game.turnId,action:'check'};
  }
  if(canRaise&&eq>=0.76&&roll<0.75)return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(0.75)};
  const drawBoost=(tex.hasFlushDraw?0.10:(tex.hasOESD?0.08:(tex.hasGutshot?0.03:0)));
  if(eq+drawBoost>=potOdds+0.03)return {turnId:game.turnId,action:'call'};
  if(toCall<=game.bb&&eq>=0.25)return {turnId:game.turnId,action:'call'};
  return {turnId:game.turnId,action:'fold'};
 }

 // ===== STRONG: texture-aware sizing, semi-bluffs, kicker caution =====
 if(lv==='strong'){
  const strongValue=tex.heroCat>=3||tex.hasOverPair||(tex.hasTopPair&&tex.hasStrongKicker);
  if(toCall===0){
   if(canRaise){
    // Occasional trap with monster in position on dry flop
    if(tex.heroCat>=3&&pos.isIP&&game.stage==='flop'&&!isWet&&roll<0.22)return {turnId:game.turnId,action:'check'};
    if(eq>=0.58||strongValue){
     const sz=isWet?0.72:(eq>=0.72?0.66:0.44);
     return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(sz)};
    }
    if(isPFR&&game.stage==='flop'&&nOpps<=2&&(!isWet||tex.hasBackdoorFlush)&&roll<0.58){
     return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(isWet?0.55:0.33)};
    }
    if((tex.hasFlushDraw||tex.hasOESD)&&roll<(pos.isIP?0.46:0.32)){
     return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(0.62)};
    }
   }
   return {turnId:game.turnId,action:'check'};
  }
  const implied=game.stage!=='river'&&spr>=3.5&&(tex.hasFlushDraw||tex.hasOESD)?0.07:0;
  if(canRaise&&(eq>=0.80||(strongValue&&eq>=0.70&&!tex.boardTrips))&&roll<0.78){
   return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(isWet?0.85:0.70)};
  }
  if(canRaise&&(tex.hasNutFlushDraw||tex.hasOESD)&&game.stage==='flop'&&nOpps===1&&roll<0.22){
   return {turnId:game.turnId,action:'raise',targetBet:betSizeTarget(0.85)};
  }
  if(eq+implied>=potOdds+0.015)return {turnId:game.turnId,action:'call'};
  return {turnId:game.turnId,action:'fold'};
 }

 // ===== PRO: Adaptive EV engine across Fold / Check / Call / Sizings / All-in =====
 // Estimate opponents' collective fold probability against a bet of fraction `frac`
 const avgFoldToBet=(()=>{
  let sum=0;
  for(const oi of oppSeats)sum+=pkGetOppProfile(oi).foldToBet;
  return sum/Math.max(1,oppSeats.length);
 })();
 const estFoldProb=frac=>{
  // Adaptive fold equity: stays conservative vs calling stations and multi-way pots
  let baseF=avgFoldToBet+(frac-0.55)*0.14;
  if(isPFR&&game.stage==='flop')baseF+=0.06;
  if(game.stage==='river'&&tex.hasNutFlushBlocker)baseF+=0.10;
  if(isWet)baseF-=0.05;
  if(toCall>0)baseF-=0.14; // Raises face tighter continuing ranges
  baseF=Math.max(0.05,Math.min(0.58,baseF));
  return Math.pow(baseF,nOpps);
 };
 // Realistic equity drop when opponents call a bet/raise of size `frac`
 const eqVsCall=frac=>{
  if(tex.heroCat>=3)return Math.max(0.05,Math.min(0.99,eq-0.04*frac*(1-eq)));
  if(eq>=0.65)return Math.max(0.05,Math.min(0.99,eq-(0.10+0.10*frac)*(1-eq)));
  return Math.max(0.03,Math.min(0.99,eq*(0.72-0.18*Math.min(1.2,frac))));
 };
 const implied=(game.stage!=='river'&&spr>=3.0)?((tex.hasNutFlushDraw?0.09:(tex.hasFlushDraw||tex.hasOESD?0.065:(tex.hasGutshot?0.025:0)))*potTotal):0;

 const candidates=[];
 if(toCall===0){
  candidates.push({act:'check',target:0,ev:eq*potTotal+(pos.isIP&&tex.heroCat>=3?potTotal*0.04:0)});
 }else{
  // Fold EV is 0; MDF encourages slightly wider defense vs single small bets in HU
  const mdfBonus=(nOpps===1&&toCall<=potTotal*0.6&&eq>=0.24)?potTotal*0.025:0;
  candidates.push({act:'fold',target:0,ev:0});
  candidates.push({act:'call',target:0,ev:eq*(potTotal+toCall)-toCall+implied+mdfBonus});
 }

 if(canRaise){
  const fracs=spr<=2.2?[0.55,1.0]:[0.33,0.55,0.78,1.12];
  const seenTargets=new Set();
  for(const frac of fracs){
   const tgt=betSizeTarget(frac);
   if(tgt<=game.currentBet||seenTargets.has(tgt))continue;
   // Bluff discipline: do not spew large bluffs with pure air into calling stations or facing bets
   if(eq<0.35&&!tex.hasFlushDraw&&!tex.hasOESD&&(toCall>0||avgFoldToBet<0.34||(game.stage==='river'&&!tex.hasNutFlushBlocker&&roll>0.25)))continue;
   if(toCall>0&&eq<0.72&&!(tex.hasNutFlushDraw&&game.stage==='flop'&&nOpps===1))continue;
   seenTargets.add(tgt);
   const invest=tgt-p.bet;
   const addedOverCall=tgt-game.currentBet;
   const fEq=estFoldProb(frac);
   const eqC=eqVsCall(frac);
   const winPot=potTotal+invest+addedOverCall;
   const ev=(fEq*potTotal)+((1-fEq)*(eqC*winPot-invest));
   // Penalize pure-air river/turn bluffs into multi-way pots & encourage strong value sizing
   let adj=ev;
   if(nOpps>=3&&eq<0.40&&!tex.hasFlushDraw&&!tex.hasOESD)adj-=potTotal*0.18;
   if(game.stage==='river'&&eq>=0.28&&eq<=0.56&&!tex.hasNutFlushBlocker)adj-=potTotal*0.12; // prefer showdown value
   if(game.stage==='river'&&eq<0.24&&!tex.hasNutFlushBlocker&&roll>0.28)adj-=potTotal*0.14;
   candidates.push({act:'raise',target:tgt,ev:adj,frac});
  }
  if(!seenTargets.has(maxTotal)&&maxTotal>game.currentBet){
   const invest=maxTotal-p.bet;
   const jamFrac=invest/Math.max(1,potTotal);
   if(jamFrac<=2.6||effBB<=14){
    const fEq=estFoldProb(Math.min(1.6,jamFrac));
    const eqC=eqVsCall(Math.min(1.5,jamFrac));
    const ev=(fEq*potTotal)+((1-fEq)*(eqC*(potTotal+invest*2)-invest));
    candidates.push({act:'raise',target:maxTotal,ev:ev-potTotal*0.02,frac:jamFrac});
   }
  }
 }

 candidates.sort((a,b)=>b.ev-a.ev);
 let pick=candidates[0];
 // Subtle mixed-frequency balancing on very close EV spots (harder to exploit)
 if(candidates.length>1&&candidates[1].ev>=pick.ev-potTotal*0.03&&roll<0.24){
  pick=candidates[1];
 }
 // Occasional slowplay trap with nuts/sets IP on dry flop
 if(toCall===0&&tex.heroCat>=3&&!isWet&&pos.isIP&&game.stage==='flop'&&roll<0.26){
  return {turnId:game.turnId,action:'check'};
 }
 if(pick.act==='raise')return {turnId:game.turnId,action:'raise',targetBet:pick.target};
 if(pick.act==='call')return {turnId:game.turnId,action:'call'};
 if(pick.act==='check')return {turnId:game.turnId,action:'check'};
 return {turnId:game.turnId,action:'fold'};
}
function pkScheduleAITurn(){
 pkClearAITimer();
 if(!g||app.hidden)return;
 if(pkAutoMode&&pkIsPureAIDuel()){
  if(g.stage==='showdown'){
   pkAITimer=setTimeout(()=>{
    pkAITimer=null;
    if(!pkAutoMode||!pkIsPureAIDuel()||app.hidden||!g||g.stage!=='showdown')return;
    startNewHand(g,false);
    if(g.stage==='gameover'){
     pkAutoMode=false;
     if(window.PartygamesCelebration)window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
    }
    render(true);
    if(pkAutoMode&&pkIsPureAIDuel())pkScheduleAITurn();
   },110);
   return;
  }
  if(g.stage==='gameover'){
   pkAutoMode=false;
   return;
  }
  if(g.currentIdx>=0&&g.players[g.currentIdx]){
   const expectedTurn=g.turnId;
   const expectedSeat=g.currentIdx;
   pkAITimer=setTimeout(()=>{
    pkAITimer=null;
    if(!pkAutoMode||!pkIsPureAIDuel()||app.hidden||!g||g.turnId!==expectedTurn||g.currentIdx!==expectedSeat)return;
    const actor=g.players[expectedSeat];
    const move=pkChooseAIMove(g,expectedSeat);
    const ok=applyPokerAction(g,expectedSeat,move);
    if(ok){
     pkRecordAI(actor.name+': '+actor.lastAction);
     if(g.stage==='gameover'){
      pkAutoMode=false;
      if(window.PartygamesCelebration)window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
     }
     render(true);
     if(pkAutoMode&&pkIsPureAIDuel())pkScheduleAITurn();
    }
   },90);
   return;
  }
 }
 if(!pkIsLocalAITurn())return;
 const expectedTurn=g.turnId;
 const expectedSeat=g.currentIdx;
 pkAITimer=setTimeout(()=>{
  pkAITimer=null;
  if(!pkIsLocalAITurn()||app.hidden||!g||g.turnId!==expectedTurn||g.currentIdx!==expectedSeat)return;
  const actor=g.players[expectedSeat];
  const move=pkChooseAIMove(g,expectedSeat);
  const ok=applyPokerAction(g,expectedSeat,move);
  if(ok){
   pkRecordAI(actor.name+': '+actor.lastAction);
   if(g.stage==='gameover'&&window.PartygamesCelebration){
    window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
   }
   render(true);
   if(pkIsLocalAITurn()||(pkAutoMode&&pkIsPureAIDuel()))pkScheduleAITurn();
  }
 },650);
}

// Sanitize game state per recipient so hole cards of other players stay strictly private
function sanitizePokerStateForViewer(game,viewerIdx){
 const showAll=game.stage==='showdown'&&game.showdownInfo&&!game.showdownInfo.uncontested;
 return {
  turnId:game.turnId,
  handNum:game.handNum,
  startChips:game.startChips,
  sb:game.sb,
  bb:game.bb,
  dealerIdx:game.dealerIdx,
  sbIdx:game.sbIdx,
  bbIdx:game.bbIdx,
  currentIdx:game.currentIdx,
  stage:game.stage,
  board:game.board.slice(),
  currentBet:game.currentBet,
  minRaise:game.minRaise,
  logText:game.logText,
  showdownInfo:game.showdownInfo,
  winnerName:game.winnerName,
  pots:computeSidePots(game.players),
  players:game.players.map(p=>({
   idx:p.idx,
   name:p.name,
   chips:p.chips,
   bet:p.bet,
   totalCommitted:p.totalCommitted,
   folded:p.folded,
   allIn:p.allIn,
   eliminated:p.eliminated,
   lastAction:p.lastAction,
   hole:(p.idx===viewerIdx||(showAll&&!p.folded&&!p.eliminated))?p.hole.slice():[]
  }))
 };
}

function pkBroadcastState(){
 if(!pkOnline||!pkOnline.isHost||!g)return;
 pkOnline.conns.forEach((c,i)=>{
  if(c&&c.open&&!pkOnline.players[i+1]?.resumeUntil){
   const seatIdx=pkOnline.players[i+1]?.seatIdx??(i+1);
   try{c.send({type:'PK_STATE',protocol:PK_PROTOCOL,state:sanitizePokerStateForViewer(g,seatIdx)});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_STATE');}
  }
 });
}
function pkBroadcastLobby(){
 if(!pkOnline||!pkOnline.isHost)return;
 const list=pkOnline.players.map(p=>({name:p.name,ready:p.ready!==false}));
 pkOnline.conns.forEach((c,i)=>{
  if(c&&c.open&&!pkOnline.players[i+1]?.resumeUntil){
   try{c.send({type:'PK_LOBBY',protocol:PK_PROTOCOL,idx:pkOnline.players[i+1].seatIdx??(i+1),resumeToken:pkOnline.players[i+1].resumeToken,roomCode:pkOnline.roomCode,pin:pkOnline.pin,hostName:pkOnline.hostName,players:list});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_LOBBY');}
  }
 });
}

// =========================================================
// PeerJS Room Creation, Scanning & Joining
// =========================================================
async function pkCreateRoom(){
 if(!pkOnline)return;
 const rawPin=(document.getElementById('pk-pin-input')?.value||'').trim();
 if(rawPin&&!/^\d{4}$/.test(rawPin)){
  pkOnline.status=L('Der Zugangscode muss aus 4 Ziffern bestehen.','The access code must be 4 digits.','Der Togangscode muss ut 4 Ziffern bestehen.');
  render();return;
 }
 const hostName=pkRequireOnlineName();
 if(!hostName)return;
 pkResetOnline(true);
 pkOnline.onlineName=hostName;
 window.PartygamesNet?.resetPinAttempts?.('pk');
 pkOnline.isHost=true;
 pkOnline.myIdx=0;
 pkOnline.hostName=hostName;
 pkOnline.pin=rawPin||String(1000+secureInt(9000));
 pkOnline.players=[{name:hostName,ready:true,peerId:'host'}];
 pkOnline.view='host-wait';
 pkOnline.status=L('Verbinde mit Vermittlungsdienst …','Connecting to signaling service …','Verbinde mit Vermittlungsdienst …');
 render();
 try{
  if(window.PartygamesNet?.loadPeerLib)await window.PartygamesNet.loadPeerLib();
  if(typeof window.Peer!=='function')throw new Error('PeerJS missing');
 }catch(_){
  pkOnline.status=L('Online-Bibliothek konnte nicht geladen werden. Internetverbindung prüfen.','Online library could not load. Check internet connection.','Online-Bibliothek konnte nich laden warrt. Internetverbindung prüfen.');
  render();return;
 }
 const trySlot=i=>{
  if(!pkOnline||!pkOnline.isHost||pkOnline.view!=='host-wait')return;
  if(i>=PK_ROOM_SLOTS.length){
   pkOnline.status=L('Alle 4 Räume sind belegt. Bitte später erneut versuchen.','All 4 room slots are busy. Please try again later.','All 4 Rüüm sünd belegt. Bitte später erneut versuchen.');
   render();return;
  }
  const slot=PK_ROOM_SLOTS[i];
  const p=pkMakePeer('pk-host',PK_ROOM_PREFIX+slot);
  pkOnline.peer=p;
  let opened=false;
  const t=pkLater(()=>{if(!opened&&pkOnline?.peer===p){try{p.destroy();}catch(_){}pkOnline.view='lobby';pkOnline.status=L('Zeitüberschreitung beim Raumaufbau.','Room setup timed out.','Zeitüberschreitung beim Raumaufbau.');render();}},15000);
  p.on('open',()=>{
   if(pkOnline?.peer!==p)return;
   opened=true;if(t)clearTimeout(t);
   pkOnline.roomCode=slot;
   pkOnline.status=L('Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.','Room ready. Share code with friends. Keep page open.','Ruum bereit. Code an Freunde weitergeben. Seite upmaakt lassen.');
   render();
  });
  p.on('connection',conn=>{
   if(!pkOnline||!pkOnline.isHost){try{conn.close();}catch(_){}return;}
   conn.on('data',d=>{
    if(!d||typeof d!=='object'||d.protocol!==PK_PROTOCOL)return;
    if(d.type==='PK_DISCOVER'){
     try{
      conn.send({
       type:'PK_ROOM_INFO',
       protocol:PK_PROTOCOL,
       hostName:pkOnline.hostName||'Host',
       count:pkOnline.players.length,
       started:!!g
      });
     }catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_ROOM_INFO');}
     pkLater(()=>{if(!pkOnline?.conns.includes(conn)){try{conn.close();}catch(_){}}},3500);
     return;
    }
    if(d.type==='PK_PING'){
     try{conn.send({type:'PK_PONG',protocol:PK_PROTOCOL});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_PONG');}
     return;
    }
    if(d.type==='PK_RESUME'){
     if(pkOnline.conns.includes(conn)||typeof d.token!=='string'||!d.token)return;
     const i=pkOnline.players.findIndex((seat,index)=>index>0&&seat.resumeToken===d.token);
     if(i<1)return;
     const seat=pkOnline.players[i],old=pkOnline.conns[i-1];
     if(seat.resumeUntil&&seat.resumeUntil<=Date.now())return;
     seat.resumeUntil=0;
     pkOnline.conns[i-1]=conn;
     if(old&&old!==conn){old.intentionalClose=true;try{old.close();}catch(_){}}
     try{conn.send({type:'PK_RESUMED',protocol:PK_PROTOCOL,idx:seat.seatIdx??i});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_RESUMED');}
     pkOnline.status=L('Spieler wieder verbunden.','Player reconnected.','Speler wieder verbunden.');
     if(g)pkSetGameNotice(pkOnline.status,'ok',4000);
     if(g)pkBroadcastState();else pkBroadcastLobby();
     render(true);return;
    }
    if(d.type==='PK_JOIN'){
     if(pkOnline.conns.includes(conn)){if(!g)pkBroadcastLobby();return;}
     if(pkOnline.conns.length>=7){try{conn.send({type:'PK_ERR',protocol:PK_PROTOCOL,msg:L('Raum ist bereits voll (max. 8 Spieler).','Room is already full (max 8 players).','Ruum is bereits voll (max. 8 Speler).')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_ERR');}return;}
     if(g){try{conn.send({type:'PK_ERR',protocol:PK_PROTOCOL,msg:L('Partie läuft bereits.','Game already in progress.','Partie läuft bereits.')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_ERR');}return;}
     const pkPinChk=window.PartygamesNet?.checkPinAttempt?window.PartygamesNet.checkPinAttempt('pk',conn.peer,String(d.pin||'')===pkOnline.pin):{allowed:String(d.pin||'')===pkOnline.pin,locked:false,retryAfterSec:0};if(!pkPinChk.allowed){const wait=pkPinChk.retryAfterSec;const msg=pkPinChk.locked?L('Zu viele falsche Zugangscodes. Bitte '+wait+' Sek. warten.','Too many wrong access codes. Please wait '+wait+'s.','To vele verkehrte Togangscodes. Bitte '+wait+' Sek. töven.'):L('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.');try{conn.send({type:'PK_ERR',protocol:PK_PROTOCOL,reason:pkPinChk.locked?'pin-locked':'pin',retryAfterSec:pkPinChk.locked?wait:0,msg});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_ERR');}return;}
     const guestName=String(d.name||'').trim().slice(0,24)||('Spieler '+(pkOnline.players.length+1));
     if(pkOnline.players.some(pl=>String(pl.name||'').trim().toLocaleLowerCase()===guestName.toLocaleLowerCase())){
      try{conn.send({type:'PK_ERR',protocol:PK_PROTOCOL,msg:L('Dieser Name ist in der Lobby bereits vergeben. Bitte einen anderen Namen wählen.','That name is already taken in this lobby. Please pick another name.','Disse Naam is in de Lobby al vergeven. Bitte eenen annern Naam wählen.')});conn.close();}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_ERR');}
      return;
     }
     if(!pkOnline.conns.includes(conn))pkOnline.conns.push(conn);
     pkOnline.players.push({name:guestName,ready:true,peerId:conn.peer,seatIdx:pkOnline.players.length,resumeToken:pkResumeToken()});
     pkBroadcastLobby();
     render();
     return;
    }
    const cIdx=pkOnline.conns.indexOf(conn);
    if(cIdx>=0&&!pkOnline.players[cIdx+1]?.resumeUntil&&d.type==='PK_ACT'&&g){
     const seatIdx=pkOnline.players[cIdx+1]?.seatIdx??(cIdx+1);
     if(applyPokerAction(g,seatIdx,d)){
      if(g.stage==='gameover'&&window.PartygamesCelebration){
       window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
      }
      pkBroadcastState();
      render();
     }
    }
   });
   const drop=()=>{
    if(!pkOnline)return;
    const idx=pkOnline.conns.indexOf(conn);
    if(idx>=0){
     const leftSeat=pkOnline.players[idx+1]?.seatIdx??(idx+1);
     const leftName=pkOnline.players[idx+1]?.name||L('Ein Mitspieler','A player','Een Mitspieler');
     const note=leftName+' '+L('hat den Tisch verlassen.','left the table.','hat den Tisch verlaten.');
     pkOnline.conns.splice(idx,1);
     pkOnline.players.splice(idx+1,1);
     pkOnline.status=note;
     // If game is running, mark that player's seat folded & eliminated without shifting seat indices
     if(g&&g.players[leftSeat]){
      const lp=g.players[leftSeat];
      lp.departed=true;lp.eliminated=true;lp.folded=true;lp.lastAction=L('Verlassen','Left','Verlassen');
      if(g.stage!=='showdown'&&g.stage!=='gameover'){
       if(g.currentIdx===leftSeat){
        advanceBettingOrStreet(g);
       }else{
        const remInHand=g.players.filter(p=>!p.folded&&!p.eliminated);
        if(remInHand.length===1)awardUncontestedWinner(g,remInHand[0]);
        else if(remInHand.length===0)startNewHand(g,false);
       }
      }else if(g.stage==='showdown'){
       const survivors=g.players.filter(p=>!p.departed&&p.chips>0);
       if(survivors.length<=1){
        g.stage='gameover';
        g.winnerName=survivors[0]?survivors[0].name:L('Unentschieden','Draw','Unentschieden');
        g.turnId++;
       }
      }
      pkBroadcastState();
     if(g?.stage==='gameover'&&window.PartygamesCelebration)window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
     }
     for(const rem of pkOnline.conns){
      if(rem&&rem.open){try{rem.send({type:'PK_LEFT',protocol:PK_PROTOCOL,name:leftName,msg:note});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_LEFT');}}
     }
     if(!g)pkBroadcastLobby();
     render();
    }
   };
   const reserveSeat=()=>{
    const session=pkOnline;
    const idx=session?.conns.indexOf(conn)??-1;
    if(idx<0)return;
    const seat=session.players[idx+1];
    if(!seat||seat.resumeUntil)return;
    seat.resumeUntil=Date.now()+PK_RESUME_GRACE;
    session.status=L('Verbindung unterbrochen – Sitz wird 45 Sekunden freigehalten.','Connection lost — seat reserved for 45 seconds.','Verbindung unterbrochen – Sitz warrt 45 Sekunden freigehalten.');
    pkLater(()=>{
     if(pkOnline===session&&seat.resumeUntil&&session.conns.includes(conn))drop();
    },PK_RESUME_GRACE);
    render();
   };
   conn.on('close',reserveSeat);
   conn.on('error',reserveSeat);
  });
  p.on('disconnected',()=>{
   if(pkOnline?.peer===p&&!p.destroyed){try{p.reconnect();}catch(_){}}
  });
  p.on('error',err=>{
   if(pkOnline?.peer!==p)return;
   if(!opened){
    if(t)clearTimeout(t);
    try{p.destroy();}catch(_){}
    if(err?.type==='unavailable-id')trySlot(i+1);
    else{pkOnline.status=L('Verbindungsfehler beim Aufbau des Raums.','Error creating room.','Verbindungsfehler beim Aufbau des Raums.');render();}
   }
  });
 };
 trySlot(0);
}

async function pkScanRooms(){
 if(!pkOnline||pkOnline.scanning)return;
 const guestName=pkRequireOnlineName();
 if(!guestName)return;
 pkOnline.onlineName=guestName;
 pkOnline.joinExpanded=true;
 pkOnline.view='lobby';
 pkOnline.knownRooms={};
 pkOnline.probeState=Object.fromEntries(PK_ROOM_SLOTS.map(s=>[s,'searching']));
 pkOnline.scanning=true;
 pkOnline.status=L('Prüfe Räume 1–4 (max. 2 parallel, mit Wiederholungsversuch) …','Checking rooms 1–4 (max. 2 parallel, with retry) …','Prüfe Rüüm 1–4 (max. 2 parallel, mit Wiederholungsversuch) …');
 render();
 const session=pkOnline;
 session.scanController=window.PartygamesNet.scanRooms({
  role:'pk-scan',
  slots:PK_ROOM_SLOTS,
  prefix:PK_ROOM_PREFIX,
  protocol:PK_PROTOCOL,
  queryType:'PK_DISCOVER',
  probeTimeoutMs:22000,
  regTimeoutMs:15000,
  retryDelayMs:300,
  parallel:2,
  onPeerCreated:p=>{if(pkOnline===session)session.peer=p;},
  parseReply:(d,code)=>d&&d.protocol===PK_PROTOCOL&&d.type==='PK_ROOM_INFO'
   ?{slot:code,num:Number(code)-999,hostName:String(d.hostName||'Host').slice(0,24),count:Math.max(1,Math.min(8,Number.isInteger(Number(d.count))?Number(d.count):1)),started:!!d.started}
   :null,
  onState:(code,st,room)=>{
   if(pkOnline!==session)return;
   session.probeState[code]=st;
   if(st==='found'&&room)session.knownRooms[code]=room;
   render();
  },
  onFinish:reason=>{
   if(pkOnline!==session)return;
   session.scanning=false;
   session.scanController=null;
   for(const s of PK_ROOM_SLOTS)if(session.probeState[s]==='searching')session.probeState[s]='unreachable';
   const msgs={
    'library-failed':L('Online-Bibliothek nicht erreichbar.','Online library unreachable.','Online-Bibliothek nich erreichbar.'),
    'webrtc-failed':L('WebRTC konnte nicht gestartet werden.','Could not start WebRTC.','WebRTC kunn nich starten warrn.'),
    'reg-timeout':L('Vermittlungsdienst antwortet nicht.','Signaling service not responding.','Vermittlungsdienst antwortet nich.'),
    'peer-error':L('Verbindungsfehler bei der Raumsuche.','Connection error during room scan.','Verbindungsfehler bi der Raumsuche.'),
    'peer-disconnected':L('Verbindung zum Vermittlungsdienst getrennt.','Disconnected from signaling service.','Verbindung zum Vermittlungsdienst getrennt.'),
    'peer-closed':L('Verbindung zum Vermittlungsdienst getrennt.','Disconnected from signaling service.','Verbindung zum Vermittlungsdienst getrennt.')
   };
   session.status=msgs[reason]||(Object.keys(session.knownRooms).length+' '+L('von 4 Räumen aktiv.','of 4 rooms active.','van 4 Räumen aktiv.'));
   { const blocked = PK_ROOM_SLOTS.filter(s => session.probeState[s] === 'unreachable').length; if (blocked && !msgs[reason]) session.status += ' · ' + L('Raum gefunden, aber keine Direktverbindung möglich (Mobilfunk oder strenges WLAN?). Beide Geräte ins selbe WLAN oder einen TURN-Server in ice-config.js eintragen.','Room found, but no direct connection is possible (mobile data or strict Wi-Fi?). Use the same Wi-Fi or add a TURN server in ice-config.js.','Ruum funnen, man keen Direktverbinnen mööglich (Mobilfunk oder strengt WLAN?). Beide Geräte int sülvige WLAN oder een TURN-Server in ice-config.js indregen.'); }
   render();
  }
 });
}

function pkRetryGuest(session,keepNotice=false){
 if(pkOnline!==session||session.isHost||!session.resumeToken||session.retryTimer)return;
 if(!session.resumeDeadline)session.resumeDeadline=Date.now()+PK_RESUME_GRACE;
 if(Date.now()>=session.resumeDeadline){
  session.status=L('Wiederverbindung nicht gelungen.','Could not reconnect.','Wiederverbindung nich gelungen.');
  if(g)pkSetGameNotice(session.status,'warn');
  render(true);return;
 }
 session.status=L('Verbindung unterbrochen – erneuter Versuch …','Connection lost — retrying …','Verbindung unterbrochen – erneuter Versuch …');
 if(g&&(!keepNotice||!session.gameNotice))pkSetGameNotice(session.status,'warn');
 session.retryTimer=pkLater(()=>{
  session.retryTimer=null;
  if(pkOnline===session)pkJoinRoom(session.roomCode,session.pin,session);
 },1200);
 render();
}
async function pkJoinRoom(slot,pin,resume=null){
 if(!pkOnline)return;
 if(!PK_ROOM_SLOTS.includes(String(slot))||!/^\d{4}$/.test(String(pin))){
  pkOnline.pinModalError=L('Bitte einen 4-stelligen Zugangscode eingeben.','Please enter a 4-digit access code.','Bitte eenen 4-stelligen Togangscode eingeben.');
  render();return;
 }
 const guestName=resume?resume.onlineName:pkRequireOnlineName();
 if(!guestName)return;
 if(!resume)pkResetOnline(true);
 else {
  const old=resume.peer;
  resume.peer=null;
  for(const c of resume.conns){c.intentionalClose=true;try{c.close();}catch(_){}}
  resume.conns=[];
  try{old?.destroy();}catch(_){}
 }
 const session=pkOnline;
 pkOnline.onlineName=guestName;
 pkOnline.isHost=false;
 pkOnline.roomCode=String(slot);
 pkOnline.pin=String(pin);
 pkOnline.pinModal=null;
 pkOnline.pinModalError='';
 pkOnline.view='guest-wait';
 pkOnline.status=L('Verbinde mit Raum ','Connecting to room ','Verbinde mit Ruum ')+(Number(slot)-999)+' …';
 render();
 try{
  if(window.PartygamesNet?.loadPeerLib)await window.PartygamesNet.loadPeerLib();
  if(typeof window.Peer!=='function')throw new Error('PeerJS missing');
 }catch(_){
  if(pkOnline!==session)return;
  if(resume){pkRetryGuest(session);return;}
  pkOnline.status=L('Online-Bibliothek nicht erreichbar.','Online library unreachable.','Online-Bibliothek nich erreichbar.');
  render();return;
 }
 if(pkOnline!==session)return;
 const p=pkMakePeer('pk-guest',null);
 pkOnline.peer=p;
 let joined=false;
 const joinTimer=pkLater(()=>{if(!joined&&pkOnline?.peer===p){if(resume){pkRetryGuest(session);return;}pkOnline.status=L('Zeitüberschreitung beim Beitreten. Raum-Nr. und Code prüfen.','Join timed out. Check room number and code.','Zeitüberschreitung beim Beitreten. Ruum-Nr. un Code prüfen.');render();}},resume?5000:25000);
 p.on('open',()=>{
  if(!pkOnline||pkOnline.peer!==p)return;
  const conn=p.connect(PK_ROOM_PREFIX+pkOnline.roomCode,{reliable:true});
  pkOnline.conns=[conn];
  if(window.PartygamesNet?.watchTransportFailure){
   window.PartygamesNet.watchTransportFailure(conn,()=>{if(pkOnline!==session||session.peer!==p||conn.intentionalClose)return;try{conn.close();}catch(_){}if(session.resumeToken)pkRetryGuest(session);});
  }
  conn.on('open',()=>{
   if(pkOnline!==session||session.peer!==p)return;
   try{conn.send(resume?{type:'PK_RESUME',protocol:PK_PROTOCOL,token:session.resumeToken}:{type:'PK_JOIN',protocol:PK_PROTOCOL,name:session.onlineName,pin:session.pin});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,resume?'PK_RESUME':'PK_JOIN');pkRetryGuest(session);return;}
   pkOnline.status=L('Mit Host verbunden – warte auf Lobby-Bestätigung …','Connected to host — waiting for lobby confirmation …','Mit Host verbunden – warte up Lobby-Bestätigung …');
   render();
  });
  conn.on('data',d=>{
   if(!d||typeof d!=='object'||d.protocol!==PK_PROTOCOL||pkOnline!==session||session.peer!==p)return;
   if(d.type==='PK_RESUMED'){
    joined=true;clearTimeout(joinTimer);session.resumeDeadline=0;
    if(session.retryTimer){clearTimeout(session.retryTimer);session.retryTimer=null;}
    session.myIdx=d.idx;session.status=L('Wieder verbunden.','Reconnected.','Wieder verbunden.');pkSetGameNotice(session.status,'ok',4000);render(true);return;
   }
   if(d.type==='PK_PONG')return;
   if(d.type==='PK_ERR'){
    if(joinTimer)clearTimeout(joinTimer);
    pkOnline.view='join-list';
    const wSec=Math.max(1,Number(d.retryAfterSec)||15);pkOnline.status=d.reason==='pin-locked'?L('Zu viele falsche Zugangscodes. Bitte '+wSec+' Sek. warten.','Too many wrong access codes. Please wait '+wSec+'s.','To vele verkehrte Togangscodes. Bitte '+wSec+' Sek. töven.'):(d.reason==='pin'?L('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.'):String(d.msg||L('Beitritt abgelehnt.','Join rejected.','Bitritt aflehnt.')));
    render();return;
   }
   if(d.type==='PK_LEFT'){
    const note=String(d.msg||L('Ein Mitspieler hat den Tisch verlassen.','A player left the table.','Een Mitspieler hat den Tisch verlaten.')).slice(0,160);
    pkOnline.status=note;
    if(g)pkSetGameNotice(note,'warn');
    render(true);return;
   }
   if(d.type==='PK_LOBBY'){
    joined=true;if(joinTimer)clearTimeout(joinTimer);
    pkOnline.myIdx=Number(d.idx)||1;
    if(typeof d.resumeToken==='string')session.resumeToken=d.resumeToken;
    pkOnline.hostName=String(d.hostName||'Host');
    pkOnline.players=Array.isArray(d.players)?d.players:[];
    pkOnline.view='guest-wait';
    pkOnline.status=L('In der Lobby – warte auf Spielstart durch den Host …','In lobby — waiting for host to start game …','In der Lobby – warte up Spielstart durch den Host …');
    render();return;
   }
   if(d.type==='PK_STATE'&&d.state){
    const prevStage=g?.stage;
    joined=true;if(joinTimer)clearTimeout(joinTimer);
    g=d.state;
    raiseDraft=0;
    if(pkOnline.gameNotice&&pkOnline.gameNoticeTone==='warn')pkSetGameNotice('','');
    if(prevStage!=='gameover'&&g.stage==='gameover'&&window.PartygamesCelebration){
     window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
    }else if(prevStage==='gameover'&&g.stage!=='gameover'&&window.PartygamesCelebration){
     window.PartygamesCelebration.stop();
    }
    render();
   }
  });
  const lost=()=>{
   if(pkOnline!==session||session.peer!==p||conn.intentionalClose)return;
   if(session.resumeToken){pkRetryGuest(session);return;}
   pkOnline.status=L('Verbindung zum Host getrennt.','Connection to host lost.','Verbindung zum Host getrennt.');
   render();
  };
  conn.on('close',lost);conn.on('error',lost);
 });
 p.on('error',err=>{
  if(!pkOnline||pkOnline.peer!==p)return;
  if(joinTimer)clearTimeout(joinTimer);
  if(session.resumeToken){pkRetryGuest(session);return;}
  pkOnline.status=err?.type==='peer-unavailable'
   ?L('Raum ist nicht geöffnet. Host muss zuerst „Lobby erstellen“ wählen.','Room is not open. Host must select “Create lobby” first.','Ruum is nich upmaakt. Host muss zuerst „Lobby erstellen“ wählen.')
   :L('Verbindung zum Raum fehlgeschlagen.','Failed to connect to room.','Verbindung zum Ruum fehlgeschlagen.');
  render();
 });
}

function pkStartLocalAIGame(){
 pkClearAITimer();
 pkAutoMode=false;
 if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
 pkMode='local';
 const rawName=(document.getElementById('pk-local-name')?.value||'').trim().slice(0,24);
 const humanName=rawName||L('Spieler 1','Player 1','Speler 1');
 try{localStorage.setItem('schwimmen_manual_name_inet-online-player-name',humanName);}catch(_){}
 const names=[humanName];
 for(let i=2;i<=cfgLocalPlayers;i++){
  const inp=document.getElementById('pk-ai-name-'+i);
  const sel=document.getElementById('pk-ai-strength-'+i);
  if(sel)cfgAIStrengths[i-2]=normAILevel(sel.value);
  const seatLv=normAILevel(cfgAIStrengths[i-2]??cfgAIStrength);
  const typed=(inp?inp.value:cfgAINames[i-2]||'').trim().slice(0,24);
  cfgAINames[i-2]=typed;
  names.push(typed||pkDefaultAIName(i,seatLv));
 }
 savePokerCfg();
 pkAILog=[];
 g=createPokerMatch(names,{startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease});
 raiseDraft=0;
 render();
 if(pkIsLocalAITurn())pkScheduleAITurn();
}

function pkStartOnlineHostGame(){
 if(!pkOnline||!pkOnline.isHost)return;
 if(pkOnline.players.some(p=>p.resumeUntil))return;
 if(pkOnline.players.length<2){
  pkOnline.status=L('Mindestens 2 Spieler werden für Pokern benötigt.','At least 2 players are required for Poker.','Mindestens 2 Speler warrt för Pokern benötigt.');
  render();return;
 }
 pkOnline.status='';pkSetGameNotice('','');
 pkOnline.players.forEach((p,i)=>{p.seatIdx=i;});
 const playerNames=pkOnline.players.slice(0,8).map((p,i)=>p.name||('Spieler '+(i+1)));
 g=createPokerMatch(playerNames,{startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease});
 raiseDraft=0;
 pkBroadcastState();
 render();
}

async function pkCopyOnlineCode(fromHostRoom=false){
 const pinInput=document.getElementById('pk-pin-input');
 let pin=fromHostRoom?String(pkOnline?.pin||''):String(pinInput?.value||pkOnline?.pin||'').trim();
 if(!fromHostRoom&&!pin){pin='1111';if(pinInput)pinInput.value=pin;if(pkOnline)pkOnline.pin=pin;}
 if(!/^\d{4}$/.test(pin)){
  if(pkOnline){pkOnline.status=L('Der Zugangscode muss aus 4 Ziffern bestehen.','The access code must be 4 digits.','Der Togangscode muss ut 4 Ziffern bestehen.');render();}
  return;
 }
 const hostName=pkRequireOnlineName();
 if(!hostName)return;
 const roomLabel=fromHostRoom&&pkOnline?.roomCode?(L('Raum ','Room ','Ruum ')+(Number(pkOnline.roomCode)-999)):L('Raum 1–4','Room 1–4','Ruum 1–4');
 const text=L('Pokern (Texas Hold’em) · ','Poker (Texas Hold’em) · ','Pokern (Texas Hold’em) · ')+hostName+' · '+roomLabel+' · '+L('Zugangscode ','Access code ','Togangscode ')+pin+'\n'+window.PartygamesNet.APP_URL+'\n'+L('Code in der Lobby eingeben und beitreten.','Enter the code in the lobby and join.','Code in der Lobby eingeben un beitreten.');
 const res=await window.PartygamesNet.shareOrCopy('Partygames – '+L('Pokern','Poker','Pokern'),text);
 if(res==='aborted')return;
 if(pkOnline){
  pkOnline.status=res==='shared'
   ?L('Einladung geteilt ✓','Invitation shared ✓','Inladung deelt ✓')
   :(res==='copied'?L('Zugangscode & Einladung in Zwischenablage kopiert ✓','Access code & invite copied to clipboard ✓','Togangscode & Einladung in Zwischenablage kopiert ✓'):text);
  render();
 }
}

setInterval(()=>{
 if(!pkOnline||app.hidden||document.hidden)return;
 if(pkOnline.isHost){
  for(const c of pkOnline.conns){
   if(c&&c.open){try{c.send({type:'PK_PING',protocol:PK_PROTOCOL});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_PING');}}
  }
 }else if(pkOnline.conns[0]?.open){
  try{pkOnline.conns[0].send({type:'PK_PING',protocol:PK_PROTOCOL});}catch(err){window.PartygamesNet?.logSendError?.('pk',err,'PK_PING');}
 }
},8000);

window.pkOnlineSnapshot=()=>pkOnline?{view:pkOnline.view,isHost:pkOnline.isHost,myIdx:pkOnline.myIdx,roomCode:pkOnline.roomCode,registered:!!pkOnline.peer?.open,playersCount:pkOnline.players.length,scanning:pkOnline.scanning,probeState:pkOnline.probeState,inGame:!!g,status:pkOnline.status}:null;

// =========================================================
// UI Rendering (Lobby & Table)
// =========================================================
function renderLobby(){
 pkClearAITimer();
 app.dataset.navPage='setup';
 if(pkMode==='local'){
  const savedHuman=esc(pkDefaultOnlineName()||L('Spieler 1','Player 1','Speler 1'));
  const aiSeats=[];
  for(let i=2;i<=cfgLocalPlayers;i++){
   const pal=pkPal(i-1);
   const seatLv=normAILevel(cfgAIStrengths[i-2]??cfgAIStrength);
   const defaultLabel=pkDefaultAIName(i,seatLv);
   const currentVal=esc(cfgAINames[i-2]||defaultLabel);
   aiSeats.push('<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:10px;background:#062415;border:1.5px solid '+pal.color+';font-size:12.5px">'
    +'<span style="width:12px;height:12px;border-radius:50%;background:'+pal.color+';flex:none"></span>'
    +'<input id="pk-ai-name-'+i+'" data-pk-ai-idx="'+(i-2)+'" type="text" maxlength="24" value="'+currentVal+'" placeholder="'+esc(defaultLabel)+'" aria-label="'+esc(L('Name für KI ','AI name ','Name för KI ')+i)+'" autocomplete="off" style="flex:1;min-width:0;min-height:34px;padding:4px 8px;font-size:13px">'
    +'<select id="pk-ai-strength-'+i+'" data-pk-seat-ai="'+(i-2)+'" aria-label="'+esc(L('KI-Stärke für Platz ','AI strength for seat ','KI-Stärke för Platz ')+i)+'" style="width:auto;min-height:34px;padding:4px 6px;font-size:12px;font-weight:700">'
    +'<option value="normal"'+(seatLv==='normal'?' selected':'')+'>'+esc(L('Normal','Normal','Normal'))+'</option>'
    +'<option value="strong"'+(seatLv==='strong'?' selected':'')+'>'+esc(L('Stark','Strong','Stark'))+'</option>'
    +'<option value="pro"'+(seatLv==='pro'?' selected':'')+'>'+esc(L('Profi','Pro','Profi'))+'</option>'
    +'</select>'
    +'</div>');
  }
  out.innerHTML='<p class="pk-note">'+esc(L('Offline · 2–8 Spieler · Solo gegen KI · Texas Hold’em No-Limit','Offline · 2–8 players · Solo vs AI · Texas Hold’em No-Limit','Offline · 2–8 Speler · Solo gegen KI · Texas Hold’em No-Limit'))+'</p>'
   +'<div class="pk-box"><div class="pg-setup-head-row"><h2>'+esc(L('Auf einem Gerät spielen','Play on one device','Up een Gerät spölen'))+'</h2></div>'
   +'<label>'+esc(L('Spieleranzahl inkl. KI (2–8)','Players including AI (2–8)','Spieleranzahl inkl. KI (2–8)'))+'</label>'
   +'<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:4px 0 8px">'
   +[2,3,4,5,6,7,8].map(cnt=>{
    const sel=cfgLocalPlayers===cnt;
    return '<button type="button" data-pk="local-count" data-val="'+cnt+'" aria-pressed="'+sel+'" class="'+(sel?'pk-primary':'')+'" style="min-height:38px;padding:4px;font-size:13px">'+cnt+'</button>';
   }).join('')
   +'</div>'
   +'<div class="pk-setup-grid">'
   +'<div><label for="pk-local-name">'+esc(L('Dein Name (Mensch)','Your name (Human)','Dien Name (Mensch)'))+'</label>'
   +'<input id="pk-local-name" type="text" maxlength="24" value="'+savedHuman+'" autocomplete="off"></div>'
   +'<div><label for="pk-ai-strength">'+esc(L('Alle KI-Plätze setzen','Set all AI seats','All KI-Plätze setzen'))+'</label>'
   +'<select id="pk-ai-strength" data-pk-cfg="ai">'
   +'<option value="normal"'+(cfgAIStrength==='normal'?' selected':'')+'>'+esc(L('Alle Normal','All Normal','All Normal'))+'</option>'
   +'<option value="strong"'+(cfgAIStrength==='strong'?' selected':'')+'>'+esc(L('Alle Stark','All Strong','All Stark'))+'</option>'
   +'<option value="pro"'+(cfgAIStrength==='pro'?' selected':'')+'>'+esc(L('Alle Profi','All Pro','All Profi'))+'</option>'
   +'</select></div>'
   +'</div>'
   +'<div class="pk-setup-grid" style="margin-top:8px">'
   +'<div><label for="pk-start-chips">'+esc(L('Startchips','Starting chips','Startchips'))+'</label><select id="pk-start-chips" data-pk-cfg="chips">'
   +[500,1000,2000,5000].map(v=>'<option value="'+v+'"'+(cfgStartChips===v?' selected':'')+'>'+v+' Chips</option>').join('')
   +'</select></div>'
   +'<div><label for="pk-small-blind">'+esc(L('Blinds (SB / BB)','Blinds (SB / BB)','Blinds (SB / BB)'))+'</label><select id="pk-small-blind" data-pk-cfg="sb">'
   +[5,10,20,25,50].map(v=>'<option value="'+v+'"'+(cfgSmallBlind===v?' selected':'')+'>'+v+' / '+(v*2)+'</option>').join('')
   +'</select></div>'
   +'</div>'
   +'<div style="margin-top:6px"><label for="pk-blind-inc">'+esc(L('Blind-Erhöhung','Blind escalation','Blind-Erhöhung'))+'</label><select id="pk-blind-inc" data-pk-cfg="inc">'
   +'<option value="0"'+(cfgBlindIncrease===0?' selected':'')+'>'+esc(L('Konstant (keine Erhöhung)','Constant (no increase)','Konstant (keene Erhöhung)'))+'</option>'
   +'<option value="3"'+(cfgBlindIncrease===3?' selected':'')+'>'+esc(L('Verdopplung alle 3 Hände','Double every 3 hands','Verdopplung all 3 Hände'))+'</option>'
   +'<option value="5"'+(cfgBlindIncrease===5?' selected':'')+'>'+esc(L('Verdopplung alle 5 Hände','Double every 5 hands','Verdopplung all 5 Hände'))+'</option>'
   +'<option value="8"'+(cfgBlindIncrease===8?' selected':'')+'>'+esc(L('Verdopplung alle 8 Hände','Double every 8 hands','Verdopplung all 8 Hände'))+'</option>'
   +'</select></div>'
   +'<div style="display:grid;gap:5px;margin-top:10px">'+aiSeats.join('')+'</div>'
   +'<p class="pk-note" style="font-size:11.5px;margin-top:6px">'+esc(L('Kein Weitergeben des Geräts – du spielst direkt gegen KI-Gegner.','No passing the device — you play directly against AI opponents.','Keen Weitergeben des Geräts – du spielst direkt gegen KI-Gegner.'))+'</p>'
   +'<button type="button" data-pk="local-start" class="pk-primary" style="width:100%;margin-top:10px">'+esc(L('Spiel gegen KI starten','Start game vs AI','Spöl gegen KI starten'))+'</button>'
   +'</div>';
  return;
 }
 const o=pkOnline;
 const nameVal=esc(o.onlineName||pkDefaultOnlineName());
 const pinVal=esc(o.pin||'1111');
 let body='';

 if(o.view==='host-wait'){
  body='<div class="pk-online-box">'
   +'<p class="pk-note">'+esc(L('Raum ','Room ','Ruum '))+'<strong>'+(o.roomCode?(Number(o.roomCode)-999):'…')+'</strong> · '+esc(L('Zugangscode','Access code','Togangscode'))+'</p>'
   +'<div class="pk-code-box">'+esc(o.pin)+'</div>'
   +'<button type="button" class="pg-share-btn" data-pk="online-copy-host" style="width:100%;margin-top:4px"><svg aria-hidden="true"><use href="#fa-share"></use></svg><span>'+esc(L('Code teilen & einladen','Share code & invite','Code delen & inladen'))+'</span></button>'
   +'<p class="pk-note">'+esc(L('Spieler am Tisch: ','Players at table: ','Speler an’n Disch: '))+o.players.length+'/8 · '+esc(L('Startchips: ','Starting chips: ','Startchips: '))+cfgStartChips+' · Blinds: '+cfgSmallBlind+'/'+(cfgSmallBlind*2)+'</p>'
   +'<ul style="padding-left:18px;margin:8px 0">'+o.players.map((p,i)=>'<li>'+pkColorName(p.name,i)+(i===0?' ('+esc(L('Host','Host','Host'))+')':'')+'</li>').join('')+'</ul>'
   +'<button type="button" data-pk="online-start" class="pk-primary" style="width:100%;margin-top:8px" '+(o.players.length<2?'disabled':'')+'>'+esc(L('Spiel jetzt starten','Start game now','Spöl jetzt starten'))+'</button>'
   +'<button type="button" data-pk="online-leave" style="width:100%;margin-top:8px">'+esc(L('Raum verlassen','Leave room','Ruum verlaten'))+'</button>'
   +'</div>';
 }else if(o.view==='guest-wait'){
  body='<div class="pk-online-box">'
   +'<p><strong>'+esc(L('Raum ','Room ','Ruum '))+(Number(o.roomCode)-999)+'</strong> · '+esc(L('Host: ','Host: ','Host: '))+esc(o.hostName||'')+'</p>'
   +'<ul style="padding-left:18px;margin:8px 0">'+o.players.map((p,i)=>'<li>'+pkColorName(p.name,i)+'</li>').join('')+'</ul>'
   +'<button type="button" data-pk="online-leave" style="width:100%;margin-top:8px">'+esc(L('Raum verlassen','Leave room','Ruum verlaten'))+'</button>'
   +'</div>';
 }else{
  let joinPanel='';
  if(o.joinExpanded||o.view==='join-list'){
   const rows=PK_ROOM_SLOTS.map(slot=>{
    const num=Number(slot)-999;
    const info=o.knownRooms[slot];
    const st=o.probeState[slot]||'idle';
    const disabled=!info||info.started||info.count>=8;
    const desc=!info?(o.scanning?L('Wird geprüft …','Checking …','Wird geprüft …'):L('Kein aktiver Raum gefunden','No active room found','Keen aktiver Ruum gefunden')):(info.started?L('Partie läuft','Game in progress','Partie läuft'):info.count+'/8 '+L('Spieler · Beitreten','players · Join','Speler · Beitreten'));
    return '<button type="button" class="pk-room-btn" data-pk="online-pick-room" data-pk-room="'+slot+'" '+(disabled?'disabled':'')+'>'
     +'<div style="display:flex;justify-content:space-between;gap:8px"><strong>'+esc(L('Raum ','Room ','Ruum ')+num)+'</strong><span class="pk-note">'+esc(info?info.hostName:st)+'</span></div>'
     +'<div class="pk-note">'+esc(desc)+'</div>'
     +'</button>';
   }).join('');
   joinPanel='<div class="pk-online-box" style="margin-top:10px">'
    +'<div class="pg-rooms-bar">'
    +'<strong>'+esc(L('Räume (1–4)','Rooms (1–4)','Rüüm (1–4)'))+'</strong>'
    +'<div class="pg-rooms-bar-actions">'
    +'<button type="button" data-pk="online-open-manual-modal" class="pk-primary" style="width:auto;margin:0;min-height:38px;padding:6px 10px">'+esc(L('Code eingeben','Enter code','Code eingeben'))+'</button>'
    +'<button type="button" data-pk="online-scan" style="width:auto;margin:0;min-height:38px;padding:6px 10px">'+esc(L('Aktualisieren','Refresh','Aktualisieren'))+'</button>'
    +'</div></div>'
    +'<div class="pk-room-list">'+rows+'</div>'
    +'</div>';
  }
  let pinModalHtml='';
  if(o.pinModal){
   const isManual=o.pinModal.mode==='manual';
   const roomNum=isManual?(o.pinModal.roomNum||1):(Number(o.pinModal.slot)-999);
   pinModalHtml='<div class="kn-fixed-modal" role="dialog" aria-modal="true" aria-labelledby="pk-pin-modal-title">'
    +'<div class="kn-fixed-modal-card">'
    +'<h3 id="pk-pin-modal-title">'+esc(L('Zugangscode','Access code','Togangscode'))+'</h3>'
    +'<p class="pk-note">'+esc(isManual?L('Raumnummer (1–4) und 4-stelligen Zugangscode eingeben:','Enter room number (1–4) and 4-digit access code:','Raumnummer (1–4) un 4-stelligen Togangscode eingeben:'):L('4-stelligen Zugangscode für Raum ','Enter 4-digit access code for room ','4-stelligen Togangscode för Ruum ')+roomNum+L(' eingeben:',' :',' eingeben:'))+'</p>'
    +(isManual?'<label for="pk-join-room-modal">'+esc(L('Raumnummer (1–4)','Room number (1–4)','Raumnummer (1–4)'))+'</label><input id="pk-join-room-modal" type="number" min="1" max="4" value="'+roomNum+'" style="margin-bottom:8px">':'')
    +'<label for="pk-join-pin-modal">'+esc(L('Zugangscode (4 Ziffern)','Access code (4 digits)','Togangscode (4 Ziffern)'))+'</label>'
    +'<input id="pk-join-pin-modal" type="text" inputmode="numeric" maxlength="4" value="" placeholder="0000" style="text-align:center;font-family:ui-monospace,monospace;font-size:22px;letter-spacing:.18em">'
    +(o.pinModalError?'<p id="pk-pin-error" role="alert" style="color:#fecaca">'+esc(o.pinModalError)+'</p>':'')
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
    +'<button type="button" data-pk="online-confirm-pin" class="pk-primary">'+esc(L('Beitreten','Join','Beitreten'))+'</button>'
    +'<button type="button" data-pk="online-cancel-pin">'+esc(L('Abbrechen','Cancel','Afbreken'))+'</button>'
    +'</div></div></div>';
  }
  body='<div class="pk-online-box">'
   +'<div class="pk-setup-grid">'
   +'<div><label for="pk-start-chips">'+esc(L('Startchips','Starting chips','Startchips'))+'</label><select id="pk-start-chips" data-pk-cfg="chips">'
   +[500,1000,2000,5000].map(v=>'<option value="'+v+'"'+(cfgStartChips===v?' selected':'')+'>'+v+' Chips</option>').join('')
   +'</select></div>'
   +'<div><label for="pk-small-blind">'+esc(L('Blinds (SB / BB)','Blinds (SB / BB)','Blinds (SB / BB)'))+'</label><select id="pk-small-blind" data-pk-cfg="sb">'
   +[5,10,20,25,50].map(v=>'<option value="'+v+'"'+(cfgSmallBlind===v?' selected':'')+'>'+v+' / '+(v*2)+'</option>').join('')
   +'</select></div>'
   +'</div>'
   +'<div style="margin-top:6px"><label for="pk-blind-inc">'+esc(L('Blind-Erhöhung','Blind escalation','Blind-Erhöhung'))+'</label><select id="pk-blind-inc" data-pk-cfg="inc">'
   +'<option value="0"'+(cfgBlindIncrease===0?' selected':'')+'>'+esc(L('Konstant (keine Erhöhung)','Constant (no increase)','Konstant (keene Erhöhung)'))+'</option>'
   +'<option value="3"'+(cfgBlindIncrease===3?' selected':'')+'>'+esc(L('Verdopplung alle 3 Hände','Double every 3 hands','Verdopplung all 3 Hände'))+'</option>'
   +'<option value="5"'+(cfgBlindIncrease===5?' selected':'')+'>'+esc(L('Verdopplung alle 5 Hände','Double every 5 hands','Verdopplung all 5 Hände'))+'</option>'
   +'<option value="8"'+(cfgBlindIncrease===8?' selected':'')+'>'+esc(L('Verdopplung alle 8 Hände','Double every 8 hands','Verdopplung all 8 Hände'))+'</option>'
   +'</select></div>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'
   +'<button type="button" data-pk="online-create" class="pk-primary pg-lobby-action-btn"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-circle-plus"></use></svg><span>'+esc(L('Lobby Erstellen','Create lobby','Lobby Erstellen'))+'</span></span><span class="pg-lobby-action-sub">'+esc(L('Du wirst Host','You become host','Du wirst Host'))+'</span></button>'
   +'<button type="button" data-pk="online-join-menu" class="pg-lobby-action-btn"><span class="pg-lobby-action-title"><svg aria-hidden="true" style="width:15px;height:15px;flex:none"><use href="#fa-right-to-bracket"></use></svg><span>'+esc(L('Lobby beitreten','Join lobby','Lobby beitreten'))+'</span></span><span class="pg-lobby-action-sub">'+esc(L('Raum1 bis Raum4 anzeigen','Show Room1 to Room4','Raum1 bis Raum4 anzeigen'))+'</span></button>'
   +'</div>'
   +joinPanel
   +pinModalHtml
   +'</div>';
 }

 out.innerHTML='<p class="pk-note">'+esc(L('Online · 2–8 Spieler · Texas Hold’em No-Limit','Online · 2–8 players · Texas Hold’em No-Limit','Online · 2–8 Speler · Texas Hold’em No-Limit'))+'</p>'
  +'<div class="pk-box"><div class="pg-setup-head-row"><h2>'+esc(L('Online mit Freunden','Online with friends','Online mit Freunden'))+'</h2></div>'
  +(o.status?'<p role="status" aria-live="polite" style="text-align:center;font-size:12.5px;font-weight:700;color:#bee4cc;margin:2px 0 8px">'+esc(o.status)+'</p>':'')
  +'<label for="pk-online-name">'+esc(L('Dein Name','Your name','Dien Name'))+'</label>'
  +'<input id="pk-online-name" type="text" maxlength="24" value="'+nameVal+'" autocomplete="off">'
  +'<div class="online-pin-diag-row">'
  +'<div class="online-pin-field-wrap">'
  +'<label for="pk-pin-input">'+esc(L('Zugangscode (4 Ziffern)','Access code (4 digits)','Togangscode (4 Ziffern)'))+'</label>'
  +'<input id="pk-pin-input" class="online-pin-input" type="text" inputmode="numeric" maxlength="4" value="'+pinVal+'" placeholder="1111" autocomplete="off">'
  +'</div>'
  +'<button type="button" onclick="openNetDiagnostics()" class="online-inline-diag-btn">'+esc(L('Netzwerkdiagnose','Network diagnostics','Nettwarkdiagnose'))+'</button>'
  +'</div>'
  +'<button type="button" class="pg-share-btn" data-pk="online-copy-pre" style="width:100%;margin-top:8px"><svg aria-hidden="true"><use href="#fa-share"></use></svg><span>'+esc(L('Code teilen & einladen','Share code & invite','Code delen & inladen'))+'</span></button>'
  +body
  +'</div>';
}

function renderTable(){
 app.dataset.navPage='game';
 const pkConnBanner=(pkMode==='online'&&pkOnline?.gameNotice)?'<p class="pk-conn-banner'+(pkOnline.gameNoticeTone==='ok'?' pk-conn-ok':'')+'" role="status" aria-live="polite">'+esc(pkOnline.gameNotice)+'</p>':'';
 pkSyncHandJournal(g);
 const isLocal=pkMode==='local';
 const myIdx=isLocal?0:(pkOnline?pkOnline.myIdx:0);
 const me=g.players[myIdx]||g.players[0];
 const isHost=isLocal||!!pkOnline?.isHost;

 // Game Over screen (full winner celebration with rays, suit emblems, confetti & fanfare)
 if(g.stage==='gameover'){
  const wIdx=g.players.findIndex(p=>p.name===g.winnerName);
  if(!g.statsRecorded&&window.PartygamesStats){
   g.statsRecorded=true;
   const survivors=g.players.filter(p=>!p.departed&&p.chips>0);
   const winSeat=survivors.length===1?survivors[0]:(wIdx>=0?g.players[wIdx]:null);
   const isWin=p=>winSeat?p.idx===winSeat.idx:p.name===g.winnerName;
   const maxPot=Math.max(0,Math.round(Number(g.biggestPot)||0));
   const aiResults=g.players.filter(p=>p.isAI).map(p=>({level:normAILevel(p.aiStrength),won:isWin(p)}));
   const winSuffix=(winSeat&&winSeat.isAI)?(' · '+pkAILevelLabel(normAILevel(winSeat.aiStrength))):'';
   window.PartygamesStats.recordMultiGame('pokern',{
    winner:g.winnerName,
    hands:Number(g.handNum)||0,
    biggestPot:maxPot,
    detail:(Number(g.handNum)||0)+' Hände · Pot '+maxPot+winSuffix,
    aiResults,
    players:g.players.filter(p=>!p.isAI).map(p=>({name:p.name,won:isWin(p)}))
   });
  }
  out.innerHTML='<div class="pk-gameover-card">'
   +'<div aria-hidden="true" class="winner-rays"></div>'
   +'<div class="pk-winner-content">'
   +'<div aria-hidden="true" class="pk-winner-crown">👑</div>'
   +'<div aria-hidden="true" class="winner-suits"><span>♠</span><span>♥</span><span>♣</span><span>♦</span></div>'
   +'<p style="font-size:12px;font-weight:900;letter-spacing:.1em;color:#fbbf24;text-transform:uppercase;margin:0 0 4px">'+esc(L('GEWINNER!','WINNER!','GEWINNER!'))+'</p>'
   +'<h2 style="font-size:28px;margin:4px 0 8px;color:#ffe8a3;text-shadow:0 2px 12px #ffcb5055">'+(wIdx>=0?pkColorName(g.winnerName,wIdx):esc(g.winnerName))+'</h2>'
   +'<p class="pk-note" style="margin-bottom:16px">'+esc(L('Alle anderen Spieler haben keine Chips mehr.','All other players are out of chips.','All anderen Speler haben keene Chips mehr.'))+'</p>'
   +(isHost?'<button type="button" data-pk="rematch" class="pk-primary" style="width:100%;margin-top:6px">↻ '+esc(L('Erneut spielen','Play again','Erneut spölen'))+'</button>':'<p class="pk-note" style="margin-top:12px">'+esc(L('Warte auf Host für eine Revanche …','Waiting for host to start a rematch …','Warte up Host för eene Revanche …'))+'</p>')
   +'<button type="button" onclick="window.PartygamesStats?.open(\'pokern\')" style="width:100%;margin-top:8px">▤ '+esc(L('Match-Statistik','Match Statistics','Match-Statistik'))+'</button>'
   +'<button type="button" data-pk="leave-game" style="width:100%;margin-top:8px">'+esc(L('Hauptmenü','Main menu','Hööftmenü'))+'</button>'
   +'</div>'
   +'</div>';
  return;
 }

 const stageNames={
  preflop:L('Pre-Flop','Pre-Flop','Pre-Flop'),
  flop:L('Flop','Flop','Flop'),
  turn:L('Turn','Turn','Turn'),
  river:L('River','River','River'),
  showdown:L('Showdown','Showdown','Showdown')
 };
 const pots=g.pots||computeSidePots(g.players);
 const mainPot=pots[0]?pots[0].amount:0;
 const sidePots=pots.slice(1);

 // 5 Board Card Slots
 let boardHtml='<div class="pk-board-cards">';
 for(let i=0;i<5;i++){
  const card=g.board[i];
  if(card)boardHtml+='<div class="pk-card-slot" aria-label="'+esc(cardShortText(card))+'">'+renderCardHTML(card)+'</div>';
  else boardHtml+='<div class="pk-card-slot pk-card-empty" aria-hidden="true"></div>';
 }
 boardHtml+='</div>';

 // Seats Strip: compact during betting, enlarged zoom-in opponent cards at showdown
 const showAllHole=g.stage==='showdown'&&g.showdownInfo&&!g.showdownInfo.uncontested;
 const winnerSet=new Set((g.stage==='showdown'&&g.showdownInfo?.payouts)?g.showdownInfo.payouts.map(w=>w.idx):[]);
 let seatsHtml='<div class="pk-seats-grid">';
 for(const p of g.players){
  const isTurn=g.currentIdx===p.idx&&g.stage!=='showdown';
  const isWinner=winnerSet.has(p.idx);
  const cls='pk-seat'+(isTurn?' pk-seat-turn':'')+(isWinner?' pk-seat-winner':'')+(p.folded?' pk-seat-folded':'')+(p.eliminated?' pk-seat-out':'');
  let badges='';
  if(p.isAI){
   const lvTag=p.aiStrength==='pro'?L('PRO','PRO','PRO'):(p.aiStrength==='strong'?L('STARK','STRONG','STARK'):L('KI','AI','KI'));
   badges+='<span class="pk-badge pk-badge-sb" title="'+esc(pkAILevelLabel(p.aiStrength||cfgAIStrength))+'">'+esc(lvTag)+'</span>';
  }
  if(isWinner)badges+='<span class="pk-badge pk-badge-d" title="Gewinner">🏆</span>';
  if(p.idx===g.dealerIdx)badges+='<span class="pk-badge pk-badge-d" title="Dealer">D</span>';
  if(p.idx===g.sbIdx&&!p.eliminated)badges+='<span class="pk-badge pk-badge-sb">SB</span>';
  if(p.idx===g.bbIdx&&!p.eliminated)badges+='<span class="pk-badge pk-badge-bb">BB</span>';
  if(p.allIn&&!p.eliminated)badges+='<span class="pk-badge pk-badge-allin">ALL-IN</span>';
  if(p.folded&&!p.eliminated)badges+='<span class="pk-badge pk-badge-fold">FOLD</span>';

  let miniCards='';
  if(showAllHole&&!p.eliminated&&!p.folded&&p.idx!==myIdx&&Array.isArray(p.hole)&&p.hole.length===2){
   miniCards='<div class="pk-mini-cards">'+p.hole.map(c=>'<div class="pk-mini-card" aria-label="'+esc(cardShortText(c))+'">'+renderCardHTML(c)+'</div>').join('')+'</div>';
  }
  const actionLine=p.lastAction?'<div class="pk-seat-action">'+esc(pkBeginnerActionLabel(p.lastAction))+'</div>':'';
  seatsHtml+='<div class="'+cls+'" style="--pk-p-color:'+pkPal(p.idx).color+'">'
   +'<div class="pk-seat-head"><div class="pk-seat-name">'+pkColorName(p.name,p.idx)+(p.idx===myIdx?' <span class="pk-note">('+esc(L('Du','You','Du'))+')</span>':'')+'</div><div class="pk-badges">'+badges+'</div></div>'
   +'<div class="pk-seat-meta">'
   +'<strong style="color:#fde68a">'+p.chips+'</strong>'
   +(p.bet>0?'<span style="color:#7dd3fc;font-weight:800">'+esc(L('Einsatz: ','Bet: ','Einsatz: '))+p.bet+'</span>':'')
   +'</div>'
   +actionLine
   +miniCards
   +'</div>';
 }
 seatsHtml+='</div>';

 // My Hand Evaluation (live preview when >= 5 cards available)
 let myHandEvalText='';
 if(me&&!me.eliminated&&!me.folded&&me.hole.length===2&&g.board.length>=3){
  const ev=evaluatePreview(me.hole,g.board);
  if(ev)myHandEvalText=handRankLabel(ev);
 }else if(me&&!me.eliminated&&!me.folded&&me.hole.length===2){
  if(me.hole[0].val===me.hole[1].val){
   myHandEvalText=L('Pocket-Paar ('+rankWord(me.hole[0].val,true)+')','Pocket Pair ('+rankWord(me.hole[0].val,true)+')','Pocket-Paar ('+rankWord(me.hole[0].val,true)+')');
  }else{
   const hi=Math.max(me.hole[0].val,me.hole[1].val);
   const suited=me.hole[0].suit===me.hole[1].suit;
   myHandEvalText=L('Starthand: '+rankWord(hi)+' hoch'+(suited?' (suited)':''),'Starting hand: '+rankWord(hi)+' high'+(suited?' (suited)':''),'Starthand: '+rankWord(hi)+' hooch'+(suited?' (suited)':''));
  }
 }

 // My Hole Cards + Action Controls
 const myTurn=g.stage!=='showdown'&&g.currentIdx===myIdx&&me&&!me.folded&&!me.eliminated&&!me.allIn;
 const toCall=me?Math.max(0,g.currentBet-me.bet):0;
 const maxTotal=me?(me.bet+me.chips):0;
 const minRaiseTotal=Math.min(maxTotal,g.currentBet+g.minRaise);
 const canRaise=myTurn&&canPlayerRaise(g,me);

 if(canRaise){
  if(raiseDraft<minRaiseTotal||raiseDraft>maxTotal)raiseDraft=minRaiseTotal;
 }

 let actionsHtml='';
 if(g.stage==='showdown'&&g.showdownInfo){
  const sd=g.showdownInfo;
  actionsHtml='<div class="pk-showdown-box">'
   +'<h3 style="margin:0 0 6px;color:#fcd34d;font-size:16px;font-weight:900">'+esc(L('Ergebnis Hand #'+g.handNum,'Result Hand #'+g.handNum,'Ergebnis Hand #'+g.handNum))+'</h3>'
   +sd.payouts.map(w=>'<p style="margin:4px 0;font-size:14px">🏆 '+pkColorName(w.name,w.idx)+' '+esc(L('gewinnt','wins','wünnt'))+' <strong style="color:#fde68a">+'+w.amount+' Chips</strong>'+(w.handLabel?' · <span>'+esc(w.handLabel)+'</span>':'')+'</p>').join('')
   +(sd.revealed&&sd.revealed.length?'<div style="margin-top:8px;border-top:1px solid #356c50;padding-top:6px">'+sd.revealed.map(r=>'<div class="pk-note" style="margin:3px 0">'+pkColorName(r.name,r.idx)+': <strong>'+r.hole.map(cardShortText).join(' ')+'</strong> — '+esc(r.handLabel)+'</div>').join('')+'</div>':'')
   +(isHost
    ?'<button type="button" data-pk="next-hand" class="pk-primary" style="width:100%;margin-top:10px">'+esc(L('Nächste Hand geben →','Deal next hand →','Nächste Hand geben →'))+'</button>'
    :'<p class="pk-note" style="margin-top:8px">'+esc(L('Warte auf den Host für die nächste Hand …','Waiting for host to deal the next hand …','Warte up den Host för die nächste Hand …'))+'</p>')
   +'</div>';
 }else if(myTurn){
  const callAmt=Math.min(me.chips,toCall);
  const halfPotTarget=Math.min(maxTotal,Math.max(minRaiseTotal,g.currentBet+Math.floor((mainPot+toCall)/2)));
  const potTarget=Math.min(maxTotal,Math.max(minRaiseTotal,g.currentBet+mainPot+toCall));
  actionsHtml='<div class="pk-action-grid">'
   +'<button type="button" data-pk="act-fold" class="pk-fold">'+esc(L('Fold','Fold','Fold'))+'</button>'
   +(toCall===0
    ?'<button type="button" data-pk="act-check" class="pk-call">'+esc(L('Check','Check','Check'))+'</button>'
    :'<button type="button" data-pk="act-call" class="pk-call">'+esc((callAmt>=me.chips?L('Call All-in','Call All-in','Call All-in'):L('Call','Call','Call'))+' ('+callAmt+')')+'</button>')
   +(canRaise
    ?'<button type="button" data-pk="act-raise" class="pk-raise">'+esc((raiseDraft>=maxTotal?'All-in':(toCall===0?L('Bet','Bet','Bet'):L('Raise','Raise','Raise')))+' ('+raiseDraft+')')+'</button>'
    :'<button type="button" disabled>'+esc(L('Raise','Raise','Raise'))+'</button>')
   +'</div>';

  if(canRaise){
   actionsHtml+='<div class="pk-raise-controls">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:800">'
    +'<span>'+esc(L('Gesamteinsatz setzen:','Set total bet:','Gesamteinsatz setzen:'))+'</span>'
    +'<span id="pk-raise-val" style="color:#fde68a;font-size:15px">'+raiseDraft+' Chips</span>'
    +'</div>'
    +'<input id="pk-raise-slider" type="range" min="'+minRaiseTotal+'" max="'+maxTotal+'" step="'+Math.max(1,g.sb)+'" value="'+raiseDraft+'">'
    +'<div class="pk-raise-presets">'
    +'<button type="button" data-pk="preset-raise" data-val="'+minRaiseTotal+'">Min ('+minRaiseTotal+')</button>'
    +'<button type="button" data-pk="preset-raise" data-val="'+halfPotTarget+'">½ Pot ('+halfPotTarget+')</button>'
    +'<button type="button" data-pk="preset-raise" data-val="'+potTarget+'">Pot ('+potTarget+')</button>'
    +'<button type="button" data-pk="preset-raise" data-val="'+maxTotal+'" class="pk-allin">All-in ('+maxTotal+')</button>'
    +'</div></div>';
  }
 }else{
  const turnP=g.players[g.currentIdx];
  const aiLine=(pkMode==='local'&&pkAILog.length)?'<div class="pk-note" style="font-size:11.5px;margin-top:4px">'+esc(pkAILog[pkAILog.length-1])+'</div>':'';
  actionsHtml='<p class="pk-note" style="text-align:center;margin:8px 0 2px">'
   +(me?.eliminated
    ?esc(L('Du bist ausgeschieden und schaust zu.','You are eliminated and spectating.','Du bist utscheeden un schaust zu.'))
    :(turnP?esc(L('Am Zug: ','Turn: ','Am Toog: '))+pkColorName(turnP.name,turnP.idx)+(turnP.isAI?esc(' (KI denkt …)',' (AI thinking …)'):' …'):esc(L('Bitte warten …','Please wait …','Bitte warten …'))))
   +'</p>'+aiLine;
 }

 const holeHtml=(me&&!me.eliminated&&me.hole.length===2)
  ?'<div class="pk-hole-cards">'+me.hole.map(c=>'<div class="pk-card-slot" aria-label="'+esc(cardShortText(c))+'">'+renderCardHTML(c)+'</div>').join('')+'</div>'
  :'';

 const aiDuelBarHtml=(isLocal&&pkIsPureAIDuel())
  ?'<div class="pk-box" style="margin:6px 0;padding:8px 10px">'
   +'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">'
   +'<button type="button" data-pk="ai-rematch" class="pk-primary" style="min-height:38px;padding:6px 4px;font-size:12px">'+esc(L('Revanche','Rematch','Revanche'))+'</button>'
   +'<button type="button" data-pk="ai-abort" class="pk-fold" style="min-height:38px;padding:6px 4px;font-size:12px">'+esc(L('Abbrechen','Abort','Afbreken'))+'</button>'
   +'<button type="button" data-pk="ai-automode" aria-pressed="'+pkAutoMode+'" class="'+(pkAutoMode?'pk-allin':'pk-call')+'" style="min-height:38px;padding:6px 4px;font-size:12px">'+(pkAutoMode?esc(L('Auto: AN','Auto: ON','Auto: AN')):esc(L('Auto-Mode','Auto-Mode','Auto-Mode')))+'</button>'
   +'</div>'
   +'</div>'
  :'';

 out.innerHTML=pkConnBanner+'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
  +'<span class="pk-stage-badge">'+esc(L('Hand #'+g.handNum,'Hand #'+g.handNum,'Hand #'+g.handNum))+' · '+esc(stageNames[g.stage]||g.stage)+' · Blinds '+g.sb+'/'+g.bb+'</span>'
  +'<span class="pk-note" style="margin:0;min-height:1.4em">'+esc(g.logText||'')+'</span>'
  +(pkOnline.status?'<span class="pk-note" role="status">'+esc(pkOnline.status)+'</span>':'')
  +'</div>'
  +aiDuelBarHtml
  +'<div class="pk-table-felt">'
  +'<div class="pk-pot-row">'
  +'<span class="pk-pot-pill">💰 '+esc(L('Hauptpot: ','Main Pot: ','Hauptpot: '))+mainPot+'</span>'
  +sidePots.map((sp,i)=>'<span class="pk-sidepot-pill">'+esc(L('Nebenpot '+(i+1)+': ','Side Pot '+(i+1)+': ','Nebenpot '+(i+1)+': '))+sp.amount+'</span>').join('')
  +'</div>'
  +boardHtml
  +'</div>'
  +seatsHtml
  +'<div class="pk-own-panel'+(myTurn?' pk-own-turn':'')+'">'
  +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
  +'<div><strong>'+pkColorName(me.name,myIdx)+'</strong> · <span style="color:#fde68a;font-weight:800">'+me.chips+' Chips</span></div>'
  +(myHandEvalText?'<span class="pk-hand-rank-pill">'+esc(myHandEvalText)+'</span>':'')
  +'</div>'
  +holeHtml
  +actionsHtml
  +'</div>'
  +'<details class="pk-journal">'
  +'<summary><span>'+esc(L('Tisch-Journal (was bisher geschah)','Table log (recent actions)','Tisch-Journal (was bisher geschah)'))+'</span><span class="pk-note" style="font-size:11px">'+pkHandJournal.length+'</span></summary>'
  +'<div class="pk-journal-list">'
  +(pkHandJournal.length
   ?pkHandJournal.slice().reverse().map(e=>'<div class="pk-journal-entry">'+esc(e.text)+'</div>').join('')
   :'<div class="pk-journal-entry">'+esc(L('Noch keine Züge in dieser Hand.','No actions yet in this hand.','Noch keene Töög in dieser Hand.'))+'</div>')
  +'</div>'
  +'</details>';
}

function render(preserveScroll=false){
 const prevScroll=preserveScroll?app.scrollTop:0;
 if(!g)renderLobby();
 else renderTable();
 if(preserveScroll)app.scrollTop=prevScroll;
}

// =========================================================
// Bilingual Rules (DE / EN)
// =========================================================
function renderRules(){
 document.getElementById('pk-rules-title').textContent=L('Pokern (Texas Hold’em) – Spielregeln','Poker (Texas Hold’em) – Rules','Pokern (Texas Hold’em) – Spölregeln');
 document.getElementById('pk-rules-close').textContent=L('Schließen','Close','Tomaken');
 rulesOut.innerHTML=window.gameLanguage==='pd'
  ?'<h3>Spölteel</h3><p>Wünn all de Chips an’n Disch, indem du ut dien 2 verdeckten Handkorten (<em>Hole Cards</em>) un de 5 openen Gemeenschopskorten de starkste 5-Korten-Pokerhand billst – oder all de annern Spelers to’n Utstiegen (<em>Fold</em>) bringst.</p>'
   +'<h3>Blinds &amp; Dealer-Button</h3><ul><li>In jede Hand wannert de <strong>Dealer-Button (D)</strong> een Platz in’n Klockenwiesersinn wieder.</li><li>De beiden Spelers links van’n Dealer sett den <strong>Small Blind (SB)</strong> un den <strong>Big Blind (BB)</strong>.</li><li><strong>Heads-Up (2 Spelers):</strong> De Dealer sett den Small Blind un fangt vör’n Flop an; na’n Flop fangt de Big Blind an.</li></ul>'
   +'<h3>Settrunnen</h3><ol><li><strong>Pre-Flop:</strong> Jeder kriggt 2 verdeckte Korten. Links van’n Big Blind fangt de eerste Settrunn an.</li><li><strong>Flop:</strong> 3 Gemeenschopskorten warrt updeckt. Links van’n Dealer fangt de nächste Settrunn an.</li><li><strong>Turn:</strong> De 4. Gemeenschopskort warrt updeckt, dorna geiht dat Setten wieder.</li><li><strong>River:</strong> De 5. Gemeenschopskort warrt updeckt, dorna kummt de letzte Settrunn.</li><li><strong>Showdown:</strong> All de verblieven Spelers deckt up; de beste 5-Korten-Hand wünnt den Pot (bi Gliekstand warrt deelt).</li></ol>'
   +'<h3>Akschoonen &amp; Nebenpots (Side Pots)</h3><ul><li><strong>Fold:</strong> Korten wegleggen un ut de lopen Hand utstiegen.</li><li><strong>Check:</strong> Schuven, wenn keen Insatz to betahlen is.</li><li><strong>Call:</strong> Den aktuellen Hööchstinsatz mitgahn.</li><li><strong>Bet / Raise:</strong> Insatz upmaken bzw. hoger setten (minnstens üm den letzten Bedrag oder All-in).</li><li><strong>All-in &amp; Nebenpots:</strong> Geiht een Speler mit weniger Chips All-in, warrt automaatsch Hööft- un Nebenpots berekent, dat jeder bloots üm de Insätz spölt, de he sülvst mitgahn kunn.</li></ul>'
   +'<h3>Rangfolg van de Pokerhännen (van baven na ünnen)</h3><ol><li><strong>Royal Flush:</strong> Aas, König, Daam, Buer, 10 in desülve Klöör</li><li><strong>Straight Flush:</strong> Fief Korten up’e Reeg in desülve Klöör</li><li><strong>Veerling (Four of a Kind):</strong> Veer Korten mit densülven Weert</li><li><strong>Full House:</strong> Dreeling un een Paar</li><li><strong>Flush:</strong> Fief Korten in desülve Klöör</li><li><strong>Straat (Straight):</strong> Fief Korten up’e Reeg ut verscheeden Klören (Aas-2-3-4-5 is de siedste Straat)</li><li><strong>Dreeling (Three of a Kind):</strong> Dree Korten mit densülven Weert</li><li><strong>Twee Paar (Two Pair):</strong> Twee verscheeden Paaren</li><li><strong>Een Paar (One Pair):</strong> Twee Korten mit densülven Weert</li><li><strong>Hööchste Kort (High Card):</strong> De hööchste Enkelkort entscheedt</li></ol>'
  :window.gameLanguage==='en'
  ?'<h3>Objective</h3><p>Win all chips at the table by forming the strongest 5-card poker hand out of your 2 private hole cards and the 5 community cards, or by making all other players fold.</p>'
   +'<h3>Blinds &amp; Dealer Button</h3><ul><li>Each hand, the <strong>Dealer Button (D)</strong> moves one seat clockwise.</li><li>The two players to the left of the dealer post the <strong>Small Blind (SB)</strong> and <strong>Big Blind (BB)</strong>.</li><li><strong>Heads-Up (2 players):</strong> The dealer posts the Small Blind and acts first pre-flop, while the Big Blind acts first on all post-flop streets.</li></ul>'
   +'<h3>Betting Rounds</h3><ol><li><strong>Pre-Flop:</strong> Each player receives 2 private hole cards. Action starts left of the Big Blind.</li><li><strong>Flop:</strong> 3 community cards are dealt face-up. Action starts left of the Dealer.</li><li><strong>Turn:</strong> A 4th community card is dealt, followed by a betting round.</li><li><strong>River:</strong> The 5th community card is dealt, followed by the final betting round.</li><li><strong>Showdown:</strong> Remaining players reveal their hole cards; the best 5-card hand wins the pot (split equally on ties).</li></ol>'
   +'<h3>Actions &amp; Side Pots</h3><ul><li><strong>Fold:</strong> Discard your hand and forfeit the current pot.</li><li><strong>Check:</strong> Pass the action with 0 bet when no bet is facing you.</li><li><strong>Call:</strong> Match the current highest bet.</li><li><strong>Bet / Raise:</strong> Increase the bet (at least by the previous raise size, or All-in).</li><li><strong>All-in &amp; Side Pots:</strong> If a player goes all-in for fewer chips than others, separate side pots are calculated automatically so everyone can only win what they matched.</li></ul>'
   +'<h3>Hand Rankings (Highest to Lowest)</h3><ol><li><strong>Royal Flush:</strong> A-K-Q-J-10 of the same suit</li><li><strong>Straight Flush:</strong> Five consecutive cards of the same suit</li><li><strong>Four of a Kind:</strong> Four cards of the same rank</li><li><strong>Full House:</strong> Three of a Kind plus a Pair</li><li><strong>Flush:</strong> Five cards of the same suit</li><li><strong>Straight:</strong> Five consecutive cards of mixed suits (A-2-3-4-5 is lowest)</li><li><strong>Three of a Kind:</strong> Three cards of the same rank</li><li><strong>Two Pair:</strong> Two different pairs</li><li><strong>One Pair:</strong> Two cards of the same rank</li><li><strong>High Card:</strong> Highest single card</li></ol>'
  :'<h3>Spielziel</h3><p>Gewinne alle Chips am Tisch, indem du aus deinen 2 verdeckten Handkarten (<em>Hole Cards</em>) und den 5 offenen Gemeinschaftskarten die stärkste 5-Karten-Pokerhand bildest – oder alle Mitspieler zum Aussteigen (<em>Fold</em>) bringst.</p>'
   +'<h3>Blinds &amp; Dealer-Button</h3><ul><li>In jeder Hand wandert der <strong>Dealer-Button (D)</strong> um einen Platz im Uhrzeigersinn weiter.</li><li>Die beiden Spieler links vom Dealer setzen den <strong>Small Blind (SB)</strong> und den <strong>Big Blind (BB)</strong>.</li><li><strong>Heads-Up (2 Spieler):</strong> Der Dealer setzt den Small Blind und beginnt vor dem Flop; nach dem Flop beginnt der Big Blind.</li></ul>'
   +'<h3>Setzrunden</h3><ol><li><strong>Pre-Flop:</strong> Jeder erhält 2 verdeckte Karten. Links vom Big Blind beginnt die erste Setzrunde.</li><li><strong>Flop:</strong> 3 Gemeinschaftskarten werden aufgedeckt. Links vom Dealer beginnt die nächste Setzrunde.</li><li><strong>Turn:</strong> Die 4. Gemeinschaftskarte wird aufgedeckt, gefolgt von einer Setzrunde.</li><li><strong>River:</strong> Die 5. Gemeinschaftskarte wird aufgedeckt, gefolgt von der letzten Setzrunde.</li><li><strong>Showdown:</strong> Alle verbliebenen Spieler decken auf; die beste 5-Karten-Hand gewinnt den Pot (bei Gleichstand wird geteilt).</li></ol>'
   +'<h3>Aktionen &amp; Nebenpots (Side Pots)</h3><ul><li><strong>Fold:</strong> Karten ablegen und aus der laufenden Hand aussteigen.</li><li><strong>Check:</strong> Schieben, wenn kein Einsatz zu zahlen ist.</li><li><strong>Call:</strong> Den aktuellen Höchsteinsatz mitgehen.</li><li><strong>Bet / Raise:</strong> Einsatz eröffnen bzw. erhöhen (mindestens um den letzten Erhöhungsbetrag oder All-in).</li><li><strong>All-in &amp; Nebenpots:</strong> Geht ein Spieler mit weniger Chips All-in, werden automatisch Haupt- und Nebenpots berechnet, sodass jeder nur um die Einsätze spielt, die er selbst mitgehen konnte.</li></ul>'
   +'<h3>Rangfolge der Pokerhände (von oben nach unten)</h3><ol><li><strong>Royal Flush:</strong> Ass, König, Dame, Bube, 10 in derselben Farbe</li><li><strong>Straight Flush:</strong> Fünf aufeinanderfolgende Karten derselben Farbe</li><li><strong>Vierling (Four of a Kind):</strong> Vier Karten desselben Werts</li><li><strong>Full House:</strong> Drilling und ein Paar</li><li><strong>Flush:</strong> Fünf beliebige Karten derselben Farbe</li><li><strong>Straße (Straight):</strong> Fünf aufeinanderfolgende Karten unterschiedlicher Farben (Ass-2-3-4-5 ist die niedrigste Straße)</li><li><strong>Drilling (Three of a Kind):</strong> Drei Karten desselben Werts</li><li><strong>Zwei Paare (Two Pair):</strong> Zwei unterschiedliche Paare</li><li><strong>Ein Paar (One Pair):</strong> Zwei Karten desselben Werts</li><li><strong>Höchste Karte (High Card):</strong> Die höchste Einzelkarte entscheidet</li></ol>';
}

// =========================================================
// Event Listeners & Navigation Integration
// =========================================================
function leave(destination='hide',force=false){
 if(!force&&g&&g.stage!=='gameover'&&!window.partygamesExitApproved&&typeof window.pgConfirm==='function'){
  window.pgConfirm(L('Poker-Tisch verlassen? Eine laufende Partie wird beendet.','Leave poker table? An active match will end.','Poker-Tisch verlaten? Eene laufende Partie warrt beendt.'),()=>leave(destination,true));
  return false;
 }
 if(!force&&g&&g.stage!=='gameover'&&!window.partygamesExitApproved&&!window.collectionConfirm(L('Poker-Tisch verlassen? Eine laufende Partie wird beendet.','Leave poker table? An active match will end.','Poker-Tisch verlaten? Eene laufende Partie warrt beendt.'))){
  return false;
 }
 pkClearAITimer();
 pkAILog=[];
 if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
 pkResetOnline(true);
 g=null;
 raiseDraft=0;
 if(destination==='setup'){
  render();
 }else{
  out.replaceChildren();
  app.hidden=true;
  menu.inert=false;
  window.CollectionNav?.sync();
  if(previousFocus?.isConnected)previousFocus.focus();
 }
 return true;
}

window.openPokern=(mode='online')=>{
 pkClearAITimer();
 pkMode=mode==='local'?'local':'online';
 previousFocus=document.activeElement;
 app.hidden=false;
 menu.inert=true;
 render();
 window.CollectionNav?.sync();
 if(pkIsLocalAITurn())pkScheduleAITurn();
};
window.openPokernRules=()=>{
 rulesFocus=document.activeElement;
 renderRules();
 if(!rules.open)rules.showModal();
};

window.CollectionGameNav??={};
window.CollectionGameNav.pk={
 within(){return false;},
 leave,
 open(view){if(view==='rules')window.openPokernRules();else window.openPokern();}
};

document.getElementById('pk-exit').onclick=()=>{const active=(g&&g.stage!=='gameover')||(typeof pkOnline!=='undefined'&&pkOnline&&(pkOnline.view==='host-wait'||pkOnline.view==='guest-wait'));if(active&&typeof window.pgConfirm==='function'){window.pgConfirm(L('Pokern-Lobby/Partie verlassen?','Leave Poker lobby/game?','Pokern-Lobby/Partie verlaten?'),()=>leave('hide',true));return;}leave('hide',true);};
document.getElementById('pk-rules-button').onclick=window.openPokernRules;
document.getElementById('pk-rules-close').onclick=()=>rules.close();
rules.addEventListener('close',()=>{
 if(rulesFocus?.isConnected)rulesFocus.focus();
 else document.getElementById('pk-rules-button')?.focus();
});

out.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='pk-local-name'){
  if(t.value.trim())pkPersistOnlineName(t.value);
 }else if(t.dataset?.pkAiIdx!==undefined){
  const idx=Number(t.dataset.pkAiIdx);
  if(Number.isInteger(idx)&&idx>=0&&idx<7){cfgAINames[idx]=t.value.trim().slice(0,24);savePokerCfg();}
 }else if(t.id==='pk-online-name'&&pkOnline){
  pkOnline.onlineName=t.value;
  if(t.value.trim())pkPersistOnlineName(t.value);
 }else if(t.id==='pk-pin-input'&&pkOnline){
  pkOnline.pin=t.value.replace(/[^0-9]/g,'').slice(0,4);
 }else if(t.id==='pk-raise-slider'){
  raiseDraft=Number(t.value)||0;
  const lbl=document.getElementById('pk-raise-val');
  if(lbl)lbl.textContent=raiseDraft+' Chips';
  const rBtn=out.querySelector('[data-pk="act-raise"]');
  if(rBtn&&g){
   const me=g.players[pkMode==='local'?0:(pkOnline?.myIdx??0)];
   const maxT=me?(me.bet+me.chips):raiseDraft;
   const toC=me?Math.max(0,g.currentBet-me.bet):0;
   rBtn.textContent=(raiseDraft>=maxT?'All-in':(toC===0?L('Bet','Bet','Bet'):L('Raise','Raise','Raise')))+' ('+raiseDraft+')';
  }
 }
});

out.addEventListener('change',e=>{
 const t=e.target;
 const cfg=t.dataset?.pkCfg;
 if(cfg==='chips'){cfgStartChips=Number(t.value)||1000;savePokerCfg();}
 else if(cfg==='sb'){cfgSmallBlind=Number(t.value)||10;savePokerCfg();}
 else if(cfg==='inc'){cfgBlindIncrease=Number(t.value)||0;savePokerCfg();}
 else if(cfg==='ai'&&PK_AI_LEVELS.includes(t.value)){
  const oldSt=cfgAIStrength;
  cfgAIStrength=t.value;
  for(let i=2;i<=8;i++){
   const oldSeatLv=normAILevel(cfgAIStrengths[i-2]??oldSt);
   const prevAuto=pkDefaultAIName(i,oldSeatLv);
   cfgAIStrengths[i-2]=cfgAIStrength;
   if(!cfgAINames[i-2]||cfgAINames[i-2]===prevAuto){
    cfgAINames[i-2]=pkDefaultAIName(i,cfgAIStrength);
   }
  }
  savePokerCfg();
  render(true);
 }else if(t.dataset?.pkSeatAi!==undefined&&PK_AI_LEVELS.includes(t.value)){
  const sIdx=Number(t.dataset.pkSeatAi);
  if(Number.isInteger(sIdx)&&sIdx>=0&&sIdx<7){
   const seatNum=sIdx+2;
   const oldLv=normAILevel(cfgAIStrengths[sIdx]??cfgAIStrength);
   const prevAuto=pkDefaultAIName(seatNum,oldLv);
   cfgAIStrengths[sIdx]=t.value;
   if(!cfgAINames[sIdx]||cfgAINames[sIdx]===prevAuto){
    cfgAINames[sIdx]=pkDefaultAIName(seatNum,t.value);
   }
   savePokerCfg();
   render(true);
  }
 }
});

out.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&!event.isComposing&&event.target?.id==='pk-join-pin-modal'){
  event.preventDefault();out.querySelector('[data-pk="online-confirm-pin"]')?.click();
 }
});
out.addEventListener('focusin',e=>{
 if(e.target.matches?.('#pk-online-name,#pk-local-name,#pk-pin-input,#pk-join-pin-modal,[data-pk-ai-idx]')){
  try{e.target.select();}catch(_){}
 }
});

out.addEventListener('click',e=>{
 const btn=e.target.closest?.('[data-pk]');
 if(!btn)return;
 const act=btn.dataset.pk;

 if(act==='online-copy-pre'){pkCopyOnlineCode(false);return;}
 if(act==='online-copy-host'){pkCopyOnlineCode(true);return;}
 if(act==='online-create'){pkCreateRoom();return;}
 if(act==='online-join-menu'){
  if(!pkRequireOnlineName())return;
  pkOnline.joinExpanded=!pkOnline.joinExpanded;
  render();
  if(pkOnline.joinExpanded)pkScanRooms();
  return;
 }
 if(act==='online-scan'){pkScanRooms();return;}
 if(act==='online-pick-room'){
  const slot=btn.dataset.pkRoom;
  if(!slot||!pkRequireOnlineName())return;
  pkOnline.pinModal={mode:'slot',slot};
  pkOnline.pinModalError='';
  render();
  setTimeout(()=>document.getElementById('pk-join-pin-modal')?.focus(),30);
  return;
 }
 if(act==='online-open-manual-modal'){
  if(!pkRequireOnlineName())return;
  pkOnline.pinModal={mode:'manual',roomNum:1};
  pkOnline.pinModalError='';
  render();
  setTimeout(()=>document.getElementById('pk-join-pin-modal')?.focus(),30);
  return;
 }
 if(act==='online-cancel-pin'){
  if(pkOnline){pkOnline.pinModal=null;pkOnline.pinModalError='';render();}
  return;
 }
 if(act==='online-confirm-pin'){
  if(!pkOnline?.pinModal)return;
  const pin=(document.getElementById('pk-join-pin-modal')?.value||'').trim();
  let slot=pkOnline.pinModal.slot;
  if(pkOnline.pinModal.mode==='manual'){
   const nr=Number(document.getElementById('pk-join-room-modal')?.value);
   if(!Number.isInteger(nr)||nr<1||nr>4){
    pkOnline.pinModalError=L('Bitte Raumnummer 1 bis 4 eingeben.','Please enter room number 1 to 4.','Bitte Raumnummer 1 bis 4 eingeben.');
    render();return;
   }
   slot=String(999+nr);
  }
  pkJoinRoom(slot,pin);
  return;
 }
 if(act==='local-count'){
  const cnt=Number(btn.dataset.val);
  if(Number.isInteger(cnt)&&cnt>=2&&cnt<=8){cfgLocalPlayers=cnt;savePokerCfg();render(true);}
  return;
 }
 if(act==='local-start'){pkStartLocalAIGame();return;}
 if(act==='online-start'){pkStartOnlineHostGame();return;}
 if(act==='online-leave'){pkResetOnline(true);render();return;}

 // In-game actions
 if(!g||!pkOnline)return;
 const myIdx=pkOnline.myIdx;

 if(act==='preset-raise'){
  raiseDraft=Number(btn.dataset.val)||0;
  render(true);
  return;
 }
 if(act==='next-hand'&&g.stage==='showdown'&&(pkMode==='local'||pkOnline?.isHost)){
  pkClearAITimer();
  startNewHand(g,false);
  if(g.stage==='gameover'&&window.PartygamesCelebration){
   window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
  }
  if(pkMode==='online')pkBroadcastState();
  render();
  if(pkIsLocalAITurn())pkScheduleAITurn();
  return;
 }
 if(act==='rematch'&&pkOnline.isHost&&g.stage==='gameover'){
  if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
  if(pkOnline.players.length<2||pkOnline.players.some(p=>p.resumeUntil))return;
  pkOnline.players.forEach((p,i)=>{p.seatIdx=i;});
  const names=pkOnline.players.map(p=>p.name);
  pkBroadcastLobby();
  g=createPokerMatch(names,{startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease});
  pkBroadcastState();
  render();
  return;
 }
 if(act==='rematch'&&pkMode==='local'&&g.stage==='gameover'){
  pkClearAITimer();
  pkAutoMode=false;
  pkAILog=[];
  if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
  const names=g.players.map(p=>p.name);
  g=createPokerMatch(names,{startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease});
  render();
  if(pkIsLocalAITurn()||(pkAutoMode&&pkIsPureAIDuel()))pkScheduleAITurn();
  return;
 }
 if(act==='ai-rematch'&&pkMode==='local'&&g){
  pkClearAITimer();
  pkAutoMode=false;
  pkAILog=[];
  if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
  const names=g.players.map(p=>p.name);
  g=createPokerMatch(names,{startChips:cfgStartChips,smallBlind:cfgSmallBlind,blindIncrease:cfgBlindIncrease});
  render();
  if(pkIsLocalAITurn()||(pkAutoMode&&pkIsPureAIDuel()))pkScheduleAITurn();
  return;
 }
 if(act==='ai-abort'&&pkMode==='local'){
  pkClearAITimer();
  pkAutoMode=false;
  pkAILog=[];
  if(window.PartygamesCelebration)window.PartygamesCelebration.stop();
  g=null;
  render();
  return;
 }
 if(act==='ai-automode'&&pkMode==='local'&&g&&pkIsPureAIDuel()){
  pkAutoMode=!pkAutoMode;
  render(true);
  if(pkAutoMode)pkScheduleAITurn();
  else pkClearAITimer();
  return;
 }
 if(act==='leave-game'){
  leave('hide');
  return;
 }

 const sendOrApply=payload=>{
  if(pkMode==='local'){
   if(applyPokerAction(g,myIdx,payload)){
    if(g.stage==='gameover'&&window.PartygamesCelebration){
     window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
    }
    render();
    if(pkIsLocalAITurn())pkScheduleAITurn();
   }
   return;
  }
  if(pkOnline.isHost){
   if(applyPokerAction(g,myIdx,payload)){
    if(g.stage==='gameover'&&window.PartygamesCelebration)window.PartygamesCelebration.celebrate(app,['♠','♥','♦','♣']);
    pkBroadcastState();
    render();
   }
  }else{
   if(!pkSendToHost({type:'PK_ACT',protocol:PK_PROTOCOL,...payload}))pkHandleSendFail(L('Aktion','action','Akschoon'));
  }
 };

 if(act==='act-fold'){sendOrApply({turnId:g.turnId,action:'fold'});return;}
 if(act==='act-check'){sendOrApply({turnId:g.turnId,action:'check'});return;}
 if(act==='act-call'){sendOrApply({turnId:g.turnId,action:'call'});return;}
 if(act==='act-raise'){sendOrApply({turnId:g.turnId,action:'raise',targetBet:raiseDraft});return;}
});

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pkClearAITimer();}
 else if(!app.hidden&&((pkAutoMode&&pkIsPureAIDuel())||pkIsLocalAITurn())&&pkAITimer===null){pkScheduleAITurn();}
});
window.addEventListener('pagehide',()=>{
 pkClearAITimer();
});
window.addEventListener('collection-languagechange',()=>{
 if(!app.hidden)render(true);
 if(rules.open)renderRules();
});
window.addEventListener('beforeunload',e=>{
 if(g&&g.stage!=='gameover'&&!window.partygamesExitApproved&&!window.partygamesUpdateApproved){
  e.preventDefault();
  e.returnValue='';
 }
});
})();
