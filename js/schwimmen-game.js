(() => {
'use strict';

        var localAITypes=new Map(),localActiveFlags=Array(6).fill(true),swimAITimer=null,swimAIObserver=0,swimAIPublic=[],swimAIMem=null;
function normSwimAIType(v){return v==='strong'?'strong':(v==='normal'||v==='ai'?'normal':'human');}
function isSwimAIType(v){return v==='ai'||v==='normal'||v==='strong';}
function swimAILevelOf(p){return p?.isAI?(p.aiLevel==='strong'?'strong':'normal'):null;}
function loadSwimLocalSetup(){
 try{
  const raw=JSON.parse(localStorage.getItem('schwimmen_local_setup')||'null');
  if(raw&&typeof raw==='object'){
   if(Number.isInteger(raw.playerCount)&&raw.playerCount>=2&&raw.playerCount<=6)playerCount=raw.playerCount;
   if(Array.isArray(raw.activeFlags))localActiveFlags=localActiveFlags.map((_,i)=>raw.activeFlags[i]!==false);
   window.pgEnsureMinActive?.(localActiveFlags,playerCount,2);
   if(raw.aiTypes&&typeof raw.aiTypes==='object'){
    for(const [k,v] of Object.entries(raw.aiTypes)){
     const idx=Number(k);
     if(Number.isInteger(idx)&&idx>=2&&idx<=6&&(v==='human'||isSwimAIType(v)))localAITypes.set(idx,normSwimAIType(v));
    }
   }
  }
 }catch(_){}
}
function saveSwimLocalSetup(){
 try{
  const aiObj={};
  for(const [idx,val] of localAITypes.entries()){
   if(Number.isInteger(idx)&&idx>=2&&idx<=6&&(val==='human'||isSwimAIType(val)))aiObj[idx]=normSwimAIType(val);
  }
  localStorage.setItem('schwimmen_local_setup',JSON.stringify({playerCount,aiTypes:aiObj,activeFlags:localActiveFlags}));
 }catch(_){}
}
function escapeHTML(str) {
            return String(str).replace(/[&<>"']/g, function(m) {
                return {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#039;'
                }[m];
            });
        }

        const SUITS = [
            { id: 'H', symbol: '♥', colorClass: 'card-red' },
            { id: 'D', symbol: '♦', colorClass: 'card-red' },
            { id: 'C', symbol: '♣', colorClass: 'card-black' },
            { id: 'S', symbol: '♠', colorClass: 'card-black' }
        ];

        const RANKS = [
            { id: '7', name: '7', value: 7, rankOrder: 7 },
            { id: '8', name: '8', value: 8, rankOrder: 8 },
            { id: '9', name: '9', value: 9, rankOrder: 9 },
            { id: '10', name: '10', value: 10, rankOrder: 10 },
            { id: 'B', name: 'B', value: 10, rankOrder: 11 },
            { id: 'D', name: 'D', value: 10, rankOrder: 12 },
            { id: 'K', name: 'K', value: 10, rankOrder: 13 },
            { id: 'A', name: 'A', value: 11, rankOrder: 14 }
        ];

        let mode = 'local';
        let playerCount = 5;
        let players = [];
        let centerCards = [];
        let deck = [];
        let discardPile = [];
        let gamePhase = 'lobby';
        let roundId = '';
        let turnId = 0;
        let starterPending = false;
        let hand789Decision = null;
        let currentPlayerIdx = 0;
        let knockerIdx = null;
        let consecutivePasses = 0;
        let roundNumber = 1;
        let playerTurnCounts = [];
        let roundStartPlayerIdx = 0;
        let hasMovedLocal = false; // Flag für Pass-and-Play Ansicht nach dem Zug

        let selectedHandIdx = null;
        let selectedCenterIdx = null;
        let lastSwappedCenterIdx = null;
        let isNewCenterCards = false;
        let lastActionText = '';
        let swimUndoSnap = null;
        let swimSuppressUndoSave = false;

        let isHost = false;
        let myPlayerIdx = 0;
        let peerConns = [];

        const SWIM_SCREEN_IDS = Object.freeze([
            'screen-menu', 'screen-setup-local', 'screen-setup-internet', 'screen-game'
        ]);
        const SWIM_TRANSIENT_OVERLAYS = Object.freeze([
            'screen-pass', 'modal-confirm-swap', 'modal-round-end',
            'modal-lives-overview', 'modal-pin', 'modal-game-over'
        ]);

        function showScreen(screenId) {
            const app = document.getElementById('app');
            const target = document.getElementById(screenId);
            if (!SWIM_SCREEN_IDS.includes(screenId) || !target || target.parentElement !== app) {
                console.warn('Invalid screen target:', screenId);
                return false;
            }

            cancelCardSwipe();
            closeFirstTurnKnockInfo();
            for (const id of SWIM_SCREEN_IDS) {
                const screen = document.getElementById(id);
                if (!screen) continue;
                const selected = screen === target;
                screen.classList.toggle('hidden', !selected);
                if (screen.hidden === selected) screen.hidden = !selected;
                if (screen.inert !== !selected) screen.inert = !selected;
                if (screen.hasAttribute('inert') !== !selected) screen.toggleAttribute('inert', !selected);
            }
            if (screenId !== 'screen-game') {
                for (const id of SWIM_TRANSIENT_OVERLAYS) {
                    document.getElementById(id)?.classList.add('hidden');
                }
            }
            target.scrollTop = 0;
            app.scrollTop = 0;
            document.documentElement.setAttribute('data-app-screen', screenId);
            window.CollectionNav?.sync();

            if (screenId === 'screen-setup-internet') {
                prefillOnlineNames();
                ensurePeerLib();
            } else {
                cancelRoomSearch();
            }
            return true;
        }

        function setPlayerCount(count) {
            if (!Number.isInteger(count) || count < 2 || count > 6) return false;
            playerCount = count;
            window.pgEnsureMinActive?.(localActiveFlags, playerCount, 2);
            saveSwimLocalSetup();
            for (let index = 2; index <= 6; index++) {
                const button = document.getElementById('cnt-' + index);
                if (!button) continue;
                const selected = index === count;
                button.setAttribute('aria-pressed', String(selected));
                button.className = selected
                    ? 'py-2 rounded-xl font-bold border-2 border-amber-400 bg-amber-500 text-slate-950 shadow-lg'
                    : 'py-2 rounded-xl font-bold border border-emerald-600 bg-emerald-950 text-emerald-200';
            }
            renderPlayerInputs();
            return true;
        }

        function swimPaletteIdx(idx) {
            return (mode === 'local' && players && players[idx] && Number.isInteger(players[idx].slotIdx)) ? players[idx].slotIdx : idx;
        }
        function swimPlayerColor(idx) {
            return window.collectionPlayerPalette(swimPaletteIdx(idx)).color;
        }
        function swimColoredName(name, idx) {
            return window.collectionNameMarkup(name, swimPaletteIdx(idx));
        }
        function syncSwimSlot1PosSelects() {
            const list = document.getElementById('player-inputs-list');
            if (!list) return;
            const posDef = window.collectionL ? window.collectionL('Position ändern', 'Change position', 'Positschoon ännern') : 'Position ändern';
            const blkMsg = window.collectionL ? window.collectionL('Platz 1 muss ein Mensch bleiben', 'Slot 1 must remain human', 'Platz 1 mutt en Minsch blieven') : 'Platz 1 muss ein Mensch bleiben';
            const posLbl = window.collectionL ? window.collectionL('Position von Spieler ', 'Position of player ', 'Positschoon vun Speler ') : 'Position von Spieler ';
            const blk = isSwimAIType(localAITypes.get(2));
            const s1 = list.querySelector('[data-sw-pos="1"]');
            if (s1) {
                s1.disabled = playerCount <= 1 || blk;
                s1.title = blk ? blkMsg : posDef;
                s1.setAttribute('aria-label', blk ? blkMsg : posLbl + '1');
            }
            for (let k = 2; k <= playerCount; k++) {
                const sk = list.querySelector(`[data-sw-pos="${k}"]`);
                if (!sk) continue;
                const opt1 = sk.querySelector('option[value="1"]');
                if (opt1) opt1.disabled = isSwimAIType(localAITypes.get(k));
            }
        }
        function handleLocalPlayerTypeChange(event) {
            const select = event.currentTarget;
            const index = Number(select.dataset.playerIndex);
            if (!Number.isInteger(index) || index < 2 || index > 6) return;
            if (select.value !== 'human' && !isSwimAIType(select.value)) return;
            localAITypes.set(index, normSwimAIType(select.value));
            saveSwimLocalSetup();
            syncSwimSlot1PosSelects();
        }

        function flushSwimDrafts() {
            const list = document.getElementById('player-inputs-list');
            if (!list) return;
            for (const input of list.querySelectorAll('input[id^="input-p-"]')) {
                localNameDrafts.set(input.id, input.value);
            }
        }
        function moveSwimPlayerTo(from, target) {
            if (!Number.isInteger(from) || !Number.isInteger(target) || from === target || from < 1 || target < 1 || from > playerCount || target > playerCount) return;
            flushSwimDrafts();
            const autoRe = /^(?:Spieler|Player|Speler) (\d+)$/;
            const defName = k => (window.gameLanguage === 'en' ? 'Player ' : window.gameLanguage === 'pd' ? 'Speler ' : 'Spieler ') + k;
            const items = [];
            for (let k = 1; k <= playerCount; k++) {
                const id = 'input-p-' + k;
                const saved = loadManualName(id);
                const val = localNameDrafts.has(id) ? localNameDrafts.get(id) : (saved || defName(k));
                items.push({
                    saved,
                    val,
                    isAuto: !saved && autoRe.test(val.trim()),
                    act: localActiveFlags[k - 1] !== false,
                    ai: k === 1 ? 'human' : (localAITypes.get(k) || 'human')
                });
            }
            window.pgMoveItem(items, from - 1, target - 1);
            if (isSwimAIType(items[0].ai)) {
                const sel = document.querySelector(`#player-inputs-list [data-sw-pos="${from}"]`);
                if (sel) sel.value = String(from);
                return;
            }
            items.forEach((it, idx) => {
                const k = idx + 1;
                const id = 'input-p-' + k;
                localNameDrafts.set(id, it.val);
                if (it.saved || !it.isAuto) saveManualName({ id, value: it.val });
                else { try { localStorage.removeItem(nameStorageKey(id)); } catch (_) {} }
                localActiveFlags[idx] = it.act;
                if (k >= 2) localAITypes.set(k, it.ai);
            });
            saveSwimLocalSetup();
            const scr = document.getElementById('screen-setup-local');
            const top = scr ? scr.scrollTop : 0, winTop = window.scrollY;
            renderPlayerInputs();
            const el = document.querySelector(`#player-inputs-list [data-sw-pos="${target}"]`);
            if (el && !el.disabled) el.focus({ preventScroll: true });
            if (scr) scr.scrollTop = top;
            if (window.scrollY !== winTop) window.scrollTo(0, winTop);
        }
        function toggleSwimPlayer(index) {
            if (index < 1 || index > 6) return;
            if (localActiveFlags[index - 1] !== false && window.pgCountActive(localActiveFlags, playerCount) <= 2) return;
            flushSwimDrafts();
            localActiveFlags[index - 1] = localActiveFlags[index - 1] === false;
            saveSwimLocalSetup();
            const scr = document.getElementById('screen-setup-local');
            const top = scr ? scr.scrollTop : 0, winTop = window.scrollY;
            renderPlayerInputs();
            const el = document.querySelector(`#player-inputs-list [data-sw-toggle="${index}"]`);
            if (el && !el.disabled) el.focus({ preventScroll: true });
            if (scr) scr.scrollTop = top;
            if (window.scrollY !== winTop) window.scrollTo(0, winTop);
        }
        function renderPlayerInputs() {
            const list = document.getElementById('player-inputs-list');
            if (!list) return;
            flushSwimDrafts();

            const rows = document.createDocumentFragment();
            const posTitle = window.collectionL ? window.collectionL('Position ändern', 'Change position', 'Positschoon ännern') : 'Position ändern';
            const posPrefix = window.collectionL ? window.collectionL('Position von Spieler ', 'Position of player ', 'Positschoon vun Speler ') : 'Position von Spieler ';
            const plPrefix = window.gameLanguage === 'en' ? 'Player ' : window.gameLanguage === 'pd' ? 'Speler ' : 'Spieler ';
            const actLbl = window.collectionL ? window.collectionL('Aktiv', 'Active', 'Aktiv') : 'Aktiv';
            const pauseLbl = window.collectionL ? window.collectionL('Pause', 'Paused', 'Pause') : 'Pause';
            const activeCount = window.pgCountActive(localActiveFlags, playerCount);
            const minLockTitle = window.pgMinActiveTitle(2);
            for (let index = 1; index <= playerCount; index++) {
                const palette = window.collectionPlayerPalette(index - 1);
                const isAct = localActiveFlags[index - 1] !== false;
                const lockPause = isAct && activeCount <= 2;
                const row = document.createElement('div');
                row.className = 'swim-player-setup-row pg-roster-has-sub' + (isAct ? '' : ' pg-player-inactive');
                row.style.setProperty('--swim-p-color', palette.color);

                const line = document.createElement('div');
                line.className = 'pg-roster-row';

                const swatch = document.createElement('span');
                swatch.className = 'swim-swatch';
                swatch.style.background = palette.color;

                const posSel = document.createElement('select');
                posSel.className = 'pg-roster-pos';
                posSel.dataset.swPos = String(index);
                posSel.setAttribute('data-no-translate', '');
                posSel.title = posTitle;
                posSel.setAttribute('aria-label', posPrefix + index);
                for (let k = 1; k <= playerCount; k++) {
                    const opt = new Option(k + '.', String(k));
                    if (k === index) opt.selected = true;
                    if (k === 1 && index > 1 && isSwimAIType(localAITypes.get(index))) opt.disabled = true;
                    posSel.add(opt);
                }
                posSel.addEventListener('change', () => moveSwimPlayerTo(index, Number(posSel.value)));

                const input = document.createElement('input');
                input.type = 'text';
                input.id = 'input-p-' + index;
                input.size = 1;
                input.maxLength = 40;
                input.setAttribute('aria-label', plPrefix + index);
                input.className = 'w-full bg-emerald-950 border border-emerald-700 rounded-lg px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-amber-400';
                input.value = localNameDrafts.has(input.id) ? localNameDrafts.get(input.id) : plPrefix + index;

                const tgBtn = document.createElement('button');
                tgBtn.type = 'button'; tgBtn.className = 'pg-roster-toggle' + (isAct ? '' : ' is-inactive');
                tgBtn.textContent = isAct ? actLbl : pauseLbl;
                tgBtn.disabled = lockPause;
                if (lockPause) { tgBtn.title = minLockTitle; tgBtn.setAttribute('aria-label', minLockTitle); }
                tgBtn.setAttribute('aria-pressed', String(isAct));
                tgBtn.setAttribute('data-no-translate', '');
                tgBtn.dataset.swToggle = String(index);
                tgBtn.addEventListener('click', () => toggleSwimPlayer(index));

                line.append(swatch, posSel, input, tgBtn);

                const type = document.createElement('select');
                type.id = 'local-player-type-' + index;
                type.className = 'swim-player-type pg-roster-sub';
                type.dataset.playerIndex = String(index);
                type.setAttribute('aria-label', 'Spielertyp');
                type.add(new Option('Mensch', 'human'));
                type.add(new Option('KI (normal)', 'normal'));
                type.add(new Option('KI (stark)', 'strong'));
                type.value = index === 1 ? 'human' : normSwimAIType(localAITypes.get(index));
                type.disabled = index === 1;
                type.addEventListener('change', handleLocalPlayerTypeChange);

                row.append(line, type);
                rows.appendChild(row);
            }
            list.replaceChildren(rows);
            setupNameEditors();
            syncSwimSlot1PosSelects();
        }


function swimIsAITurn(){return mode==='local'&&gamePhase==='playing'&&!!players[currentPlayerIdx]?.isAI;}
function swimIsSoloVsAI(){return mode==='local'&&players.some(p=>p.isAI)&&players.filter(p=>!p.isAI&&!p.isOut).length<=1;}
function swimHumansOut(){return mode==='local'&&players.some(p=>p.isAI)&&players.some(p=>!p.isOut)&&players.filter(p=>!p.isAI).every(p=>p.isOut);}
function renderBoard(){
 if(swimIsSoloVsAI()){const hIdx=players.findIndex(p=>!p.isAI&&!p.isOut);if(hIdx>=0)swimAIObserver=hIdx;}
 renderBoardBase();
 const bot=swimIsAITurn();
 document.getElementById('swim-ai-events').hidden=mode!=='local'||!players.some(p=>p.isAI)||!swimAIPublic.length;
 if(bot){
  if(players.filter(p=>!p.isAI&&!p.isOut).length>1||players[swimAIObserver]?.isOut){
   const box=document.getElementById('player-cards-container');box.replaceChildren();
   for(let i=0;i<3;i++){const back=document.createElement('div');back.className='playing-card starter-card-back';back.textContent='?';box.appendChild(back)}
   document.getElementById('curr-player-score').textContent='—';document.getElementById('my-self-name').textContent='Verdeckte Hand';
  }
  document.getElementById('instruction-text').textContent='KI-Zug beobachten – die offene Mitte bleibt sichtbar.';
  swimQueueAI();
 }
}
function swimQueueAI(){
 if(!swimIsAITurn()||document.getElementById('screen-game').classList.contains('hidden')||swimAITimer!==null)return;
 const round=roundId,actor=currentPlayerIdx;
 swimAITimer=setTimeout(()=>{swimAITimer=null;if(!swimIsAITurn())return;if(round!==roundId||actor!==currentPlayerIdx){swimQueueAI();return;}swimAITick();if(swimIsAITurn())swimQueueAI();},1700);
}
const SWIM_ALL_CARD_KEYS=(()=>{
 const a=[];
 for(const s of ['H','D','C','S']){
  for(const [r,v,ro] of [['7',7,7],['8',8,8],['9',9,9],['10',10,10],['B',10,11],['D',10,12],['K',10,13],['A',11,14]]){
   a.push({suit:s,rank:r,value:v,rankOrder:ro,key:s+':'+r});
  }
 }
 return a;
})();
function swimCardKey(c){return c?(c.suit+':'+c.rank):'';}
function swimResetAIMem(){
 const n=Array.isArray(players)?players.length:0;
 swimAIMem={
  known:Array.from({length:n},()=>({})),
  suitBias:Array.from({length:n},()=>({H:0,D:0,C:0,S:0})),
  dead:{},
  passes:Array(n).fill(0)
 };
}
function swimEnsureAIMem(){
 const n=Array.isArray(players)?players.length:0;
 if(!swimAIMem||!Array.isArray(swimAIMem.known)||swimAIMem.known.length!==n){swimResetAIMem();}
 return swimAIMem;
}
function swimMemOnSwapOne(pIdx,taken,put){
 if(mode!=='local')return;
 const mem=swimEnsureAIMem();
 if(pIdx<0||pIdx>=mem.known.length||!taken||!put)return;
 const tk=swimCardKey(taken),pk=swimCardKey(put);
 mem.known[pIdx][tk]={suit:taken.suit,rank:taken.rank,value:taken.value,rankOrder:taken.rankOrder};
 delete mem.known[pIdx][pk];
 delete mem.dead[tk];
 mem.suitBias[pIdx][taken.suit]=Math.min(6,mem.suitBias[pIdx][taken.suit]+1.4);
 mem.suitBias[pIdx][put.suit]=Math.max(-4,mem.suitBias[pIdx][put.suit]-0.9);
 mem.passes[pIdx]=0;
}
function swimMemOnSwapAll(pIdx,taken3){
 if(mode!=='local')return;
 const mem=swimEnsureAIMem();
 if(pIdx<0||pIdx>=mem.known.length||!Array.isArray(taken3))return;
 const kn={};
 const sc={H:0,D:0,C:0,S:0};
 for(const c of taken3){
  if(!c)continue;
  const ck=swimCardKey(c);
  kn[ck]={suit:c.suit,rank:c.rank,value:c.value,rankOrder:c.rankOrder};
  delete mem.dead[ck];
  sc[c.suit]=(sc[c.suit]||0)+1;
 }
 mem.known[pIdx]=kn;
 for(const s of ['H','D','C','S'])mem.suitBias[pIdx][s]=sc[s]*1.25-(sc[s]===0?1.0:0);
 mem.passes[pIdx]=0;
}
function swimMemOnPass(pIdx){
 if(mode!=='local')return;
 const mem=swimEnsureAIMem();
 if(pIdx>=0&&pIdx<mem.passes.length)mem.passes[pIdx]=(mem.passes[pIdx]||0)+1;
}
function swimMemOnDiscard(cards){
 if(mode!=='local'||!Array.isArray(cards))return;
 const mem=swimEnsureAIMem();
 for(const c of cards){
  if(!c)continue;
  const ck=swimCardKey(c);
  mem.dead[ck]=true;
  for(const km of mem.known)delete km[ck];
 }
}
function swimMemOnRefill(){
 if(mode!=='local'||!swimAIMem)return;
 swimAIMem.dead={};
}
function swimAIValue(hand){const score=calculateScore(hand);return score+(score===30.5?getTripleRankOrder(hand)/1000:0);}
function swimAISelectMove(hand,middle,level='normal',myIdx=currentPlayerIdx){
 const isFinal=knockerIdx!==null;
 const curVal=swimAIValue(hand);
 const cands=[{kind:'pass',h:-1,c:-1,nh:hand,nc:middle,iv:curVal}];
 cands.push({kind:'all',h:-1,c:-1,nh:middle.slice(),nc:hand.slice(),iv:swimAIValue(middle)});
 for(let h=0;h<3;h++){
  for(let c=0;c<3;c++){
   const nh=hand.slice();nh[h]=middle[c];
   const nc=middle.slice();nc[c]=hand[h];
   cands.push({kind:'one',h,c,nh,nc,iv:swimAIValue(nh)});
  }
 }
 if(level!=='strong'){
  // Normal: smart basic evaluation + slight aversion to feeding 28+/two Aces
  const scoreN=cd=>{
   let s=cd.iv;
   if(cd.iv>=33)return 1000;
   if(cd.iv>=31)return 500;
   if(!isFinal){
    const cv=calculateScore(cd.nc);
    if(cv>=28)s-=1.25;
    else if(cv>=24)s-=0.35;
    if(cd.nc.filter(x=>x.rank==='A').length>=2)s-=0.9;
    if(cd.kind==='pass'&&cv<20)s+=0.05;
   }
   return s;
  };
  cands.sort((a,b)=>scoreN(b)-scoreN(a));
  if(cands.length>1&&cands[0].iv<31&&scoreN(cands[1])>=scoreN(cands[0])-0.15&&Math.random()<0.18)return {kind:cands[1].kind,h:cands[1].h,c:cands[1].c,value:cands[1].iv};
  const b=cands[0];
  return {kind:b.kind,h:b.h,c:b.c,value:b.iv};
 }
 // Strong: fair card counting + 1-turn outs + active blocking + tactical center reset
 const mem=swimEnsureAIMem();
 const activeIdxs=[];
 for(let off=1;off<players.length;off++){
  const idx=(myIdx+off)%players.length;
  if(players[idx]&&!players[idx].isOut)activeIdxs.push(idx);
 }
 const deadKeys=mem.dead||{};
 const knownOppKeys=new Set();
 for(const oi of activeIdxs){
  for(const k of Object.keys(mem.known[oi]||{}))knownOppKeys.add(k);
 }
 const evalPotential=(nh,nc)=>{
  const base=swimAIValue(nh);
  if(base>=31||isFinal)return base;
  const used=new Set();
  for(const c of nh)used.add(swimCardKey(c));
  for(const c of nc)used.add(swimCardKey(c));
  for(const k of Object.keys(deadKeys))used.add(k);
  for(const k of knownOppKeys)used.add(k);
  const remS10={H:0,D:0,C:0,S:0},remSA={H:0,D:0,C:0,S:0},remR={};
  let totalRem=0;
  for(const c of SWIM_ALL_CARD_KEYS){
   if(used.has(c.key))continue;
   totalRem++;
   remR[c.rank]=(remR[c.rank]||0)+1;
   if(c.value===10)remS10[c.suit]++;
   if(c.rank==='A')remSA[c.suit]++;
  }
  if(!totalRem)return base;
  let bonus=0;
  const rc={};let ac=0;
  for(const c of nh){rc[c.rank]=(rc[c.rank]||0)+1;if(c.rank==='A')ac++;}
  if(ac===2)bonus+=0.98*(remR.A||0);
  for(const [r,cnt] of Object.entries(rc)){
   if(cnt===2&&r!=='A')bonus+=0.55*(remR[r]||0);
  }
  const byS={H:[],D:[],C:[],S:[]};
  for(const c of nh)byS[c.suit].push(c.value);
  for(const s of ['H','D','C','S']){
   if(byS[s].length===2){
    const s2=byS[s][0]+byS[s][1];
    if(s2===20)bonus+=0.78*remSA[s];
    else if(s2===21)bonus+=0.58*remS10[s];
    else if(s2>=18)bonus+=0.26*(remS10[s]+remSA[s]);
    else if(s2>=15)bonus+=0.12*(remS10[s]+remSA[s]);
   }
  }
  return base+Math.min(3.4,bonus*0.56);
 };
 const centerDanger=nc=>{
  if(isFinal)return 0;
  let pen=0;
  const cv=calculateScore(nc);
  if(cv>=28)pen+=2.7+(cv-28)*0.9;
  else if(cv>=24)pen+=1.05+(cv-24)*0.4;
  else if(cv>=21)pen+=0.35;
  if(nc.filter(x=>x.rank==='A').length>=2)pen+=1.35;
  for(let pos=0;pos<activeIdxs.length;pos++){
   const oidx=activeIdxs[pos];
   const w=pos===0?1.0:(pos===1?0.58:0.35);
   const kn=Object.values(mem.known[oidx]||{});
   if(kn.length===3){
    let bo=swimAIValue(kn);
    if(swimAIValue(nc)>bo)bo=swimAIValue(nc);
    for(let hh=0;hh<3;hh++)for(let cc=0;cc<3;cc++){
     const t=kn.slice();t[hh]=nc[cc];const tv=swimAIValue(t);if(tv>bo)bo=tv;
    }
    if(bo>=31)pen+=5.2*w;
    else if(bo>=27)pen+=1.65*w;
   }else if(kn.length===2){
    for(const c of nc){
     const sc=calculateScore([kn[0],kn[1],c]);
     if(sc>=31)pen+=4.0*w;
     else if(sc>=28)pen+=1.25*w;
    }
   }
   const sb=mem.suitBias[oidx]||{};
   for(const c of nc){
    if((sb[c.suit]||0)>=1.2&&c.value>=10){
     pen+=(c.rank==='A'?0.58:0.36)*Math.min(2.0,sb[c.suit]/1.5)*w;
    }
   }
  }
  return pen;
 };
 const actCnt=activePlayersCount();
 const scoreS=cd=>{
  if(cd.iv>=33)return 1000;
  if(cd.iv>=31)return 500;
  if(isFinal)return cd.iv;
  const ev=evalPotential(cd.nh,cd.nc);
  const pen=centerDanger(cd.nc);
  let hate=0;
  if(cd.kind==='one'){
   const tk=middle[cd.c];
   for(let pos=0;pos<activeIdxs.length;pos++){
    const sb=mem.suitBias[activeIdxs[pos]]||{};
    if((sb[tk.suit]||0)>=1.4&&tk.value>=10)hate+=(pos===0?0.48:0.22);
   }
  }
  let resetB=0;
  if(cd.kind==='pass'&&consecutivePasses===actCnt-1){
   if(calculateScore(hand)>=24)resetB=0.85+centerDanger(middle)*0.55;
   else if(calculateScore(middle)<19)resetB=0.35;
  }
  return ev-pen*0.58+hate+resetB;
 };
 cands.sort((a,b)=>scoreS(b)-scoreS(a));
 const b=cands[0];
 return {kind:b.kind,h:b.h,c:b.c,value:b.iv};
}
function swimAIKnockSurvival(hand,middle,myIdx,trials=130){
 const mySc=calculateScore(hand),myTr=getTripleRankOrder(hand);
 if(mySc>=31)return 1;
 const opps=[];
 for(let i=0;i<players.length;i++)if(i!==myIdx&&players[i]&&!players[i].isOut)opps.push(i);
 if(!opps.length)return 1;
 const mem=swimEnsureAIMem();
 const used=new Set();
 for(const c of hand)used.add(swimCardKey(c));
 for(const c of middle)used.add(swimCardKey(c));
 for(const k of Object.keys(mem.dead||{}))used.add(k);
 const oppKnown=[];
 for(const oi of opps){
  const kl=[];
  for(const [k,c] of Object.entries(mem.known[oi]||{})){
   if(!used.has(k)){kl.push(c);used.add(k);}
  }
  oppKnown.push(kl);
 }
 const pool=SWIM_ALL_CARD_KEYS.filter(c=>!used.has(c.key));
 // Fast local PRNG (Mulberry32)
 let seed=(Date.now()^((myIdx+1)*2654435761))>>>0;
 const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 let safe=0;
 const nPool=pool.length;
 for(let tr=0;tr<trials;tr++){
  for(let i=nPool-1;i>0;i--){const j=(rnd()*(i+1))|0;const tmp=pool[i];pool[i]=pool[j];pool[j]=tmp;}
  let pos=0,simC=middle.slice(),minOpp=999,minOppTr=999;
  for(let oi=0;oi<opps.length;oi++){
   const kl=oppKnown[oi];
   const need=3-kl.length;
   const oh=kl.slice();
   for(let k=0;k<need&&pos<nPool;k++)oh.push(pool[pos++]);
   if(oh.length<3){minOpp=0;continue;}
   let bestH=oh,bestV=swimAIValue(oh),bestKind='pass',bestHi=-1,bestCi=-1;
   const cv=swimAIValue(simC);
   if(cv>bestV){bestV=cv;bestH=simC;bestKind='all';}
   for(let h=0;h<3;h++){
    for(let c=0;c<3;c++){
     const nh=oh.slice();nh[h]=simC[c];
     const tv=swimAIValue(nh);
     if(tv>bestV){bestV=tv;bestH=nh;bestKind='one';bestHi=h;bestCi=c;}
    }
   }
   if(bestKind==='all')simC=oh.slice();
   else if(bestKind==='one'){simC=simC.slice();simC[bestCi]=oh[bestHi];}
   const osc=calculateScore(bestH),otr=getTripleRankOrder(bestH);
   if(osc<minOpp){minOpp=osc;minOppTr=otr;}
   else if(osc===minOpp&&osc===30.5&&otr<minOppTr){minOppTr=otr;}
  }
  const lost=(mySc<minOpp)||(mySc===minOpp&&(mySc!==30.5||myTr<=minOppTr));
  if(!lost)safe++;
 }
 return safe/trials;
}
function swimL(de,en,pd){return typeof window.collectionL==='function'?window.collectionL(de,en,pd):(window.gameLanguage==='en'?en:(window.gameLanguage==='pd'&&pd!==undefined?pd:de));}
function swimAILog(text,take=[],put=[]){
 const entry={idx:currentPlayerIdx,name:players[currentPlayerIdx].name,text,take:take.map(c=>({...c})),put:put.map(c=>({...c}))};
 swimAIPublic.push(entry);if(swimAIPublic.length>8)swimAIPublic.shift();
 const sumLbl=swimL('Letzte KI-Aktionen','Recent AI actions','Leste KI-Akschoonen');
 const takeLbl=swimL('Nimmt','Takes','Nimmt');
 const putLbl=swimL('Legt ab','Discards','Leggt af');
 const row=(lbl,cards)=>cards.length?'<div class="ai-event-cards"><span>'+escapeHTML(lbl)+':</span>'+cards.map(c=>'<span class="ai-event-card">'+cardSvg400(c)+'</span>').join('')+'</div>':'';
 const el=document.getElementById('swim-ai-events');
 el.innerHTML='<summary>'+escapeHTML(sumLbl)+'</summary>'+swimAIPublic.slice().reverse().map(e=>'<div class="ai-event"><p>'+swimColoredName(e.name,e.idx)+': <span>'+escapeHTML(e.text)+'</span></p>'+row(takeLbl,e.take)+row(putLbl,e.put)+'</div>').join('');
 el.hidden=false;
}
function swimAITick(){
 if(!swimIsAITurn())return;
 const p=players[currentPlayerIdx];
 const lvl=swimAILevelOf(p)||'normal';
 const myTurns=playerTurnCounts[currentPlayerIdx]||0;
 swimSuppressUndoSave=true;
 try{
  if(starterPending){
   const sc=calculateScore(p.hand);
   const ac=p.hand.filter(c=>c.rank==='A').length;
   const swap=(lvl==='strong'?(sc<18&&ac<2):(sc<17&&ac<2));
   swimAILog(swap?swimL('Tauscht die Starthand blind.','Swaps starting hand blind.','Tuscht de Starthand blinn.'):swimL('Behält die Starthand.','Keeps starting hand.','Behöllt de Starthand.'));
   chooseStarter(swap);return;
  }
  if(hand789Decision!==null){
   const sc=calculateScore(p.hand);
   const keep=(sc>=24)||(lvl==='strong'&&sc>=17&&swimAISelectMove(p.hand,centerCards,'strong').value>=24);
   if(keep){
    swimAILog(swimL('Behält die 7-8-9-Hand.','Keeps the 7-8-9 hand.','Behöllt de 7-8-9-Hand.'));
    chooseHand789(false);
   }else{
    swimAILog(swimL('Zieht wegen 7-8-9 neue verdeckte Handkarten.','Draws new hidden cards due to 7-8-9.','Treckt wegen 7-8-9 niege verdeckte Handkorten.'));
    chooseHand789(true);
   }
   return;
  }
  if(hasMovedLocal){finishLocalTurnAndPass();return;}
  const move=swimAISelectMove(p.hand,centerCards,lvl);
  if(checkCenterHas789()){
   const rep=(lvl==='strong')?(move.value<22&&calculateScore(p.hand)<24):(move.value<21);
   if(rep){swimAILog(swimL('Ersetzt die offene 7-8-9-Mitte.','Replaces the open 7-8-9 center.','Wesselt de apene 7-8-9-Midd ut.'));actionSwap789();return;}
  }
  if(move.value>=31){
   if(move.kind==='one'){selectedHandIdx=move.h;selectedCenterIdx=move.c;swimAILog(swimL('Tauscht eine Karte.','Swaps one card.','Tuscht een Kort.'),[centerCards[move.c]],[p.hand[move.h]]);actionSwapOne();return;}
   if(move.kind==='all'){swimAILog(swimL('Tauscht alle drei Karten.','Swaps all three cards.','Tuscht all dree Korten.'),centerCards,p.hand);actionSwapAll();return;}
  }
  // Strong AI checks Monte-Carlo knock survival before making marginal swaps or passing
  if(lvl==='strong'&&knockerIdx===null&&myTurns>=1){
   const curSc=calculateScore(p.hand);
   const nAct=activePlayersCount();
   if((move.kind==='pass'&&curSc>=20)||(curSc>=22&&(move.value-swimAIValue(p.hand))<2.8)){
    const kp=swimAIKnockSurvival(p.hand,centerCards,currentPlayerIdx,130);
    let req=nAct<=2?0.81:(nAct<=4?0.87:0.90);
    if(p.lives===1)req+=0.03; // Slightly more careful when swimming/on last life
    if(myTurns>=7)req-=0.09;
    else if(myTurns>=5)req-=0.04;
    if(kp>=req||(move.kind==='pass'&&myTurns>=11)){
     swimAILog(swimL('Klopft.','Knocks.','Kloppt.'));actionKnock();return;
    }
   }
  }
  if(move.kind==='one'){
   selectedHandIdx=move.h;selectedCenterIdx=move.c;
   swimAILog(swimL('Tauscht eine Karte.','Swaps one card.','Tuscht een Kort.'),[centerCards[move.c]],[p.hand[move.h]]);actionSwapOne();return;
  }
  if(move.kind==='all'){swimAILog(swimL('Tauscht alle drei Karten.','Swaps all three cards.','Tuscht all dree Korten.'),centerCards,p.hand);actionSwapAll();return;}
  if(knockerIdx===null&&myTurns>=1){
   const curSc=calculateScore(p.hand);
   const thr=myTurns<=2?27:(myTurns<=5?25:23);
   if(curSc>=thr||myTurns>=10){swimAILog(swimL('Klopft.','Knocks.','Kloppt.'));actionKnock();return;}
  }
  swimAILog(swimL('Schiebt.','Passes.','Schufft.'));actionPass();
 }finally{swimSuppressUndoSave=false;}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)swimQueueAI()});

function startLocalGame() {
            const nextPlayers = [];
            const seenNames = new Set();
            for (let i = 1; i <= playerCount; i++) {
                if (localActiveFlags[i - 1] === false) continue;
                const input = document.getElementById(`input-p-${i}`);
                const rawName = input && input.value.trim() ? input.value.trim() : `Spieler ${i}`;
                const aiType = i > 1 ? normSwimAIType(localAITypes.get(i)) : 'human';
                const isAI = aiType !== 'human';
                const aiSfx = aiType === 'strong' ? ' (KI stark)' : (aiType === 'normal' ? ' (KI normal)' : '');
                const fullName = rawName.slice(0, isAI ? (40 - aiSfx.length) : 40) + aiSfx;
                const normName = fullName.trim().toLocaleLowerCase();
                if (seenNames.has(normName)) {
                    showNotice('Doppelter Name', 'Bitte für jeden Spieler einen eindeutigen Namen eingeben.');
                    return;
                }
                seenNames.add(normName);
                nextPlayers.push({id:i,slotIdx:i-1,name:fullName,isAI,aiLevel:isAI?aiType:null,lives:3,hand:[],isSwimming:false,isOut:false});
            }
            if (nextPlayers.length < 2) {
                showNotice('Zu wenig Spieler', 'Bitte mindestens 2 aktive Spieler auswählen.');
                return;
            }
            resetMatchHistory();
            teardownNetwork();
            leftNotices = []; statsRecorded = false; lastGameKey = '';
            mode = 'local';
            players = nextPlayers;
            roundNumber = 1;
            currentPlayerIdx = 0;
            hasMovedLocal = false;
            document.getElementById('net-status-dot').classList.add('hidden');
            showScreen('screen-game');
            initRound();
        }

        /* Shared internet connection status. */
        function updateNetworkStatus(status) {
            const dot = document.getElementById('net-status-dot');
            dot.classList.remove('hidden', 'status-dot-online', 'status-dot-reconnecting', 'status-dot-offline');
            if (status === 'online') dot.classList.add('status-dot-online');
            else if (status === 'reconnecting') dot.classList.add('status-dot-reconnecting');
            else dot.classList.add('status-dot-offline');
        }

        

        /* --- Verbindung auf- und abbauen --- */
        function teardownNetwork() {window.PartygamesNet?.resetPinAttempts?.('swim');clearTimeout(swimAITimer);swimAITimer=null;swimAIPublic=[];document.getElementById('swim-ai-events')?.replaceChildren();
            clearNetRecovery();
            networkGeneration++;hostCreating=false;joinInProgress=false;
            cancelRoomSearch();
            for(const t of networkTimers)clearTimeout(t);networkTimers.clear();
            for(const c of incomingConnections){c.intentionalClose=true;try{c.close();}catch(_){}}
            incomingConnections.clear();
            document.getElementById('inet-btn-create-lobby').disabled=false;
            gameStarted=false;gamePhase='lobby';hand789Decision=null;hideHand789Dialog();
            const oldConnections=peerConns;peerConns=[];
            for(const c of oldConnections){c.intentionalClose=true;try{c.close();}catch(_){}}
            const oldPeer=peer;peer=null;
            if(oldPeer){try{oldPeer.destroy();}catch(_){}}
        }

        function leaveLobby() {
            if(netActive()){if(isHost)for(const c of peerConns)netSend(c,{type:'GAME_ABORTED'});else netSend(netSession.conn,{type:'LEAVE_SESSION'});}
            teardownNetwork();
            players = [];
            document.getElementById('modal-lives-overview').classList.add('hidden');
            document.getElementById('modal-round-end').classList.add('hidden');
            document.getElementById('modal-game-over').classList.add('hidden');
            resetInternetUI();
            showScreen('screen-menu');
        }

        

        

        

        

        /* ===== ONLINE MIT INTERNET (PeerJS-Cloud, Raum-Code, Lobby-Suche) ===== */
const { ICE_CFG, peerOptions: internetPeerOptions, loadPeerLib, createDiagnosticPeer, watchTransportFailure, log: netLog, safeWord: netSafeWord } = window.PartygamesNet;
               const ROOM_SLOTS = ['1000','1001','1002','1003'];
        const ROOM_PREFIX = 'SCHW30-422-';
        const ONLINE_PROTOCOL = 422;
        let roomProbeStates = {};
        let roomScanController = null;
        let networkGeneration = 0;
        let hostCreating = false;
        let joinInProgress = false;
        const networkTimers = new Set();
        const incomingConnections = new Set();
        let peer = null;
        let peerLibPromise = null;
        let knownPublicRooms = {};
        let customRoomName = '';
        let currentRoomCode = '';
        const maxPlayers = 6;
        let roomPin = '';          // Zugangscode des Raums (nur der Host kennt ihn vorab)
        let gameStarted = false;
        let pinTargetCode = null;


        // v4.5.4: public-service networking; no privately operated server.

                // 4.5.4: best-effort browser reload warning. No transport teardown here:
        // the user may cancel the browser dialog and continue the same session.
        function shouldProtectReload() {
            if (mode === 'online') {
                return !!(hostCreating || joinInProgress || netActive() ||
                    (peer && !peer.destroyed));
            }
            return gamePhase !== 'lobby' && gamePhase !== 'aborted' && players.length > 0;
        }
        function handleProtectedReload(event) {if(window.partygamesExitApproved||window.partygamesUpdateApproved)return;
            if (!shouldProtectReload()) return;
            event.preventDefault();
            event.returnValue = '';
        }
        window.addEventListener('beforeunload', handleProtectedReload);


                function networkLater(callback, ms) {
            const t=setTimeout(()=>{networkTimers.delete(t);callback();},ms);networkTimers.add(t);return t;
        }
        function cancelNetworkTimer(t) { clearTimeout(t);networkTimers.delete(t); }
        function cancelRoomSearch() {
            scanId++;const old=roomScanController;roomScanController=null;if(old)old.cancel();
        }
        function prefillOnlineNames() {
            const el=document.getElementById('inet-online-player-name');
            if(!el || el.dataset.nameSeeded==='1' || el.dataset.nameEdited==='1')return;
            if(!el.value.trim()){
                const saved=window.PartygamesNet.getOnlineName(40);
                if(saved)el.value=saved;
            }
            el.dataset.nameSeeded='1';
        }
        function onlineName(id) {
            const el=document.getElementById(id);
            const val=(el?.value||'').trim().slice(0,40);
            if(val && el)saveManualName(el);
            return val;
        }
        function requireOnlineName(id) {
            const name=onlineName(id);
            if(!name){
                setInternetStatus('Bitte zuerst deinen Namen eingeben.');
                const el=document.getElementById(id);
                el?.focus();
                return '';
            }
            return name;
        }
        function validRoomReply(d) {
            return validMessage(d)&&d.type==='DISCOVERY_RESPONSE'&&d.protocol===ONLINE_PROTOCOL&&
                typeof d.roomName==='string'&&d.roomName.length<=100&&typeof d.hostName==='string'&&d.hostName.length<=40&&
                Number.isInteger(d.playerCount)&&d.playerCount>=1&&d.playerCount<=6&&typeof d.started==='boolean';
        }
        function networkFailureText(type) {
            if(type==='peer-unavailable')return 'Der Raum ist nicht mehr registriert. Raum-Nr. prüfen oder Suche aktualisieren.';
            if(type==='timeout')return 'Keine bestätigte Verbindung. Der Host muss die Datei geöffnet lassen. Anderes Netz oder einen erneuten Versuch nutzen. Manche Netze benötigen einen erreichbaren TURN-Relay.';
            if(['network','server-error','socket-error','socket-closed'].includes(type))return 'Der öffentliche Vermittlungsdienst ist nicht erreichbar. Internet prüfen und erneut versuchen.';
            return 'Verbindungsfehler ('+String(type||'unbekannt')+'). Bitte erneut versuchen.';
        }

        function roomNumber(code) { return parseInt(code, 10) - 999; }

        function rejectJoin(conn, msg, extra) {
            try {
                conn.send(extra && typeof extra === 'object' ? { type: 'ERROR', msg: msg, ...extra } : { type: 'ERROR', msg: msg });
            } catch (err) {
                window.PartygamesNet?.logSendError?.('swim', err, 'ERROR');
            }
            setTimeout(() => { try { conn.close(); } catch (e) {} }, 400);
        }

        function setInternetStatus(msg) {
            const el = document.getElementById('inet-status');
            el.innerText = msg || '';
            el.classList.toggle('hidden', !msg);
        }

        function showNoInternet() {
            netLog('library.unavailable');setInternetStatus('Online-Bibliothek konnte nicht geladen werden – kein Beleg für fehlendes Internet. Auf dem iPhone möglichst über HTTPS direkt in Safari öffnen, nicht in einer Dateivorschau. Eine blockierende Vorschau kann diese Datei nicht selbst entsperren. Netzwerkdiagnose öffnen.');
        }

        function ensurePeerLib() {
            setInternetStatus('');
            loadPeerLib().catch(showNoInternet);
        }

        function resetInternetUI() {
            ['inet-join-code-box', 'inet-lobby-wait-box'].forEach(id => {
                document.getElementById(id).classList.add('hidden');
            });
            ['inet-lobby-mode-selection', 'inet-host-room-config-box','inet-copy-config'].forEach(id => {
                document.getElementById(id).classList.remove('hidden');
            });
            document.getElementById('inet-btn-create-lobby').disabled = false;
            setInternetStatus('');
        }

        function showInternetJoin() {
            const name=requireOnlineName('inet-online-player-name');
            if(!name)return;
            const box = document.getElementById('inet-join-code-box');
            if (!box.classList.contains('hidden')) {
                box.classList.add('hidden');
                return;
            }
            box.classList.remove('hidden');
            document.getElementById('inet-lobby-wait-box').classList.add('hidden');
            refreshPublicRooms();
        }

        /* --- Lobby-Suche: fragt alle festen Slots ab (mit großzügigen Zeiten, Ergebnisse erscheinen sofort) --- */
        let scanId = 0;
        let scanInfo = '';

        async function refreshPublicRooms() {
            if(joinInProgress||hostCreating||gameStarted||(peer&&isHost)) {setInternetStatus('Bitte den laufenden Beitritt oder Raum zuerst verlassen.');return;}
            if(roomScanController){netLog('scan.refresh-ignored',{reason:'already-running'});setInternetStatus('Raumsuche läuft bereits. Bitte das Ergebnis abwarten.');return;}
            cancelRoomSearch();const id=scanId;
            knownPublicRooms={};roomProbeStates=Object.fromEntries(ROOM_SLOTS.map(c=>[c,'searching']));
            {const al=document.getElementById('inet-active-rooms-line');if(al)al.textContent='Prüfe Räume 1–4 …';}
            scanInfo='Prüfe alle vier Räume mit maximal zwei gleichzeitigen Verbindungen. Fehlende Antworten werden einmal erneut geprüft (maximal ca. 2 Minuten). Erneutes Antippen startet die Suche nicht neu.';
            renderAvailableRoomsUI(false);
            const controller = window.PartygamesNet.scanRooms({
                role: 'scan',
                slots: ROOM_SLOTS,
                prefix: ROOM_PREFIX,
                protocol: ONLINE_PROTOCOL,
                queryType: 'DISCOVERY_QUERY',
                ackType: 'DISCOVERY_ACK',
                probeTimeoutMs: 25000,
                regTimeoutMs: 15000,
                maxDurationMs: 125000,
                retryDelayMs: 350,
                parallel: 2,
                parseReply: (d, code) => validRoomReply(d)
                    ? { code, name: d.roomName, hostName: d.hostName, count: d.playerCount, started: d.started, max: 6 }
                    : null,
                onState: (code, status, room) => {
                    if (scanId !== id) return;
                    roomProbeStates[code] = status;
                    if (status === 'found' && room) knownPublicRooms[code] = room;
                    renderAvailableRoomsUI(false);
                },
                onFinish: (reason, _found, errorType) => {
                    if (scanId !== id) return;
                    for (const c of ROOM_SLOTS) if (roomProbeStates[c] === 'searching') roomProbeStates[c] = 'unreachable';
                    if (roomScanController === controller) roomScanController = null;
                    const msgs = {
                        'library-failed': 'Netzwerkbibliothek fehlt: keine Raumsuche durchgeführt. Möglichst über HTTPS in Safari/Chrome öffnen, nicht in einer Dateivorschau. Netzwerkdiagnose öffnen.',
                        'webrtc-failed': 'WebRTC konnte nicht gestartet werden. Einen aktuellen Browser verwenden.',
                        'reg-timeout': 'Der öffentliche Vermittlungsdienst antwortet nicht. Erneut versuchen.',
                        'scan-timeout': 'Suchzeit abgelaufen. Nicht bestätigte Räume sind nicht automatisch frei.',
                        'peer-error': networkFailureText(errorType),
                        'peer-closed': 'Der Vermittlungsdienst wurde geschlossen. Suche erneut starten.',
                        'peer-disconnected': 'Die Verbindung zum Vermittlungsdienst wurde unterbrochen. Suche erneut starten.'
                    };
                    scanInfo = msgs[reason] || `${Object.keys(knownPublicRooms).length} von 4 Räumen erreichbar. Registrierung ≠ Geräteverbindung. Bei unbekannten Räumen oder fehlenden Antworten: Netzwerkdiagnose auf Host und Gast speichern.`;
                    const al = document.getElementById('inet-active-rooms-line');
                    if (al) al.textContent = `${Object.keys(knownPublicRooms).length} von 4 Räumen aktiv.`;
                    renderAvailableRoomsUI(true);
                }
            });
            roomScanController = controller;
        }

        function renderAvailableRoomsUI(final) {
            const list=document.getElementById('inet-available-rooms-list');list.innerHTML='';
            for(const code of ROOM_SLOTS){
                const room=knownPublicRooms[code],status=roomProbeStates[code]||'searching';
                const button=document.createElement('button');button.type='button';
                button.className='w-full p-2 bg-emerald-900 border border-emerald-700 rounded-xl text-left text-xs text-white';
                let info, badge, isFull = false;
                if(room){
                    const safeMax = Number.isInteger(room.max) && room.max >= 1 && room.max <= 6 ? room.max : 6;
                    const rawCount = Number(room.count);
                    const safeCount = Number.isInteger(rawCount) && rawCount >= 1 ? Math.min(rawCount, safeMax) : safeMax;
                    isFull = safeCount >= safeMax;
                    badge = escapeHTML(String(room.hostName ?? 'Host'));
                    info = room.started ? 'Partie läuft' : isFull ? `${safeCount}/${safeMax} Spieler · Raum voll` : `${safeCount}/${safeMax} Spieler · Beitreten`;
                } else {
                    badge = escapeHTML(status === 'searching' ? 'Wird geprüft …' : String(status ?? ''));
                    info = status === 'searching' ? 'Wird geprüft …' : 'Kein aktiver Raum gefunden';
                }
                const safeRoomNum = Number.isFinite(roomNumber(code)) ? roomNumber(code) : '';
                button.innerHTML=`<span class="flex justify-between gap-2"><span class="font-black text-amber-300">Raum ${escapeHTML(safeRoomNum)}</span><span>${badge}</span></span><span class="block mt-1">${escapeHTML(info)}</span>`;
                button.disabled=!room||room.started||isFull;
                button.classList.toggle('opacity-60',button.disabled);
                button.onclick=()=>{
                    if(room?.started||isFull)return;
                    if(status==='unavailable'&&!room){showNotice('Kein Raum registriert','Den Host zuerst einen Raum erstellen lassen oder die Suche aktualisieren.');return;}
                    askPin(code);
                };
                list.appendChild(button);
            }
            const info=document.createElement('p');info.className='text-[10px] text-emerald-200 mt-1';info.textContent=scanInfo;list.appendChild(info);
        }

        async function initInternetHost() {
            if(hostCreating||joinInProgress)return;
            const pinRaw=document.getElementById('inet-room-pin').value.trim();
            if(pinRaw&&!/^[0-9]{4}$/.test(pinRaw)){setInternetStatus('Der Zugangscode muss aus genau 4 Ziffern bestehen.');return;}
            const myName=requireOnlineName('inet-online-player-name');
            if(!myName)return;
            teardownNetwork();mode='online';isHost=true;myPlayerIdx=0;
            customRoomName='';window.PartygamesNet?.resetPinAttempts?.('swim');roomPin=pinRaw||String(1000+secureRandomInt(9000));hostCreating=true;
            const generation=networkGeneration,btn=document.getElementById('inet-btn-create-lobby');btn.disabled=true;
            setInternetStatus('Verbinde mit dem öffentlichen Vermittlungsdienst …');
            try{await loadPeerLib();}catch(_){if(generation===networkGeneration){hostCreating=false;btn.disabled=false;showNoInternet();}return;}
            if(generation!==networkGeneration)return;
            const codes=ROOM_SLOTS.slice(); // Raum1 first, advance only for an occupied slot.
            const fail=message=>{if(generation!==networkGeneration)return;teardownNetwork();setInternetStatus(message);updateNetworkStatus('offline');};
            const openSlot=i=>{
                if(generation!==networkGeneration)return;
                if(i>=codes.length){fail('Alle vier Raumplätze sind belegt. Bitte später erneut versuchen.');return;}
                let p;try{p=createDiagnosticPeer('host',ROOM_PREFIX+codes[i],internetPeerOptions(1));}catch(_){fail('WebRTC konnte nicht gestartet werden.');return;}
                peer=p;let ready=false;
                const timer=networkLater(()=>{if(peer===p)fail('Zeitüberschreitung beim Vermittlungsdienst. Bitte erneut versuchen.');},15000);
                p.on('open',()=>{
                    if(generation!==networkGeneration||peer!==p||ready)return;
                    ready=true;cancelNetworkTimer(timer);hostCreating=false;btn.disabled=false;
                    onInternetHostOpen(p,codes[i],myName);
                    netLog('host.registered',{room:codes[i],protocol:ONLINE_PROTOCOL});setInternetStatus('Raum bereit. Code an Freunde weitergeben. Seite geöffnet lassen.');
                });
                p.on('error',err=>{
                    if(generation!==networkGeneration||peer!==p)return;
                    if(!ready){cancelNetworkTimer(timer);
                        if(err?.type==='unavailable-id'){peer=null;try{p.destroy();}catch(_){}openSlot(i+1);return;}
                        fail(networkFailureText(err?.type));
                    }else if(err?.type!=='peer-unavailable')setInternetStatus(networkFailureText(err?.type));
                });
            };
            openSlot(0);
        }

        function askPin(code) {
            pinTargetCode = code;
            document.getElementById('pin-room-select-wrap')?.classList.add('hidden');
            document.getElementById('pin-room-label').innerText = `Raum ${roomNumber(code)}: Bitte den 4-stelligen Zugangscode des Hosts eingeben.`;
            document.getElementById('pin-input').value = '';
            document.getElementById('pin-error').classList.add('hidden');
            document.getElementById('modal-pin').classList.remove('hidden');
            setTimeout(() => document.getElementById('pin-input')?.focus(), 50);
        }

        function openDirectPinModal() {
            pinTargetCode = null;
            const sel = document.getElementById('pin-room-select');
            if (sel) sel.value = '1000';
            document.getElementById('pin-room-select-wrap')?.classList.remove('hidden');
            document.getElementById('pin-room-label').innerText = 'Raum und 4-stelligen Zugangscode direkt eingeben:';
            document.getElementById('pin-input').value = '';
            document.getElementById('pin-error').classList.add('hidden');
            document.getElementById('modal-pin').classList.remove('hidden');
            setTimeout(() => document.getElementById('pin-input')?.focus(), 50);
        }

        function closePinModal() {
            document.getElementById('modal-pin').classList.add('hidden');
        }

        function submitPin() {
            const targetCode = pinTargetCode || document.getElementById('pin-room-select')?.value || '1000';
            const pin = document.getElementById('pin-input').value.trim();
            if (!/^\d{4}$/.test(pin)) {
                const err = document.getElementById('pin-error');
                err.innerText = 'Der Code besteht aus 4 Ziffern.';
                err.classList.remove('hidden');
                return;
            }
            closePinModal();
            connectToInternetLobby(targetCode, pin);
        }

        function handleHostReceivedData(data, conn) {
            if (!validMessage(data) || !allowMessage(conn)) return;
            if (conn) conn.lastRx = Date.now();
            if (recoveryHostMessage(data,conn)) return;
            if (data.type === 'PONG') return;
            if (data.type === 'PLAYER_ACTION') {
                const actName = typeof data.action === 'string' && /^[A-Z0-9_]{1,24}$/.test(data.action) ? data.action : 'unknown';
                const rejectAction = (reason, syncGuest = false) => {
                    netLog('swim.action-rejected', { role: conn ? 'host-rx' : 'host-local', room: currentRoomCode, action: actName, reason });
                    if (conn && conn.open) {
                        const viewer = players.findIndex(p => p.peerId === conn.peer);
                        if (syncGuest && viewer >= 0 && gamePhase === 'playing') {
                            netSend(conn, { type: 'GAME_STATE_UPDATE', state: swimViewerGameState(viewer) });
                        }
                        if (viewer >= 0) {
                            netSend(conn, { type: 'ACTION_REJECTED', reason });
                        }
                    } else if (!conn) {
                        showSwimTransientHint(swimReasonHint(reason));
                    }
                };
                if (netBlocked()) { rejectAction('paused', false); return; }
                if (gamePhase !== 'playing' || data.roundId !== roundId || data.turnId !== turnId) { rejectAction('stale-turn', true); return; }
                if (!Number.isInteger(data.playerIdx) || data.playerIdx !== currentPlayerIdx) { rejectAction('not-turn', true); return; }
                const actor = players[data.playerIdx];
                if (!actor || actor.isOut || (conn && (!peerConns.includes(conn) || actor.peerId !== conn.peer || !conn.lobbyReady))) { rejectAction('unauthorized', false); return; }
                if (starterPending) {
                    if (currentPlayerIdx !== roundStartPlayerIdx || !['START_KEEP','START_SWAP'].includes(data.action)) { rejectAction('starter-pending', true); return; }
                    turnId++;
                    resolveStarterChoice(data.action === 'START_SWAP');
                    return;
                }
                if (!['SWAP_ONE','SWAP_ALL','SWAP_789','PASS','KNOCK','DRAW_HAND_789','KEEP_HAND_789'].includes(data.action)) { rejectAction('invalid-action', false); return; }
                const decisionAction = ['DRAW_HAND_789','KEEP_HAND_789'].includes(data.action);
                if (hand789Decision !== null && !decisionAction) { rejectAction('hand-789-pending', true); return; }
                if (decisionAction && (!hand789Decision || !hasHand789(actor.hand) || actor.hand789Declined)) { rejectAction('hand-789-invalid', true); return; }
                if (data.action === 'SWAP_ONE' && (!validCardIndex(data.handIdx) || !validCardIndex(data.centerIdx) || !actor.hand[data.handIdx] || !centerCards[data.centerIdx])) { rejectAction('invalid-card', true); return; }
                if (data.action === 'SWAP_789' && !checkCenterHas789()) { rejectAction('no-789', true); return; }
                if (data.action === 'KNOCK' && knockerIdx === null && (playerTurnCounts[data.playerIdx] || 0) < 1) { rejectAction('first-turn-knock', false); return; }
                if (data.action === 'KNOCK' && knockerIdx !== null) data = {...data, action:'PASS'};
                saveSwimUndoSnap();
                turnId++;
                if (decisionAction) { resolveHand789Decision(data.action === 'DRAW_HAND_789'); return; }
            }

            if (data.type === 'PING') {
                if (conn) netSend(conn, { type: 'PONG' });
                return;
            }

            if (data.type === 'DISCOVERY_ACK') {
                if(conn && data.protocol===ONLINE_PROTOCOL && !peerConns.includes(conn))networkLater(()=>{try{conn.close();}catch(_){}},250);
                return;
            }
            if (data.type === 'DISCOVERY_QUERY') {
                if(data.protocol!==ONLINE_PROTOCOL){netLog('discovery.protocol-mismatch',{protocol:Number.isInteger(data.protocol)?data.protocol:-1});if(conn)netSend(conn,{type:'DISCOVERY_PROTOCOL_MISMATCH',protocol:ONLINE_PROTOCOL});return;}
                if (conn) {
                    netSend(conn, {
                        type: 'DISCOVERY_RESPONSE', protocol:ONLINE_PROTOCOL,
                        roomName: `Raum${roomNumber(currentRoomCode)}`,
                        hostName: players[0]?.name || "Host",
                        playerCount: players.length,
                        started: gameStarted
                    });
                    networkLater(()=>{if(!peerConns.includes(conn)){try{conn.close();}catch(_){}}},5000);
                }
                return;
            }

            if (data.type === 'PLAYER_ACTION') {
                if (data.playerIdx !== currentPlayerIdx) return;
                const actionActor = players[data.playerIdx];
                if (!actionActor || actionActor.isOut) return;
                if (conn && actionActor.peerId !== conn.peer) return; // nur der eigene Spieler darf seine Züge senden
                const actName = typeof data.action === 'string' && /^[A-Z0-9_]{1,24}$/.test(data.action) ? data.action : 'unknown';

                try {
                    if (data.action === 'SWAP_ONE') {
                        const temp = actionActor.hand[data.handIdx];
                        actionActor.hand[data.handIdx] = centerCards[data.centerIdx];
                        centerCards[data.centerIdx] = temp;
                        lastSwappedCenterIdx = data.centerIdx;
                        isNewCenterCards = false;
                        consecutivePasses = 0;
                        setSwimLastAction(`${actionActor.name}: 1 Karte getauscht`);
                        advanceTurn(true);
                    } else if (data.action === 'SWAP_ALL') {
                        const temp = [...actionActor.hand];
                        actionActor.hand = [...centerCards];
                        centerCards = temp;
                        lastSwappedCenterIdx = null;
                        isNewCenterCards = false;
                        consecutivePasses = 0;
                        setSwimLastAction(`${actionActor.name}: 3 Karten getauscht`);
                        advanceTurn(true);
                    } else if (data.action === 'SWAP_789') {
                        replaceCenterCards();
                        lastSwappedCenterIdx = null;
                        isNewCenterCards = true;
                        consecutivePasses = 0;
                        setSwimLastAction(`${actionActor.name}: 7–8–9 neu gezogen`);
                        netLog('swim.swap-789', { role: conn ? 'host-rx' : 'host-local', room: currentRoomCode, action: 'SWAP_789' });
                        if (isHost) broadcastGameState(); // 7-8-9 neu: derselbe Spieler bleibt am Zug
                    } else if (data.action === 'PASS') {
                        lastSwappedCenterIdx = null;
                        setSwimLastAction(`${actionActor.name}: geschoben`);
                        consecutivePasses++;
                        if (consecutivePasses >= activePlayersCount()) {
                            consecutivePasses = 0;
                            replaceCenterCards();
                            isNewCenterCards = true;
                        } else {
                            isNewCenterCards = false;
                        }
                        advanceTurn();
                    } else if (data.action === 'KNOCK') {
                        lastSwappedCenterIdx = null;
                        isNewCenterCards = false;
                        if (knockerIdx === null) {
                            knockerIdx = data.playerIdx;
                            setSwimLastAction(`${actionActor.name}: geklopft!`);
                            playKnock();
                            advanceTurn();
                        }
                    }
                } catch (err) {
                    netLog('swim.action-error', { role: conn ? 'host-rx' : 'host-local', room: currentRoomCode, action: actName, reason: 'exception' });
                    console.error('Schwimmen PLAYER_ACTION failed:', err);
                    if (conn && conn.open) {
                        const viewer = players.findIndex(pl => pl.peerId === conn.peer);
                        if (viewer >= 0 && gamePhase === 'playing') {
                            netSend(conn, { type: 'GAME_STATE_UPDATE', state: swimViewerGameState(viewer) });
                        }
                        if (viewer >= 0) netSend(conn, { type: 'ACTION_REJECTED', reason: 'action-error' });
                    } else {
                        showSwimTransientHint(swimReasonHint('action-error'));
                    }
                }
            }
        }

        function broadcastLobbyState() {
            saveNetSession();
            updateLobbyUI();
            peerConns.forEach(c => {
                if (c.open) {
                    const idx = players.findIndex(p => p.peerId === c.peer);
                    if (idx >= 0) netSend(c, {type:'LOBBY_UPDATE',idx,players:publicPlayers(-1),roomName:customRoomName});
                }
            });
        }

        function showLobbyBox() {
            ['inet-join-code-box','inet-lobby-mode-selection','inet-host-room-config-box','inet-copy-config'].forEach(id=>document.getElementById(id).classList.add('hidden'));
            document.getElementById('inet-lobby-wait-box').classList.remove('hidden');
            document.getElementById('inet-display-room-code').innerText=roomPin;
            document.getElementById('inet-display-room-title').innerText=`Raum${roomNumber(currentRoomCode)} • ZUGANGSCODE:`;
            setInternetStatus('');
            document.getElementById('inet-btn-start-online-game').classList.toggle('hidden',!isHost);
            document.getElementById('inet-client-wait-text').classList.toggle('hidden',isHost);
        }

        function updateLobbyUI() {
            const pre = 'inet-';
            document.getElementById(pre + 'connected-count').innerText = `${players.length}/${maxPlayers}`;
            const list = document.getElementById(pre + 'lobby-players-list');
            list.innerHTML = '';
            players.forEach((p, idx) => {
                list.innerHTML += `
                    <div class="p-2 bg-emerald-950 border border-emerald-800 rounded-lg flex justify-between items-center text-xs">
                        <span class="font-bold text-white flex items-center gap-1.5">
                            <span class="swim-swatch" style="background:${swimPlayerColor(idx)}"></span> ${swimColoredName(p.name, idx)}
                        </span>
                        <span class="text-amber-400 font-extrabold">${idx === 0 ? '👑 Host' : (p.ready===false?'Wiederverbindung …':'Bereit')}</span>
                    </div>
                `;
            });
            const startBtn = document.getElementById(pre + 'btn-start-online-game');
            const canStart=!netBlocked()&&players.length>=2&&players.every(p=>p.ready!==false)&&(!isHost||players.slice(1).every(p=>peerConns.some(c=>c.peer===p.peerId&&c.open&&c.lobbyReady)));
            startBtn.disabled = !canStart;
            startBtn.classList.toggle('opacity-40', !canStart);
        }

        function handleClientData(data) {
            if (!validMessage(data) || !validClientMessage(data)) return;
            if (data.type === 'PING') { if (peerConns[0]?.open) guestSend({type:'PONG'}); return; }
            if (data.type === 'PONG') return;
            if(data.type==='REMATCH_START'){
                if(mode!=='online'||isHost||data.id===lastRematchId)return;
                lastRematchId=data.id;clearEndOverlays();gamePhase='lobby';gameStarted=true;
                lastRoundPayload=null;lastWinnerName='';showScreen('screen-game');return;
            }

            if (data.type === 'PLAYER_LEFT_NOTICE') {
                if(data.msg && !leftNotices.includes(data.msg))leftNotices.push(data.msg);
                syncRematchButton();
                return;
            }
            if (data.type === 'GAME_ABORTED') { resetGameToSetup(); showNotice('Partie beendet', 'Ein Mitspieler hat die Verbindung verloren. Bitte eine neue Lobby erstellen.'); return; }


            if (data.type === 'ASSIGN_PLAYER_IDX') {
                myPlayerIdx = data.idx;
                players = data.players;
                customRoomName = data.roomName || '';
                showLobbyBox();
                updateLobbyUI();
                if(peerConns[0]?.open)guestSend({type:'LOBBY_ACK',playerId:players[myPlayerIdx].id});
            } else if (data.type === 'LOBBY_UPDATE') {
                if(netActive() && gamePhase!=='lobby')return;
                players = data.players;
                if(netActive() && Number.isInteger(data.idx) && data.idx>=0 && data.idx<players.length)myPlayerIdx=data.idx;
                if (data.roomName) customRoomName = data.roomName;
                if(netActive() && gamePhase!=='lobby')return;
                updateLobbyUI();
            } else if (data.type === 'GAME_STATE_UPDATE') {
                applyReceivedGameState(data.state);
            } else if (data.type === 'ROUND_END_EVENT') {
                applyReceivedRoundEnd(data);
            } else if (data.type === 'GAME_OVER_EVENT') {
                if(validStats(data.matchHistory))matchHistory=JSON.parse(JSON.stringify(data.matchHistory));
                if(typeof data.gameKey==='string' && data.gameKey.length<=140)lastGameKey=data.gameKey;
                showWinnerModal(data.winnerName);
            } else if (data.type === 'NEXT_ROUND_START') {
                document.getElementById('modal-round-end').classList.add('hidden');
            } else if (data.type === 'ACTION_REJECTED') {
                netLog('swim.action-rejected-rx', { role: 'guest', room: currentRoomCode, reason: data.reason });
                showSwimTransientHint(swimReasonHint(data.reason));
            } else if (data.type === 'ERROR') {
                const wSec=Math.max(1,Number(data.retryAfterSec)||15);
                const errMsg=data.reason==='pin-locked'?swimL('Zu viele falsche Zugangscodes. Bitte '+wSec+' Sek. warten.','Too many wrong access codes. Please wait '+wSec+'s.','To vele verkehrte Togangscodes. Bitte '+wSec+' Sek. töven.'):(data.reason==='pin'?swimL('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.'):data.msg);
                showNotice(swimL('Fehler','Error','Fehler'), errMsg);
                if (!isHost) teardownNetwork(); // abgelehnt: Verbindung beenden, Raumliste bleibt offen
            }
        }

        

        function startOnlineGame() {
            if(netBlocked())return;
            if(!isHost||gamePhase!=='lobby'||players.length<2||players.some(p=>p.ready===false)||!players.slice(1).every(p=>peerConns.some(c=>c.peer===p.peerId&&c.open&&c.lobbyReady)))return;
            gameStarted = true;
            roundNumber = 1;
            currentPlayerIdx = 0;
            initRound();
        }

        function broadcastGameState() {
            if (!isHost) return;
            saveNetSession();
            const state = {players, starterPending, playerTurnCounts, centerCards, currentPlayerIdx, knockerIdx,
                consecutivePasses, roundNumber,roundStartPlayerIdx, lastSwappedCenterIdx, isNewCenterCards,
                gamePhase, roundId, turnId, hand789Decision, lastActionText};
            peerConns.forEach(c => {
                if (!c.open) return;
                const viewer = players.findIndex(p => p.peerId === c.peer);
                if (viewer < 0) return;
                netSend(c, {type:'GAME_STATE_UPDATE', state:{...state, centerCards:starterPending ? [] : centerCards, players:publicPlayers(viewer), hand789Decision:viewer === currentPlayerIdx ? hand789Decision : null}});
            });
            applyReceivedGameState(state);
        }

        function applyReceivedGameState(state) {
            if (!validState(state)) return;
            gamePhase = state.gamePhase; roundId = state.roundId; turnId = state.turnId;
            hand789Decision = state.hand789Decision;
            starterPending = state.starterPending;
            players = state.players;
            playerTurnCounts = state.playerTurnCounts.slice();
            roundStartPlayerIdx = state.roundStartPlayerIdx;
            centerCards = state.centerCards;
            currentPlayerIdx = state.currentPlayerIdx;
            const prevKnocker = knockerIdx;
            knockerIdx = state.knockerIdx;
            if (prevKnocker === null && knockerIdx !== null) playKnock();
            consecutivePasses = state.consecutivePasses;
            roundNumber = state.roundNumber;
            lastSwappedCenterIdx = state.lastSwappedCenterIdx;
            isNewCenterCards = state.isNewCenterCards;
            lastActionText = typeof state.lastActionText === 'string' ? state.lastActionText.slice(0, 120) : '';

            showScreen('screen-game');
            updateNetworkStatus('online');

            syncRoundStatusUI();

            resetSelections();
            renderBoard();

            if (isNewCenterCards) {
                triggerNewCenterAnimation();
            }
        }

        function createDeck() {
            const d = [];
            SUITS.forEach(s => {
                RANKS.forEach(r => {
                    d.push({ suit: s.id, symbol: s.symbol, colorClass: s.colorClass, rank: r.name, value: r.value, rankOrder: r.rankOrder });
                });
            });
            for (let i = d.length - 1; i > 0; i--) {
                const j = secureRandomInt(i + 1);
                [d[i], d[j]] = [d[j], d[i]];
            }
            return d;
        }

        let starterPreviewPending = false;

        function initRound() {clearTimeout(swimAITimer);swimAITimer=null;swimAIPublic=[];swimResetAIMem();document.getElementById('swim-ai-events')?.replaceChildren();
            starterPreviewPending = false;
            starterPending = true;
            hand789Decision = null;
            hideHand789Dialog();
            players.forEach(p => p.hand789Declined = false);
            playerTurnCounts = players.map(() => 0); // v4.5.4: nobody may knock before completing their first turn.
            gamePhase = 'playing';
            roundId = newRoundId();
            turnId = 0;
            discardPile = [];
            deck = createDeck();
            players.forEach(p => { if (p.isOut) p.hand = []; });
            knockerIdx = null;
            lastActionText = '';
            swimUndoSnap = null;
            syncRoundStatusUI();
            consecutivePasses = 0;
            lastSwappedCenterIdx = null;
            isNewCenterCards = false;
            hasMovedLocal = false;

            // v4.5.4: rotate the starting player for every new round.
            if (roundNumber > 1) {
                currentPlayerIdx = (roundStartPlayerIdx + 1) % players.length;
                while (players[currentPlayerIdx].isOut) {
                    currentPlayerIdx = (currentPlayerIdx + 1) % players.length;
                }
            }
            roundStartPlayerIdx = currentPlayerIdx;

            players.forEach(p => {
                if (!p.isOut) {
                    p.hand = [deck.pop(), deck.pop(), deck.pop()];
                }
            });
            centerCards = [deck.pop(), deck.pop(), deck.pop()];

            while (players[currentPlayerIdx].isOut) {
                currentPlayerIdx = (currentPlayerIdx + 1) % players.length;
            }

            if (mode === 'local') {
                showPassScreen();
            } else if (isHost) {
                broadcastGameState();
            }
        }


        function chooseStarter(swap) {
            if (!starterPending || gamePhase !== 'playing' || netBlocked() || currentPlayerIdx !== roundStartPlayerIdx || (mode==='online' && currentPlayerIdx!==myPlayerIdx)) return;
            if (mode==='local') { turnId++;resolveStarterChoice(swap); }
            else {
                const data={type:'PLAYER_ACTION',action:swap?'START_SWAP':'START_KEEP',playerIdx:myPlayerIdx,roundId,turnId};
                if(isHost)handleHostReceivedData(data,null);else if(peerConns[0]?.open)guestSend(data);
            }
        }
        function resolveStarterChoice(swap) {
            if(!starterPending || currentPlayerIdx!==roundStartPlayerIdx || centerCards.length!==3)return;
            if(swap) { [players[currentPlayerIdx].hand,centerCards]=[centerCards,players[currentPlayerIdx].hand]; swimMemOnSwapAll(currentPlayerIdx, players[currentPlayerIdx].hand); }
            starterPending=false;resetSelections();
            document.getElementById('starter-choice').classList.add('hidden');
            playerTurnCounts[currentPlayerIdx] = (playerTurnCounts[currentPlayerIdx] || 0) + 1;
            const winner=checkInstant31Or33();
            if(winner!==null){endRoundImmediate(winner);return;}
            starterPreviewPending = mode==='local' && swap && !swimIsSoloVsAI();
            advanceTurn(false, false);
            if(mode==='local' && hasMovedLocal && !starterPreviewPending && gamePhase==='playing') finishLocalTurnAndPass();
        }
        function renderStarterUI() {
            const mine=(mode==='local'&&!swimIsAITurn())||currentPlayerIdx===myPlayerIdx;
            const playing=gamePhase==='playing';
            const active=playing&&mine&&!(mode==='local'&&hasMovedLocal)&&!netBlocked();
            document.getElementById('own-player-field').classList.toggle('own-turn-active',active);
            const badge=document.getElementById('own-turn-label');badge.classList.toggle('hidden',!active);badge.textContent=starterPending?'DEINE GEBERENTSCHEIDUNG':'DU BIST AM ZUG';
            const show=starterPending&&playing&&mine;
            document.getElementById('screen-game').classList.toggle('starter-layout',starterPending&&playing);
            document.getElementById('starter-choice').classList.toggle('hidden',!show);
            ['starter-keep','starter-swap'].forEach(id=>document.getElementById(id).disabled=netBlocked());
            if(starterPreviewPending && mode==='local' && playing && hasMovedLocal) {
                document.getElementById('turn-player-text').textContent='DEIN ZUG IST BEENDET · NEUE KARTEN ANSEHEN';
                document.getElementById('btn-smart-swap-text').textContent='KARTEN GESEHEN & WEITERGEBEN';
                document.getElementById('btn-smart-swap').classList.remove('animate-bounce');
                document.getElementById('instruction-text').textContent='Sieh dir deine neuen Karten an. Bestätige danach die Übergabe.';
                document.getElementById('btn-789-new').classList.add('hidden');
            }
            if(starterPending&&playing){
                document.getElementById('turn-player-text').textContent=mine?'DU ENTSCHEIDEST: BEHALTEN ODER BLIND TAUSCHEN':players[currentPlayerIdx].name+' entscheidet über die Starthand …';
                document.getElementById('btn-789-new').classList.add('hidden');
            }
        }

        function activePlayersCount() {
            return players.filter(p => !p.isOut).length;
        }

        function calculateScore(hand) {
            if (!hand || hand.length !== 3) return 0;
            
            const aceCount = hand.filter(c => c.rank === 'A').length;
            if (aceCount === 3) return 33;

            if (hand[0].rank === hand[1].rank && hand[1].rank === hand[2].rank) return 30.5;

            const suitSums = { H: 0, D: 0, C: 0, S: 0 };
            hand.forEach(c => suitSums[c.suit] += c.value);
            return Math.max(suitSums.H, suitSums.D, suitSums.C, suitSums.S);
        }

        function getTripleRankOrder(hand) {
            if (!hand || hand.length !== 3) return 0;
            if (hand[0].rank === hand[1].rank && hand[1].rank === hand[2].rank) {
                return hand[0].rankOrder || 0;
            }
            return 0;
        }

        function checkCenterHas789() {
            if (!centerCards || centerCards.length !== 3) return false;
            const ranks = centerCards.map(c => c.rank);
            return ranks.includes('7') && ranks.includes('8') && ranks.includes('9');
        }

        function checkInstant31Or33() {
            let winner = null, best = 30;
            for (let offset = 0; offset < players.length; offset++) {
                const i = (roundStartPlayerIdx + offset) % players.length;
                const p = players[i];
                const sc = (!p || p.isOut) ? 0 : calculateScore(p.hand);
                if (sc >= 31 && sc > best) { best = sc; winner = i; }
            }
            return winner;
        }

        function showPassScreen() {
 if(swimIsAITurn()){document.getElementById('screen-pass').classList.add('hidden');renderBoard();return;}
 if(swimIsSoloVsAI()){revealHand();return;}

            cancelCardSwipe();
            hideHand789Dialog();
            const passEl = document.getElementById('pass-player-name');
            passEl.innerHTML = swimColoredName(players[currentPlayerIdx].name, currentPlayerIdx);
            const passCard = document.querySelector('#screen-pass > div');
            if (passCard) passCard.style.borderColor = swimPlayerColor(currentPlayerIdx);
            document.getElementById('screen-pass').classList.remove('hidden');
        }

        function revealHand() {if(swimIsAITurn())return;swimAIObserver=currentPlayerIdx;
            document.getElementById('screen-pass').classList.add('hidden');
            resetSelections();
            renderBoard();
            if (isNewCenterCards) {
                triggerNewCenterAnimation();
            }
        }

        let newCenterNoticeTimer=null;
        function triggerNewCenterAnimation() {
            const banner = document.getElementById('new-center-banner');
            clearTimeout(newCenterNoticeTimer);
            banner.classList.remove('hidden');
            newCenterNoticeTimer=setTimeout(() => {
                banner.classList.add('hidden');
                newCenterNoticeTimer=null;
            }, 3500);
        }

        function advanceTurn(allowHandOffer = false, countCompletedTurn = true) {
            const actor = players[currentPlayerIdx];
            if (countCompletedTurn) playerTurnCounts[currentPlayerIdx]++; // v4.5.4: completed turn counter.
            if (!hasHand789(actor.hand)) actor.hand789Declined = false;
            if (allowHandOffer && prepareHand789Decision('after')) {
                if (mode === 'local') { hasMovedLocal = true; renderBoard(); }
                else if (isHost) broadcastGameState();
                return;
            }

            if (calculateScore(players[currentPlayerIdx].hand) >= 31) {
                endRoundImmediate(currentPlayerIdx);
                return;
            }

            if (mode === 'local') {
                if (swimIsSoloVsAI() && !swimIsAITurn()) {
                    starterPreviewPending = false;
                    hasMovedLocal = false;
                    swimAIObserver = currentPlayerIdx;
                    turnId++;
                    let nextIdx = (currentPlayerIdx + 1) % players.length;
                    while (players[nextIdx].isOut) {
                        nextIdx = (nextIdx + 1) % players.length;
                    }
                    if (knockerIdx !== null && nextIdx === knockerIdx) {
                        endRound();
                        return;
                    }
                    currentPlayerIdx = nextIdx;
                    prepareHand789Decision('before');
                    renderBoard();
                    return;
                }
                hasMovedLocal = true;
                renderBoard();
            } else {
                let nextIdx = (currentPlayerIdx + 1) % players.length;
                while (players[nextIdx].isOut) {
                    nextIdx = (nextIdx + 1) % players.length;
                }

                if (knockerIdx !== null && nextIdx === knockerIdx) {
                    endRound();
                    return;
                }

                currentPlayerIdx = nextIdx;
                prepareHand789Decision('before');
                if (isHost) broadcastGameState();
            }
        }

        function finishLocalTurnAndPass() {
            if (starterPending) return;
            if (gamePhase !== 'playing' || !hasMovedLocal || hand789Decision !== null) return;
            starterPreviewPending = false;
            turnId++;
            hasMovedLocal = false;
            let nextIdx = (currentPlayerIdx + 1) % players.length;
            while (players[nextIdx].isOut) {
                nextIdx = (nextIdx + 1) % players.length;
            }

            if (knockerIdx !== null && nextIdx === knockerIdx) {
                endRound();
                return;
            }

            currentPlayerIdx = nextIdx;
            prepareHand789Decision('before');
            showPassScreen();
        }

        function actionSwap789() {
            if (starterPending) return;
            if (netBlocked()) { showSwimTransientHint(swimReasonHint('paused')); return; }
            if (!checkCenterHas789()) return;
            if (gamePhase !== 'playing' || hand789Decision !== null || (mode === 'local' && hasMovedLocal)) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;

            if (mode === 'local') {
                turnId++;
                saveSwimUndoSnap();
                replaceCenterCards();
                lastSwappedCenterIdx = null;
                isNewCenterCards = true;
                consecutivePasses = 0;
                setSwimLastAction(`${players[currentPlayerIdx].name}: 7–8–9 neu gezogen`);
                resetSelections();
                renderBoard(); // derselbe Spieler bleibt am Zug
                triggerNewCenterAnimation();
            } else {
                if (isHost) {
                    handleHostReceivedData({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'SWAP_789', playerIdx: myPlayerIdx }, null);
                } else {
                    guestSend({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'SWAP_789', playerIdx: myPlayerIdx });
                }
            }
        }

        function handleSmartSwapClick() {
            if (starterPending) return;
            if(netBlocked())return;
            if (hand789Decision !== null) return;
            if (mode === 'local' && hasMovedLocal) {
                finishLocalTurnAndPass();
                return;
            }

            if (selectedHandIdx !== null && selectedCenterIdx !== null) {
                actionSwapOne();
            } else {
                document.getElementById('modal-confirm-swap').classList.remove('hidden');
            }
        }

        function closeConfirmModal() {
            document.getElementById('modal-confirm-swap').classList.add('hidden');
        }

        function confirmSwapAllAction() {
            if (starterPending) return;
            closeConfirmModal();
            actionSwapAll();
        }

        function actionSwapOne() {
            if (starterPending) return;
            if(netBlocked())return;
            if (gamePhase !== 'playing' || hand789Decision !== null || (mode === 'local' && hasMovedLocal)) return;
            if (selectedHandIdx === null || selectedCenterIdx === null) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;

            if (mode === 'local') {
                saveSwimUndoSnap();
                const p = players[currentPlayerIdx];
                const temp = p.hand[selectedHandIdx];
                const takenCard = centerCards[selectedCenterIdx];
                p.hand[selectedHandIdx] = takenCard;
                centerCards[selectedCenterIdx] = temp;
                swimMemOnSwapOne(currentPlayerIdx, takenCard, temp);
                lastSwappedCenterIdx = selectedCenterIdx;
                isNewCenterCards = false;
                consecutivePasses = 0;
                setSwimLastAction(`${p.name}: 1 Karte getauscht`);
                resetSelections();
                advanceTurn(true);
            } else {
                if (isHost) {
                    handleHostReceivedData({
                        type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId,
                        action: 'SWAP_ONE',
                        playerIdx: myPlayerIdx,
                        handIdx: selectedHandIdx,
                        centerIdx: selectedCenterIdx
                    }, null);
                } else {
                    guestSend({
                        type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId,
                        action: 'SWAP_ONE',
                        playerIdx: myPlayerIdx,
                        handIdx: selectedHandIdx,
                        centerIdx: selectedCenterIdx
                    });
                }
            }
        }

        function actionSwapAll() {
            if (starterPending) return;
            if(netBlocked())return;
            if (gamePhase !== 'playing' || hand789Decision !== null || (mode === 'local' && hasMovedLocal)) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;

            if (mode === 'local') {
                saveSwimUndoSnap();
                const p = players[currentPlayerIdx];
                const temp = [...p.hand];
                p.hand = [...centerCards];
                centerCards = temp;
                swimMemOnSwapAll(currentPlayerIdx, p.hand);
                lastSwappedCenterIdx = null;
                isNewCenterCards = false;
                consecutivePasses = 0;
                setSwimLastAction(`${p.name}: 3 Karten getauscht`);
                resetSelections();
                advanceTurn(true);
            } else {
                if (isHost) {
                    handleHostReceivedData({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'SWAP_ALL', playerIdx: myPlayerIdx }, null);
                } else {
                    guestSend({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'SWAP_ALL', playerIdx: myPlayerIdx });
                }
            }
        }

        function actionPass() {
            if (starterPending) return;
            if(netBlocked())return;
            if (gamePhase !== 'playing' || hand789Decision !== null || (mode === 'local' && hasMovedLocal)) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;

            if (mode === 'local') {
                saveSwimUndoSnap();
                swimMemOnPass(currentPlayerIdx);
                lastSwappedCenterIdx = null;
                setSwimLastAction(`${players[currentPlayerIdx].name}: geschoben`);
                consecutivePasses++;
                if (consecutivePasses >= activePlayersCount()) {
                    consecutivePasses = 0;
                    replaceCenterCards();
                    isNewCenterCards = true;
                } else {
                    isNewCenterCards = false;
                }
                resetSelections();
                advanceTurn();
            } else {
                if (isHost) {
                    handleHostReceivedData({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'PASS', playerIdx: myPlayerIdx }, null);
                } else {
                    guestSend({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'PASS', playerIdx: myPlayerIdx });
                }
            }
        }

        function actionKnock() {
            if (starterPending) return;
            if (gamePhase !== 'playing' || hand789Decision !== null || (mode === 'local' && hasMovedLocal)) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;
            if (netBlocked()) return;
            if (knockerIdx !== null) { actionPass(); return; }
            if ((playerTurnCounts[currentPlayerIdx] || 0) < 1) {
                showFirstTurnKnockInfo();
                return;
            }

            if (mode === 'local') {
                lastSwappedCenterIdx = null;
                isNewCenterCards = false;
                if (knockerIdx === null) {
                    saveSwimUndoSnap();
                    knockerIdx = currentPlayerIdx;
                    setSwimLastAction(`${players[currentPlayerIdx].name}: geklopft!`);
                    document.getElementById('knocker-badge').classList.remove('hidden');
                    playKnock();
                    resetSelections();
                    advanceTurn();
                } else {
                    // Wenn bereits geklopft wurde, zählt Klopfen für Nachfolgende wie Schieben
                    actionPass();
                }
            } else {
                if (isHost) {
                    handleHostReceivedData({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'KNOCK', playerIdx: myPlayerIdx }, null);
                } else {
                    guestSend({ type: 'PLAYER_ACTION', roundId: roundId, turnId: turnId, action: 'KNOCK', playerIdx: myPlayerIdx });
                }
            }
        }

        /* ===== SOUND (optional, wird im Browser erzeugt) ===== */
        let soundOn = true;
        try { soundOn = localStorage.getItem('schwimmen_sound') !== 'off'; } catch (e) {}
        let audioCtx = null;

        function getAudio() {
            try {
                if (!audioCtx) {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    if (!AC) return null;
                    audioCtx = new AC();
                }
                if (audioCtx.state === 'suspended') audioCtx.resume();
                return audioCtx;
            } catch (e) { return null; }
        }

        document.addEventListener('pointerdown', () => { if (soundOn) getAudio(); }, { passive: true });

        function updateSoundButtons() {
            document.querySelectorAll('.sound-btn').forEach(b => {
                const use = b.querySelector('use');
                if (use) use.setAttribute('href', soundOn ? '#fa-volume-high' : '#fa-volume-xmark');
                b.title = soundOn ? 'Ton ist an' : 'Ton ist aus';
                b.classList.toggle('opacity-60', !soundOn);
            });
        }

        function toggleSound() {
            soundOn = !soundOn;
            if(!soundOn)stopWinnerCelebration();
            try { localStorage.setItem('schwimmen_sound', soundOn ? 'on' : 'off'); } catch (e) {}
            updateSoundButtons();
            if (soundOn) playKnock(); // Hörprobe
        }

        function playKnock() {
            if (!soundOn) return;
            const ctx = getAudio();
            if (!ctx) return;
            try {
                const t0 = ctx.currentTime + 0.02;
                [0, 0.17].forEach((off, i) => {
                    const t = t0 + off;
                    // dumpfer Klopfer
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(200 - i * 20, t);
                    osc.frequency.exponentialRampToValueAtTime(70, t + 0.09);
                    g.gain.setValueAtTime(0.0001, t);
                    g.gain.exponentialRampToValueAtTime(0.9, t + 0.004);
                    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
                    osc.connect(g);
                    g.connect(ctx.destination);
                    osc.start(t);
                    osc.stop(t + 0.16);
                    // kurzer Holz-Klick obendrauf
                    const len = Math.floor(ctx.sampleRate * 0.03);
                    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
                    const d = buf.getChannelData(0);
                    for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3);
                    const src = ctx.createBufferSource();
                    src.buffer = buf;
                    const f = ctx.createBiquadFilter();
                    f.type = 'lowpass';
                    f.frequency.value = 1800;
                    const g2 = ctx.createGain();
                    g2.gain.value = 0.5;
                    src.connect(f);
                    f.connect(g2);
                    g2.connect(ctx.destination);
                    src.start(t);
                });
            } catch (e) { /* Ton ist optional */ }
        }

        /* RENDERING BOARD UI */
        function renderBoardBase() {
            cancelCardSwipe();
            syncRoundStatusUI();
            const displayIdx = (mode === 'online') ? myPlayerIdx : (swimIsAITurn()?swimAIObserver:currentPlayerIdx);
            const displayPlayer = players[displayIdx];
            const turnPlayer = players[currentPlayerIdx];

            const turnBanner = document.getElementById('turn-banner');
            const turnText = document.getElementById('turn-player-text');
            const isMyTurn = (mode === 'local'&&!swimIsAITurn()) || (mode === 'online' && currentPlayerIdx === myPlayerIdx);

            if (isMyTurn) {
                turnBanner.className = "w-full py-1.5 px-3 rounded-xl bg-amber-500/30 border-2 border-amber-400 text-center shadow-lg animate-pulse";
                turnBanner.style.borderColor = swimPlayerColor(currentPlayerIdx);
                turnText.innerHTML = `<svg class="fa-ic text-amber-400"><use href="#fa-play"/></svg> DU BIST AN DER REIHE!`;
            } else {
                turnBanner.className = "w-full py-1.5 px-3 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-center shadow-md";
                turnBanner.style.borderColor = swimPlayerColor(currentPlayerIdx);
                turnText.innerHTML = `<svg class="fa-ic text-emerald-400"><use href="#fa-hourglass-half"/></svg> ${swimColoredName(turnPlayer.name, currentPlayerIdx)} ist am Zug...`;
            }

            const livesBar = document.getElementById('all-players-lives-bar');
            livesBar.innerHTML = players.map((p, idx) => {
                const badge = p.isOut
                    ? '<span class="text-[9px] text-red-400 font-bold">💀</span>'
                    : p.isSwimming
                        ? '<span class="text-xs text-cyan-400 animate-pulse font-extrabold">🏊</span>'
                        : `<span class="text-[9px] text-amber-300 font-bold">${Number.isFinite(Number(p.lives)) ? Math.max(0, Math.floor(Number(p.lives))) : 0} 🛟</span>`;
                return `<div class="px-2 py-0.5 rounded-md bg-emerald-950/80 border text-[10px] font-bold text-white flex items-center gap-1" style="border-color:${swimPlayerColor(idx)}">${swimColoredName(p.name, idx)} ${badge}</div>`;
            }).join('');

            const selfNameEl = document.getElementById('my-self-name');
            selfNameEl.innerHTML = (mode === 'online')
                ? `${swimColoredName(displayPlayer.name, displayIdx)} (Du)`
                : swimColoredName(displayPlayer.name, displayIdx);

            const livesDiv = document.getElementById('my-self-lives');
            const lifeIcons = [];
            for (let i = 0; i < 3; i++) {
                if (i < displayPlayer.lives) lifeIcons.push('<span class="text-sm">🛟</span>');
                else if (i === displayPlayer.lives && displayPlayer.isSwimming) lifeIcons.push('<span class="text-xl animate-pulse drop-shadow-[0_0_8px_#22d3ee]">🏊‍♂️</span>');
                else lifeIcons.push('<span class="opacity-25 text-sm">⚪</span>');
            }
            livesDiv.innerHTML = lifeIcons.join('');

            const sc = calculateScore(displayPlayer.hand);
            document.getElementById('curr-player-score').innerText = sc;
            document.getElementById('pass-indicator').innerText = `Geschoben: ${consecutivePasses}/${activePlayersCount()}`;

            const centerBox = document.getElementById('center-cards-container');
            centerBox.innerHTML = '';
            if (starterPending) {
                for (let i=0;i<3;i++) { const back=document.createElement('div');back.className='playing-card starter-card-back';back.setAttribute('role','img');back.setAttribute('aria-label','Verdeckte Karte');back.textContent='?';centerBox.appendChild(back); }
            } else centerCards.forEach((card, idx) => {
                centerBox.appendChild(buildCardNode(card, idx, 'center'));
            });

            const playerBox = document.getElementById('player-cards-container');
            playerBox.innerHTML = '';
            displayPlayer.hand.forEach((card, idx) => {
                playerBox.appendChild(buildCardNode(card, idx, 'player'));
            });

            const btn789 = document.getElementById('btn-789-new');
            if (!starterPending && checkCenterHas789() && isMyTurn && !hasMovedLocal && hand789Decision === null) {
                btn789.classList.remove('hidden');
            } else {
                btn789.classList.add('hidden');
            }

            const smartBtn = document.getElementById('btn-smart-swap');
            const smartText = document.getElementById('btn-smart-swap-text');
            const smartIcon = document.getElementById('btn-smart-swap-icon');
            const secondaryBtns = document.getElementById('secondary-action-buttons');
            const knockText = document.getElementById('btn-knock-text');
            
            if (knockerIdx !== null) {
                knockText.innerText = "Schieben (Geklopft)";
            } else {
                knockText.innerText = "Klopfen";
            }

            if (mode === 'local' && hasMovedLocal) {
                smartText.innerText = "ZUG BEENDEN & WEITERGEBEN";
                smartIcon.innerHTML = '<use href="#fa-arrow-right"/>';
                smartBtn.className = "w-full py-3.5 px-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm rounded-xl border border-amber-200 shadow-xl active:scale-95 transition flex items-center justify-center gap-2 animate-bounce";
                secondaryBtns.classList.add('hidden');
            } else {
                secondaryBtns.classList.remove('hidden');
                smartIcon.innerHTML = '<use href="#fa-right-left"/>';
                if (selectedHandIdx !== null && selectedCenterIdx !== null) {
                    smartText.innerText = "1 KARTE TAUSCHEN";
                    smartBtn.className = "w-full py-3 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl border border-amber-200 shadow-xl active:scale-95 transition flex items-center justify-center gap-2 animate-bounce";
                } else {
                    smartText.innerText = "3 KARTEN TAUSCHEN";
                    smartBtn.className = "w-full py-3 px-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-black text-sm rounded-xl border border-teal-300/40 shadow-lg active:scale-95 transition flex items-center justify-center gap-2";
                }
            }

            ['btn-smart-swap', 'btn-pass', 'btn-knock', 'btn-789-new'].forEach(id => {
                const btn = document.getElementById(id);
                const isDisabled = starterPending || netBlocked() || !isMyTurn || gamePhase !== 'playing' || hand789Decision !== null;
                btn.disabled = isDisabled;
                btn.classList.toggle('opacity-40', isDisabled);
            });
            renderHand789Dialog();
            renderStarterUI();
            if(netBlocked())['btn-hand-789-draw','btn-hand-789-keep'].forEach(id=>{document.getElementById(id).disabled=true;});
        }

        /* ===== BILDKARTEN: Bube, Dame, König mit Figuren, Ass mit Ring ===== */
        function buildCardNode(card,index,type) {
            const selected=!swimIsAITurn()&&((type==='player'&&selectedHandIdx===index)||(type==='center'&&selectedCenterIdx===index));
            const swapped=type==='center'&&lastSwappedCenterIdx===index;
            const centerNew=type==='center'&&isNewCenterCards;
            const names={K:'König',D:'Dame',B:'Bube',A:'Ass'},suits={H:'Herz',D:'Karo',C:'Kreuz',S:'Pik'};
            const el=document.createElement('button');el.type='button';
            el.setAttribute('aria-label',`${suits[card.suit]} ${names[card.rank]||card.rank}`);
            el.setAttribute('aria-pressed',String(selected));
            el.className=`playing-card ${card.colorClass} ${selected?'selected':''} ${swapped?'swap-highlight':''} ${centerNew?'center-new-highlight':''}`;
            el.dataset.cardType=type;el.dataset.cardIndex=String(index);
            el.style.touchAction=canSelectCardPair()?'none':'manipulation';
            el.innerHTML=cardSvg400(card);el.onclick=()=>handleCardClick(type,index);
            el.onpointerdown=event=>beginCardSwipe(event,el);
            el.ondragstart=event=>event.preventDefault();return el;
        }


        /* 4.5.4: optional pointer gesture selects a pair, never performs a swap. */
        let cardSwipe=null, swipeClickBlockUntil=0;
        function canSelectCardPair() {if(swimIsAITurn())return false;
            if(gamePhase!=='playing'||starterPending||hand789Decision!==null||netBlocked())return false;
            if(mode==='local'&&hasMovedLocal)return false;
            if(mode==='online'&&currentPlayerIdx!==myPlayerIdx)return false;
            if(!document.getElementById('screen-game')||document.getElementById('screen-game').classList.contains('hidden'))return false;
            if(!document.getElementById('screen-pass').classList.contains('hidden'))return false;
            return ![...document.querySelectorAll('[role="dialog"],[role="alertdialog"],#modal-confirm-swap,#modal-lives-overview')].some(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
        }
        function swipeCardAt(x,y) {
            const element=document.elementFromPoint(x,y);
            const card=element?.closest('button[data-card-type][data-card-index]');
            return card&&document.getElementById('screen-game').contains(card)?card:null;
        }
        function clearSwipeTarget() {
            document.querySelectorAll('.card-swipe-target').forEach(el=>el.classList.remove('card-swipe-target'));
        }
        function cancelCardSwipe() {
            const swipe=cardSwipe;cardSwipe=null;
            if(swipe){
                swipe.source.classList.remove('card-swipe-source');
                try{if(swipe.source.hasPointerCapture(swipe.id))swipe.source.releasePointerCapture(swipe.id);}catch(_){}
                if(swipe.moved)swipeClickBlockUntil=Date.now()+800;
            }
            clearSwipeTarget();document.getElementById('card-swipe-trail')?.remove();
        }
        function beginCardSwipe(event,source) {
            if(!event.isPrimary||event.button!==0||!canSelectCardPair()||cardSwipe)return;
            cardSwipe={id:event.pointerId,source,type:source.dataset.cardType,index:Number(source.dataset.cardIndex),
                x:event.clientX,y:event.clientY,moved:false,round:roundId,turn:turnId,player:currentPlayerIdx};
            try{source.setPointerCapture(event.pointerId);}catch(_){}
        }
        function drawCardSwipe(swipe,x,y) {
            let svg=document.getElementById('card-swipe-trail');
            if(!svg){
                const ns='http://www.w3.org/2000/svg';svg=document.createElementNS(ns,'svg');svg.id='card-swipe-trail';svg.setAttribute('aria-hidden','true');
                const line=document.createElementNS(ns,'line');line.setAttribute('stroke','#fbbf24');line.setAttribute('stroke-width','4');line.setAttribute('stroke-linecap','round');svg.appendChild(line);document.body.appendChild(svg);
            }
            const line=svg.firstElementChild;
            line.setAttribute('x1',swipe.x);line.setAttribute('y1',swipe.y);line.setAttribute('x2',x);line.setAttribute('y2',y);
        }
        document.addEventListener('pointerdown',event=>{
            swipeClickBlockUntil=0;
            if(cardSwipe&&event.pointerId!==cardSwipe.id)cancelCardSwipe();
        },true);
        document.addEventListener('pointermove',event=>{
            const swipe=cardSwipe;if(!swipe||event.pointerId!==swipe.id)return;
            if(!canSelectCardPair()||swipe.round!==roundId||swipe.turn!==turnId||swipe.player!==currentPlayerIdx){cancelCardSwipe();return;}
            if(!swipe.moved&&Math.hypot(event.clientX-swipe.x,event.clientY-swipe.y)<14)return;
            swipe.moved=true;event.preventDefault();swipe.source.classList.add('card-swipe-source');
            drawCardSwipe(swipe,event.clientX,event.clientY);clearSwipeTarget();
            const target=swipeCardAt(event.clientX,event.clientY);
            if(target&&target.dataset.cardType!==swipe.type)target.classList.add('card-swipe-target');
        },{capture:true,passive:false});
        document.addEventListener('pointerup',event=>{
            const swipe=cardSwipe;if(!swipe||event.pointerId!==swipe.id)return;
            // Short movement stays a normal click/tap.
            if(!swipe.moved){cancelCardSwipe();return;}
            const target=swipeCardAt(event.clientX,event.clientY);
            const valid=canSelectCardPair()&&swipe.round===roundId&&swipe.turn===turnId&&swipe.player===currentPlayerIdx&&target&&target.dataset.cardType!==swipe.type;
            cancelCardSwipe();event.preventDefault();
            if(!valid)return;
            const index=Number(target.dataset.cardIndex);
            if(!Number.isInteger(index)||index<0||index>2)return;
            selectedHandIdx=swipe.type==='player'?swipe.index:index;
            selectedCenterIdx=swipe.type==='center'?swipe.index:index;
            renderBoard();
        },{capture:true,passive:false});
        document.addEventListener('pointercancel',event=>{if(cardSwipe?.id===event.pointerId)cancelCardSwipe();},true);
        document.addEventListener('lostpointercapture',event=>{if(cardSwipe?.id===event.pointerId)cancelCardSwipe();},true);
        document.addEventListener('click',event=>{
            if(event.detail>0&&Date.now()<swipeClickBlockUntil){swipeClickBlockUntil=0;event.preventDefault();event.stopImmediatePropagation();}
        },true);
        window.addEventListener('blur',cancelCardSwipe);
        document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCardSwipe();});

        function handleCardClick(type, index) {if(swimIsAITurn())return;
            if (!canSelectCardPair()) return;
            if (starterPending) return;
            if (gamePhase !== 'playing' || hand789Decision !== null) return;
            if (mode === 'online' && currentPlayerIdx !== myPlayerIdx) return;
            if (mode === 'local' && hasMovedLocal) return;

            if (type === 'player') selectedHandIdx = (selectedHandIdx === index) ? null : index;
            else selectedCenterIdx = (selectedCenterIdx === index) ? null : index;

            renderBoard();
        }

        function resetSelections() {
            cancelCardSwipe();
            selectedHandIdx = null;
            selectedCenterIdx = null;
        }

        /* EVALUATION & ROUND END */
        function endRoundImmediate(winnerIdx) {
            const p = players[winnerIdx];
            const sc = calculateScore(p.hand);
            let reasonText = "";
            let isBlitz = (sc === 33);

            const whoLbl = p.isAI && !/\(KI(?:\s+(?:normal|stark))?\)$/i.test(p.name) ? `${p.name} (KI)` : p.name;
            if (isBlitz) {
                reasonText = `⚡ BLITZ! ${whoLbl} meldet 3 Asse (33 Punkte)! Alle anderen verlieren 1 Leben.`;
            } else {
                reasonText = `💥 KNACK! ${whoLbl} meldet 31 Punkte! Die Runde endet sofort.`;
            }
            setSwimLastAction(isBlitz ? `${whoLbl}: ⚡ Blitz (33)!` : `${whoLbl}: 💥 31!`);

            processResults(winnerIdx, isBlitz, reasonText);
        }

        function endRound() {
            processResults(null, false, "Die Runde ist beendet (nach Klopfen). Alle Punkte wurden verglichen.");
        }

        function processResults(instantWinnerIdx, isBlitz, reasonText) {
            if (gamePhase !== 'playing') return;
            gamePhase = 'roundEnded';clearTimeout(swimAITimer);swimAITimer=null;document.getElementById('screen-pass').classList.add('hidden');
            starterPreviewPending=false;
            starterPending = false;
            renderStarterUI();
            hand789Decision = null;
            hideHand789Dialog();
            swimUndoSnap = null;
            syncSwimUndoBtn();
            const activeRes = players.map((p, idx) => ({
                player: p,
                idx: idx,
                score: p.isOut ? -1 : calculateScore(p.hand),
                tripleRank: p.isOut ? 0 : getTripleRankOrder(p.hand)
            })).filter(r => !r.player.isOut);

            let losers = [];

            if (isBlitz) {
                activeRes.forEach(r => {
                    if (r.idx !== instantWinnerIdx) losers.push(r.player);
                });
            } else {
                let minScore = 999;
                activeRes.forEach(r => { if (r.score < minScore) minScore = r.score; });
                
                let lowestCandidates = activeRes.filter(r => r.score === minScore);
                
                if (minScore === 30.5 && lowestCandidates.length > 1) {
                    let minTripleRank = 999;
                    lowestCandidates.forEach(r => { if (r.tripleRank < minTripleRank) minTripleRank = r.tripleRank; });
                    lowestCandidates = lowestCandidates.filter(r => r.tripleRank === minTripleRank);
                }
                
                lowestCandidates.forEach(r => losers.push(r.player));
            }

            if (mode === 'local' || isHost) {
                losers.forEach(p => {
                    if (p.isSwimming) {
                        p.isOut = true;
                        p.isSwimming = false;
                    } else {
                        p.lives--;
                        if (p.lives === 0) p.isSwimming = true;
                    }
                });
            }

            const payload = {
                roundNumber: roundNumber, reasonText: reasonText,
                isBlitz: isBlitz,
                activeRes: activeRes,
                losersIndices: losers.map(p => p.id - 1),
                players: players
            };

            recordMatchRound(payload);lastRoundPayload=JSON.parse(JSON.stringify(payload));saveNetSession();
            if (mode === 'online' && isHost) {
                peerConns.forEach(c => {
                    if (c.open) {
                        const viewer = players.findIndex(p => p.peerId === c.peer);
                        const visible = publicPlayers(viewer, true);
                        netSend(c, {type:'ROUND_END_EVENT', payload:{...payload, players:visible, activeRes:payload.activeRes.map(r => ({...r, player:visible[r.idx]}))}});
                    }
                });
            }

            renderRoundEndModal(payload);
        }

        function applyReceivedRoundEnd(data) {
            gamePhase = 'roundEnded';
            hand789Decision = null;
            hideHand789Dialog();
            players = data.payload.players;
            recordMatchRound(data.payload);
            renderRoundEndModal(data.payload);
        }

        function renderRoundEndModal(payload) {
            document.getElementById('round-end-reason').innerText = payload.reasonText + (swimHumansOut() ? '\n\nAlle menschlichen Spieler sind ausgeschieden – die Partie endet jetzt.' : '');

            if (payload.isBlitz) {
                document.getElementById('round-end-icon').innerText = "⚡";
                document.getElementById('round-end-title').innerText = "BLITZ!";
            } else {
                document.getElementById('round-end-icon').innerText = "🏁";
                document.getElementById('round-end-title').innerText = "Runde Beendet!";
            }

            const list = document.getElementById('round-results-list');
            list.innerHTML = '';
            
            const sorted = [...payload.activeRes].sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return b.tripleRank - a.tripleRank;
            });

            sorted.forEach(r => {
                const isLoser = payload.losersIndices.includes(r.player.id - 1);
                const item = document.createElement('div');
                item.className = `p-2.5 rounded-xl border ${
                    isLoser ? 'bg-red-950/80 border-red-500/60' : 'bg-emerald-950/80 border-emerald-700/60'
                }`;

                let statusBadge = '';
                if (r.player.isOut) statusBadge = `<span class="text-[10px] text-red-400 font-bold uppercase">💀 Ausgeschieden</span>`;
                else if (r.player.isSwimming) statusBadge = `<span class="text-[10px] text-cyan-400 font-bold uppercase">🏊 Schwimmt</span>`;
                else statusBadge = `<span class="text-[10px] text-emerald-300">${Number.isFinite(Number(r.player.lives)) ? Math.max(0, Math.floor(Number(r.player.lives))) : 0} 🛟 übrig</span>`;

                item.innerHTML = `
                    <div class="round-result-top flex justify-between items-center gap-2"><div>
                        <div class="font-extrabold text-xs text-white flex items-center gap-1">
                            <span class="round-player-name">${swimColoredName(r.player.name, r.idx)}</span>
                            ${isLoser ? '<span class="text-[9px] bg-red-800 text-white px-1 rounded font-black">-1 Leben</span>' : ''}
                        </div>
                        <div>${statusBadge}</div>
                    </div>
                    <div class="text-right">
                        <span class="text-base font-black ${isLoser ? 'text-red-300' : 'text-amber-400'}">${Number.isFinite(Number(r.score)) ? Number(r.score) : 0}</span>
                        <span class="text-[9px] text-emerald-400 block font-bold">Pkt.</span>
                    </div></div>
                    ${roundHandMarkup(r.player.hand)}
                `;
                list.appendChild(item);
            });

            const participating=new Set(sorted.map(r=>r.player.id));
            payload.players.forEach((p, idx) => {
                if(participating.has(p.id))return;
                const row=document.createElement('div');row.className='round-inactive-352';
                row.innerHTML=swimColoredName(p.name, idx)+' · bereits ausgeschieden, keine Karten in dieser Runde';list.appendChild(row);
            });

            document.getElementById('modal-round-end').classList.remove('hidden');

            const nextBtn = document.getElementById('btn-next-round');
            if (mode === 'online' && !isHost) {
                nextBtn.disabled = true;
                nextBtn.innerText = "Warte auf Host...";
                nextBtn.classList.add('opacity-50');
            } else {
                nextBtn.disabled = netBlocked();
                nextBtn.innerText = swimHumansOut() ? "Partie beenden →" : "Nächste Runde →";
                nextBtn.classList.remove('opacity-50');
            }
        }

        function triggerNextRound() {
            if(netBlocked())return;
            if (gamePhase !== 'roundEnded' || (mode === 'online' && !isHost)) return;
            document.getElementById('modal-round-end').classList.add('hidden');
            const alive = players.filter(p => !p.isOut);

            if (alive.length <= 1 || swimHumansOut()) {
                const winnerName = alive.length===0?'Unentschieden':(swimHumansOut()&&alive.length>1?(window.gameLanguage==='en'?'AI opponents':window.gameLanguage==='pd'?'KI-Gegners':'KI-Gegner'):alive[0].name);
                
                if (mode === 'online' && isHost) {
                    lastGameKey = currentSwimGameKey();
                    peerConns.forEach(c => {
                        if (c.open) netSend(c, { type: 'GAME_OVER_EVENT', winnerName: winnerName, matchHistory, gameKey: lastGameKey });
                    });
                }
                showWinnerModal(winnerName);
            } else {
                if (mode === 'online') {
                    if (!isHost) return;
                    peerConns.forEach(c => {
                        if (c.open) netSend(c, { type: 'NEXT_ROUND_START' });
                    });
                }
                roundNumber++;
                initRound();
            }
        }


let winnerFrame=0,winnerNotes=[],winnerRun=0;
let winnerBannerTimer=0;
function stopWinnerCelebration(){
    cancelAnimationFrame(winnerFrame);winnerFrame=0;winnerRun++;
    if(winnerBannerTimer){clearTimeout(winnerBannerTimer);winnerBannerTimer=0;}
    const b=document.getElementById('global-winner-banner');
    if(b)b.hidden=true;
    for(const n of winnerNotes){try{n.osc.stop();n.osc.disconnect();n.gain.disconnect();}catch(_){}}
    winnerNotes=[];
    ['winner-confetti','global-winner-confetti'].forEach(id=>{
        const c=document.getElementById(id);
        if(c){const g=c.getContext('2d');if(g)g.clearRect(0,0,c.width,c.height);if(id==='global-winner-confetti')c.hidden=true;}
    });
}
function playWinnerMelody(){
    if(!soundOn||document.hidden)return;
    const ctx=getAudio();if(!ctx)return;
    const run=winnerRun;
    const schedule=()=>{
        if(run!==winnerRun||!soundOn||document.hidden)return;
        const t=ctx.currentTime+.04;
        const notes=[[0,523.25,.16],[.18,659.25,.16],[.36,783.99,.2],[.62,1046.5,.35],[1.05,880,.18],[1.28,987.77,.18],[1.52,1046.5,.85],[1.52,659.25,.85],[1.52,783.99,.85],[1.52,261.63,.95]];
        for(const [delay,freq,duration] of notes){
            const osc=ctx.createOscillator(),gain=ctx.createGain(),at=t+delay;
            osc.type='triangle';osc.frequency.value=freq;
            gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.065,at+.02);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
            osc.connect(gain);gain.connect(ctx.destination);osc.start(at);osc.stop(at+duration+.03);
            const entry={osc,gain};winnerNotes.push(entry);osc.onended=()=>{osc.disconnect();gain.disconnect();winnerNotes=winnerNotes.filter(n=>n!==entry);};
        }
    };
    if(ctx.state==='running')schedule();else ctx.resume().then(schedule).catch(()=>{});
}
function launchConfettiOnCanvas(canvas,isVisibleFn,symbols=['♦','★']){
    if(!canvas||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const g=canvas.getContext('2d');if(!g)return;
    let w=0,h=0,last=0,start=0;
    const colors=['#ffd76a','#fff1bd','#42d9a0','#f37088','#9bbaff'];
    const particles=Array.from({length:125},()=>({x:Math.random(),y:-Math.random()*1.6,v:70+Math.random()*105,drift:Math.random()*50-25,angle:Math.random()*6.28,spin:Math.random()*5-2.5,size:4+Math.random()*6,color:colors[Math.floor(Math.random()*colors.length)],sym:Math.random()<.16?symbols[Math.floor(Math.random()*symbols.length)]:''}));
    function frame(now){
        if(!isVisibleFn()||document.hidden){stopWinnerCelebration();return;}
        if(!start)start=now;
        const dt=last?Math.min((now-last)/1000,.05):0;last=now;
        const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
        if(w!==rect.width||h!==rect.height){w=rect.width;h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);}
        g.clearRect(0,0,w,h);
        for(const p of particles){
            p.y+=p.v*dt/Math.max(h,1);p.x+=p.drift*dt/Math.max(w,1);p.angle+=p.spin*dt;
            if(p.y>1.08&&now-start<6500){p.y=-.1;p.x=Math.random();}
            g.save();g.translate(p.x*w,p.y*h);g.rotate(p.angle);g.fillStyle=p.color;g.globalAlpha=Math.min(1,(10000-(now-start))/1500);
            if(p.sym){g.font='18px serif';g.fillText(p.sym,0,0);}else{g.scale(Math.cos(p.angle),1);g.fillRect(-p.size/2,-p.size/2,p.size,p.size*.6);}
            g.restore();
        }
        if(now-start<10000)winnerFrame=requestAnimationFrame(frame);else{g.clearRect(0,0,w,h);winnerFrame=0;if(canvas.id==='global-winner-confetti')canvas.hidden=true;}
    }
    winnerFrame=requestAnimationFrame(frame);
}
function startWinnerCelebration(){
    stopWinnerCelebration();
    if(document.hidden)return;
    playWinnerMelody();
    const modal=document.getElementById('modal-game-over');
    launchConfettiOnCanvas(document.getElementById('winner-confetti'),()=>!modal.classList.contains('hidden'),['♦','♠','♥','♣']);
}
window.PartygamesCelebration={
    celebrate(containerEl,symbols=['★','🏆'],opts={}){
        stopWinnerCelebration();
        if(document.hidden||!containerEl)return;
        playWinnerMelody();
        let canvas=document.getElementById('global-winner-confetti');
        if(!canvas){
            canvas=document.createElement('canvas');
            canvas.id='global-winner-confetti';
            canvas.setAttribute('aria-hidden','true');
            canvas.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:260';
            document.body.appendChild(canvas);
        }
        canvas.hidden=false;
        launchConfettiOnCanvas(canvas,()=>!containerEl.hidden&&document.body.contains(containerEl),symbols);

        const hasInlineCrown=!!containerEl.querySelector?.('.winner-crown,.pk-winner-crown');
        if(!hasInlineCrown&&opts?.crown!==false){
            let banner=document.getElementById('global-winner-banner');
            if(!banner){
                banner=document.createElement('div');
                banner.id='global-winner-banner';
                banner.setAttribute('aria-hidden','true');
                banner.innerHTML='<div class="pg-cel-rays"></div><div class="pg-cel-card"><div class="pg-cel-crown">👑</div><div class="pg-cel-kicker"></div><div class="pg-cel-title"></div></div>';
                document.body.appendChild(banner);
            }
            const L=window.collectionL||((d)=>d);
            const crownEl=banner.querySelector('.pg-cel-crown');
            const kickerEl=banner.querySelector('.pg-cel-kicker');
            const titleEl=banner.querySelector('.pg-cel-title');
            if(crownEl)crownEl.textContent=opts?.icon||'👑';
            if(kickerEl)kickerEl.textContent=opts?.kicker||L('SPIELENDE','GAME OVER','SPÖLENN');
            if(titleEl)titleEl.textContent=opts?.title||L('Herzlichen Glückwunsch!','Congratulations!','Hartlichen Glückwunsch!');
            banner.hidden=false;
            winnerBannerTimer=setTimeout(()=>{const b=document.getElementById('global-winner-banner');if(b)b.hidden=true;},4200);
        }
    },
    stop:stopWinnerCelebration
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWinnerCelebration();});

let matchHistory=[];
function recordMatchRound(p){
 const number=Number.isInteger(p.roundNumber)?p.roundNumber:roundNumber;
 const row={number,reason:p.reasonText,players:p.activeRes.map(r=>({name:r.player.name,score:r.score,hand:r.player.hand.map(c=>({...c})),lives:r.player.lives,out:!!r.player.isOut,swimming:!!r.player.isSwimming,lost:p.losersIndices.includes(r.player.id-1)}))};
 matchHistory=matchHistory.filter(r=>r.number!==number);matchHistory.push(row);matchHistory.sort((a,b)=>a.number-b.number);
}
function validStats(rows){return Array.isArray(rows)&&rows.length<=10000&&rows.every(r=>r&&Number.isInteger(r.number)&&r.number>0&&typeof r.reason==='string'&&r.reason.length<=1000&&Array.isArray(r.players)&&r.players.length<=6&&r.players.every(p=>p&&typeof p.name==='string'&&p.name.length<=40&&Number.isFinite(p.score)&&p.score>=0&&p.score<=33&&Number.isInteger(p.lives)&&p.lives>=0&&p.lives<=3&&typeof p.out==='boolean'&&typeof p.swimming==='boolean'&&typeof p.lost==='boolean'&&Array.isArray(p.hand)&&p.hand.length===3&&p.hand.every(validCard)));}
function closeMatchStats(){document.getElementById('modal-match-stats').classList.add('hidden');document.getElementById('modal-game-over').removeAttribute('inert');document.getElementById('btn-match-stats')?.focus();}
function openMatchStats(){
 const box=document.getElementById('match-stats-content');box.replaceChildren();
 const en=window.gameLanguage==='en',pd=window.gameLanguage==='pd';
 for(const r of matchHistory){
 const d=document.createElement('details');d.style.cssText='padding:12px;border-bottom:1px solid #63846a';const title=document.createElement('summary');title.textContent=(en?'Round ':pd?'Runn ':'Runde ')+r.number;d.appendChild(title);
 const reason=document.createElement('p');reason.textContent=window.translateGameText?window.translateGameText(r.reason):r.reason;reason.className='text-xs my-3';d.appendChild(reason);
 for(const p of r.players){const pIdx=players.findIndex(pl=>pl.name===p.name);const row=document.createElement('div');row.className='my-3';const text=document.createElement('p');text.innerHTML=swimColoredName(p.name,pIdx>=0?pIdx:0)+' · '+escapeHTML(String(p.score)+(en?' points':pd?' Punkten':' Punkte')+(p.lost?(en?' · −1 life':pd?' · −1 Leven':' · −1 Leben'):'')+' · '+(p.out?(en?'Eliminated':pd?'Utscheeden':'Ausgeschieden'):p.swimming?(en?'Swimming':pd?'Swemmt':'Schwimmt'):p.lives+(en?' lives left':pd?' Leven över':' Leben übrig')));text.style.cssText='font-size:12px;overflow-wrap:anywhere';row.appendChild(text);const cards=document.createElement('div');cards.innerHTML=roundHandMarkup(p.hand);row.appendChild(cards);d.appendChild(row);}box.appendChild(d);
 }
 if(!matchHistory.length)box.textContent=en?'No completed rounds recorded.':pd?'Keene afsloten Runnen upschreven.':'Keine abgeschlossenen Runden aufgezeichnet.';
 document.getElementById('modal-game-over').setAttribute('inert','');document.getElementById('modal-match-stats').classList.remove('hidden');box.scrollTop=0;document.getElementById('match-stats-close')?.focus();
}
function resetMatchHistory(){matchHistory=[];document.getElementById('modal-match-stats')?.classList.add('hidden');document.getElementById('modal-game-over')?.removeAttribute('inert');}

        function showWinnerModal(winnerName) {
            lastWinnerName=winnerName;
            const gKey=currentSwimGameKey();
            const isDraw=players.length>0&&players.every(p=>p.isOut);
            const humansAllOut=!isDraw&&swimHumansOut();
            if(gamePhase!=='gameOver'&&!statsRecorded&&!isSwimGameRecorded(gKey)&&window.PartygamesStats&&Array.isArray(players)){
                statsRecorded=true;
                if(gKey)markSwimGameRecorded(gKey);
                window.PartygamesStats.recordMultiGame('schwimmen',{
                    winner:winnerName,
                    rounds:Array.isArray(matchHistory)?matchHistory.length:0,
                    detail:(Array.isArray(matchHistory)?matchHistory.length:0)+' Runden · '+players.length+' Spieler',
                    players:players.filter(p=>!p.isAI).map(p=>({name:p.name,won:!isDraw&&!humansAllOut&&p.name===winnerName}))
                });
            }
            gamePhase = 'gameOver';
            saveNetSession();
            hand789Decision = null;
            hideHand789Dialog();
            const wIdx = players.findIndex(p => p.name === winnerName);
            const wEl = document.getElementById('winner-name');
            if (wIdx >= 0) wEl.innerHTML = swimColoredName(winnerName, wIdx);
            else wEl.innerText = winnerName;
            document.getElementById('modal-game-over').classList.remove('hidden');
            swimRenderOutcome();
            if(players.some(p=>!p.isOut)&&!swimHumansOut())startWinnerCelebration();else stopWinnerCelebration();
            syncRematchButton();
        }

        function resetGameToSetup() {
            resetMatchHistory();
            leftNotices = []; statsRecorded = false; lastGameKey = '';
            stopWinnerCelebration();
            teardownNetwork();
            resetInternetUI();
            document.getElementById('modal-game-over').classList.add('hidden');
            document.getElementById('modal-round-end').classList.add('hidden');
            ['screen-pass','modal-confirm-swap','modal-lives-overview'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
            showScreen('screen-menu');
        }

        function toggleLivesModal() {
            const m = document.getElementById('modal-lives-overview');
            if (m.classList.contains('hidden')) {
                const list = document.getElementById('lives-modal-list');
                list.innerHTML = '';
                players.forEach((p, idx) => {
                    const row = document.createElement('div');
                    row.className = "flex justify-between items-center p-2 rounded-lg bg-emerald-950 border text-xs";
                    row.style.borderColor = swimPlayerColor(idx);
                    
                    let st = `${Number.isFinite(Number(p.lives)) ? Math.max(0, Math.floor(Number(p.lives))) : 0} 🛟`;
                    if (p.isOut) st = `<span class="text-red-400 font-bold">💀 Ausgeschieden</span>`;
                    else if (p.isSwimming) st = `<span class="text-cyan-400 font-bold">🏊 Schwimmt</span>`;

                    row.innerHTML = `<span class="font-bold text-white">${swimColoredName(p.name, idx)}</span><span class="text-emerald-300 font-medium">${st}</span>`;
                    list.appendChild(row);
                });
                m.classList.remove('hidden');
            } else {
                m.classList.add('hidden');
            }
        }

        function showNotice(title, msg) {
            const overlay = document.createElement('div');
            overlay.className = "fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm safe-bottom";
            overlay.innerHTML = `
                <div class="bg-emerald-900 border-2 border-amber-400 rounded-2xl p-5 max-w-xs w-full text-center shadow-2xl">
                    <h3 class="font-serif font-black text-amber-400 text-lg mb-2">${escapeHTML(title)}</h3>
                    <p class="text-xs text-emerald-100 mb-4 leading-relaxed font-medium">${escapeHTML(msg)}</p>
                    <button data-notice-ok class="w-full py-2 bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow">OK</button>
                </div>
            `;
            document.querySelectorAll('[data-game-notice]').forEach(n => n.remove());
            overlay.dataset.gameNotice = 'true';
            document.body.appendChild(overlay);
            overlay.querySelector('button').onclick = () => overlay.remove();
        }


        // v4.5.4: validation, private views and safe round lifecycle.
        function secureRandomInt(max) {
            const a = new Uint32Array(1), limit = Math.floor(4294967296/max)*max;
            do { crypto.getRandomValues(a); } while (a[0] >= limit);
            return a[0] % max;
        }
        function newRoundId() {
            const a = new Uint32Array(4); crypto.getRandomValues(a);
            return Array.from(a, n => n.toString(16).padStart(8,'0')).join('');
        }
        function validCardIndex(n) { return Number.isInteger(n) && n >= 0 && n < 3; }
        function validMessage(d) {
            if (!d || typeof d !== 'object' || Array.isArray(d) || typeof d.type !== 'string') return false;
            try { return JSON.stringify(d).length <= 65536; } catch (_) { return false; }
        }
        function allowMessage(c) {
            if (!c) return true;
            const now = Date.now();
            if (!c.rateAt || now-c.rateAt >= 1000) { c.rateAt = now; c.rateCount = 0; }
            return ++c.rateCount <= 30;
        }
        function publicPlayers(viewer, revealRound = false) {
            return players.map((p,i) => ({id:p.id, name:p.name, lives:p.lives,
                isSwimming:!!p.isSwimming, isOut:!!p.isOut, ready:p.ready!==false, hand789Declined:i===viewer && !!p.hand789Declined, hand:(i===viewer || (revealRound && gamePhase==='roundEnded')) ? p.hand.map(c=>({...c})) : []}));
        }
        function validCard(c) {
            return !!c && SUITS.some(s => s.id === c.suit && s.symbol === c.symbol && s.colorClass === c.colorClass) &&
                RANKS.some(r => r.name === c.rank && r.value === c.value && r.rankOrder === c.rankOrder);
        }
        function validPublicPlayers(ps) {
            return Array.isArray(ps) && ps.length >= 1 && ps.length <= 6 &&
                new Set(ps.map(p=>p?.id)).size === ps.length && ps.every(p =>
                    p && Number.isInteger(p.id) && p.id > 0 && typeof p.name === 'string' && p.name.length <= 40 &&
                    Number.isInteger(p.lives) && p.lives >= 0 && p.lives <= 3 &&
                    typeof p.isOut === 'boolean' && typeof p.isSwimming === 'boolean' &&
                    Array.isArray(p.hand) && p.hand.length <= 3 && p.hand.every(validCard));
        }
        function validState(st) {
            return !!st && validPublicPlayers(st.players) && st.players.length >= 2 &&
                Array.isArray(st.playerTurnCounts) && st.playerTurnCounts.length === st.players.length && st.playerTurnCounts.every(n => Number.isSafeInteger(n) && n >= 0) && Number.isInteger(st.roundStartPlayerIdx) && st.roundStartPlayerIdx >= 0 && st.roundStartPlayerIdx < st.players.length &&
                Array.isArray(st.centerCards) && typeof st.starterPending === 'boolean' && (st.starterPending ? [0,3].includes(st.centerCards.length) : st.centerCards.length === 3) && st.centerCards.every(validCard) &&
                Number.isInteger(st.currentPlayerIdx) && st.currentPlayerIdx >= 0 && st.currentPlayerIdx < st.players.length &&
                Number.isInteger(myPlayerIdx) && myPlayerIdx >= 0 && myPlayerIdx < st.players.length &&
                typeof st.roundId === 'string' && st.roundId.length <= 64 && Number.isInteger(st.turnId) && st.turnId >= 0 &&
                Number.isInteger(st.roundNumber) && st.roundNumber >= 1 && Number.isInteger(st.consecutivePasses) && st.consecutivePasses >= 0 &&
                (st.knockerIdx === null || (Number.isInteger(st.knockerIdx) && st.knockerIdx >= 0 && st.knockerIdx < st.players.length)) &&
                [null,'before','after'].includes(st.hand789Decision) &&
                (st.lastActionText === undefined || (typeof st.lastActionText === 'string' && st.lastActionText.length <= 120)) &&
                st.players[myPlayerIdx].hand.length === (st.players[myPlayerIdx].isOut ? 0 : 3) && st.gamePhase === 'playing';
        }
        function validClientMessage(d) {
            switch (d.type) {
                case 'PING': case 'PONG': case 'GAME_ABORTED': case 'NEXT_ROUND_START': return true;
                case 'PLAYER_LEFT_NOTICE': return typeof d.msg==='string'&&d.msg.length<=300;
                case 'ACTION_REJECTED': return typeof d.reason==='string'&&d.reason.length<=40;
                case 'REMATCH_START': return typeof d.id==='string'&&d.id.length>0&&d.id.length<=64;
                case 'ERROR': return typeof d.msg === 'string' && d.msg.length <= 1000 && (typeof d.reason === 'undefined' || d.reason === 'pin' || d.reason === 'pin-locked') && (typeof d.retryAfterSec === 'undefined' || (Number.isFinite(Number(d.retryAfterSec)) && Number(d.retryAfterSec) >= 0 && Number(d.retryAfterSec) <= 600));
                case 'GAME_OVER_EVENT': return typeof d.winnerName === 'string' && d.winnerName.length <= 40 && (d.matchHistory === undefined || validStats(d.matchHistory)) && (d.gameKey === undefined || (typeof d.gameKey === 'string' && d.gameKey.length <= 140));
                case 'ASSIGN_PLAYER_IDX':
                    return validPublicPlayers(d.players) && Number.isInteger(d.idx) && d.idx >= 0 && d.idx < d.players.length && typeof d.roomName === 'string' && d.roomName.length <= 60;
                case 'LOBBY_UPDATE': return validPublicPlayers(d.players) && typeof d.roomName === 'string' && d.roomName.length <= 60;
                case 'GAME_STATE_UPDATE': return validState(d.state);
                case 'ROUND_END_EVENT': {
                    const p = d.payload;
                    return !!p && validPublicPlayers(p.players) && typeof p.reasonText === 'string' && p.reasonText.length <= 1000 &&
                        typeof p.isBlitz === 'boolean' && Array.isArray(p.losersIndices) && p.losersIndices.every(Number.isInteger) &&
                        Array.isArray(p.activeRes) && p.activeRes.length <= 6 && p.activeRes.every(r =>
                            r && Number.isInteger(r.idx) && r.idx >= 0 && r.idx < p.players.length &&
                            Number.isFinite(r.score) && r.score >= 0 && r.score <= 33 && Number.isFinite(r.tripleRank) &&
                            validPublicPlayers([r.player]));
                }
                default: return false;
            }
        }
        function refillDeck() {
            if (deck.length >= 3) return;
            deck.push(...discardPile); discardPile = []; swimMemOnRefill();
            for (let i=deck.length-1;i>0;i--) { const j=secureRandomInt(i+1); [deck[i],deck[j]]=[deck[j],deck[i]]; }
            if (deck.length < 3) throw new Error('Nicht genug Karten im Stapel.');
        }
        function replaceCenterCards() {
            swimMemOnDiscard(centerCards);
            discardPile.push(...centerCards);
            refillDeck();
            centerCards = [deck.pop(),deck.pop(),deck.pop()];
        }
        function abortOnlineGame(message) {
            if (gamePhase === 'aborted') return;
            gamePhase = 'aborted';
            hand789Decision = null;
            hideHand789Dialog();
            if (isHost) peerConns.forEach(c => { if (c.open) { try { c.send({type:'GAME_ABORTED'}); } catch (err) { window.PartygamesNet?.logSendError?.('swim', err, 'GAME_ABORTED'); } } });
            gameStarted = false;
            showScreen('screen-menu');
            ['modal-round-end','modal-game-over','screen-pass','modal-lives-overview','modal-confirm-swap'].forEach(id => document.getElementById(id)?.classList.add('hidden'));
            showNotice('Partie beendet', message);
            const endingPeer = peer;
            setTimeout(() => { if (peer === endingPeer && gamePhase === 'aborted') teardownNetwork(); }, 300);
        }


        // v3.2.4: status reset, also in local play.
        function swimRemainingTurnsAfterKnock() {
            if (knockerIdx === null || !Array.isArray(players) || !players.length) return 0;
            let rem = 0, idx = currentPlayerIdx, guard = 0;
            while (idx !== knockerIdx && guard < players.length) {
                if (players[idx] && !players[idx].isOut) rem++;
                idx = (idx + 1) % players.length;
                guard++;
            }
            return rem;
        }
        function saveSwimUndoSnap() {
            if (swimSuppressUndoSave) return;
            if (mode === 'online' && !isHost) return;
            if (gamePhase !== 'playing' || !Array.isArray(players) || !players.length) return;
            try {
                swimUndoSnap = {
                    players: JSON.parse(JSON.stringify(players)),
                    centerCards: JSON.parse(JSON.stringify(centerCards)),
                    deck: JSON.parse(JSON.stringify(deck)),
                    discardPile: JSON.parse(JSON.stringify(discardPile)),
                    aiMem: swimAIMem ? JSON.parse(JSON.stringify(swimAIMem)) : null,
                    playerTurnCounts: playerTurnCounts.slice(),
                    currentPlayerIdx, knockerIdx, consecutivePasses,
                    roundNumber, roundStartPlayerIdx, lastSwappedCenterIdx,
                    isNewCenterCards, starterPending, hand789Decision,
                    turnId, lastActionText, hasMovedLocal, starterPreviewPending: !!starterPreviewPending
                };
            } catch (_) { swimUndoSnap = null; }
            syncSwimUndoBtn();
        }
        function syncSwimUndoBtn() {
            const btn = document.getElementById('btn-swim-undo');
            if (!btn) return;
            const canUndo = !!swimUndoSnap && gamePhase === 'playing' && (mode === 'local' || (mode === 'online' && isHost));
            btn.classList.toggle('hidden', !canUndo);
        }
        function actionHostUndo() {
            if (!swimUndoSnap || gamePhase !== 'playing') return;
            if (mode === 'online' && !isHost) return;
            if (netBlocked()) return;
            const snap = swimUndoSnap;
            swimUndoSnap = null;
            if (swimAITimer) { clearTimeout(swimAITimer); swimAITimer = null; }
            players = snap.players;
            centerCards = snap.centerCards;
            deck = snap.deck;
            discardPile = snap.discardPile;
            swimAIMem = snap.aiMem ? snap.aiMem : null;
            playerTurnCounts = snap.playerTurnCounts;
            currentPlayerIdx = snap.currentPlayerIdx;
            knockerIdx = snap.knockerIdx;
            consecutivePasses = snap.consecutivePasses;
            roundNumber = snap.roundNumber;
            roundStartPlayerIdx = snap.roundStartPlayerIdx;
            lastSwappedCenterIdx = snap.lastSwappedCenterIdx;
            isNewCenterCards = snap.isNewCenterCards;
            starterPreviewPending = false;
            starterPending = snap.starterPending;
            hand789Decision = snap.hand789Decision;
            turnId = Math.max(turnId || 0, snap.turnId || 0) + 1;
            hasMovedLocal = false;
            lastActionText = '↩ Letzter Zug rückgängig gemacht';
            hideHand789Dialog();
            resetSelections();
            renderStarterUI();
            syncSwimUndoBtn();
            syncRoundStatusUI();
            if (mode === 'online' && isHost) broadcastGameState();
            renderBoard();
        }
        let swimHintTimer = null;
        function showSwimTransientHint(msg, ms = 3500) {
            const el = document.getElementById('swim-last-action');
            if (!el || !msg) return;
            clearTimeout(swimHintTimer);
            el.textContent = String(msg).slice(0, 140);
            el.classList.remove('hidden');
            swimHintTimer = setTimeout(() => {
                swimHintTimer = null;
                const cur = document.getElementById('swim-last-action');
                if (!cur) return;
                cur.textContent = lastActionText;
                cur.classList.toggle('hidden', !lastActionText);
            }, ms);
        }
        function swimReasonHint(reason) {
            const l = window.gameLanguage;
            const t = (de, en, pd) => l === 'en' ? en : (l === 'pd' ? pd : de);
            switch (reason) {
                case 'stale-turn':
                    return t('Spielstand aktualisiert – bitte erneut versuchen.', 'Game state synced — please try again.', 'Spölstand opfrischt – bitte nochmal versöken.');
                case 'paused':
                    return t('Partie ist kurz pausiert – warte auf Verbindung.', 'Game is briefly paused — waiting for connection.', 'Spöl is kort pauseert – tööv op Verbinnen.');
                case 'not-turn':
                    return t('Du bist gerade nicht am Zug.', 'It is not your turn right now.', 'Du büst jüst nich an’n Toog.');
                case 'no-789':
                    return t('In der Mitte liegen aktuell keine 7, 8 und 9.', 'The center does not currently hold 7, 8 and 9.', 'In de Mitt liggt jüst keen 7, 8 un 9.');
                case 'send-failed':
                    return t('Verbindung wird geprüft – Aktion nicht gesendet.', 'Checking connection — action was not sent.', 'Verbinnen warrt prüüft – Akschoon nich schickt.');
                default:
                    return t('Aktion konnte gerade nicht ausgeführt werden.', 'Action could not be completed right now.', 'Akschoon kunn jüst nich maakt warrn.');
            }
        }
        function swimViewerGameState(viewer) {
            return {
                players: publicPlayers(viewer),
                starterPending,
                playerTurnCounts,
                roundStartPlayerIdx,
                centerCards: starterPending ? [] : centerCards,
                currentPlayerIdx,
                knockerIdx,
                consecutivePasses,
                roundNumber,
                lastSwappedCenterIdx,
                isNewCenterCards,
                gamePhase,
                roundId,
                turnId,
                hand789Decision: viewer === currentPlayerIdx ? hand789Decision : null,
                lastActionText
            };
        }
        function setSwimLastAction(msg) {
            clearTimeout(swimHintTimer);
            swimHintTimer = null;
            lastActionText = String(msg || '').slice(0, 120);
            const el = document.getElementById('swim-last-action');
            if (!el) return;
            el.textContent = lastActionText;
            el.classList.toggle('hidden', !lastActionText);
        }
        function syncRoundStatusUI() {
            const kb = document.getElementById('knocker-badge');
            if (knockerIdx === null) {
                kb.classList.add('hidden');
                kb.textContent = 'GEKLOPFT';
            } else {
                const rem = swimRemainingTurnsAfterKnock();
                const kn = players[knockerIdx]?.name || '';
                kb.textContent = rem > 0 ? `GEKLOPFT (${kn}) · noch ${rem}` : 'GEKLOPFT';
                kb.classList.remove('hidden');
            }
            document.getElementById('btn-knock-text').textContent = knockerIdx === null ? 'Klopfen' : 'Schieben (Geklopft)';
            document.getElementById('round-badge').textContent = `Runde ${roundNumber}`;
            const la = document.getElementById('swim-last-action');
            if (la) { la.textContent = lastActionText; la.classList.toggle('hidden', !lastActionText); }
            syncSwimUndoBtn();
        }
        // v4.5.4: an optional, authoritative 7-8-9 hand decision.
        function hasHand789(hand) {
            return Array.isArray(hand) && hand.length === 3 && ['7','8','9'].every(r => hand.some(c => c && c.rank === r));
        }
        function prepareHand789Decision(stage) {
            if (starterPending) return false;
            if (hand789Decision) return true;
            const p = players[currentPlayerIdx];
            if (!p || p.isOut || !hasHand789(p.hand) || p.hand789Declined) return false;
            hand789Decision = stage;
            return true;
        }
        function chooseHand789(draw) {
            if (starterPending) return;
            if(netBlocked())return;
            if (gamePhase !== 'playing' || !hand789Decision || (mode === 'online' && currentPlayerIdx !== myPlayerIdx)) return;
            if (mode === 'local') {
                saveSwimUndoSnap();
                turnId++;
                resolveHand789Decision(draw);
            } else {
                const data = {type:'PLAYER_ACTION', action:draw ? 'DRAW_HAND_789' : 'KEEP_HAND_789', playerIdx:myPlayerIdx, roundId, turnId};
                if (isHost) handleHostReceivedData(data,null);
                else if (peerConns[0]?.open) guestSend(data);
            }
        }
        function resolveHand789Decision(draw) {
            const stage = hand789Decision, p = players[currentPlayerIdx];
            if (!stage || !p || !hasHand789(p.hand) || p.hand789Declined) return;
            hand789Decision = null;
            hideHand789Dialog();
            if (draw) {
                // Refill before discarding the hand: no immediate redraw of those exact cards.
                refillDeck();
                const replacement = [deck.pop(),deck.pop(),deck.pop()];
                swimMemOnDiscard(p.hand);
                discardPile.push(...p.hand);
                p.hand = replacement;
                p.hand789Declined = false;
                consecutivePasses = 0;
            } else {
                p.hand789Declined = true;
            }
            resetSelections();
            if (calculateScore(p.hand) >= 31) { endRoundImmediate(currentPlayerIdx); return; }
            if (stage === 'after') {
                // Normal move already consumed: do not offer a second normal action.
                advanceTurn(false, false);
            } else if (mode === 'local') {
                hasMovedLocal = false;
                renderBoard();
            } else if (isHost) broadcastGameState();
        }
        function hideHand789Dialog() {
            const dialog = document.getElementById('modal-hand-789');
            if (!dialog) return;
            dialog.classList.add('hidden');
            document.getElementById('screen-game')?.classList.remove('hand789-layout');
            const active = document.activeElement;
            if (active && dialog.contains(active)) (starterPending?document.getElementById('starter-keep'):document.getElementById('btn-smart-swap'))?.focus();
        }
        function renderHand789Dialog() {
            const dialog = document.getElementById('modal-hand-789');
            if (!dialog) return;
            const mine = (mode === 'local'&&!swimIsAITurn()) || myPlayerIdx === currentPlayerIdx;
            const visible = gamePhase === 'playing' && hand789Decision && mine &&
                document.getElementById('screen-pass').classList.contains('hidden');
            const wasHidden = dialog.classList.contains('hidden');
            dialog.classList.toggle('hidden', !visible);
            document.getElementById('screen-game').classList.toggle('hand789-layout',!!visible);
            ['btn-hand-789-draw','btn-hand-789-keep'].forEach(id=>{document.getElementById(id).disabled=netBlocked();});
            if (!visible) return;
            document.getElementById('hand-789-description').textContent = hand789Decision === 'after'
                ? 'Du hast 7, 8 und 9 erspielt. Ziehe drei neue Handkarten oder behalte die Kombination. Danach endet dein Zug. Wenn du sie behältst, gibt es für diese weitergeführte Kombination kein erneutes Angebot.'
                : 'Du hast 7, 8 und 9 auf der Hand. Du darfst drei neue Handkarten ziehen und danach deinen normalen Zug machen. Wenn du sie behältst, gibt es für diese weitergeführte Kombination kein erneutes Angebot.';
            if (wasHidden) document.getElementById('btn-hand-789-draw')?.focus({preventScroll:true});
        }

        function initSchwimmenUI() {
            loadSwimLocalSetup();
            prefillOnlineNames();
            document.querySelectorAll('input[id*="name"], input[id^="input-p-"]').forEach(el => el.maxLength = 40);
            setPlayerCount(playerCount);
            updateSoundButtons();
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSchwimmenUI, { once: true });
        } else {
            initSchwimmenUI();
        }
    
        /* v4.5.4: resumable Internet sessions. Tokens never enter public player data. */
        const NET_DISCONNECT_GRACE = 8000;
        const NET_GRACE = 180000, NET_STORE = 'schwimmen-session-422';
        let netSession = null, netPaused = false, lastRoundPayload = null, lastWinnerName = '';
        let netTickAt = Date.now();
        function netToken() {
            const bytes = new Uint8Array(24); crypto.getRandomValues(bytes);
            return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
        }
        function netSend(c,d) { try { if(c?.open) { c.send(d); return true; } } catch(err){ window.PartygamesNet?.logSendError?.('swim', err, d?.type); } return false; }
        function guestSend(d) {
            const ok=netSend(peerConns[0],d);
            if(!ok&&netActive()&&!isHost){netLog('guest.send-failed',{role:'guest',room:currentRoomCode,action:typeof d?.action==='string'?d.action:''});showSwimTransientHint(swimReasonHint('send-failed'));retryNetNow();}
            return ok;
        }
        function netActive() { return !!netSession && mode==='online'; }
        function netBlocked() { return netActive() && (netPaused || document.hidden); }
        function setNetPause(paused,text='Verbindung wird wiederhergestellt …') {
            const changed=netPaused!==paused;netPaused=paused;
            const el=document.getElementById('net-recovery-banner');
            if(el){el.classList.toggle('hidden',!paused);document.getElementById('net-recovery-text').textContent=text;}
            if(changed && gamePhase==='playing' && players[myPlayerIdx]?.hand?.length===3)renderBoard();
            if(changed && gamePhase==='lobby' && players.length)updateLobbyUI();
            const next=document.getElementById('btn-next-round');
            if(next && gamePhase==='roundEnded')next.disabled=paused||!isHost;
            ['btn-hand-789-draw','btn-hand-789-keep'].forEach(id=>{const b=document.getElementById(id);if(b)b.disabled=paused;});
            if(paused){const start=document.getElementById('inet-btn-start-online-game');if(start)start.disabled=true;}
            updateNetworkStatus(paused?'reconnecting':'online');
            syncRematchButton();
        }
        function hostNetPaused() {
            return document.hidden || !peer || peer.destroyed || !!netSession?.claiming || players.slice(1).some(p=>!p.left&&(p.ready===false||p.away||!peerConns.some(c=>c.open&&c.lobbyReady&&c.peer===p.peerId)));
        }
        function sendNetStatus() {
            if(!netActive()||!isHost)return;
            const paused=hostNetPaused();
            const reason=document.hidden?'Host ist kurz in einer anderen App. Partie pausiert.':paused?'Warte auf Wiederverbindung eines Mitspielers. Partie pausiert.':'';
            setNetPause(paused,reason);
            for(const c of peerConns)netSend(c,{type:'NET_STATUS',paused,reason});
        }
        async function copyRoomInvitation(before) {
            let pin=before?document.getElementById('inet-room-pin').value.trim():roomPin;
            if(before && !pin){pin=String(1000+secureRandomInt(9000));document.getElementById('inet-room-pin').value=pin;}
            if(!/^\d{4}$/.test(pin)){setInternetStatus('Bitte zuerst einen vierstelligen Zugangscode eingeben.');return;}
            const hostName=before?onlineName('inet-online-player-name'):(players[0]?.name||'Host');
            const roomLabel=before?'':`Raum${roomNumber(currentRoomCode)}`;
            const heading=before?`Schwimmen · Host ${hostName} · Zugangscode ${pin}. Den Raum öffne ich gleich.`:`Schwimmen · ${roomLabel} · Zugangscode ${pin}`;
            const selectRoom=before?`Sobald mein Raum geöffnet ist, wähle in der Raumliste den Host „${hostName}“ aus`:`Wähle ${roomLabel} aus`;
            const appUrl=window.PartygamesNet.APP_URL;
            let body=`Anleitung: Öffne Partygames → „Online mit Freunden“ → „Lobby beitreten“. ${selectRoom}, gib den Code ${pin} ein und warte, bis der Host das Spiel startet.`;
            const translatedHeading=window.translateGameText?window.translateGameText(heading):heading;
            const translatedBody=window.translateGameText?window.translateGameText(body):body;
            const text=translatedHeading+'\n'+appUrl+'\n\n'+translatedBody;
            const res=await window.PartygamesNet.shareOrCopy('Partygames – Schwimmen',text);
            if(res==='aborted')return;
            if(res==='shared'){setInternetStatus('Einladung geteilt ✓');return;}
            const ok=res==='copied';
            setInternetStatus(ok?'Einladung in Zwischenablage kopiert ✓':'Automatisches Kopieren nicht möglich. Einladung wird zum Markieren angezeigt.');
            if(!ok)showNotice('Einladung kopieren',text);
        }
        function saveNetSession() {
            if(!netActive())return;
            const data={version:422,saved:Date.now(),role:isHost?'host':'guest',room:currentRoomCode,pin:roomPin,instance:netSession.instance,token:netSession.token,name:netSession.name};
            if(isHost)Object.assign(data,{players,starterPending,playerTurnCounts,roundStartPlayerIdx,deck,discardPile,centerCards,currentPlayerIdx,knockerIdx,consecutivePasses,roundNumber,lastSwappedCenterIdx,isNewCenterCards,gamePhase,roundId,turnId,hand789Decision,gameStarted,lastRoundPayload,lastWinnerName,matchHistory});
            try{sessionStorage.setItem(NET_STORE,JSON.stringify(data));}catch(_){}
        }
        function storedNetSession() {
            try{
                const d=JSON.parse(sessionStorage.getItem(NET_STORE)||'null');
                if(!d||d.version!==422||Date.now()-d.saved>1800000||!ROOM_SLOTS.includes(d.room)||!/^\d{4}$/.test(d.pin)||!['host','guest'].includes(d.role)||typeof d.instance!=='string'||!/^[a-f0-9]{48}$/.test(d.instance))return null;
                if(d.role==='guest'&&(!/^[a-f0-9]{48}$/.test(d.token)||typeof d.name!=='string'||d.name.length>40))return null;
                if(d.role==='host'){
                    if(typeof d.starterPending!=='boolean')return null;
                    if(!Array.isArray(d.players)||!Array.isArray(d.playerTurnCounts)||d.playerTurnCounts.length!==d.players.length||!d.playerTurnCounts.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isInteger(d.roundStartPlayerIdx)||d.roundStartPlayerIdx<0||d.roundStartPlayerIdx>=d.players.length)return null;
                    if(!validPublicPlayers(d.players)||!d.players.every(p=>d.gamePhase==='lobby'?p.hand.length===0:p.isOut?[0,3].includes(p.hand.length):p.hand.length===3)||!['lobby','playing','roundEnded','gameOver'].includes(d.gamePhase))return null;
                    if(![d.deck,d.discardPile,d.centerCards].every(x=>Array.isArray(x)&&x.every(validCard)))return null;
                    if(!Number.isInteger(d.currentPlayerIdx)||!d.players[d.currentPlayerIdx]||!Number.isInteger(d.turnId)||!Number.isInteger(d.roundNumber))return null;
                    if(d.players.slice(1).some(p=>!/^[a-f0-9]{48}$/.test(p.resumeToken)))return null;
                    if(typeof d.roundId!=='string'||d.roundId.length>64||d.turnId<0||d.roundNumber<1)return null;
                    if(d.gamePhase!=='lobby'){
                        const cards=[...d.deck,...d.discardPile,...d.centerCards,...d.players.flatMap(p=>p.hand)];
                        if(cards.length!==32||new Set(cards.map(c=>c.suit+c.rank)).size!==32)return null;
                    }
                    if(d.gamePhase==='roundEnded'&&!validClientMessage({type:'ROUND_END_EVENT',payload:d.lastRoundPayload}))return null;
                    if(d.gamePhase==='gameOver'&&(typeof d.lastWinnerName!=='string'||d.lastWinnerName.length>40))return null;
                }
                return d;
            }catch(_){return null;}
        }
        function updateRestoreButton(){document.getElementById('inet-restore-session')?.classList.toggle('hidden',netActive()||!storedNetSession());}
        function clearNetRecovery() {
            netSession=null;netPaused=false;lastRoundPayload=null;lastWinnerName='';
            document.getElementById('net-recovery-banner')?.classList.add('hidden');
            try{sessionStorage.removeItem(NET_STORE);}catch(_){}
            document.getElementById('inet-restore-session')?.classList.add('hidden');
        }
        function dropGuestTransport() {
            if(!netSession)return;const c=netSession.conn;netSession.conn=null;peerConns=[];
            if(c){c.intentionalClose=true;try{c.close();}catch(_){}}
            netSession.synced=false;setNetPause(true);
        }
        function markNetPlayerMissing(c) {
            if(!netActive()||!isHost||c.intentionalClose)return;
            peerConns=peerConns.filter(x=>x!==c);
            const p=players.find(x=>x.peerId===c.peer);
            if(!p||peerConns.some(x=>x.peer===p.peerId&&x.open))return;
            netLog('host.player-missing',{role:'host',room:currentRoomCode,reason:'transport-lost'});
            p.ready=false;p.disconnectedAt=p.disconnectedAt||Date.now();p.away=false;
            sendNetStatus();broadcastLobbyState();saveNetSession();
        }
        function attachHostTransport(p) {
            const generation=networkGeneration;
            p.on('connection',c=>{
                if(peer!==p||generation!==networkGeneration||incomingConnections.size>=24){try{c.close();}catch(_){}return;}
                incomingConnections.add(c);
                const deadline=networkLater(()=>{if(!peerConns.includes(c)||!c.lobbyReady){netLog('host.handshake-timeout',{role:'host',room:currentRoomCode});incomingConnections.delete(c);try{c.close();}catch(_){}}},35000);
                watchTransportFailure(c,()=>{if(peer!==p||generation!==networkGeneration)return;netLog('host.transport-failed',{role:'host',room:currentRoomCode});try{c.close();}catch(_){}markNetPlayerMissing(c);});
                c.on('data',d=>{
                    if(peer!==p||c.intentionalClose||generation!==networkGeneration)return;
                    if(!validMessage(d))return;
                    c.lastRx=Date.now();handleHostReceivedData(d,c);
                    if(peerConns.includes(c)&&c.lobbyReady)cancelNetworkTimer(deadline);
                });
                c.on('error',()=>{try{c.close();}catch(_){}markNetPlayerMissing(c);});
                c.on('close',()=>{cancelNetworkTimer(deadline);incomingConnections.delete(c);if(peer===p&&generation===networkGeneration)markNetPlayerMissing(c);});
            });
            p.on('disconnected',()=>{if(peer===p&&netActive()){netSession.nextSignal=0;setInternetStatus('Vermittlung getrennt. Wiederanmeldung läuft; bestehende Spielverbindungen bleiben erhalten.');}});
            p.on('error',e=>{
                if(peer!==p||!netActive())return;
                if(e?.type==='unavailable-id'){
                    peer=null;try{p.destroy();}catch(_){}netSession.nextSignal=Date.now()+5000;
                    setNetPause(true,'Der bisherige Raum ist noch belegt. Warte auf Freigabe – kein Wechsel in einen fremden Raum.');
                }else {netSession.nextSignal=Date.now()+5000;setInternetStatus(networkFailureText(e?.type));}
            });
            p.on('open',()=>{if(peer===p&&netActive()){netSession.claiming=false;netSession.nextSignal=0;setInternetStatus('Raum wieder erreichbar.');sendNetStatus();}});
        }
        function onInternetHostOpen(p,code,myName) {
            currentRoomCode=code;customRoomName=`Raum${roomNumber(code)}`;
            gameStarted=false;gamePhase='lobby';
            leftNotices=[];statsRecorded=false;lastGameKey='';
            players=[{id:1,name:myName.slice(0,40),lives:3,hand:[],isSwimming:false,isOut:false,peerId:p.id,ready:true}];peerConns=[];
            netSession={role:'host',instance:netToken(),name:myName,nextSignal:0};
            attachHostTransport(p);showLobbyBox();updateLobbyUI();updateNetworkStatus('online');saveNetSession();sendNetStatus();
        }
        function sendAssignment(c,idx) {
            netSend(c,{type:'ASSIGN_PLAYER_IDX',idx,players:publicPlayers(-1),roomName:customRoomName,instance:netSession.instance});
        }
        function sendRecoverySync(c) {
            const idx=players.findIndex(p=>p.peerId===c.peer);if(idx<0)return;
            netSend(c,{type:'NET_SYNC_BEGIN',phase:gamePhase});
            if(gamePhase==='playing'){
                const state=swimViewerGameState(idx);
                netSend(c,{type:'GAME_STATE_UPDATE',state});
            }else if(gamePhase==='roundEnded'&&lastRoundPayload){
                const visible=publicPlayers(idx, true);
                netSend(c,{type:'ROUND_END_EVENT',payload:{...lastRoundPayload,players:visible,activeRes:lastRoundPayload.activeRes.map(r=>({...r,player:visible[r.idx]}))}});
            }else if(gamePhase==='gameOver'){lastGameKey=currentSwimGameKey();netSend(c,{type:'GAME_OVER_EVENT',winnerName:lastWinnerName,matchHistory,gameKey:lastGameKey});}
            netSend(c,{type:'NET_SYNC_DONE'});sendNetStatus();
        }
        function recoveryHostMessage(d,c) {
            if(!netActive()||!isHost)return false;
            const member=c&&peerConns.includes(c)&&players.find(p=>p.peerId===c.peer);
            if(d.type==='JOIN_LOBBY'){
                if(!c)return true;
                if(d.protocol!==ONLINE_PROTOCOL){rejectJoin(c,'Die Online-Versionen sind nicht kompatibel. Bitte die App auf allen Geräten aktualisieren.');return true;}
                if(typeof d.playerName!=='string'||!d.playerName.trim()||d.playerName.length>40||!/^[a-f0-9]{48}$/.test(d.resumeToken)){rejectJoin(c,'Ungültige Anmeldung.');return true;}
                const swPinChk=window.PartygamesNet?.checkPinAttempt?window.PartygamesNet.checkPinAttempt('swim',c.peer,String(d.pin)===roomPin):{allowed:String(d.pin)===roomPin,locked:false,retryAfterSec:0};if(!swPinChk.allowed){const wait=Math.max(1,Number(swPinChk.retryAfterSec)||15);rejectJoin(c,swPinChk.locked?swimL('Zu viele falsche Zugangscodes. Bitte '+wait+' Sek. warten.','Too many wrong access codes. Please wait '+wait+'s.','To vele verkehrte Togangscodes. Bitte '+wait+' Sek. töven.'):swimL('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.'),{reason:swPinChk.locked?'pin-locked':'pin',retryAfterSec:swPinChk.locked?wait:0});return true;}
                if(d.instance&&d.instance!==netSession.instance){netSend(c,{type:'NET_SESSION_GONE'});networkLater(()=>c.close(),500);return true;}
                if(member&&c.lobbyReady){sendAssignment(c,players.indexOf(member));return true;}
                let idx=players.findIndex(p=>p.resumeToken===d.resumeToken);
                if(idx<0){
                    if(d.instance||gamePhase!=='lobby'||players.length>=6){netSend(c,{type:'NET_SESSION_GONE'});networkLater(()=>c.close(),500);return true;}
                    const wantedName=d.playerName.trim().toLocaleLowerCase();
                    if(players.some(p=>p.name.trim().toLocaleLowerCase()===wantedName)){rejectJoin(c,'Dieser Name ist in der Lobby bereits vergeben. Bitte einen anderen Namen wählen.');return true;}
                    idx=players.length;players.push({id:Math.max(...players.map(p=>p.id))+1,name:d.playerName.trim(),lives:3,hand:[],isSwimming:false,isOut:false,resumeToken:d.resumeToken});
                }
                const pl=players[idx];
                for(const old of peerConns.filter(x=>x!==c&&x.peer===pl.peerId)){old.intentionalClose=true;try{old.close();}catch(_){}}
                peerConns=peerConns.filter(x=>x===c||x.peer!==pl.peerId);
                pl.peerId=c.peer;pl.ready=false;pl.away=false;pl.disconnectedAt=Date.now();c.lobbyReady=false;c.lastRx=Date.now();
                if(!peerConns.includes(c))peerConns.push(c);
                sendAssignment(c,idx);saveNetSession();sendNetStatus();
                return true;
            }
            if(d.type==='LOBBY_ACK'){
                if(member&&d.playerId===member.id){c.lobbyReady=true;member.ready=true;member.disconnectedAt=0;member.away=false;broadcastLobbyState();sendRecoverySync(c);saveNetSession();}return true;
            }
            if(d.type==='PEER_VISIBILITY'){
                if(member&&typeof d.hidden==='boolean'){
                    member.away=d.hidden;member.disconnectedAt=d.hidden?Date.now():0;
                    if(!d.hidden&&c.lobbyReady)sendRecoverySync(c);
                    sendNetStatus();saveNetSession();
                }return true;
            }
            if(d.type==='SYNC_REQUEST'){if(member&&c.lobbyReady)sendRecoverySync(c);return true;}
            if(d.type==='LEAVE_SESSION'){
                if(member){
                    if(gamePhase==='gameOver'){
                        c.intentionalClose=true;peerConns=peerConns.filter(x=>x!==c);
                        member.ready=false;member.left=true;member.disconnectedAt=0;
                        try{c.close();}catch(_){}
                        const note=`${member.name} hat das Spiel verlassen.`;
                        if(!leftNotices.includes(note))leftNotices.push(note);
                        for(const rem of peerConns)netSend(rem,{type:'PLAYER_LEFT_NOTICE',msg:note});
                        sendNetStatus();syncRematchButton();saveNetSession();
                    }else if(gamePhase!=='lobby'){abortOnlineGame(`${member.name} hat die Partie verlassen.`);}
                    else{c.intentionalClose=true;peerConns=peerConns.filter(x=>x!==c);players=players.filter(p=>p!==member);try{c.close();}catch(_){}broadcastLobbyState();sendNetStatus();saveNetSession();}
                }return true;
            }
            return false;
        }
        function recoveryClientMessage(d,c) {
            if(!netActive()||isHost)return false;
            if(d.type==='NET_SESSION_GONE'){
                netSession.fatal=true;setNetPause(true,'Die ursprüngliche Sitzung ist nicht mehr verfügbar. Bitte verlassen und neu beitreten.');return true;
            }
            if(d.type==='NET_STATUS'){
                if(typeof d.paused!=='boolean'||typeof d.reason!=='string'||d.reason.length>300)return true;
                if(netSession.hostPaused!==d.paused)netLog('swim.net-status-change',{role:'guest',room:currentRoomCode,state:d.paused?'paused':'active'});
                netSession.hostPaused=d.paused;setNetPause(!netSession.synced||d.paused,d.reason||'Verbindung wird abgeglichen …');return true;
            }
            if(d.type==='NET_SYNC_BEGIN'){
                if(!['lobby','playing','roundEnded','gameOver'].includes(d.phase))return true;
                netSession.syncPhase=d.phase;netSession.synced=false;
                ['modal-round-end','modal-game-over','modal-confirm-swap','screen-pass'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));
                hideHand789Dialog();return true;
            }
            if(d.type==='NET_SYNC_DONE'){
                if(!netSession.syncPhase)return true;
                if(netSession.syncPhase==='lobby'){gamePhase='lobby';showScreen('screen-setup-internet');showLobbyBox();updateLobbyUI();}
                netSession.synced=true;netSession.syncPhase=null;netSession.attempt=0;netSession.failStreak=0;netSession.since=0;joinInProgress=false;
                setNetPause(!!netSession.hostPaused);saveNetSession();return true;
            }
            return false;
        }
        async function connectToInternetLobby(slotCode,pin) {
            if(joinInProgress||hostCreating)return;
            if(!ROOM_SLOTS.includes(String(slotCode))||!/^\d{4}$/.test(String(pin))){showNotice('Ungültiger Raum','Raum-Nr. 1–4 und vierstelligen Zugangscode eingeben.');return;}
            const name=requireOnlineName('inet-online-player-name');
            if(!name)return;
            teardownNetwork();mode='online';isHost=false;players=[];
            leftNotices=[];statsRecorded=false;lastGameKey='';
            currentRoomCode=String(slotCode);roomPin=String(pin);joinInProgress=true;
            netSession={role:'guest',name,token:netToken(),instance:'',nextTry:0,attempt:0,since:Date.now(),synced:false};
            setNetPause(true);await ensureGuestTransport();
        }
        function nextNetRetry(){return Math.min(10000,1000*Math.pow(2,Math.min(4,netSession.attempt||0)))+secureRandomInt(400);}
        async function ensureGuestTransport() {
            if(!netActive()||isHost||netSession.busy||netSession.fatal||document.hidden)return;
            const ns=netSession,generation=networkGeneration;ns.busy=true;
            const valid=()=>netSession===ns&&networkGeneration===generation;
            try{await loadPeerLib();}catch(_){if(valid()){ns.busy=false;ns.nextTry=Date.now()+5000;setNetPause(true,'Internetbibliothek nicht erreichbar. Neuer Versuch folgt.');}return;}
            if(!valid())return;
            ns.busy=false;
            if(!peer||peer.destroyed){
                const p=createDiagnosticPeer('guest',null,internetPeerOptions(1));peer=p;ns.registeredAt=Date.now();
                p.on('open',()=>{if(valid()&&peer===p){ns.nextTry=0;openGuestDataChannel();}});
                p.on('error',err=>{
                    if(!valid()||peer!==p)return;
                    setInternetStatus(networkFailureText(err?.type));
                    if(!p.open){peer=null;try{p.destroy();}catch(_){}}
                    if(!ns.conn?.open){dropGuestTransport();ns.nextTry=Date.now()+nextNetRetry();}
                });
                p.on('disconnected',()=>{if(valid()&&peer===p){ns.nextSignal=0;}});
                return;
            }
            if(peer.open)openGuestDataChannel();
        }
        function openGuestDataChannel() {
            if(!netActive()||isHost||!peer?.open||netSession.conn||netSession.fatal)return;
            const ns=netSession,p=peer,generation=networkGeneration;ns.attempt=(ns.attempt||0)+1;
            let c;try{c=p.connect(ROOM_PREFIX+currentRoomCode,{reliable:true,metadata:{purpose:'resume',protocol:ONLINE_PROTOCOL}});}catch(_){ns.nextTry=Date.now()+nextNetRetry();return;}
            ns.conn=c;ns.connectAt=Date.now();ns.openedAt=0;peerConns=[c];netLog('guest.connect-attempt',{role:'guest',room:currentRoomCode,attempt:ns.attempt});
            const valid=()=>netSession===ns&&peer===p&&networkGeneration===generation&&ns.conn===c&&!c.intentionalClose;
            const failed=()=>{if(!valid())return;netLog('guest.transport-failed',{role:'guest',room:currentRoomCode,attempt:ns.attempt});dropGuestTransport();ns.nextTry=Date.now()+nextNetRetry();if(!ns.since)ns.since=Date.now();ns.failStreak=(ns.failStreak||0)+1;if(ns.failStreak>=3&&peer===p){ns.failStreak=0;netLog('guest.peer-recycled',{role:'guest',room:currentRoomCode,streak:3});peer=null;try{p.destroy();}catch(_){}}};
            c.on('open',()=>{
                if(!valid())return;c.lastRx=Date.now();ns.openedAt=Date.now();ns.synced=false;
                netSend(c,{type:'JOIN_LOBBY',protocol:ONLINE_PROTOCOL,playerName:ns.name,pin:roomPin,resumeToken:ns.token,instance:ns.instance});
            });
            c.on('data',d=>{
                if(!valid()||!validMessage(d))return;c.lastRx=Date.now();
                if(recoveryClientMessage(d,c))return;
                if(!validClientMessage(d))return;
                if(d.type==='ERROR'){ns.fatal=true;const wSec=Math.max(1,Number(d.retryAfterSec)||15);const eMsg=d.reason==='pin-locked'?swimL('Zu viele falsche Zugangscodes. Bitte '+wSec+' Sek. warten.','Too many wrong access codes. Please wait '+wSec+'s.','To vele verkehrte Togangscodes. Bitte '+wSec+' Sek. töven.'):(d.reason==='pin'?swimL('Falscher Zugangscode.','Wrong access code.','Falscher Togangscode.'):d.msg);setNetPause(true,eMsg);return;}
                if(d.type==='ASSIGN_PLAYER_IDX'){
                    if(typeof d.instance!=='string'||!/^[a-f0-9]{48}$/.test(d.instance)||(ns.instance&&ns.instance!==d.instance)){ns.fatal=true;setNetPause(true,'Sitzung stimmt nicht überein. Bitte neu beitreten.');return;}
                    ns.instance=d.instance;ns.assigned=true;ns.synced=false;c.lobbyReady=true;
                    myPlayerIdx=d.idx;players=d.players;customRoomName=d.roomName;
                    netSend(c,{type:'LOBBY_ACK',playerId:players[myPlayerIdx].id});saveNetSession();return;
                }
                if(d.type==='GAME_STATE_UPDATE'||d.type==='ROUND_END_EVENT'||d.type==='GAME_OVER_EVENT')showScreen('screen-game');
                handleClientData(d);
            });
            watchTransportFailure(c,failed);
            c.on('close',failed);c.on('error',failed);
        }
        function recoverHostSignal() {
            if(!netActive()||!isHost||Date.now()<(netSession.nextSignal||0)||document.hidden)return;
            netSession.nextSignal=Date.now()+5000;
            if(peer&&!peer.destroyed){if(peer.disconnected){try{peer.reconnect();}catch(_){}}return;}
            let p;try{p=createDiagnosticPeer('host-recovery',ROOM_PREFIX+currentRoomCode,internetPeerOptions(1));}catch(_){return;}
            peer=p;netSession.claiming=true;netSession.claimAt=Date.now();attachHostTransport(p);
        }
        let netWakeLock=null,netWakeBusy=false,netWakeRetryAt=0,netWakeDenied=false;
        async function updateWakeLock() {
            if(!('wakeLock' in navigator)||netWakeBusy)return;
            const want=netActive()&&!document.hidden;
            if(want&&!netWakeLock&&Date.now()>=netWakeRetryAt){
                netWakeBusy=true;
                try{
                    const lock=await navigator.wakeLock.request('screen');
                    if(!(netActive()&&!document.hidden)){try{await lock.release();}catch(_){}}
                    else{
                        netWakeLock=lock;netWakeDenied=false;netLog('wake-lock',{state:'acquired'});
                        lock.addEventListener('release',()=>{if(netWakeLock===lock){netWakeLock=null;netLog('wake-lock',{state:'released'});}});
                    }
                }catch(e){netWakeRetryAt=Date.now()+30000;if(!netWakeDenied){netWakeDenied=true;netLog('wake-lock',{state:'denied',type:netSafeWord(e?.name)});}}
                finally{netWakeBusy=false;}
            }else if(!want&&netWakeLock){
                const lock=netWakeLock;netWakeLock=null;netWakeBusy=true;
                try{await lock.release();}catch(_){}finally{netWakeBusy=false;}
            }
        }
        function recoveryTick() {
            const now=Date.now(),delayed=now-netTickAt>12000;netTickAt=now;updateWakeLock();
            if(!netActive()||document.hidden)return;
            if(delayed){
                for(const c of peerConns)c.lastRx=now;
                if(isHost)for(const p of players.slice(1))if(p.disconnectedAt)p.disconnectedAt=now;
            }
            if(isHost){
                recoverHostSignal();
                if(netSession.claiming&&now-netSession.claimAt>20000&&peer&&!peer.open){const p=peer;peer=null;try{p.destroy();}catch(_){}netSession.claiming=false;}
                for(const c of [...peerConns]){
                    if(!c.open||now-(c.lastRx||now)>25000){markNetPlayerMissing(c);try{c.close();}catch(_){}continue;}
                    netSend(c,{type:'PING'});
                }
                for(const pl of [...players.slice(1)])if(pl.disconnectedAt&&now-pl.disconnectedAt>NET_GRACE){
                    if(gamePhase==='lobby'){
                        const gone=peerConns.filter(c=>c.peer===pl.peerId);peerConns=peerConns.filter(c=>c.peer!==pl.peerId);
                        for(const c of gone){c.intentionalClose=true;try{c.close();}catch(_){}}
                        players=players.filter(p=>p!==pl);broadcastLobbyState();saveNetSession();
                    }else if(gamePhase!=='gameOver'){abortOnlineGame('Ein Mitspieler ist seit mehr als drei Minuten nicht erreichbar. Bitte eine neue Partie erstellen.');return;}
                }
                sendNetStatus();
            }else{
                if(netSession.fatal)return;
                const c=netSession.conn;
                if(c&&((!c.open&&now-netSession.connectAt>35000)||(c.open&&now-(c.lastRx||now)>25000)||(c.open&&!netSession.synced&&now-(netSession.openedAt||netSession.connectAt)>25000))){dropGuestTransport();netSession.nextTry=now+nextNetRetry();}
                if(peer?.disconnected&&now>=(netSession.nextSignal||0)){
                    netSession.nextSignal=now+5000;try{peer.reconnect();}catch(_){}
                }
                if(peer&&!peer.open&&!peer.disconnected&&now-(netSession.registeredAt||now)>20000){const p=peer;peer=null;dropGuestTransport();try{p.destroy();}catch(_){}}
                if(!netSession.conn&&now>=(netSession.nextTry||0))ensureGuestTransport();
                if(netSession.conn?.open)netSend(netSession.conn,{type:'PING'});
                if(!netSession.since&&!netSession.conn?.open)netSession.since=now;
                if(netSession.since&&now-netSession.since>NET_GRACE){netSession.fatal=true;setNetPause(true,'Host seit drei Minuten nicht erreichbar. Erneut verbinden oder die Sitzung verlassen.');}
            }
        }
        function retryNetNow() {
            if(!netActive())return;
            netSession.fatal=false;netSession.nextTry=0;netSession.nextSignal=0;netSession.since=Date.now();netSession.attempt=0;
            if(!isHost){
                if(netSession.conn?.open){netSend(netSession.conn,{type:'PEER_VISIBILITY',hidden:false});netSend(netSession.conn,{type:'SYNC_REQUEST'});}
                else {dropGuestTransport();ensureGuestTransport();}
            }else recoverHostSignal();
            recoveryTick();
        }
        function onNetVisibility() {
            if(!netActive())return;
            saveNetSession();
            if(isHost){
                if(!document.hidden){for(const c of peerConns)c.lastRx=Date.now();for(const p of players.slice(1))if(p.disconnectedAt)p.disconnectedAt=Date.now();netSession.nextSignal=0;}
                sendNetStatus();
            }else{
                netSend(netSession.conn,{type:'PEER_VISIBILITY',hidden:document.hidden});
                if(!document.hidden){if(netSession.conn)netSession.conn.lastRx=Date.now();netSession.nextTry=0;netSession.nextSignal=0;netSession.since=Date.now();netSession.fatal=false;setNetPause(true);netSend(netSession.conn,{type:'SYNC_REQUEST'});}
            }
            if(!document.hidden){netTickAt=Date.now();recoveryTick();}
            updateWakeLock();
        }
        async function restoreNetSession() {
            const d=storedNetSession();if(!d){showNotice('Keine Sitzung','Kein gültiger Wiederherstellungspunkt vorhanden.');return;}
            teardownNetwork();mode='online';currentRoomCode=d.room;roomPin=d.pin;customRoomName=`Raum${roomNumber(d.room)}`;
            isHost=d.role==='host';myPlayerIdx=isHost?0:0;
            netSession={role:d.role,name:d.name,instance:d.instance,token:d.token,nextSignal:0,nextTry:0,attempt:0,since:Date.now(),synced:false};
            if(isHost){
                players=d.players;starterPending=d.starterPending;playerTurnCounts=d.playerTurnCounts.slice();roundStartPlayerIdx=d.roundStartPlayerIdx;deck=d.deck;discardPile=d.discardPile;centerCards=d.centerCards;currentPlayerIdx=d.currentPlayerIdx;knockerIdx=d.knockerIdx;consecutivePasses=d.consecutivePasses;roundNumber=d.roundNumber;lastSwappedCenterIdx=d.lastSwappedCenterIdx;isNewCenterCards=d.isNewCenterCards;gamePhase=d.gamePhase;roundId=d.roundId;turnId=d.turnId;hand789Decision=d.hand789Decision;gameStarted=d.gameStarted;lastRoundPayload=d.lastRoundPayload;lastWinnerName=d.lastWinnerName;matchHistory=validStats(d.matchHistory)?d.matchHistory:[];
                for(const p of players.slice(1)){p.ready=false;p.away=false;p.disconnectedAt=Date.now();}
                if(gamePhase==='playing'){showScreen('screen-game');renderBoard();}
                else if(gamePhase==='roundEnded'&&lastRoundPayload){showScreen('screen-game');renderRoundEndModal(lastRoundPayload);}
                else if(gamePhase==='gameOver'){showScreen('screen-game');showWinnerModal(lastWinnerName);}
                else{showScreen('screen-setup-internet');showLobbyBox();updateLobbyUI();}
                setNetPause(true,'Sitzung geladen. Derselbe Raum wird wieder angemeldet …');
                try{await loadPeerLib();recoverHostSignal();}catch(_){setNetPause(true,'Vermittlung nicht erreichbar. Erneut verbinden.');}
            }else{players=[];showScreen('screen-setup-internet');setNetPause(true);await ensureGuestTransport();}
            saveNetSession();updateRestoreButton();
        }
        document.addEventListener('visibilitychange',onNetVisibility);
        window.addEventListener('pageshow',e=>{if(e.persisted)onNetVisibility();updateRestoreButton();});
        window.addEventListener('pagehide',()=>saveNetSession());
        document.addEventListener('resume',()=>{netLog('environment.resume');onNetVisibility();});
        document.addEventListener('freeze',()=>{netLog('environment.freeze');saveNetSession();});
        window.addEventListener('online',()=>{if(netActive())retryNetNow();});
        window.addEventListener('offline',()=>{if(netActive())setNetPause(true,'Netzwerk offline. Warte auf Internetverbindung …');});
        setInterval(recoveryTick,2000);
        setTimeout(updateRestoreButton,0);

        /* v4.5.4 */
        const localNameDrafts = new Map();
        let lastRematchId = '';
        let leftNotices = [];
        let statsRecorded = false;
        let lastGameKey = '';
        const SWIM_RECORDED_KEY = 'schwimmen_recorded_games_v1';
        function isSwimGameRecorded(key) {
            if (!key) return false;
            try {
                const arr = JSON.parse(sessionStorage.getItem(SWIM_RECORDED_KEY) || '[]');
                return Array.isArray(arr) && arr.includes(key);
            } catch (_) { return false; }
        }
        function markSwimGameRecorded(key) {
            if (!key) return;
            try {
                const arr = JSON.parse(sessionStorage.getItem(SWIM_RECORDED_KEY) || '[]');
                const next = Array.isArray(arr) ? arr.filter(x => x !== key) : [];
                next.push(key);
                while (next.length > 30) next.shift();
                sessionStorage.setItem(SWIM_RECORDED_KEY, JSON.stringify(next));
            } catch (_) {}
        }
        function currentSwimGameKey() {
            if (lastGameKey) return lastGameKey;
            if (mode === 'online' && netSession?.instance) return netSession.instance + ':' + (roundId || String(roundNumber));
            return '';
        }
        function roundHandMarkup(hand) {
            if(!Array.isArray(hand)||hand.length!==3)return '<div class="round-hand-352">Keine Karten in dieser Runde.</div>';
            const symbols={H:'♥',D:'♦',C:'♣',S:'♠'};
            return '<div class="round-hand-352" aria-label="Handkarten">'+hand.map(c=>{
                const label=escapeHTML(c.rank+' '+(symbols[c.suit]||'?'));
                return '<span class="round-card-wrap-400"><span class="round-card-400" role="img" aria-label="'+label+'">'+cardSvg400(c)+'</span><span class="round-card-label-400">'+label+'</span></span>';
            }).join('')+'</div>';
        }

function nameStorageKey(id){return 'schwimmen_manual_name_'+id;}
function loadManualName(id){try{const v=localStorage.getItem(nameStorageKey(id));return typeof v==='string'?v.trim().slice(0,40):'';}catch(_){return '';}}
function saveManualName(input){
 const value=input.value.trim().slice(0,40);
 try{if(value)localStorage.setItem(nameStorageKey(input.id),value);else localStorage.removeItem(nameStorageKey(input.id));}catch(_){}
}

        function setupNameEditors() {
            for(const input of document.querySelectorAll('input[id="inet-online-player-name"],input[id^="input-p-"]')){
                input.readOnly=false;input.disabled=false;input.autocomplete='nickname';input.setAttribute('autocapitalize','words');input.spellcheck=false;input.maxLength=40;
                if(input.dataset.editorReady==='1')continue;
                input.dataset.editorReady='1';
                const savedName=loadManualName(input.id);
                if(savedName&&!(input.id.startsWith('input-p-')&&localNameDrafts.has(input.id))&&input.dataset.nameEdited!=='1'){input.value=savedName;input.dataset.nameSeeded='1';}
                input.addEventListener('input',()=>saveManualName(input));
                input.addEventListener('change',()=>saveManualName(input));
                const selectAll=()=>{input.select();try{input.setSelectionRange(0,input.value.length);}catch(_){}requestAnimationFrame(()=>{if(document.activeElement===input){input.select();try{input.setSelectionRange(0,input.value.length);}catch(_){}}});};
                input.addEventListener('focus',selectAll);
                input.addEventListener('mouseup',e=>{if(document.activeElement===input&&input.selectionStart===0&&input.selectionEnd===input.value.length)e.preventDefault();});
                input.addEventListener('input',()=>{input.dataset.nameEdited='1';input.dataset.nameSeeded='1';});
            }
        }
        function syncRematchButton() {
            const button=document.getElementById('btn-rematch');if(!button)return;
            const hintEl=document.getElementById('rematch-hint');
            const guest=mode==='online'&&!isHost;
            const remaining=players.filter(p=>!p.left);
            const tooFew=mode==='online'&&remaining.length<2;
            button.disabled=gamePhase!=='gameOver'||guest||netBlocked()||tooFew;
            const baseHint=guest?'Der Host kann im gleichen Raum eine neue Partie starten.':tooFew?'Zu wenige Spieler übrig – bitte eine neue Lobby erstellen.':netBlocked()?'Warte auf die Wiederverbindung aller Spieler.':'Gleiche Spieler · neue Karten · alle starten mit drei Leben.';
            if(hintEl)hintEl.textContent=leftNotices.length?(leftNotices.join(' ')+' '+baseHint):baseHint;
        }
        function clearEndOverlays() {
            resetMatchHistory();
            leftNotices=[];statsRecorded=false;lastGameKey='';
            stopWinnerCelebration();
            ['modal-game-over','modal-round-end','modal-confirm-swap','modal-lives-overview','screen-pass'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));
            hand789Decision=null;hideHand789Dialog();resetSelections();
        }
        function restartSameRoom() {
            if(gamePhase!=='gameOver'||netBlocked()||(mode==='online'&&!isHost))return;
            const staying=mode==='online'?players.filter(p=>!p.left):players;
            if(mode==='online'&&(staying.length<2||!staying.slice(1).every(p=>p.ready!==false&&peerConns.some(c=>c.peer===p.peerId&&c.open&&c.lobbyReady))))return;
            const id=newRoundId();
            const shrunk=mode==='online'&&staying.length!==players.length;
            if(mode==='online'){
                players=staying;
                for(const c of peerConns)if(c.open)netSend(c, {type:'REMATCH_START',id});
                if(shrunk)broadcastLobbyState();
            }
            clearEndOverlays();
            players.forEach(p=>{p.lives=3;p.hand=[];p.isSwimming=false;p.isOut=false;p.hand789Declined=false;});
            roundNumber=1;roundStartPlayerIdx=0;currentPlayerIdx=0;knockerIdx=null;playerTurnCounts=players.map(()=>0);consecutivePasses=0;turnId=0;hasMovedLocal=false;
            lastSwappedCenterIdx=null;isNewCenterCards=false;discardPile=[];lastRoundPayload=null;lastWinnerName='';
            gameStarted=mode==='online';showScreen('screen-game');initRound();saveNetSession();
        }

        /* v4.5.4: menu rules; opening/closing does not alter game or network state. */
        let rulesReturnFocus=null, rulesPreviousOverflow='', rulesBgScreen=null, rulesBgWasInert=false;
        function openGameRules() {
            cancelCardSwipe();
            if(!document.getElementById('modal-changelog').classList.contains('hidden'))return;
            const modal=document.getElementById('modal-game-rules');
            if(!modal.classList.contains('hidden'))return;
            rulesReturnFocus=document.activeElement;
            const activeScreenId=document.documentElement.getAttribute('data-app-screen')||'screen-menu';
            rulesBgScreen=document.getElementById(activeScreenId)||document.getElementById('screen-menu');
            rulesBgWasInert=rulesBgScreen.hasAttribute('inert');rulesBgScreen.setAttribute('inert','');
            rulesPreviousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
            modal.classList.remove('hidden');document.getElementById('game-rules-content').scrollTop=0;
            document.getElementById('btn-close-game-rules')?.focus();
        }
        function closeGameRules() {
            const modal=document.getElementById('modal-game-rules');if(modal.classList.contains('hidden'))return;
            modal.classList.add('hidden');
            if(rulesBgScreen&&!rulesBgWasInert)rulesBgScreen.removeAttribute('inert');
            rulesBgScreen=null;
            document.body.style.overflow=rulesPreviousOverflow;
            if(rulesReturnFocus?.isConnected)rulesReturnFocus.focus();
            rulesReturnFocus=null;
        }
        function handleRulesKeys(event) {
            if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeGameRules();return;}
            if(event.key!=='Tab')return;
            const focusable=[...document.getElementById('modal-game-rules').querySelectorAll('button,[tabindex="0"]')].filter(el=>!el.disabled);
            const first=focusable[0],last=focusable[focusable.length-1];
            if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
            else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
        }


        let changelogReturnFocus=null, changelogPreviousOverflow='', changelogMenuWasInert=false;
        function openChangelog(game) {
  const modal = document.getElementById('modal-changelog');
  const targetGame = game || 'schwimmen';
  if (modal) modal.dataset.game = targetGame;
  const box = document.getElementById('changelog-content');
  if (!box) return;
  const lang = (window.gameLanguage === 'en' || window.gameLanguage === 'pd') ? window.gameLanguage : 'de';
  const ver = document.querySelector('meta[name="application-version"]')?.content || '';
  const headingMap = {
    de: {
      title: 'Was ist neu in Partygames ' + ver + '?',
      sub: 'Alle Neuerungen und Verbesserungen im Überblick.',
      note: 'Neueste Version zuerst.'
    },
    en: {
      title: "What's new in Partygames " + ver + '?',
      sub: 'All recent updates and improvements at a glance.',
      note: 'Newest version first.'
    },
    pd: {
      title: 'Wat is nee in Partygames ' + ver + '?',
      sub: 'All neejen Saken un Verbetern op eenen Blick.',
      note: 'Neeste Verschoon toeerst.'
    }
  }[lang];

  const renderHistory = (releaseObj) => {
    const entries = window.PartygamesReleases?.all ? window.PartygamesReleases.all(releaseObj) : (releaseObj?.history || []);
    const itemsHtml = entries.slice(0, 30).map(entry => {
      const notes = (entry.changes && (entry.changes[lang] || entry.changes.de)) || [];
      const lis = notes.map(n => '<li>' + escapeHTML(n) + '</li>').join('');
      return '<h3>Version ' + escapeHTML(entry.version) + '</h3><ul>' + lis + '</ul>';
    }).join('');
    box.innerHTML = '<h3>' + escapeHTML(headingMap.title) + '</h3>' +
      '<p class="rules-note">' + escapeHTML(headingMap.sub) + ' · ' + escapeHTML(headingMap.note) + '</p>' +
      (itemsHtml || '<p class="rules-note">Version ' + escapeHTML(ver) + '</p>');
  };

  renderHistory({ version: ver, history: [] });

  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      const ch = new MessageChannel();
      const t = setTimeout(() => { try { ch.port1.close(); } catch(_){} }, 2000);
      ch.port1.onmessage = ev => {
        clearTimeout(t);
        try { ch.port1.close(); } catch(_){}
        if (ev.data && Array.isArray(ev.data.history)) renderHistory(ev.data);
      };
      navigator.serviceWorker.controller.postMessage({ type: 'GET_RELEASE' }, [ch.port2]);
    }
  } catch (_) {}

  if (typeof openRulesOverlay === 'function') openRulesOverlay('modal-changelog');
  else modal?.classList.remove('hidden');
}
        function closeChangelog() {
            const modal=document.getElementById('modal-changelog');if(modal.classList.contains('hidden'))return;
            modal.classList.add('hidden');
            if(!changelogMenuWasInert)document.getElementById('screen-menu').removeAttribute('inert');
            document.body.style.overflow=changelogPreviousOverflow;
            if(changelogReturnFocus?.isConnected)changelogReturnFocus.focus();changelogReturnFocus=null;
        }
        function handleChangelogKeys(event) {
            if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeChangelog();return;}
            if(event.key!=='Tab')return;
            const focusable=[...document.getElementById('modal-changelog').querySelectorAll('button,[tabindex="0"]')].filter(el=>!el.disabled);
            const first=focusable[0],last=focusable[focusable.length-1];
            if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
            else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
        }

        /* Original Classic deck renderer. Only artwork changes: card data/rules remain unchanged. */
        const deck400Cache = new Map();
        function cardSvg400(card) {
            const key=card.suit+':'+card.rank+(card.brand?':'+card.brand:'');
            if(deck400Cache.has(key))return deck400Cache.get(key);
            const suit=card.suit,rank=card.rank;
            const ink=['H','D'].includes(suit)?'#b5263b':'#101010';
            const cornerSuit=suit==='C'?'C-corner':suit;
            const corner=`<g fill="${ink}" color="${ink}"><text class="deck400-index" x="17" y="31" text-anchor="middle" font-size="${rank==='10'?29:35}" font-weight="700">${escapeHTML(rank)}</text><use href="#deck400-${cornerSuit}" x="6" y="36" width="26" height="28"/></g>`;
            let art='';
            const pip=(x,y,size=30,rotate=false)=>`<use class="deck400-pip" href="#deck400-${suit}" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" color="${ink}"${rotate?` transform="rotate(180 ${x} ${y})"`:''}/>`;
            if(['K','D','B'].includes(rank)){
                const palette={H:['#316257','#ae3044','#44342d'],D:['#b4394b','#254c70','#59422e'],C:['#2d5776','#926d3c','#292e36'],S:['#273c60','#8d3448','#46332e']}[suit];
                const half=`<g transform="translate(30 38)" style="--court-main:${palette[0]};--court-accent:${palette[1]};--court-hair:${rank==='D'?'#e8c169':palette[2]}"><use class="deck400-court-half" href="#deck400-court-${rank}" width="100" height="74"/><use href="#deck400-${suit}" x="42" y="56" width="16" height="16" color="#f2d58c"/></g>`;
                art=`<rect x="30" y="37" width="100" height="150" rx="2" fill="#fff4dc" stroke="#b6934c" stroke-width="1.4"/>${half}<g transform="rotate(180 80 112)">${half}</g><path d="M31 112H129" stroke="#9b7d3e" stroke-width="1.4"/><path d="M74 112L80 108L86 112L80 116Z" fill="#e6c36b" stroke="#82682f" stroke-width=".7"/>`;
            }else if(rank==='A'){
                const aceLabel=escapeHTML(card.brand||'SCHWIMMEN');
                art=pip(80,108,80)+`<path d="M49 157H111M63 162H97" stroke="#c7b28c" stroke-width=".8"/><text x="80" y="177" text-anchor="middle" font-family="Georgia,serif" font-size="8" letter-spacing="1.8" fill="#8a785e">${aceLabel}</text>`;
            }else{
                const layouts={
                    '2':[[80,63],[80,161]],
                    '3':[[80,63],[80,112],[80,161]],
                    '4':[[55,63],[105,63],[55,161],[105,161]],
                    '5':[[55,63],[105,63],[80,112],[55,161],[105,161]],
                    '6':[[55,63],[105,63],[55,112],[105,112],[55,161],[105,161]],
                    '7':[[55,63],[105,63],[55,112],[105,112],[55,161],[105,161],[80,87]],
                    '8':[[55,63],[105,63],[55,112],[105,112],[55,161],[105,161],[80,87],[80,137]],
                    '9':[[55,55],[105,55],[55,93],[105,93],[55,131],[105,131],[55,169],[105,169],[80,112]],
                    '10':[[55,55],[105,55],[55,93],[105,93],[55,131],[105,131],[55,169],[105,169],[80,74],[80,150]]
                };
                art=(layouts[rank]||[]).map(([x,y])=>pip(x,y,['2','3','4','5','6','7','8'].includes(rank)?32:30,y>112)).join('');
            }
            const suitName={H:'HERZ',D:'KARO',C:'KREUZ',S:'PIK'}[suit];
            const redSuit=suit==='H'||suit==='D';
            const suitLabel=`<g class="deck423-suit-label" aria-hidden="true"><text x="80" y="212" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="21" font-weight="900" letter-spacing=".4" fill="${redSuit?'#bf243b':'#101010'}" stroke="#101010" stroke-width="${redSuit?'.75':'.3'}" stroke-linejoin="round" paint-order="stroke fill">${suitName}</text></g>`;
            const svg=`<svg xmlns="http://www.w3.org/2000/svg" class="deck400-card" viewBox="0 0 160 224" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><rect x=".7" y=".7" width="158.6" height="222.6" rx="12" fill="url(#deck400-paper)" stroke="#d5c8b3" stroke-width="1.1"/>${art}${corner}<g transform="rotate(180 80 112)">${corner}</g>${suitLabel}</svg>`;
            deck400Cache.set(key,svg);return svg;
        }

        /* v4.5.4: first-turn knock explanation. */
        let firstTurnKnockReturnFocus=null;
        function showFirstTurnKnockInfo() {
            const modal=document.getElementById('modal-first-turn-knock');
            if(!modal.classList.contains('hidden'))return;
            firstTurnKnockReturnFocus=document.activeElement;
            modal.classList.remove('hidden');
            document.getElementById('btn-close-first-turn-knock')?.focus();
        }
        function closeFirstTurnKnockInfo() {
            const modal=document.getElementById('modal-first-turn-knock');
            if(modal.classList.contains('hidden'))return;
            modal.classList.add('hidden');
            if(firstTurnKnockReturnFocus?.isConnected)firstTurnKnockReturnFocus.focus();
            firstTurnKnockReturnFocus=null;
        }
        document.addEventListener('keydown',event=>{
            if(event.key==='Tab'&&!document.getElementById('modal-first-turn-knock').classList.contains('hidden')){event.preventDefault();document.getElementById('btn-close-first-turn-knock')?.focus();}
            if(event.key==='Escape'&&!document.getElementById('modal-first-turn-knock').classList.contains('hidden')){
                event.preventDefault();event.stopPropagation();closeFirstTurnKnockInfo();
            }
        });

        function swimmingReturnToMenu() {
            if (shouldProtectReload() && typeof window.pgConfirm === 'function') {
                window.pgConfirm('Schwimmen verlassen? Eine laufende Sitzung wird beendet.', () => leaveLobby());
                return;
            }
            if (shouldProtectReload() && !collectionConfirm('Schwimmen verlassen? Eine laufende Sitzung wird beendet.')) return;
            leaveLobby();
        }

        function swimRenderOutcome() {
            if (gamePhase !== 'gameOver') return;
            const en = window.gameLanguage === 'en', pd = window.gameLanguage === 'pd';
            const draw = players.length > 0 && players.every(p => p.isOut), humansOut = !draw && swimHumansOut();
            document.getElementById('winner-heading').textContent = draw ? (en ? 'Draw' : pd ? 'Unentscheeden' : 'Unentschieden') : humansOut ? (en ? 'GAME OVER' : pd ? 'SPÖL VORBI' : 'PARTIE BEENDET') : (en ? 'WINNER!' : pd ? 'WINNER!' : 'GEWINNER!');
            document.getElementById('winner-summary').textContent = draw ? (en ? 'All remaining players were eliminated at the same time.' : pd ? 'All de letzten Spelers sünd togliek utscheeden.' : 'Alle letzten Spieler sind gleichzeitig ausgeschieden.') : humansOut ? (en ? 'All human players have been eliminated. The AI opponents do not play on without you.' : pd ? 'All de Minschen sünd utscheeden. De KI-Gegners spölt ahn jo nich wieder.' : 'Alle menschlichen Spieler sind ausgeschieden. Die KI-Gegner spielen nicht ohne euch weiter.') : (en ? 'All other players have been eliminated!' : pd ? 'All de annern Spelers sünd utscheeden!' : 'Alle anderen Spieler sind ausgeschieden!');
            if (draw) document.getElementById('winner-name').textContent = en ? 'Draw' : pd ? 'Unentscheeden' : 'Unentschieden';
            else if (humansOut && players.filter(p => !p.isOut).length > 1) document.getElementById('winner-name').textContent = en ? 'AI opponents' : pd ? 'KI-Gegners' : 'KI-Gegner';
            const crown = document.querySelector('#modal-game-over .winner-crown');
            if (crown) crown.textContent = humansOut ? '🤖' : '👑';
        }
        function syncSwimRosterLang() {
            const list = document.getElementById('player-inputs-list');
            if (!list) return;
            const posTitle = window.collectionL ? window.collectionL('Position ändern', 'Change position', 'Positschoon ännern') : 'Position ändern';
            const posPrefix = window.collectionL ? window.collectionL('Position von Spieler ', 'Position of player ', 'Positschoon vun Speler ') : 'Position von Spieler ';
            const plPrefix = window.gameLanguage === 'en' ? 'Player ' : window.gameLanguage === 'pd' ? 'Speler ' : 'Spieler ';
            const actLbl = window.collectionL ? window.collectionL('Aktiv', 'Active', 'Aktiv') : 'Aktiv';
            const pauseLbl = window.collectionL ? window.collectionL('Pause', 'Paused', 'Pause') : 'Pause';
            const activeCount = window.pgCountActive(localActiveFlags, playerCount);
            const minLockTitle = window.pgMinActiveTitle(2);
            list.querySelectorAll('.swim-player-setup-row').forEach((row, i) => {
                const posSel = row.querySelector('.pg-roster-pos');
                if (posSel) { posSel.title = posTitle; posSel.setAttribute('aria-label', posPrefix + (i + 1)); }
                const inp = row.querySelector('input[id^="input-p-"]');
                if (inp) {
                    inp.setAttribute('aria-label', plPrefix + (i + 1));
                    if (!loadManualName(inp.id) && inp.dataset.nameEdited !== '1') {
                        const m = /^(?:Spieler|Player|Speler) (\d+)$/.exec(inp.value.trim());
                        if (m) {
                            const nextAuto = plPrefix + m[1];
                            inp.value = nextAuto;
                            localNameDrafts.set(inp.id, nextAuto);
                        }
                    }
                }
                const tgBtn = row.querySelector('.pg-roster-toggle');
                if (tgBtn) {
                    const isAct = localActiveFlags[i] !== false;
                    const lockPause = isAct && activeCount <= 2;
                    tgBtn.textContent = isAct ? actLbl : pauseLbl;
                    tgBtn.disabled = lockPause;
                    if (lockPause) { tgBtn.title = minLockTitle; tgBtn.setAttribute('aria-label', minLockTitle); }
                    else { tgBtn.removeAttribute('title'); tgBtn.removeAttribute('aria-label'); }
                }
            });
            syncSwimSlot1PosSelects();
        }
        window.addEventListener('collection-languagechange', swimRenderOutcome);
        window.addEventListener('collection-languagechange', syncSwimRosterLang);

        window.CollectionNameSources = window.CollectionNameSources || [];
        window.CollectionNameSources.push(() => Array.isArray(players) ? players.map(p => p?.name).filter(Boolean) : []);

        window.swimOnlineSnapshot = () => ({
            mode,
            isHost,
            gamePhase,
            registered: !!peer?.open,
            room: currentRoomCode,
            reloadProtection: shouldProtectReload(),
            wakeLockActive: !!netWakeLock
        });

        Object.defineProperty(window, 'soundOn', {
            get: () => soundOn,
            configurable: true
        });

        Object.assign(window, {
            escapeHTML,
            showScreen,
            setPlayerCount,
            startLocalGame,
            leaveLobby,
            initInternetHost,
            showInternetJoin,
            refreshPublicRooms,
            openDirectPinModal,
            closePinModal,
            submitPin,
            copyRoomInvitation,
            startOnlineGame,
            restoreNetSession,
            retryNetNow,
            revealHand,
            chooseStarter,
            chooseHand789,
            actionSwap789,
            actionHostUndo,
            handleSmartSwapClick,
            closeConfirmModal,
            confirmSwapAllAction,
            actionPass,
            actionKnock,
            toggleSound,
            playKnock,
            triggerNextRound,
            resetGameToSetup,
            toggleLivesModal,
            restartSameRoom,
            openMatchStats,
            closeMatchStats,
            stopWinnerCelebration,
            openGameRules,
            closeGameRules,
            handleRulesKeys,
            openChangelog,
            closeChangelog,
            handleChangelogKeys,
            closeFirstTurnKnockInfo,
            shouldProtectReload,
            cardSvg400,
            swimmingReturnToMenu,
            swimRenderOutcome
        });

})();