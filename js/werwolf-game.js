(()=>{ 'use strict';const app=document.getElementById('ww-app'),out=document.getElementById('ww-content'),menu=document.getElementById('screen-menu');
const wwPal=i=>window.collectionPlayerPalette(i);
const wwSlotPal=i=>wwPal(people[i]&&Number.isInteger(people[i].slotIdx)?people[i].slotIdx:i);
function wwNamedMarkup(name,idx){
 const pal=wwSlotPal(idx);
 return `<span data-no-translate style="color:${pal.color};font-weight:800">${esc(name)}</span>`;
}
const art=[
'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7M10 8h4"/>',
'<path d="m3 3 7 5h4l7-5-1 11-5 7H9l-5-7L3 3Zm3 8 4 2m8-2-4 2m-4 3 2 3 2-3"/>',
'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
'<path d="M9 3h6m-5 0v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 15h10"/><path d="M10 18h1m3-1h1"/>',
'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
'<path d="M12 20S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11ZM3 21 21 3m-5 0h5v5M3 17v4h4"/>',
'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><path d="m7 12 3-2 3 2M16 10v4"/>'
];
function icon(r){return `<svg class="ww-role-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${art[r]}</svg>`}
const roles=[
 {name:'Dorfbewohner',max:29,desc:'Du gehörst zum Dorf. Diskutiere am Tag mit und finde die Werwölfe.'},
 {name:'Werwolf',max:15,desc:'Du gehörst zu den Werwölfen. Wählt nachts gemeinsam ein Opfer und bleibt tagsüber unentdeckt.'},
 {name:'Seherin',max:1,desc:'Du gehörst zum Dorf. Frage die Spielleitung nachts nach der Zugehörigkeit einer Person.'},
 {name:'Hexe',max:1,desc:'Du gehörst zum Dorf. Du hast im gesamten Spiel einen Heiltrank und einen Gifttrank. Die Spielleitung verwaltet die Tränke.'},
 {name:'Jäger',max:1,desc:'Du gehörst zum Dorf. Wenn du stirbst, darfst du eine weitere Person mit in den Tod nehmen. Die Spielleitung führt dies anschließend aus.'},
 {name:'Amor',max:1,desc:'Du gehörst zum Dorf. Wähle in der ersten Nacht zwei Verliebte. Du darfst dich selbst wählen. Die Spielleitung trägt das Paar verdeckt ein. Stirbt einer, stirbt der andere mit.'},
 {name:'Blinzelndes Mädchen',max:1,desc:'Du gehörst zum Dorf. Während die Werwölfe nachts wach sind, darfst du vorsichtig und heimlich blinzeln, um sie zu erkennen. Achte darauf, nicht entdeckt zu werden.'}
];
const NIGHT_STEPS=[
 {id:'amor',roleIdx:5,firstNightOnly:true,title:'Amor wählt Verliebte',say:'„Alle schließen die Augen. Amor öffnet die Augen und zeigt auf zwei Personen, die sich unsterblich ineinander verlieben.“',hint:'Tippe unten die zwei Verliebten an und lass Amor danach wieder schlafen.'},
 {id:'lovers',roleIdx:5,firstNightOnly:true,title:'Verliebte wecken',say:'„Amor schläft wieder ein. Ich gehe nun herum und tippe die beiden Verliebten unauffällig an. Wenn du angetippt wurdest, öffne leise die Augen, schau dich kurz um und schließe sie danach wieder.“',hint:'Erst weitergehen, wenn beide sich erkannt und die Augen wieder geschlossen haben.'},
 {id:'seer',roleIdx:2,firstNightOnly:false,title:'Seherin befragt eine Person',say:'„Die Seherin öffnet die Augen und zeigt auf eine Person. Ich zeige dir stumm, ob sie zu den Werwölfen gehört.“',hint:'Nicke oder schüttle den Kopf (Daumen hoch/runter) und schicke die Seherin danach wieder schlafen.'},
 {id:'wolves',roleIdx:1,firstNightOnly:false,title:'Werwölfe wählen ein Opfer',say:'„Die Werwölfe öffnen die Augen und einigen sich leise auf ein gemeinsames Opfer für diese Nacht.“',hint:'Merke dir das gewählte Opfer für den Tagesanbruch (oder nutze unten das markierte Nacht-Opfer). Danach schließen die Werwölfe die Augen.'},
 {id:'witch',roleIdx:3,firstNightOnly:false,title:'Hexe (Heiltrank & Gifttrank)',say:'„Die Hexe öffnet die Augen. Ich zeige dir das heutige Nachtopfer – möchtest du deinen Heiltrank einsetzen oder deinen Gifttrank nutzen?“',hint:'Jeder Trank steht nur einmal pro Partie zur Verfügung. Danach schließt die Hexe die Augen.'}
];
let amounts=[2,2,1,1,1,0,0],names=Array.from({length:30},(_,i)=>'Spieler '+(i+1)),edited=Array(30).fill(false),activeFlags=Array(30).fill(true);
let hideRoleDetail=false,mayorMode='off';
function saveWWSetup(){try{localStorage.setItem('collection-werwolf-setup',JSON.stringify({names,edited,activeFlags,hideRoleDetail,mayorMode}))}catch(_){}}
try{const st=JSON.parse(localStorage.getItem('collection-werwolf-setup'));if(st&&Array.isArray(st.names)){names=names.map((n,i)=>{const v=typeof st.names[i]==='string'?st.names[i].trim().slice(0,32):'';return v||n;});edited=edited.map((v,i)=>st.edited?.[i]===true&&names[i]!=='Spieler '+(i+1));if(Array.isArray(st.activeFlags))activeFlags=activeFlags.map((_,i)=>st.activeFlags[i]!==false);hideRoleDetail=st.hideRoleDetail===true;mayorMode=st.mayorMode==='tiebreak'?'tiebreak':'off';}}catch(_){}
let people=[],phase='setup',deal=0,shown=false,previousFocus=null,pending=-1,revealTarget=-1,lovers=[],selected=[],loveLocked=false,deathHistory=[];
let nightLovePick=[],loversTapped=[],dayNumber=1,nightStepIdx=0,nightTarget=-1,nightHealed=false,nightPoisonTarget=-1,lastNightDeaths=[],votes=[],statsRecorded=false,hunterShotPending=null,hunterShotDone=false;
const esc=window.escapeHTML;
const btn=(t,a,primary=false)=>`<button type="button" data-ww="${a}" class="${primary?'ww-primary':''} ${['revealShow','loveGate','loveOpen','loveSave','kill','undo','banish'].includes(a)?'ww-admin':''}">${esc(t)}</button>`;
let moderatorRoles=false,moderatorResume=null,gameHideRoleDetail=false,gameMayorEnabled=false,mayorIdx=-1,mayorLostNotice=false,mayorReturnFn=null,lastBanishInfo=null,lastHunterResultInfo=null,witchHealUsed=false,witchPoisonUsed=false;
const sideName=p=>p.role===1?'Werwolf':'Dorfseite';
const publicRoleName=p=>gameHideRoleDetail?sideName(p):roles[p.role].name;
const publicIcon=p=>icon(gameHideRoleDetail?(p.role===1?1:0):p.role);
const witchAlive=()=>people.some(p=>p.role===3&&!p.dead);
function hunterHint(list){
 if(!list.length)return '';
 if(gameHideRoleDetail)return amounts[4]>0?'<p class="ww-note">🏹 <strong>Jäger-Hinweis:</strong> Falls die ausgeschiedene Person der Jäger ist, wählt er jetzt mündlich ein Ziel – die Spielleitung markiert es auf der Übersicht.</p>':'';
 if(hunterShotDone)return '';
 return list.some(i=>people[i]?.role===4)?'<p class="ww-note">🏹 <strong>Jäger-Hinweis:</strong> Der Jäger darf jetzt noch eine Person bestimmen, die mit ausscheidet.</p>':'';
}
function findDeadHunter(list){
 if(gameHideRoleDetail||hunterShotDone||!Array.isArray(list))return -1;
 const idx=list.find(i=>people[i]?.role===4);
 return typeof idx==='number'&&aliveIndices().length>0?idx:-1;
}
function renderHunterShotBox(hunterIdx){
 const targets=aliveIndices();
 if(!targets.length)return '';
 const hName=people[hunterIdx]?wwNamedMarkup(people[hunterIdx].name,hunterIdx):'Jäger';
 return `<div class="ww-box"><h3>🏹 Jäger-Schuss</h3><p class="ww-note">${hName} ist ausgeschieden und darf jetzt noch eine lebende Person mit in den Tod nehmen (ein verliebter Partner stirbt automatisch mit).</p>${targets.map(i=>`<button type="button" data-ww="hunterPick-${i}" class="ww-selection-button"><span>Jäger-Schuss: </span>${wwNamedMarkup(people[i].name,i)}</button>`).join('')}${btn('Schuss überspringen (niemand)','hunterSkip')}</div>`;
}
function renderBanishResult(banishedIdx,removed){
 phase='banishResult';moderatorRoles=false;lastBanishInfo={banishedIdx,removed};
 paint(`<div class="ww-guide-banner ww-phase-vote"><span class="ww-phase-tag">Tag ${dayNumber} · Verbannung</span><h2>${wwNamedMarkup(people[banishedIdx].name,banishedIdx)} wurde verbannt!</h2>${scriptBox('Spielleitung vorlesen','„Das Dorf hat entschieden: '+people[banishedIdx].name+(gameHideRoleDetail?' verlässt das Dorf. Es wird aufgedeckt, ob die Person zum Dorf oder zu den Werwölfen gehörte.“':' verlässt das Dorf. Die Rolle wird aufgedeckt.“'))}<p>${gameHideRoleDetail?'Aufgedeckte Zugehörigkeit':'Aufgedeckte Rolle'}: <strong>${esc(publicRoleName(people[banishedIdx]))}</strong></p>${removed.length>1?`<p class="ww-note">Mitgestorben: ${removed.slice(1).map(i=>wwNamedMarkup(people[i].name,i)+' ('+esc(publicRoleName(people[i]))+')').join(', ')}</p>`:''}${hunterHint(removed)}${mayorSuccessorBanner()}${btn('Nächste Nacht beginnen →','nextNightFromDay',true)}${btn('Zur Dorf-Übersicht','board')}</div>`);
}
function renderHunterBoardPrompt(info){
 const removed=Array.isArray(info.removed)?info.removed:[];
 const hIdx=info.hunterIdx;
 phase='hunterShot';moderatorRoles=false;
 paint(`<div class="ww-guide-banner ww-phase-dawn"><span class="ww-phase-tag">Tag ${dayNumber} · Jäger-Schuss</span><h2>${wwNamedMarkup(people[hIdx].name,hIdx)} ist ausgeschieden!</h2>${removed.length>1?`<p class="ww-note">Mitgestorben: ${removed.filter(i=>i!==hIdx).map(i=>wwNamedMarkup(people[i].name,i)+' ('+esc(publicRoleName(people[i]))+')').join(', ')}</p>`:''}</div>${renderHunterShotBox(hIdx)}`);
}
function renderHunterResultScreen(source,targetIdx,shotRemoved){
 phase='hunterResult';moderatorRoles=false;lastHunterResultInfo={source,targetIdx,shotRemoved};
 const nav=source==='dawn'
  ?btn('Diskussionsrunde eröffnen','openDiscussion',true)+btn('Direkt zur Dorfversammlung','openVote')+btn('Zur Dorf-Übersicht','board')
  :source==='banish'
   ?btn('Nächste Nacht beginnen →','nextNightFromDay',true)+btn('Zur Dorf-Übersicht','board')
   :btn('Zur Dorf-Übersicht','board',true);
 paint(`<div class="ww-guide-banner ww-phase-dawn"><span class="ww-phase-tag">Tag ${dayNumber} · Jäger-Schuss</span><h2>${wwNamedMarkup(people[targetIdx].name,targetIdx)} wurde vom Jäger getroffen!</h2><p>${gameHideRoleDetail?'Aufgedeckte Zugehörigkeit':'Aufgedeckte Rolle'}: <strong>${esc(publicRoleName(people[targetIdx]))}</strong></p>${shotRemoved.length>1?`<p class="ww-note">Mitgestorben: ${shotRemoved.slice(1).map(i=>wwNamedMarkup(people[i].name,i)+' ('+esc(publicRoleName(people[i]))+')').join(', ')}</p>`:''}</div>${mayorSuccessorBanner()}<div class="ww-box">${nav}</div>`);
}
function selectionPerson(i,privateChoice=false){
 const p=people[i];if(!p)return '';
 const name=wwNamedMarkup(p.name,i);
 return privateChoice||moderatorRoles?name+`<span class="ww-selection-role"> (<span data-ww-role-label>${esc(roles[p.role].name)}</span>)</span>`:name;
}
function selectionButton(prefix,i,action,primary=false,disabled=false){
 return `<button type="button" data-ww="${esc(action)}" class="ww-selection-button ${primary?'ww-primary':''}"${disabled?' disabled aria-disabled="true"':''}>${esc(prefix)}${selectionPerson(i,true)}</button>`;
}
function moderatorNotice(){return '<p class="ww-note ww-moderator-notice">Nur für die Spielleitung: Diese Ansicht enthält geheime Rollen. Nicht den Mitspielern zeigen.</p>'}
function moderatorPrivacyGate(resume){
 moderatorRoles=false;moderatorResume=resume;phase='moderatorGate';
 paint(`<div class="ww-box"><h2>Nur für die Spielleitung</h2><p>Die private Personenauswahl wurde verdeckt. Andere Spieler dürfen nicht auf den Bildschirm schauen.</p>${btn('Ich bin die Spielleitung – Auswahl fortsetzen','moderatorContinue',true)}${btn('Zur öffentlichen Dorfübersicht','moderatorBack')}</div>`);
}
function moderatorPotionStatus(){
 if(!moderatorRoles||amounts[3]<=0)return '';
 const alive=witchAlive();
 const state=!alive?'Hexe ausgeschieden (Tränke nicht mehr verfügbar)':`${witchHealUsed?'Heiltrank verbraucht':'Heiltrank verfügbar'} · ${witchPoisonUsed?'Gifttrank verbraucht':'Gifttrank verfügbar'}`;
 return `<p class="ww-note ww-potion-state" style="margin-top:6px">🧪 <strong>${esc(state)}</strong></p>`;
}
function moderatorControl(){
 return `<div class="ww-moderator-control">${btn(moderatorRoles?'Rollen wieder verdecken':'Spielleitung – Rollen anzeigen','toggleModeratorRoles')}${moderatorRoles?moderatorNotice()+moderatorPotionStatus():'<p class="ww-note">Rollen bleiben für Mitspieler verdeckt. Die Spielleitung kann sie nach Bestätigung einblenden.</p>'}</div>`;
}
const scriptBox=(label,quote)=>`<div class="ww-script-box"><div class="ww-script-label">${esc(label)}</div><p class="ww-script-quote">${esc(quote)}</p></div>`;
function total(){return amounts.reduce((a,b)=>a+b,0)}
function rand(n){let v=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(v)}while(v[0]>=limit);return v[0]%n}
let keepView=false,keepFocusSels=null;
function paint(c){if(!['board','vote'].includes(phase))moderatorRoles=false;const keep=keepView;keepView=false;const fSels=keepFocusSels;keepFocusSels=null;const top=app.scrollTop,winTop=window.scrollY,activeAction=keep?document.activeElement?.closest?.('[data-ww]')?.dataset.ww:null,inside=keep&&out.contains(document.activeElement);out.innerHTML=c;if(keep){let focused=false;if(Array.isArray(fSels)){for(const s of fSels){const el=out.querySelector(s);if(el&&!el.disabled){el.focus({preventScroll:true});focused=true;break;}}}if(!focused){const again=activeAction&&inside?[...out.querySelectorAll('[data-ww]')].find(e=>e.dataset.ww===activeAction):null;if(again)again.focus({preventScroll:true});else out.focus({preventScroll:true});}app.scrollTop=top;if(window.scrollY!==winTop)window.scrollTo(0,winTop)}else{out.focus();app.scrollTop=0}app.dataset.navPage=phase==='setup'?'setup':phase==='rules'?'rules':'play';window.CollectionNav?.sync();}
function aliveIndices(){return people.map((p,i)=>!p.dead?i:-1).filter(i=>i>=0)}
function aliveWolvesCount(){return people.filter(p=>!p.dead&&p.role===1).length}
function aliveVillageCount(){return people.filter(p=>!p.dead&&p.role!==1).length}
function checkWinCondition(){
 const w=aliveWolvesCount(),v=aliveVillageCount(),alive=aliveIndices().length;
 if(alive===0)return {side:'draw',title:'Unentschieden!',reason:'Niemand hat überlebt.'};
 if(w===0)return {side:'village',title:'Das Dorf gewinnt!',reason:'Alle Werwölfe wurden aus dem Dorf vertrieben.'};
 if(w>=v&&w>0)return {side:'wolves',title:'Die Werwölfe gewinnen!',reason:'Die Werwölfe sind nun mindestens so zahlreich wie die übrigen Dorfbewohner.'};
 return null;
}
function wwVisibleSlots(){const n=total();if(n<4||n>30)return 0;let act=0,i=0;while(i<30&&act<n){if(activeFlags[i]!==false)act++;i++;}return i;}
function nameFields(){const vis=wwVisibleSlots();return vis?names.slice(0,vis).map((v,i)=>{const pal=wwPal(i);const isAct=activeFlags[i]!==false;return `<div class="ww-player-setup${isAct?'':' pg-player-inactive'}" style="--ww-p-color:${pal.color}"><span class="ww-swatch" style="background:${pal.color}"></span><select class="pg-roster-pos" data-ww-pos="${i}" data-no-translate aria-label="${esc(wwL('Position von Spieler ','Position of player ','Positschoon vun Speler ')+(i+1))}" title="${esc(wwL('Position ändern','Change position','Positschoon ännern'))}">${Array.from({length:vis},(_,k)=>`<option value="${k}"${k===i?' selected':''}>${k+1}.</option>`).join('')}</select><input id="ww-name-${i}" data-ww-name="${i}" type="text" size="1" maxlength="32" autocomplete="off" aria-label="${esc(wwL('Spieler ','Player ','Speler ')+(i+1))}" value="${esc(v)}"><button type="button" class="pg-roster-toggle${isAct?'':' is-inactive'}" data-ww-toggle="${i}" aria-pressed="${isAct}">${isAct?'Aktiv':'Pause'}</button></div>`;}).join(''):'<p class="ww-note">Wähle insgesamt 4 bis 30 Rollen, um Namen einzutragen.</p>'}
const wwL=(de,en,pd)=>window.collectionL?window.collectionL(de,en,pd):(window.gameLanguage==='en'?en:de);
function wwConfirm(msg,onOk){if(typeof window.pgConfirm==='function'){window.pgConfirm(msg,onOk);return;}if(collectionConfirm(msg))onOk();}
function wwBalanceState(){
 const n=total(),w=amounts[1]||0,v=n-w;
 const bonus=(amounts[2]||0)*0.35+(amounts[3]||0)*0.35+(amounts[4]||0)*0.15+(amounts[6]||0)*0.25;
 const ideal=Math.max(1,(n/5)+0.6*bonus);
 const recW=n>=4?Math.max(1,Math.min(n-1,Math.round(ideal))):1;
 if(n<4||n>30){
  return {tone:'invalid',pct:50,n,w,v,bonus,ideal,recW,status:wwL('4–30 Rollen wählen','Choose 4–30 roles','4–30 Rullen wählen'),detail:''};
 }
 const unit=recW===1?wwL('Werwolf','werewolf','Werwulf'):wwL('Werwölfe','werewolves','Werwülv');
 if(w>=v&&w>0){
  return {tone:'instant',pct:100,n,w,v,bonus,ideal,recW,status:wwL('Sofortsieg Werwölfe','Instant wolf win','Foorts Sieg Werwülv'),detail:wwL('Mind. die Hälfte sind Werwölfe. Empfohlen: ~'+recW+' '+unit+' (aktuell: '+w+')','At least half are wolves. Recommended: ~'+recW+' '+unit+' (now: '+w+')','Mind. de Hälft sünd Werwülv. Anraadt: ~'+recW+' '+unit+' (nu: '+w+')')};
 }
 const diff=w-ideal,span=Math.max(1.2,ideal*0.6);
 const pos=Math.max(-1,Math.min(1,diff/span));
 const pct=Math.round((50+pos*50)*10)/10;
 let tone='balanced',status=wwL('Ausgewogen','Balanced','Utwogen');
 if(pos<=-0.35){tone='village';status=wwL('Dorfstark','Village favored','Dörpstark');}
 else if(pos>=0.35){tone='wolves';status=wwL('Werwolfstark','Wolves favored','Werwulfstark');}
 const spNote=bonus>0?wwL(', inkl. Sonderrollen',', incl. special roles',', inkl. Sünnerrullen'):'';
 const detail=wwL('Empfohlen: ~'+recW+' '+unit+' (aktuell: '+w+spNote+')','Recommended: ~'+recW+' '+unit+' (now: '+w+spNote+')','Anraadt: ~'+recW+' '+unit+' (nu: '+w+spNote+')');
 return {tone,pct,n,w,v,bonus,ideal,recW,status,detail};
}
function wwBalanceMarkup(){
 const b=wwBalanceState();
 const lCls=b.tone==='village'?'ww-bal-l is-active':'ww-bal-l';
 const cCls=b.tone==='balanced'?'ww-bal-c is-active':'ww-bal-c';
 const rCls=(b.tone==='wolves'||b.tone==='instant')?'ww-bal-r is-active':'ww-bal-r';
 const lblL=wwL('Dorfstark','Village','Dörpstark');
 const lblC=wwL('Ausgewogen','Balanced','Utwogen');
 const lblR=wwL('Werwolfstark','Wolves','Werwulfstark');
 const aria=b.status+(b.detail?' · '+b.detail:'');
 return `<div class="ww-balance-labels"><span class="${lCls}">${esc(lblL)}</span><span class="${cCls}">${esc(lblC)}</span><span class="${rCls}">${esc(lblR)}</span></div>`
  +`<div class="ww-balance-track" role="img" aria-label="${esc(aria)}"><span class="ww-balance-marker" style="left:clamp(9px, ${b.pct}%, calc(100% - 9px))"></span></div>`
  +`<p class="ww-balance-info"><strong>${esc(b.status)}</strong>${b.detail?' · '+esc(b.detail):''}</p>`;
}
function syncWWBalance(){
 const el=document.getElementById('ww-balance');
 if(!el)return;
 const b=wwBalanceState();
 el.dataset.tone=b.tone;
 el.innerHTML=wwBalanceMarkup();
}
function refreshRoleSteppers(){roles.forEach((r,i)=>{document.getElementById('ww-value-'+i).textContent=String(amounts[i]);document.getElementById('ww-minus-'+i).disabled=amounts[i]<=(i===1?1:0);document.getElementById('ww-plus-'+i).disabled=amounts[i]>=r.max||total()>=30;});document.getElementById('ww-total').textContent=total()+' Spieler · '+(total()-amounts[1])+' Dorfseite · '+(amounts[1]===1?'1 Werwolf':amounts[1]+' Werwölfe');syncWWBalance();document.getElementById('ww-names').innerHTML=nameFields();document.getElementById('ww-error').textContent='';}
function adjustRole(i,delta){if(!Number.isInteger(i)||!roles[i]||![-1,1].includes(delta))return;const next=amounts[i]+delta;if(next<(i===1?1:0)||next>roles[i].max||(delta>0&&total()>=30))return;amounts[i]=next;refreshRoleSteppers();}
function mayorNote(mode){
 if(mode==='tiebreak')return wwL('Die Spielleitung kann jederzeit eine lebende Person zum Hauptmann bestimmen. Bei Gleichstand entscheidet der Hauptmann per Stichentscheid. Das Stimmenlimit bleibt die Anzahl lebender Personen.','The moderator can assign a living Mayor at any time. On a tie, the Mayor breaks the tie. The vote limit stays equal to the number of living players.','De Spölleitung kann jeder Tied en levenden Hauptmann fastleggen. Bi Gliekstand entscheedt de Hauptmann. Dat Stimmenlimit blifft de Tahl vun levende Lüüd.');
 return wwL('Kein Hauptmann im Spiel. Das Stimmenlimit entspricht der Anzahl lebender Personen.','No Mayor in play. Vote limit equals the number of living players.','Keen Hauptmann in’t Spöl. Dat Stimmenlimit is de Tahl vun levende Lüüd.');
}
function mayorAlive(){return gameMayorEnabled&&mayorIdx>=0&&!!people[mayorIdx]&&!people[mayorIdx].dead;}
function mayorBadge(i){return gameMayorEnabled&&mayorIdx===i?` <span class="ww-mayor-badge" title="${esc(wwL('Hauptmann','Mayor','Hauptmann'))}">★</span>`:'';}
function mayorControlButton(){
 if(!gameMayorEnabled||(mayorLostNotice&&!mayorAlive())||!aliveIndices().length)return '';
 return `<button type="button" data-ww="mayorOpen" data-no-translate>${esc(mayorAlive()?wwL('★ Hauptmann ändern ('+people[mayorIdx].name+')','★ Change Mayor ('+people[mayorIdx].name+')','★ Hauptmann ännern ('+people[mayorIdx].name+')'):wwL('★ Hauptmann bestimmen','★ Assign Mayor','★ Hauptmann fastleggen'))}</button>`;
}
function mayorSuccessorBanner(){
 if(!gameMayorEnabled||!mayorLostNotice||mayorAlive()||checkWinCondition()||!aliveIndices().length)return '';
 return `<div class="ww-mayor-box" data-no-translate><h3>★ ${esc(wwL('Hauptmann-Nachfolge','Mayor successor','Hauptmann-Nafoleg'))}</h3><p>${esc(wwL('Der bisherige Hauptmann ist ausgeschieden. Bitte eine lebende Person als Nachfolge bestimmen.','The previous Mayor has been eliminated. Please assign a living player as successor.','De ole Hauptmann is utscheeden. Bitte eene levende Person as Nafoleg fastleggen.'))}</p><button type="button" data-ww="mayorOpen" class="ww-primary">${esc(wwL('Nachfolge wählen','Choose successor','Nafoleg wählen'))}</button></div>`;
}
function openMayorSelect(resumeFn){
 mayorReturnFn=typeof resumeFn==='function'?resumeFn:()=>board();
 moderatorRoles=false;
 phase='mayorSelect';
 const alive=aliveIndices();
 paint(`<div class="ww-box" data-no-translate><h2>★ ${esc(mayorLostNotice?wwL('Hauptmann-Nachfolge bestimmen','Assign Mayor successor','Hauptmann-Nafoleg fastleggen'):wwL('Hauptmann bestimmen','Assign Mayor','Hauptmann fastleggen'))}</h2><p class="ww-note">${esc(mayorNote('tiebreak'))}</p>${alive.map(i=>`<button type="button" data-ww="mayorPick-${i}" class="ww-selection-button${mayorIdx===i?' ww-primary':''}" style="border-color:${wwSlotPal(i).color}">${wwNamedMarkup(people[i].name,i)}${mayorIdx===i?' ★':''}</button>`).join('')}${btn(wwL('Ohne Hauptmann fortfahren','Continue without Mayor','Ahn Hauptmann wiedermaken'),'mayorClear')}${btn(wwL('Zurück','Back','Trügg'),'mayorBack')}</div>`);
}
function finishMayorSelect(){
 const fn=mayorReturnFn;
 mayorReturnFn=null;
 if(fn)fn();else board();
}
function syncWWMayorSetupLang(){
 const lbl=document.getElementById('ww-mayor-label');
 if(lbl)lbl.textContent=wwL('Hauptmannwahl (optional)','Mayor election (optional)','Hauptmannwahl (optional)');
 const sel=document.getElementById('ww-mayor-mode');
 if(sel){
  const oOff=sel.querySelector('option[value="off"]');
  const oTb=sel.querySelector('option[value="tiebreak"]');
  if(oOff)oOff.textContent=wwL('Aus (ohne Hauptmann)','Off (no Mayor)','Ut (ahn Hauptmann)');
  if(oTb)oTb.textContent=wwL('An · mit Stichentscheid','On · with tie-break','An · mit Stichentscheid');
 }
 const mn=document.getElementById('ww-mayor-note');
 if(mn)mn.textContent=mayorNote(mayorMode);
}
function variantNote(on){return on?'Beim Ausscheiden wird nur offengelegt, ob die Person zum Dorf oder zu den Werwölfen gehörte. Die Spielleitung liest alle Rollen und Optionen weiterhin vor – auch wenn die Rolle ausgeschieden ist, zum Beispiel die Hexe –, damit keine Rolle verraten wird. Die Auswahl in der Nacht bleibt für ausgeschiedene Rollen inaktiv.':'Standard: Beim Ausscheiden wird die genaue Rolle aufgedeckt. Mit „Ohne Rollendetail“ wird nur offengelegt, ob die Person zum Dorf oder zu den Werwölfen gehörte.'}
function setup(){phase='setup';paint(`<p class="ww-note">Ein Gerät · verdeckte Rollen · geführte Spielleitung</p><div class="ww-box"><h2>Rollen zusammenstellen</h2><p class="ww-note">Die Summe aller Rollen ist eure Spielerzahl. Eine zusätzliche Spielleitung ohne eigene Karte zählt nicht mit. Spezialrollen gehören zunächst zum Dorf.</p>${roles.map((r,i)=>`<div class="ww-count ww-stepper-row"><span id="ww-role-label-${i}" class="ww-stepper-label">${icon(i)}<span>${r.name}</span></span><div class="ww-stepper" role="group" aria-labelledby="ww-role-label-${i}"><button type="button" id="ww-minus-${i}" data-ww="step-${i}--1" aria-label="${r.name}: Anzahl verringern" ${amounts[i]<=(i===1?1:0)?'disabled':''}>−</button><output id="ww-value-${i}" aria-label="${r.name}: Anzahl">${amounts[i]}</output><button type="button" id="ww-plus-${i}" data-ww="step-${i}-1" aria-label="${r.name}: Anzahl erhöhen" ${amounts[i]>=r.max||total()>=30?'disabled':''}>+</button></div></div>`).join('')}<p id="ww-total" aria-live="polite">${total()} Spieler · ${total()-amounts[1]} Dorfseite · ${amounts[1]===1?'1 Werwolf':amounts[1]+' Werwölfe'}</p><div id="ww-balance" class="ww-balance" data-no-translate role="status" aria-live="polite" data-tone="${wwBalanceState().tone}">${wwBalanceMarkup()}</div><p class="ww-note">Mindestens ein Werwolf und eine Dorfrolle. Für eine ausgewogene Runde sollten die Werwölfe zu Beginn weniger als die Hälfte der Spieler sein.</p></div><div class="ww-box"><h2>Spielvariante</h2><label class="ww-select-row"><input type="checkbox" id="ww-variant" ${hideRoleDetail?'checked':''}><span>Ohne Rollendetail</span></label><p id="ww-variant-note" class="ww-note">${variantNote(hideRoleDetail)}</p><div data-no-translate style="margin-top:12px"><label id="ww-mayor-label" for="ww-mayor-mode" style="display:block;font-size:13.5px;font-weight:700;margin:0 0 6px">${esc(wwL('Hauptmannwahl (optional)','Mayor election (optional)','Hauptmannwahl (optional)'))}</label><select id="ww-mayor-mode"><option value="off"${mayorMode==='off'?' selected':''}>${esc(wwL('Aus (ohne Hauptmann)','Off (no Mayor)','Ut (ahn Hauptmann)'))}</option><option value="tiebreak"${mayorMode==='tiebreak'?' selected':''}>${esc(wwL('An · mit Stichentscheid','On · with tie-break','An · mit Stichentscheid'))}</option></select><p id="ww-mayor-note" class="ww-note">${esc(mayorNote(mayorMode))}</p></div></div><div class="ww-box"><h2>Spielernamen &amp; Farben</h2><div id="ww-names">${nameFields()}</div><p id="ww-error" class="ww-error" role="alert"></p>${btn('Rollenkarten mischen & ziehen','start',true)}</div>`)}
function start(){const n=total(),err=document.getElementById('ww-error')||{};if(!amounts.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=roles[i].max)||n<4||n>30||amounts[1]<1||n-amounts[1]<1){err.textContent='Bitte 4–30 gültige Rollen wählen, darunter mindestens einen Werwolf und eine Dorfrolle.';return}const vis=wwVisibleSlots();const activeSlots=names.slice(0,vis).map((v,i)=>({idx:i,nm:v.trim(),act:activeFlags[i]!==false})).filter(x=>x.act).slice(0,n);if(activeSlots.length<n){err.textContent='Bitte ausreichend aktive Spieler aktivieren oder Rollenanzahl verringern.';return}const active=activeSlots.map(x=>x.nm);if(active.some(v=>!v)||new Set(active.map(v=>v.toLocaleLowerCase('de'))).size!==n){err.textContent='Bitte unterschiedliche, nicht leere Spielernamen eingeben.';return}activeSlots.forEach(x=>names[x.idx]=x.nm);saveWWSetup();const deck=[];amounts.forEach((c,r)=>{for(let i=0;i<c;i++)deck.push(r)});for(let i=deck.length-1;i>0;i--){const j=rand(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}people=activeSlots.map((s,i)=>({name:s.nm,role:deck[i],dead:false,slotIdx:s.idx}));gameHideRoleDetail=hideRoleDetail;gameMayorEnabled=mayorMode==='tiebreak';mayorIdx=-1;mayorLostNotice=false;mayorReturnFn=null;lastBanishInfo=null;lastHunterResultInfo=null;witchHealUsed=false;witchPoisonUsed=false;lovers=[];selected=[];nightLovePick=[];loversTapped=[];loveLocked=false;deathHistory=[];dayNumber=1;nightStepIdx=0;nightTarget=-1;nightHealed=false;nightPoisonTarget=-1;lastNightDeaths=[];votes=[];statsRecorded=false;hunterShotPending=null;hunterShotDone=false;deal=0;phase='deal';handoff()}
function handoff(){const pal=wwSlotPal(deal);shown=false;paint(`<p class="ww-note">Karte ${deal+1} von ${people.length}</p><div class="ww-box" style="border-color:${pal.color}"><p>Gerät weitergeben an</p><h2>${wwNamedMarkup(people[deal].name,deal)}</h2><p>Die anderen schauen weg. Ziehe deine Karte erst, wenn du allein auf den Bildschirm siehst.</p>${btn('Meine Rollenkarte ziehen','draw',true)}</div>`)}
function draw(){const pal=wwSlotPal(deal);shown=true;const r=people[deal].role,role=roles[r];paint(`<p class="ww-note">Nur für ${wwNamedMarkup(people[deal].name,deal)}</p><div class="ww-box" style="border-color:${pal.color}"><div class="ww-secret-icon">${icon(r)}</div><div class="ww-secret">${role.name}</div><p>${esc(role.desc)}</p>${btn(deal===people.length-1?'Verdecken & Einleitung starten':'Verdecken & weitergeben','next',true)}</div>`)}

function introPage(){
 phase='intro';shown=false;
 paint(`<div class="ww-guide-banner ww-phase-night"><span class="ww-phase-tag">Einleitung · Vor Nacht 1</span><h2>Willkommen in Düsterwald</h2>${scriptBox('Spielleitung vorlesen','„Alle Dorfbewohner schließen nun die Augen. Die Nacht bricht über das Dorf herein – und mit ihr erwachen diejenigen, die im Verborgenen jagen.“')}<p class="ww-note">Prüfe kurz, ob alle ihre Rolle gesehen und verdeckt haben. Danach startest du die erste Nacht mit klarem Ablaufplan.</p>${gameHideRoleDetail?'<p class="ww-note"><strong>Variante „Ohne Rollendetail“:</strong> Beim Ausscheiden wird nur „Dorfseite“ oder „Werwolf“ aufgedeckt. Lies Rollen und Optionen auch dann vor, wenn die Rolle ausgeschieden ist.</p>':''}${btn('Nacht 1 beginnen','beginNight',true)}${btn('Direkt zur Dorf-Übersicht','board')}</div>`);
}

function activeNightSteps(){
 return NIGHT_STEPS.map((st,idx)=>{
  const roleCount=amounts[st.roleIdx]||0;
  const active=(roleCount>0)&&(!st.firstNightOnly||dayNumber===1);
  return {...st,stepIndex:idx,active};
 });
}
function ensureValidNightStep(){
 const steps=activeNightSteps();
 while(nightStepIdx<steps.length&&!steps[nightStepIdx].active)nightStepIdx++;
 return steps;
}
function beginNight(){
 phase='night';shown=false;nightStepIdx=0;nightTarget=-1;nightHealed=false;nightPoisonTarget=-1;nightLovePick=lovers.slice();loversTapped=[];
 ensureValidNightStep();
 renderNight();
}
const NIGHT_TAB_LABELS={amor:'Amor',lovers:'Verliebte',seer:'Seherin',wolves:'Wölfe',witch:'Hexe'};
const wwRulesNightText=()=>wwL('Alle schließen die Augen. Die Spielleitung ruft die Rollen einzeln auf und lässt sie danach wieder einschlafen. In der ersten Nacht handelt Amor zuerst; danach geht die Spielleitung herum und tippt die beiden Verliebten unauffällig an, damit sie einander erkennen. Anschließend folgen Seherin, Werwölfe (währenddessen darf ggf. das blinzelnde Mädchen heimlich blinzeln) und Hexe.','Everyone closes their eyes. The moderator calls each role individually and puts them back to sleep afterward. On the first night Cupid acts first; then the moderator discreetly taps both lovers so they can recognize each other. Next come the Seer, Werewolves (during which the Peeking Girl may peek discreetly if included), and Witch.','All maakt de Ogen to. De Spölleitung röppt de Rullen eenzeln op un lett se darna wedder inslapen. In de eerste Nacht maakt Amor toeerst; darna geiht de Spölleitung rüm un tippt de beiden Verleevten unupfällig an, dormit se sik kennt. Denn kaamt Seherin, Werwülv (dorbi darf ggf. de plinkern Deern heemlich plinkern) un Hexe.');
function wwBlinkHint(){
 if(!(amounts[6]>0))return '';
 const blinkPlayers=people.map((p,i)=>({p,i})).filter(x=>x.p.role===6);
 if(!blinkPlayers.length)return '';
 const blinkAlive=blinkPlayers.filter(x=>!x.p.dead);
 if(blinkAlive.length){
  return `<div class="ww-blink-hint" data-no-translate><strong>${esc(wwL('Blinzelndes Mädchen:','Peeking Girl:','Plinkern Deern:'))}</strong> ${blinkAlive.map(x=>wwNamedMarkup(x.p.name,x.i)).join(', ')} – ${esc(wwL('darf jetzt heimlich blinzeln (nicht vorlesen).','may peek discreetly now (do not read aloud).','darf nu heemlich plinkern (nich vörlesen).'))}</div>`;
 }
 return `<div class="ww-blink-hint is-dead" data-no-translate><strong>${esc(wwL('Blinzelndes Mädchen:','Peeking Girl:','Plinkern Deern:'))}</strong> ${blinkPlayers.map(x=>wwNamedMarkup(x.p.name,x.i)).join(', ')} (${esc(wwL('bereits ausgeschieden','already eliminated','al utscheeden'))})</div>`;
}
function seerRoster(){
 const rows=people.map((p,i)=>`<li class="ww-roster-row${p.dead?' ww-roster-dead':''}${p.role===1?' ww-roster-wolf':''}"><span class="ww-roster-name">${wwNamedMarkup(p.name,i)}</span><span class="ww-roster-role"><span data-ww-role-label>${esc(roles[p.role].name)}</span>${p.dead?' · <span class="ww-roster-state">tot</span>':''}</span></li>`).join('');
 return `<div class="ww-box ww-roster"><h3>Spielerliste mit Rollen <small>(nur Spielleitung)</small></h3><ul class="ww-roster-list">${rows}</ul></div>`;
}
function renderNight(){
 const steps=ensureValidNightStep();
 if(nightStepIdx>=steps.length){resolveDawn();return;}
 const cur=steps[nightStepIdx];
 const living=aliveIndices();
 const targetName=(nightTarget>=0&&people[nightTarget])?selectionPerson(nightTarget,true):'Noch nicht gewählt';
 const poisonName=(nightPoisonTarget>=0&&people[nightPoisonTarget])?selectionPerson(nightPoisonTarget,true):'Keiner';
 let actionControls='';
 let stepTitle=cur.title,stepSay=cur.say,stepHint=cur.hint,stepNoTr=false;
 if(cur.id==='amor'){
  const pick=deathHistory.length?lovers:nightLovePick,pickText=pick.length?pick.map(i=>selectionPerson(i,true)).join(' &amp; '):'Noch niemand gewählt';
  actionControls=`<div class="ww-box"><h3>Verliebte festlegen</h3>${moderatorNotice()}<p class="ww-note ww-pick-status">Aktuelle Verliebte: <strong>${pickText}</strong> (${pick.length} von 2)</p>${deathHistory.length?'<p class="ww-note">Nach dem ersten Ausscheiden kann das Paar nur noch angesehen werden.</p>':living.map(i=>selectionButton('Verliebt: ',i,'lovePick-'+i,nightLovePick.includes(i))).join('')}</div>`;
 }else if(cur.id==='lovers'){
  stepNoTr=true;
  stepTitle=wwL('Verliebte wecken','Wake the lovers','Verleevte waak maken');
  stepSay=wwL('„Amor schläft wieder ein. Ich gehe nun herum und tippe die beiden Verliebten unauffällig an. Wenn du angetippt wurdest, öffne leise die Augen, schau dich kurz um und schließe sie danach wieder.“','“Cupid goes back to sleep. I will now walk around and discreetly tap both lovers. If you are tapped, quietly open your eyes, look briefly at each other, and then close them again.”','„Amor slöppt wedder in. Ik gah nu rüm un tipp de beiden Verleevten unupfällig an. Wenn du antippt wörrst, maak lies de Ogen up, kiek kort rüm un maak se darna wedder to.”');
  stepHint=wwL('Erst weitergehen, wenn beide sich erkannt und die Augen wieder geschlossen haben.','Only continue once both lovers have seen each other and closed their eyes again.','Eerst wiedergahn, wenn sik beide sehn hebbt un de Ogen wedder to maakt hebbt.');
  const pair=lovers.filter(i=>people[i]);
  const amorIdx=steps.findIndex(st=>st.id==='amor');
  if(pair.length===2){
   const tappedCount=pair.filter(i=>loversTapped.includes(i)).length;
   const allTapped=tappedCount===2;
   const pairText=pair.map(i=>wwNamedMarkup(people[i].name,i)).join(' &amp; ');
   const statusText=allTapped
    ?wwL('Beide Verliebte wurden angetippt.','Both lovers have been tapped.','Beide Verleevte sünd antippt.')
    :wwL(tappedCount+' von 2 angetippt',tappedCount+' of 2 tapped',tappedCount+' vun 2 antippt');
   actionControls=`<div class="ww-box" data-no-translate><h3>${esc(wwL('Verliebte antippen','Tap the lovers','Verleevte antappen'))}</h3><p class="ww-note ww-moderator-notice">${esc(wwL('Nur für die Spielleitung: Nicht den Mitspielern zeigen.','Moderator only: do not show to other players.','Bloots för de Spölleitung: Nich de Mitspelers wiesen.'))}</p><p class="ww-lovers-pair">${esc(wwL('Antippen: ','Tap: ','Antippen: '))}${pairText}</p>${pair.map(i=>{const done=loversTapped.includes(i);return `<button type="button" data-ww="loverTap-${i}" aria-pressed="${done}" class="ww-selection-button${done?' ww-primary':''}" style="border-color:${wwSlotPal(i).color}">${done?'✓ ':'☐ '}${wwNamedMarkup(people[i].name,i)}${esc(done?wwL(' angetippt',' tapped',' antippt'):wwL(' antippen',' – tap',' antappen'))}</button>`;}).join('')}<p class="ww-lovers-tap-status${allTapped?' is-done':''}" role="status" aria-live="polite">${esc(statusText)}</p></div>`;
  }else{
   actionControls=`<div class="ww-box" data-no-translate><h3>${esc(wwL('Verliebte antippen','Tap the lovers','Verleevte antappen'))}</h3><p class="ww-note">${esc(wwL('Noch kein Paar festgelegt. Bitte zuerst bei Amor zwei Verliebte auswählen.','No pair has been selected yet. Please choose two lovers in Cupid’s step first.','Noch keen Paar fastleggt. Bitte toeerst bi Amor twee Verleevte utsöken.'))}</p>${amorIdx>=0?`<button type="button" data-ww="nightTab-${amorIdx}" class="ww-primary">${esc(wwL('← Zurück zu Amor','← Back to Cupid','← Trügg to Amor'))}</button>`:''}</div>`;
  }
 }else if(cur.id==='seer'){
  actionControls=seerRoster();
 }else if(cur.id==='wolves'){
  actionControls=`<div class="ww-box"><h3>Werwolf-Opfer notieren</h3>${moderatorNotice()}${wwBlinkHint()}<p class="ww-note">Aktuelles Opfer: <strong>${targetName}</strong></p>${living.map(i=>selectionButton('Opfer: ',i,'wolfPick-'+i,nightTarget===i)).join('')}</div>`;
 }else if(cur.id==='witch'){
  const alive=witchAlive(),off=!alive,healOff=off||witchHealUsed,poisonOff=off||witchPoisonUsed;
  const potionState=`<span>${witchHealUsed?'Heiltrank bereits eingesetzt':'Heiltrank verfügbar'}</span> · <span>${witchPoisonUsed?'Gifttrank bereits eingesetzt':'Gifttrank verfügbar'}</span>`;
  actionControls=`<div class="ww-box ww-witch-box${off?' ww-witch-inactive':''}"><h3>Hexentränke für Nacht ${dayNumber}</h3>${moderatorNotice()}${off?`<p class="ww-note ww-witch-dead">Die Hexe ist ausgeschieden: Heil- und Gifttrank sind nicht mehr verfügbar und die Auswahl ist inaktiv.${gameHideRoleDetail?' Lies Text und Optionen trotzdem vor, damit die Rolle nicht verraten wird.':''}</p>`:`<p class="ww-note ww-potion-state"><strong>${potionState}</strong></p>${witchHealUsed||witchPoisonUsed?'<p class="ww-note">Jeder Trank kann pro Partie nur einmal eingesetzt werden. Lies den Text trotzdem vor.</p>':''}`}<p class="ww-note">Aktuelles Nachtopfer: <strong>${targetName}</strong> · Gift-Ziel: <strong>${poisonName}</strong></p>${nightTarget>=0?selectionButton(nightHealed?'Heiltrank aktiv – gerettet: ':'Heiltrank anwenden auf: ',nightTarget,'witchHeal',nightHealed,healOff):''}${living.map(i=>selectionButton(nightPoisonTarget===i?'✓ Gifttrank auf ':'Gifttrank für ',i,'witchPoison-'+i,nightPoisonTarget===i,poisonOff)).join('')}${nightPoisonTarget>=0&&!poisonOff?btn('Gifttrank abbrechen','witchPoisonClear'):''}</div>`;
 }
 const active=steps.filter(st=>st.active),position=active.findIndex(st=>st.stepIndex===cur.stepIndex),last=position===active.length-1;
 const tabs=`<div class="ww-night-tabs" role="tablist" aria-label="Nacht-Reihenfolge">${active.map((st,n)=>{const selected=st.stepIndex===nightStepIdx,done=st.stepIndex<nightStepIdx;return `<button type="button" role="tab" id="ww-night-tab-${st.stepIndex}" class="ww-night-tab${selected?' ww-night-tab-current':''}${done?' ww-night-tab-done':''}" data-ww="nightTab-${st.stepIndex}" aria-selected="${selected}" aria-controls="ww-night-panel" tabindex="${selected?0:-1}"><span class="ww-night-tab-number">${n+1}${done?' ✓':''}</span><span class="ww-night-tab-label">${esc(NIGHT_TAB_LABELS[st.id]||st.title)}</span></button>`}).join('')}</div>`;
 paint(`${tabs}<div id="ww-night-panel" role="tabpanel" aria-labelledby="ww-night-tab-${cur.stepIndex}"><div class="ww-guide-banner ww-phase-night"><span class="ww-phase-tag">Nacht ${dayNumber} · Schritt ${position+1} von ${active.length}</span><h2${stepNoTr?' data-no-translate':''}>${esc(stepTitle)}</h2><div class="ww-script-box"><div class="ww-script-label">Spielleitung vorlesen</div><p class="ww-script-quote"${stepNoTr?' data-no-translate':''}>${esc(stepSay)}</p></div></div>${actionControls}<div class="ww-box ww-night-actions"><p class="ww-note"${stepNoTr?' data-no-translate':''}>${esc(stepHint)}</p>${btn(last?'Weiter zum Tagesanbruch →':'Nächster Nachtschritt →',last?'resolveDawn':'nextNightStep',true)}${last?'':btn('Nacht beenden & Tagesanbruch','resolveDawn')}${btn('Zur Dorf-Übersicht','board')}</div></div>`);
 const sel=document.getElementById('ww-night-tab-'+nightStepIdx);sel?.scrollIntoView?.({block:'nearest',inline:'center'});
}
function selectNightTab(index,focus=false){
 const steps=activeNightSteps();if(phase!=='night'||!steps[index]?.active)return;
 nightStepIdx=index;renderNight();if(focus)document.getElementById('ww-night-tab-'+index)?.focus();
}
function moveNightTab(delta){
 const active=activeNightSteps().filter(st=>st.active),at=active.findIndex(st=>st.stepIndex===nightStepIdx);if(at<0||!active.length)return;
 const next=delta==='first'?0:delta==='last'?active.length-1:(at+delta+active.length)%active.length;selectNightTab(active[next].stepIndex,true);
}
out.addEventListener('keydown',e=>{
 if(phase!=='night'||!e.target.closest?.('[role=tab]'))return;
 const map={ArrowRight:1,ArrowLeft:-1,Home:'first',End:'last'};if(!(e.key in map))return;
 e.preventDefault();moveNightTab(map[e.key]);
});

function applyEliminationList(list){
 const finalSet=[];
 const pushCascade=idx=>{
  if(idx<0||!people[idx]||people[idx].dead||finalSet.includes(idx))return;
  finalSet.push(idx);
  if(lovers.includes(idx)){
   const partner=lovers.find(x=>x!==idx);
   if(partner!==undefined&&people[partner]&&!people[partner].dead&&!finalSet.includes(partner))pushCascade(partner);
  }
 };
 list.forEach(pushCascade);
 if(finalSet.length){
  const batch=finalSet.slice();
  batch.prevMayor=mayorIdx;
  if(mayorIdx>=0&&finalSet.includes(mayorIdx)){
   mayorIdx=-1;
   batch.mayorLost=true;
   mayorLostNotice=true;
  }
  deathHistory.push(batch);
  finalSet.forEach(i=>people[i].dead=true);
 }
 return finalSet;
}

function resolveDawn(){
 const witchOk=witchAlive();
 if(!witchOk||witchHealUsed)nightHealed=false;
 if(!witchOk||witchPoisonUsed)nightPoisonTarget=-1;
 const healNow=nightHealed&&nightTarget>=0&&!!people[nightTarget]&&!people[nightTarget].dead;
 const poisonNow=nightPoisonTarget>=0&&!!people[nightPoisonTarget]&&!people[nightPoisonTarget].dead;
 const nightVictims=[];
 if(nightTarget>=0&&!healNow&&people[nightTarget]&&!people[nightTarget].dead)nightVictims.push(nightTarget);
 if(poisonNow&&!nightVictims.includes(nightPoisonTarget))nightVictims.push(nightPoisonTarget);
 lastNightDeaths=applyEliminationList(nightVictims);
 if(healNow)witchHealUsed=true;
 if(poisonNow)witchPoisonUsed=true;
 if(lastNightDeaths.length&&(healNow||poisonNow))deathHistory[deathHistory.length-1].potions={heal:healNow,poison:poisonNow};
 const hIdx=findDeadHunter(lastNightDeaths);
 hunterShotPending=hIdx>=0?{hunterIdx:hIdx,source:'dawn'}:null;
 phase=hunterShotPending?'hunterShot':'dawn';
 renderDawn();
}

function renderDawn(){
 const pendingHunter=hunterShotPending?.source==='dawn'&&!gameHideRoleDetail&&!hunterShotDone&&aliveIndices().length>0;
 if(!pendingHunter){
  hunterShotPending=null;
  const win=checkWinCondition();
  if(win){winPage(win);return;}
 }
 const victimsMarkup=lastNightDeaths.length
  ?`<ul>${lastNightDeaths.map(i=>`<li>${wwNamedMarkup(people[i].name,i)} – ${gameHideRoleDetail?'Zugehörigkeit':'Rolle'}: <strong>${esc(publicRoleName(people[i]))}</strong>${lovers.includes(i)?' <em>(aus Liebe mitgestorben)</em>':''}</li>`).join('')}</ul>`
  :`<p><strong>Niemand ist in der Nacht gestorben.</strong></p>`;
 const dNames=lastNightDeaths.map(i=>people[i].name);
 const dText=dNames.length>1?dNames.slice(0,-1).join(', ')+' und '+dNames[dNames.length-1]:dNames[0];
 const spoken=lastNightDeaths.length
  ?`„Guten Morgen, Düsterwald! Die Nacht ist vorbei – alle öffnen die Augen. Traurige Nachricht zum Tagesanbruch: ${dText} ${dNames.length===1?'hat':'haben'} die Nacht nicht überlebt.“`
  :`„Guten Morgen, Düsterwald! Die Nacht ist vorbei – alle öffnen die Augen. Erstaunlicherweise hat heute Nacht niemand sein Leben verloren!“`;
 if(pendingHunter){
  phase='hunterShot';moderatorRoles=false;
  paint(`<div class="ww-guide-banner ww-phase-dawn"><span class="ww-phase-tag">Tag ${dayNumber} · Tagesanbruch</span><h2>Tagesanbruch</h2>${scriptBox('Spielleitung vorlesen',spoken)}<div class="ww-box"><h3>Todesfälle der Nacht</h3>${victimsMarkup}</div></div>${renderHunterShotBox(hunterShotPending.hunterIdx)}`);
  return;
 }
 phase='dawn';
 paint(`<div class="ww-guide-banner ww-phase-dawn"><span class="ww-phase-tag">Tag ${dayNumber} · Tagesanbruch</span><h2>Tagesanbruch</h2>${scriptBox('Spielleitung vorlesen',spoken)}<div class="ww-box"><h3>Todesfälle der Nacht</h3>${victimsMarkup}${hunterHint(lastNightDeaths)}${mayorSuccessorBanner()}</div>${btn('Diskussionsrunde eröffnen','openDiscussion',true)}${btn('Direkt zur Dorfversammlung','openVote')}${btn('Zur Dorf-Übersicht','board')}</div>`);
}

function openDiscussion(){
 phase='discussion';
 const alive=aliveIndices();
 paint(`<div class="ww-guide-banner ww-phase-day"><span class="ww-phase-tag">Tag ${dayNumber} · Diskussion</span><h2>Diskussionsrunde</h2>${scriptBox('Spielleitung vorlesen','„Das Dorf ist wach. Diskutiert nun offen, wer sich verdächtig verhalten hat und wer ein Werwolf sein könnte.“')}<p class="ww-note">Noch lebend: <strong>${alive.length}</strong> von ${people.length} Spielern (${aliveWolvesCount()} Werwölfe · ${aliveVillageCount()} Dorfseite).</p><div class="ww-players-strip" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">${alive.map(i=>`<span class="ww-tracks" style="display:inline-block"><span style="display:inline-block;padding:5px 9px;border-radius:9px;border:1px solid ${wwSlotPal(i).color};background:#062919">${wwNamedMarkup(people[i].name,i)}</span></span>`).join('')}</div>${btn('Dorfversammlung & Abstimmung starten','openVote',true)}${btn('Zur Dorf-Übersicht','board')}</div>`);
}

function openVote(){
 moderatorRoles=false;phase='vote';
 votes=people.map(()=>0);
 renderVote();
}

function voteTotal(alive){
 return (alive||aliveIndices()).reduce((sum,i)=>sum+Math.max(0,votes[i]||0),0);
}
function voteProgressText(used,max){
 return wwL('Abgegeben: '+used+' / '+max+' Stimmen','Votes cast: '+used+' / '+max,'Afgeven: '+used+' / '+max+' Stimmen');
}
function renderVote(){
 phase='vote';
 const alive=aliveIndices();
 const maxAllowed=alive.length;
 const totalVotes=voteTotal(alive);
 const votesFull=totalVotes>=maxAllowed;
 const maxVotes=Math.max(0,...alive.map(i=>votes[i]||0));
 const leaders=alive.filter(i=>(votes[i]||0)===maxVotes&&maxVotes>0);
 const voteWord=maxVotes===1?'Stimme':'Stimmen';
 const summaryText=maxVotes===0
  ?'Noch keine Stimmen gezählt.'
  :leaders.length===1
   ?`Aktuelle Mehrheit / Höchststimmen: ${people[leaders[0]].name} (${maxVotes} ${voteWord})`
   :`Gleichstand (${maxVotes} ${voteWord}) bei: ${leaders.map(i=>people[i].name).join(', ')}`;
 const tieBreakBox=(leaders.length>1&&mayorAlive())
  ?`<div class="ww-mayor-box" data-no-translate><h3>★ ${esc(wwL('Stichentscheid des Hauptmanns','Mayor tie-break','Stichentscheid vun’n Hauptmann'))}</h3><p>${esc(wwL('Falls die Abstimmung fertig ist, entscheidet '+people[mayorIdx].name+' bei Gleichstand:','If voting is finished, '+people[mayorIdx].name+' breaks the tie:','Wenn de Afstimmung fardig is, entscheedt '+people[mayorIdx].name+' bi Gliekstand:'))}</p>${leaders.map(i=>`<button type="button" data-ww="mayorBreak-${i}" class="ww-primary ww-admin" style="border-color:${wwSlotPal(i).color}">${esc(wwL('Verbannen: ','Exile: ','Verbannen: '))}${wwNamedMarkup(people[i].name,i)}</button>`).join('')}</div>`
  :'';
 paint(`<div class="ww-guide-banner ww-phase-vote"><span class="ww-phase-tag">Tag ${dayNumber} · Dorfversammlung</span><h2>Wer soll verbannt werden?</h2>${scriptBox('Spielleitung vorlesen','„Die Diskussion endet. Das Dorf stimmt nun ab: Wer soll heute aus dem Dorf verbannt werden?“')}<p class="ww-vote-progress${votesFull?' is-full':''}" id="ww-vote-progress" data-no-translate>${esc(voteProgressText(totalVotes,maxAllowed))}</p><p class="ww-note">${esc(summaryText)}</p></div><div class="ww-box">${mayorSuccessorBanner()}${mayorControlButton()}${moderatorControl()}${alive.map(i=>{const curV=votes[i]||0;return `<div class="ww-vote-row" style="border-color:${wwSlotPal(i).color}"><div>${selectionPerson(i)}${mayorBadge(i)}</div><div class="ww-vote-stepper"><button type="button" data-ww="vminus-${i}" aria-label="Stimme für ${esc(people[i].name)} verringern"${curV<=0?' disabled':''}>−</button><span class="ww-vote-count" id="ww-vcount-${i}">${curV}</span><button type="button" data-ww="vplus-${i}" aria-label="Stimme für ${esc(people[i].name)} erhöhen"${votesFull?' disabled':''}>+</button></div></div>`;}).join('')}${leaders.length===1?(moderatorRoles?selectionButton('Angeklagten verbannen: ',leaders[0],'banish',true):btn('Angeklagten verbannen ('+people[leaders[0]].name+')','banish',true)):tieBreakBox||'<p class="ww-note">Bei Gleichstand oder noch offener Wahl: Stichwahl besprechen oder ohne Verbannung in die nächste Nacht gehen.</p>'}${btn('Keine Verbannung · Nacht '+ (dayNumber+1) +' beginnen','nextNightFromDay')}${btn('Zur Dorf-Übersicht','board')}</div>`);
}
function executeBanish(banishedIdx){
 const removed=applyEliminationList([banishedIdx]);
 const hIdx=findDeadHunter(removed);
 if(hIdx>=0){
  hunterShotPending={hunterIdx:hIdx,source:'banish',banishedIdx,removed};
  phase='hunterShot';moderatorRoles=false;
  paint(`<div class="ww-guide-banner ww-phase-vote"><span class="ww-phase-tag">Tag ${dayNumber} · Verbannung</span><h2>${wwNamedMarkup(people[banishedIdx].name,banishedIdx)} wurde verbannt!</h2>${scriptBox('Spielleitung vorlesen','„Das Dorf hat entschieden: '+people[banishedIdx].name+' verlässt das Dorf. Die Rolle wird aufgedeckt.“')}<p>Aufgedeckte Rolle: <strong>${esc(publicRoleName(people[banishedIdx]))}</strong></p>${removed.length>1?`<p class="ww-note">Mitgestorben: ${removed.slice(1).map(i=>wwNamedMarkup(people[i].name,i)+' ('+esc(publicRoleName(people[i]))+')').join(', ')}</p>`:''}</div>${renderHunterShotBox(hIdx)}`);
  return;
 }
 const win=checkWinCondition();
 if(win){winPage(win);return;}
 renderBanishResult(banishedIdx,removed);
}

function finishDayToNextNight(){
 const win=checkWinCondition();
 if(win){winPage(win);return;}
 dayNumber++;
 beginNight();
}

function winPage(win){
 phase='gameover';hunterShotPending=null;
 window.PartygamesCelebration?.celebrate(app,win.side==='draw'?['⚖️','★']:(win.side==='wolves'?['🐺','★']:['🏡','★']));
 if(!statsRecorded&&window.PartygamesStats&&people.length){statsRecorded=true;window.PartygamesStats.recordMultiGame('werwolf',{winner:win.side==='draw'?'Unentschieden':(win.side==='wolves'?'Werwölfe':'Dorf'),villageWins:win.side==='village'?1:0,wolfWins:win.side==='wolves'?1:0,detail:'Tag '+dayNumber+' · '+people.length+' Sp.',players:people.map(p=>({name:p.name,won:win.side==='draw'?false:(win.side==='wolves'?p.role===1:p.role!==1)}))});}
 paint(`<div class="ww-guide-banner ww-phase-day"><span class="ww-phase-tag">Spielende · Tag ${dayNumber}</span><div style="font-size:42px;text-align:center" aria-hidden="true">${win.side==='draw'?'⚖️':(win.side==='wolves'?'🐺':'👑')}</div><h2 style="text-align:center">${esc(win.title)}</h2><p style="text-align:center">${esc(win.reason)}</p></div><div class="ww-box"><h3>Alle Rollen im Überblick</h3><ul>${people.map((p,i)=>`<li>${wwNamedMarkup(p.name,i)}${mayorBadge(i)} – <strong>${esc(roles[p.role].name)}</strong> ${p.dead?'(tot)':'(lebend)'}</li>`).join('')}</ul>${btn('Neue Runde – gleiche Namen & Rollen','rematch',true)}<button type="button" onclick="window.PartygamesStats?.open('werwolf')">▤ Statistik</button>${btn('Rollen & Spieler ändern','configure')}</div>`);
}

function board(){phase='board';shown=false;const alive=people.filter(p=>!p.dead).length;const win=checkWinCondition();paint(`<p class="ww-note">${alive} lebend · ${people.length-alive} tot · ${people.length} Spieler · Tag ${dayNumber}</p>${win?`<div class="ww-guide-banner ww-phase-day"><strong>${esc(win.title)}</strong> ${esc(win.reason)} ${btn('Siegbildschirm anzeigen','showWin')}</div>`:''}<p class="ww-note">${gameHideRoleDetail?'Eine Karte antippen und bestätigen, um aufzudecken, ob die Person zum Dorf oder zu den Werwölfen gehörte, und sie als tot zu markieren.':'Eine Karte antippen und bestätigen, um die Rolle aufzudecken und den Spieler als tot zu markieren.'}</p>${moderatorControl()}<div class="ww-grid">${people.map((p,i)=>{const pal=wwSlotPal(i);return `<button type="button" data-ww="card-${i}" class="${p.dead?'ww-dead':''}" style="--ww-p-color:${pal.color}" aria-label="${esc(p.name)}${mayorIdx===i&&gameMayorEnabled?', Hauptmann':''}: ${p.dead?'tot, '+publicRoleName(p):moderatorRoles?'lebend, '+roles[p.role].name:'lebend, Rolle verdeckt'}"><span class="ww-symbol" aria-hidden="true">${p.dead?publicIcon(p):'?'}</span><span class="ww-card-name">${selectionPerson(i)}${mayorBadge(i)}</span><span>${p.dead?esc(publicRoleName(p))+' · tot':moderatorRoles?'Lebend · Spielleitungsansicht':'Lebend · verdeckt'}</span></button>`;}).join('')}</div><div class="ww-box"><h3>Spielleitungs-Steuerung</h3>${mayorSuccessorBanner()}${mayorControlButton()}${btn('Nacht '+dayNumber+' / Ablaufplan öffnen','beginNight',true)}${btn('Diskussionsrunde öffnen','openDiscussion')}${btn('Dorfversammlung (Abstimmung) öffnen','openVote')}${amounts[5]===1?btn(loveLocked?'Spielleiter – Verliebte ansehen / anpassen':'Spielleiter – Verliebte festlegen','loveGate'):''}${deathHistory.length?btn('Letztes Ausscheiden rückgängig machen','undo'):''}<p class="ww-note">Markiert nur endgültig ausgeschiedene Personen. Ein verliebter Partner stirbt automatisch mit. Jäger-Aktionen führt ihr danach manuell aus.</p>${btn('Neue Runde – gleiche Namen & Rollen','rematch')}${btn('Rollen & Spieler ändern','configure')}</div>`)}
function confirmDeath(i){const pal=wwSlotPal(i);pending=i;revealTarget=i;phase='confirm';paint(`<div class="ww-box" style="border-color:${pal.color}"><h2>${selectionPerson(i,true)} ausscheiden lassen?</h2>${moderatorNotice()}<p>${gameHideRoleDetail?'Nach Bestätigung wird für alle sichtbar, ob die Person zum Dorf oder zu den Werwölfen gehörte, und sie wird als tot markiert.':'Nach Bestätigung wird die Rolle für alle sichtbar und diese Person als tot markiert.'}</p><p class="ww-note">Ein gegebenenfalls verbundener verliebter Partner stirbt automatisch mit und wird ebenfalls aufgedeckt. Diese Aktion ist nicht für eine geheime Seherinnen-Abfrage gedacht.</p>${btn('Spielleiter – Rolle erneut ansehen','revealShow')}${btn(gameHideRoleDetail?'Ja – Zugehörigkeit aufdecken & als tot markieren':'Ja – Rolle aufdecken & als tot markieren','kill',true)}${btn('Abbrechen – Karte bleibt verdeckt','cancel')}</div>`)}
function revealShow(){const pal=wwSlotPal(revealTarget);phase='revealShow';const p=people[revealTarget],role=roles[p.role];paint(`<p class="ww-note">Nur für ${wwNamedMarkup(p.name,revealTarget)}</p><div class="ww-box" style="border-color:${pal.color}"><div class="ww-secret-icon">${icon(p.role)}</div><div class="ww-secret">${role.name}</div><p>${esc(role.desc)}</p>${lovers.includes(revealTarget)?'<p class="ww-note">Diese Person ist verliebt.</p>':''}${btn('Zurück zur Ausscheidungsfrage','confirmBack',true)}${btn('Abbrechen – Karte bleibt verdeckt','cancel')}</div>`)}
function loveGate(){phase='loveGate';paint(`<div class="ww-box"><h2>Nur für die Spielleitung</h2><p>Die anderen Spieler schauen weg. Amor bestimmt das Paar mündlich in der ersten Nacht.</p><p class="ww-note">${loveLocked?'Das Paar wurde bereits festgelegt. Eine Korrektur ist vor dem ersten Ausscheiden möglich.':'Wähle anschließend genau zwei unterschiedliche Personen. Die Verbindung bleibt auf der öffentlichen Übersicht verborgen.'}</p>${btn('Ich bin die Spielleitung – weiter','loveOpen',true)}${btn('Zurück','backFromLove')}</div>`)}
function loveSelect(){phase='loveSelect';selected=lovers.slice();paint(`<div class="ww-box"><h2>Die zwei Verliebten</h2><p class="ww-note">Nur für die Spielleitung. Genau zwei Personen auswählen. Amor darf selbst Teil des Paars sein. Die Rollen werden nur in dieser Spielleitungsansicht angezeigt.</p>${people.map((p,i)=>`<label class="ww-select-row"><input type="checkbox" data-lover="${i}" ${selected.includes(i)?'checked':''} ${p.dead?'disabled':''}><span>${selectionPerson(i,true)}${p.dead?' (tot)':''}</span></label>`).join('')}<p id="ww-love-count">${selected.length} von 2 ausgewählt</p><p id="ww-love-error" class="ww-error" role="alert"></p>${btn('Paar bestätigen & verdecken','loveSave',true)}${btn('Abbrechen & verdecken','backFromLove')}</div>`)}
function kill(){
 const affected=applyEliminationList([pending]);pending=-1;
 const hIdx=findDeadHunter(affected);
 if(hIdx>=0){hunterShotPending={hunterIdx:hIdx,source:'board',removed:affected};renderHunterBoardPrompt(hunterShotPending);return;}
 const win=checkWinCondition();if(win){winPage(win);return;}board();
}
function rulesPage(){phase='rules';paint(`<div class="ww-box"><h2>Spielregeln – Werwolf</h2><p>Für 4–30 Spieler und eine zusätzliche Spielleitung ohne eigene Rolle. Das Dorf sucht die Werwölfe; die Werwölfe versuchen, das Dorf auszuschalten. Rollen bleiben bis zum Ausscheiden geheim.</p><h3>1. Rollen verteilen</h3><p>Wählt Rollen und Namen. Ihr braucht mindestens einen Werwolf und eine Dorfrolle. Für eine ausgeglichene Runde sollten Werwölfe deutlich in der Minderheit sein. Spezialrollen gehören zunächst zum Dorf. Jede Person sieht ihre Karte allein und verdeckt sie wieder.</p><h3>2. Die Nacht</h3><p id="ww-rules-night" data-no-translate>${esc(wwRulesNightText())}</p><h3>3. Tagesanbruch, Diskussion &amp; Dorfversammlung</h3><p>Zum Tagesanbruch verkündet die Spielleitung die Opfer der Nacht. Danach diskutiert das Dorf und stimmt über eine Verbannung ab. Die gewählte Person scheidet aus und zeigt ihre Rolle. Danach beginnt die nächste Nacht.</p><h3>4. Verliebte und Jäger</h3><p>Amor bestimmt in der ersten Nacht zwei verschiedene Personen; er darf selbst dazugehören. Stirbt eine verliebte Person, stirbt ihr Partner sofort mit. Stirbt der Jäger, wählt er eine weitere lebende Person, die ebenfalls ausscheidet (im Standardmodus direkt über die Jäger-Schuss-Auswahl, bevor der Sieg geprüft wird). Die Spielleitung berücksichtigt alle Folgen, bevor ihr weiterspielt.</p><p class="ww-note" id="ww-rules-mayor" data-no-translate><strong>${esc(wwL('Hauptmann (optional):','Mayor (optional):','Hauptmann (optional):'))}</strong> ${esc(wwL('Wenn in den Einstellungen aktiviert, kann die Spielleitung jederzeit eine lebende Person zum Hauptmann bestimmen. Bei Gleichstand entscheidet der Hauptmann per Stichentscheid; scheidet er aus, bestimmt ihr eine Nachfolge. Das Stimmenlimit bleibt die Anzahl lebender Personen.','When enabled in setup, the moderator can assign a living Mayor at any time. On a tie, the Mayor breaks the tie; if eliminated, name a successor. The vote limit remains equal to the number of living players.','Wenn in’t Setup anstellt, kann de Spölleitung jeder Tied en levenden Hauptmann fastleggen. Bi Gliekstand entscheedt de Hauptmann; scheedt he ut, legt ji eene Nafoleg fast. Dat Stimmenlimit blifft de Tahl vun levende Lüüd.'))}</p><h3>5. Spielende</h3><p>Das Dorf gewinnt, wenn alle Werwölfe ausgeschieden sind. Die Werwölfe gewinnen, sobald sie mindestens so zahlreich sind wie die übrigen Lebenden. Die Spielleitung verkündet das Ergebnis.</p><h3>Alle Rollen auf einen Blick</h3>${roles.map((r,i)=>`<p><span class="ww-role-label">${icon(i)}<strong>${r.name}</strong></span><br>${esc(r.desc)}</p>`).join('')}</div>`)}
let wwBeforeRulesHtml='',wwBeforeRulesPhase='setup',wwBeforeRulesRoles=false;
function toggleWerwolfRules(){
 const btn=document.getElementById('ww-rules-button');
 if(phase==='rules'){
  if(wwBeforeRulesPhase==='setup'){wwBeforeRulesHtml='';setup();}
  else if(wwBeforeRulesHtml){phase=wwBeforeRulesPhase;moderatorRoles=wwBeforeRulesRoles;paint(wwBeforeRulesHtml);wwBeforeRulesHtml='';}
  else{setup();}
  if(btn)btn.textContent='Spielregeln';
  return;
 }
 wwBeforeRulesHtml=phase==='setup'?'':out.innerHTML;wwBeforeRulesPhase=phase;wwBeforeRulesRoles=moderatorRoles;
 rulesPage();
 if(btn)btn.textContent='Zurück zum Spiel';
}
function open(rulesOnly){window.PartygamesCelebration?.stop();previousFocus=document.activeElement;app.hidden=false;menu.inert=true;people=[];wwBeforeRulesHtml='';const btn=document.getElementById('ww-rules-button');if(btn)btn.textContent=rulesOnly?'Zurück zum Spiel':'Spielregeln';if(rulesOnly)rulesPage();else setup()}window.CollectionNameSources.push(()=>names.slice(0,wwVisibleSlots()).filter((_,i)=>activeFlags[i]!==false).concat(people.map(p=>p.name)));
window.CollectionGameNav??={};window.CollectionGameNav.ww={within(){if(moderatorRoles&&['board','vote'].includes(phase)){moderatorRoles=false;if(phase==='board')board();else renderVote();return true}if(phase==='moderatorGate'){moderatorResume=null;pending=-1;selected=[];board();return true}if(phase==='deal'&&shown){handoff();return true}if(phase==='loveSelect'||phase==='loveView'){selected=[];loveGate();return true}if(phase==='revealShow'&&people[pending]){confirmDeath(pending);return true}if(phase==='mayorSelect'){finishMayorSelect();return true}if(phase==='loveGate'||phase==='confirm'){pending=-1;selected=[];board();return true}return false},leave(destination,force=false){if(!force&&!['setup','rules'].includes(phase)&&typeof window.pgConfirm==='function'){window.pgConfirm('Werwolf-Runde verlassen? Rollen, Verliebte und Markierungen gehen verloren.',()=>window.CollectionGameNav.ww.leave(destination,true));return false}if(!force&&!['setup','rules'].includes(phase)&&!collectionConfirm('Werwolf-Runde verlassen? Rollen, Verliebte und Markierungen gehen verloren.'))return false;window.PartygamesCelebration?.stop();people=[];lovers=[];selected=[];loversTapped=[];deathHistory=[];loveLocked=false;shown=false;pending=-1;hunterShotPending=null;hunterShotDone=false;gameMayorEnabled=false;mayorIdx=-1;mayorLostNotice=false;mayorReturnFn=null;lastBanishInfo=null;lastHunterResultInfo=null;if(destination==='setup')setup();else{phase='setup';out.replaceChildren();app.hidden=true;menu.inert=false}return true},open(view){if(view==='rules')window.openWerwolfRules();else window.openWerwolf()}};
window.openWerwolf=()=>open(false);window.openWerwolfRules=()=>open(true);
document.getElementById('ww-rules-button').onclick=()=>toggleWerwolfRules();
document.getElementById('ww-exit').onclick=()=>{const doExit=()=>{window.PartygamesCelebration?.stop();people=[];lovers=[];selected=[];loversTapped=[];deathHistory=[];pending=-1;shown=false;hunterShotPending=null;hunterShotDone=false;gameMayorEnabled=false;mayorIdx=-1;mayorLostNotice=false;mayorReturnFn=null;lastBanishInfo=null;lastHunterResultInfo=null;out.replaceChildren();app.hidden=true;menu.inert=false;previousFocus?.focus()};if(!['setup','rules'].includes(phase)&&typeof window.pgConfirm==='function'){window.pgConfirm('Werwolf-Runde beenden? Alle Rollen und Markierungen gehen verloren.',doExit);return}if(!['setup','rules'].includes(phase)&&!collectionConfirm('Werwolf-Runde beenden? Alle Rollen und Markierungen gehen verloren.'))return;doExit()};
out.addEventListener('input',e=>{const t=e.target;if(t.hasAttribute('data-ww-name')){const i=Number(t.dataset.wwName);names[i]=t.value;edited[i]=true;t.dataset.nameEdited='1';saveWWSetup();}});
out.addEventListener('focusin',e=>{const t=e.target;if(t.hasAttribute('data-ww-name')){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}requestAnimationFrame(()=>{if(document.activeElement===t){t.select();try{t.setSelectionRange(0,t.value.length);}catch(_){}}})}});out.addEventListener('change',e=>{const t=e.target;if(t.id==='ww-variant'&&phase==='setup'){hideRoleDetail=t.checked;saveWWSetup();const note=document.getElementById('ww-variant-note');if(note)note.textContent=variantNote(hideRoleDetail);return}if(t.id==='ww-mayor-mode'&&phase==='setup'){mayorMode=t.value==='tiebreak'?'tiebreak':'off';saveWWSetup();const mn=document.getElementById('ww-mayor-note');if(mn)mn.textContent=mayorNote(mayorMode);return}if(t.matches?.('[data-ww-pos]')&&phase==='setup'){const i=Number(t.dataset.wwPos),j=Number(t.value),vis=wwVisibleSlots();if(Number.isInteger(i)&&Number.isInteger(j)&&i!==j&&i>=0&&i<vis&&j>=0&&j<vis){window.pgMoveItem(names,i,j);window.pgMoveItem(edited,i,j);window.pgMoveItem(activeFlags,i,j);saveWWSetup();keepView=true;keepFocusSels=[`[data-ww-pos="${j}"]`];setup();}return}if(t.hasAttribute('data-lover')&&phase==='loveSelect'){const i=Number(t.dataset.lover);if(t.checked){if(selected.length>=2){t.checked=false;document.getElementById('ww-love-error').textContent='Bitte zuerst eine Auswahl entfernen.';return}if(!selected.includes(i))selected.push(i)}else selected=selected.filter(x=>x!==i);document.getElementById('ww-love-count').textContent=selected.length+' von 2 ausgewählt';document.getElementById('ww-love-error').textContent=''}});
out.addEventListener('click',e=>{const tg=e.target.closest('[data-ww-toggle]');if(tg&&phase==='setup'){const i=Number(tg.dataset.wwToggle);if(i>=0&&i<30){activeFlags[i]=activeFlags[i]===false?true:false;saveWWSetup();keepView=true;keepFocusSels=[`[data-ww-toggle="${i}"]`];setup();}return}const b=e.target.closest('[data-ww]');if(!b)return;const a=b.dataset.ww;
 if(a.startsWith('step-')&&phase==='setup'){const match=/^step-(\d+)-(-?1)$/.exec(a);if(match)adjustRole(Number(match[1]),Number(match[2]));}
 else if(a.startsWith('edit-')&&phase==='setup'){const input=document.getElementById('ww-name-'+a.slice(5));if(input){input.focus();input.select();requestAnimationFrame(()=>{if(document.activeElement===input)input.select()})}}
 else if(a==='moderatorContinue'&&phase==='moderatorGate'){
  const resume=moderatorResume;moderatorResume=null;
  if(resume==='night'){phase='night';renderNight()}else if(people[pending])confirmDeath(pending);else board();
 }
 else if(a==='moderatorBack'&&phase==='moderatorGate'){moderatorResume=null;pending=-1;selected=[];board();}
 else if(a==='toggleModeratorRoles'&&['board','vote'].includes(phase)){
  const flip=()=>{moderatorRoles=!moderatorRoles;keepView=true;if(phase==='board')board();else renderVote();};
  if(!moderatorRoles)wwConfirm('Nur für die Spielleitung: Alle Rollen in dieser Auswahl anzeigen? Die Mitspieler müssen wegschauen.',flip);
  else flip();
 }
 else if(a==='start'&&phase==='setup')start();
 else if(a==='draw'&&phase==='deal'&&!shown)draw();
 else if(a==='next'&&phase==='deal'&&shown){shown=false;if(++deal<people.length)handoff();else introPage()}
 else if(a==='beginNight')beginNight();
 else if(a==='nextNightStep'&&phase==='night'){const now=activeNightSteps()[nightStepIdx];const go=()=>{nightStepIdx++;renderNight();};if(now?.id==='amor'&&lovers.length!==2)wwConfirm('Amors Paar wurde noch nicht festgelegt. Trotzdem weiter?',go);else go();}
 else if(a.startsWith('lovePick-')&&phase==='night'){const idx=Number(a.slice(9));if(Number.isInteger(idx)&&people[idx]&&!people[idx].dead&&!deathHistory.length){if(nightLovePick.includes(idx))nightLovePick=nightLovePick.filter(x=>x!==idx);else{nightLovePick.push(idx);if(nightLovePick.length>2)nightLovePick.shift()}if(nightLovePick.length===2){lovers=nightLovePick.slice();loveLocked=true}else{lovers=[];loveLocked=false}loversTapped=[];keepView=true;renderNight();}}
 else if(a.startsWith('loverTap-')&&phase==='night'){const idx=Number(a.slice(9));if(Number.isInteger(idx)&&lovers.includes(idx)){if(loversTapped.includes(idx))loversTapped=loversTapped.filter(x=>x!==idx);else loversTapped.push(idx);keepView=true;renderNight();}}
 else if(a.startsWith('nightTab-')&&phase==='night'){selectNightTab(Number(a.slice(9)))}
 else if(a==='resolveDawn')resolveDawn();
 else if(a==='openDiscussion')openDiscussion();
 else if(a==='openVote')openVote();
 else if(a.startsWith('wolfPick-')&&phase==='night'){const idx=Number(a.slice(9));if(people[idx]&&!people[idx].dead){nightTarget=nightTarget===idx?-1:idx;nightHealed=false;keepView=true;renderNight();}}
 else if(a==='witchHeal'&&phase==='night'&&witchAlive()&&!witchHealUsed){nightHealed=!nightHealed;keepView=true;renderNight();}
 else if(a.startsWith('witchPoison-')&&phase==='night'&&witchAlive()&&!witchPoisonUsed){const idx=Number(a.slice(12));if(people[idx]&&!people[idx].dead){nightPoisonTarget=nightPoisonTarget===idx?-1:idx;keepView=true;renderNight();}}
 else if(a==='witchPoisonClear'&&phase==='night'&&witchAlive()&&!witchPoisonUsed){nightPoisonTarget=-1;keepView=true;renderNight();}
 else if(a.startsWith('vplus-')&&phase==='vote'){const idx=Number(a.slice(6));const alive=aliveIndices();if(people[idx]&&!people[idx].dead&&voteTotal(alive)<alive.length){votes[idx]=(votes[idx]||0)+1;keepView=true;renderVote();}}
 else if(a.startsWith('vminus-')&&phase==='vote'){const idx=Number(a.slice(7));if(people[idx]&&!people[idx].dead&&(votes[idx]||0)>0){votes[idx]=Math.max(0,(votes[idx]||0)-1);keepView=true;renderVote();}}
 else if(a==='mayorOpen'&&gameMayorEnabled&&['board','vote','dawn','banishResult','hunterResult'].includes(phase)){
  const prevPhase=phase;
  const resume=prevPhase==='vote'
   ?()=>renderVote()
   :prevPhase==='dawn'
    ?()=>renderDawn()
    :prevPhase==='banishResult'
     ?()=>(lastBanishInfo?renderBanishResult(lastBanishInfo.banishedIdx,lastBanishInfo.removed):board())
     :prevPhase==='hunterResult'
      ?()=>(lastHunterResultInfo?renderHunterResultScreen(lastHunterResultInfo.source,lastHunterResultInfo.targetIdx,lastHunterResultInfo.shotRemoved):board())
      :()=>board();
  openMayorSelect(resume);
 }
 else if(a.startsWith('mayorPick-')&&phase==='mayorSelect'){
  const idx=Number(a.slice(10));
  if(Number.isInteger(idx)&&people[idx]&&!people[idx].dead){mayorIdx=idx;mayorLostNotice=false;finishMayorSelect();}
 }
 else if(a==='mayorClear'&&phase==='mayorSelect'){
  mayorIdx=-1;mayorLostNotice=false;finishMayorSelect();
 }
 else if(a==='mayorBack'&&phase==='mayorSelect'){
  finishMayorSelect();
 }
 else if(a==='banish'&&phase==='vote'){
  const alive=aliveIndices();
  if(voteTotal(alive)>alive.length)return;
  const maxVotes=Math.max(0,...alive.map(i=>votes[i]||0));
  const leaders=alive.filter(i=>(votes[i]||0)===maxVotes&&maxVotes>0);
  if(leaders.length!==1)return;
  executeBanish(leaders[0]);
 }
 else if(a.startsWith('mayorBreak-')&&phase==='vote'&&mayorAlive()){
  const idx=Number(a.slice(11));
  const alive=aliveIndices();
  if(voteTotal(alive)>alive.length)return;
  const maxVotes=Math.max(0,...alive.map(i=>votes[i]||0));
  const leaders=alive.filter(i=>(votes[i]||0)===maxVotes&&maxVotes>0);
  if(leaders.length<=1||!leaders.includes(idx))return;
  executeBanish(idx);
 }
 else if(a.startsWith('hunterPick-')&&phase==='hunterShot'&&hunterShotPending){
  const idx=Number(a.slice(11));
  if(!Number.isInteger(idx)||!people[idx]||people[idx].dead)return;
  const src=hunterShotPending.source;
  hunterShotPending=null;hunterShotDone=true;
  const shotRemoved=applyEliminationList([idx]);
  const win=checkWinCondition();
  if(win){winPage(win);return;}
  renderHunterResultScreen(src,idx,shotRemoved);
 }
 else if(a==='hunterSkip'&&phase==='hunterShot'&&hunterShotPending){
  const info=hunterShotPending;
  hunterShotPending=null;hunterShotDone=true;
  const win=checkWinCondition();
  if(win){winPage(win);return;}
  if(info.source==='dawn'){phase='dawn';renderDawn();}
  else if(info.source==='banish'){renderBanishResult(info.banishedIdx,info.removed);}
  else board();
 }
 else if(a==='nextNightFromDay')finishDayToNextNight();
 else if(a==='showWin'){const win=checkWinCondition();if(win)winPage(win);}
 else if(a.startsWith('card-')&&phase==='board'){const i=Number(a.slice(5));if(Number.isInteger(i)&&people[i]&&!people[i].dead)confirmDeath(i)}
 else if(a==='revealShow'&&phase==='confirm'&&people[pending])revealShow();
 else if(a==='confirmBack'&&phase==='revealShow'&&people[pending])confirmDeath(pending);
 else if(a==='cancel'&&['confirm','revealShow'].includes(phase)){pending=-1;board()}
 else if(a==='kill'&&phase==='confirm'&&people[pending]){if(amounts[5]===1&&!loveLocked)wwConfirm('Amors Paar wurde noch nicht festgelegt. Ohne Paar fortfahren?',kill);else kill()}
 else if(a==='loveGate')loveGate();
 else if(a==='loveOpen'&&phase==='loveGate'){if(deathHistory.length){phase='loveView';paint(`<div class="ww-box"><h2>Die zwei Verliebten</h2>${lovers.length===2?lovers.map(i=>'<p>'+selectionPerson(i,true)+'</p>').join(''):'<p>Noch kein Paar festgelegt.</p>'}<p>Nach dem ersten Ausscheiden könnt ihr das Paar nur noch ansehen.</p>${btn('Verdecken & zurück','backFromLove')}</div>`)}else loveSelect()}
 else if(a==='loveSave'&&phase==='loveSelect'){if(selected.length!==2||new Set(selected).size!==2||selected.some(i=>!people[i]||people[i].dead)){document.getElementById('ww-love-error').textContent='Bitte genau zwei lebende Personen auswählen.';return}lovers=selected.slice();loversTapped=[];loveLocked=true;selected=[];backFromLove()}
 else if(a==='backFromLove'){selected=[];if(phase==='loveView'||phase==='loveSelect'||phase==='loveGate'){board();}}
 else if(a==='board'&&['intro','night','dawn','discussion','vote','banishResult','confirm','revealShow','loveGate','loveSelect','loveView','hunterResult'].includes(phase)){selected=[];pending=-1;moderatorRoles=false;board()}
 else if(a==='undo'&&phase==='board'&&deathHistory.length){wwConfirm('Letztes Ausscheiden zurücknehmen? Ein mitgestorbener Partner wird ebenfalls wieder als lebend markiert.',()=>{if(!deathHistory.length)return;const batch=deathHistory.pop();batch.forEach(i=>people[i].dead=false);if(typeof batch.prevMayor==='number'){mayorIdx=batch.prevMayor;if(mayorIdx>=0&&people[mayorIdx]?.dead)mayorIdx=-1;}if(batch.mayorLost)mayorLostNotice=false;if(batch.some(i=>people[i]?.role===4)){hunterShotDone=false;hunterShotPending=null;}if(batch.potions){if(batch.potions.heal)witchHealUsed=false;if(batch.potions.poison)witchPoisonUsed=false}board()})}
 else if(a==='rematch'&&['board','gameover'].includes(phase)){wwConfirm('Neue Runde starten? Rollen, Verliebte und Markierungen werden gelöscht.',()=>{window.PartygamesCelebration?.stop();phase='setup';start();if(phase==='setup')setup()})}
 else if(a==='configure'&&['board','gameover'].includes(phase)){wwConfirm('Runde beenden und Einstellungen ändern?',()=>{window.PartygamesCelebration?.stop();people=[];setup()})}
});
function backFromLove(){selected=[];board();}
function cover(){if(app.hidden)return;if(['night','confirm','revealShow'].includes(phase)){moderatorPrivacyGate(phase==='night'?'night':'confirm');return;}if(moderatorRoles){moderatorRoles=false;if(phase==='board')board();else if(phase==='vote')renderVote();}if(phase==='deal'&&shown)handoff();else if(phase==='loveSelect'||phase==='loveView'){selected=[];loveGate()}else if(phase==='revealShow'&&people[pending]){confirmDeath(pending)}}window.addEventListener('collection-languagechange',()=>{if(!app.hidden&&phase==='setup'){syncWWBalance();syncWWMayorSetupLang();}else if(!app.hidden&&phase==='vote'){const vp=document.getElementById('ww-vote-progress');if(vp){const al=aliveIndices();vp.textContent=voteProgressText(voteTotal(al),al.length);}}else if(!app.hidden&&phase==='night'){if(['lovers','wolves'].includes(activeNightSteps()[nightStepIdx]?.id)){keepView=true;renderNight();}}else if(!app.hidden&&phase==='rules'){const rn=document.getElementById('ww-rules-night');if(rn)rn.textContent=wwRulesNightText();const rm=document.getElementById('ww-rules-mayor');if(rm)rm.innerHTML='<strong>'+esc(wwL('Hauptmann (optional):','Mayor (optional):','Hauptmann (optional):'))+'</strong> '+esc(wwL('Wenn in den Einstellungen aktiviert, kann die Spielleitung jederzeit eine lebende Person zum Hauptmann bestimmen. Bei Gleichstand entscheidet der Hauptmann per Stichentscheid; scheidet er aus, bestimmt ihr eine Nachfolge. Das Stimmenlimit bleibt die Anzahl lebender Personen.','When enabled in setup, the moderator can assign a living Mayor at any time. On a tie, the Mayor breaks the tie; if eliminated, name a successor. The vote limit remains equal to the number of living players.','Wenn in’t Setup anstellt, kann de Spölleitung jeder Tied en levenden Hauptmann fastleggen. Bi Gliekstand entscheedt de Hauptmann; scheedt he ut, legt ji eene Nafoleg fast. Dat Stimmenlimit blifft de Tahl vun levende Lüüd.'));}});document.addEventListener('visibilitychange',()=>{if(document.hidden)cover()});window.addEventListener('pagehide',cover);window.addEventListener('blur',cover);
})();
