(()=>{'use strict';
const app=document.getElementById('hs-app'),out=document.getElementById('hs-content');
const banks={'Alltag':'Zahnbürste|Regenschirm|Staubsauger|Schlüssel|Kopfkissen|Waschmaschine|Spiegel|Rucksack|Kerze|Wecker|Sonnenbrille|Fahrrad|Fernbedienung|Kühlschrank|Briefkasten|Kopfhörer|Seife|Geldbeutel|Leiter|Taschenlampe','Essen & Trinken':'Pizza|Spaghetti|Eiscreme|Schokolade|Wassermelone|Popcorn|Pfannkuchen|Kaffee|Sushi|Pommes|Käse|Ananas|Brezel|Hamburger|Zitrone|Honig|Karotte|Croissant|Tee|Lasagne','Orte':'Flughafen|Bibliothek|Schwimmbad|Kino|Supermarkt|Krankenhaus|Schule|Bahnhof|Zoo|Campingplatz|Museum|Bäckerei|Strand|Spielplatz|Restaurant|Stadion|Leuchtturm|Bauernhof|Burg|Theater','Tiere':'Pinguin|Elefant|Katze|Delfin|Giraffe|Känguru|Igel|Oktopus|Flamingo|Schildkröte|Fuchs|Biene|Krokodil|Eichhörnchen|Papagei|Löwe|Schmetterling|Zebra|Eule|Seepferdchen','Freizeit':'Fußball|Schach|Karaoke|Wandern|Yoga|Bowling|Angeln|Tanzen|Skifahren|Surfen|Zaubern|Klettern|Gartenarbeit|Fotografieren|Tischtennis|Reiten|Jonglieren|Segeln|Backen|Schwimmen'};
const banksEN={"Alltag": "Toothbrush|Umbrella|Vacuum cleaner|Key|Pillow|Washing machine|Mirror|Backpack|Candle|Alarm clock|Sunglasses|Bicycle|Remote control|Refrigerator|Mailbox|Headphones|Soap|Wallet|Ladder|Flashlight", "Essen & Trinken": "Pizza|Spaghetti|Ice cream|Chocolate|Watermelon|Popcorn|Pancakes|Coffee|Sushi|Fries|Cheese|Pineapple|Pretzel|Burger|Lemon|Honey|Carrot|Croissant|Tea|Lasagne", "Orte": "Airport|Library|Swimming pool|Cinema|Supermarket|Hospital|School|Train station|Zoo|Campsite|Museum|Bakery|Beach|Playground|Restaurant|Stadium|Lighthouse|Farm|Castle|Theatre", "Tiere": "Penguin|Elephant|Cat|Dolphin|Giraffe|Kangaroo|Hedgehog|Octopus|Flamingo|Tortoise|Fox|Bee|Crocodile|Squirrel|Parrot|Lion|Butterfly|Zebra|Owl|Seahorse", "Freizeit": "Football|Chess|Karaoke|Hiking|Yoga|Bowling|Fishing|Dancing|Skiing|Surfing|Magic tricks|Climbing|Gardening|Photography|Table tennis|Horse riding|Juggling|Sailing|Baking|Swimming"};

/* Zusatzbegriffe: optionale Datei hochstapler-begriffe.json neben index.html. Eingebaute Begriffe bleiben immer verfügbar. */
const EXTRA_URL=new URL('hochstapler-begriffe.json',location.href).href,EXTRA_KEY='collection-hochstapler-extra',EXTRA_MAX_CHARS=200000,EXTRA_MAX_CATS=30,EXTRA_MAX_TERMS=2000,EXTRA_TERM_MAX=40;
const CUSTOM_KEY='collection-hochstapler-custom';
let sourceMode='all',extra={cats:new Map(),catNamesEn:Object.create(null),count:0,stand:'',skipped:0},extraStatus={kind:'none',error:'',when:0},extraBusy=false,extraLastCheck=0;
let custom={cats:new Map(),catNamesEn:Object.create(null),count:0,stand:'',skipped:0},customOpen=false,customFeedback=null,customDraftCat='',customDraftText='';
const BAD_KEYS=new Set(['__proto__','constructor','prototype','Alle Kategorien']);
const termLang=()=>window.gameLanguage==='en'?'en':'de';
const uiLang=()=>(window.gameLanguage==='en'||window.gameLanguage==='pd')?window.gameLanguage:'de';
function cleanTerm(value) {
 if(typeof value!=='string'||/[\u0000-\u001f\u007f<>|]/.test(value))return '';
 const trimmed=value.trim();
 return trimmed.length>0&&trimmed.length<=EXTRA_TERM_MAX?trimmed.replace(/\s+/g,' '):'';
}
function parseExtra(text){
 if(typeof text!=='string'||text.length>EXTRA_MAX_CHARS)throw new Error('size');
 let data;try{data=JSON.parse(text)}catch(_){throw new Error('json')}
 if(!data||typeof data!=='object'||Array.isArray(data)||data.format!==1||!data.kategorien||typeof data.kategorien!=='object'||Array.isArray(data.kategorien))throw new Error('format');
 const cats=new Map();let count=0,skipped=0;const names=Object.keys(data.kategorien);
 if(names.length>EXTRA_MAX_CATS)throw new Error('format');
 for(const name of names){
  const label=typeof name==='string'?name.trim():'';
  if(!label||label.length>40||BAD_KEYS.has(label)||/[\u0000-\u001f\u007f<>|]/.test(label)){skipped++;continue}
  const list=data.kategorien[name];if(!Array.isArray(list)||list.length>EXTRA_MAX_TERMS)throw new Error('format');
  const entry=cats.get(label)||{de:[],en:[]},seenDe=new Set(entry.de.map(w=>w.toLocaleLowerCase('de'))),seenEn=new Set(entry.en.map(w=>w.toLocaleLowerCase('en')));
  for(const item of list){
   const de=cleanTerm(typeof item==='string'?item:item?.de),en=cleanTerm(typeof item==='string'?item:(item?.en??item?.de));
   if(!de||!en){skipped++;continue}
   const kd=de.toLocaleLowerCase('de'),ke=en.toLocaleLowerCase('en');
   if(seenDe.has(kd)||seenEn.has(ke)){skipped++;continue}
   seenDe.add(kd);seenEn.add(ke);entry.de.push(de);entry.en.push(en);count++
  }
  if(entry.de.length)cats.set(label,entry)
 }
 if(!count)throw new Error('empty');
 const catNamesEn=Object.create(null);
 if(data.kategorienamen_en&&typeof data.kategorienamen_en==='object'&&!Array.isArray(data.kategorienamen_en)){
  const enKeys=Object.keys(data.kategorienamen_en).slice(0,EXTRA_MAX_CATS);
  for(const k of enKeys){
   const kl=typeof k==='string'?k.trim():'';
   const ev=cleanTerm(data.kategorienamen_en[k]);
   if(kl&&ev&&!BAD_KEYS.has(kl)&&!/[\u0000-\u001f\u007f<>|]/.test(kl))catNamesEn[kl]=ev;
  }
 }
 return {cats,catNamesEn,count,stand:typeof data.stand==='string'&&/^[0-9A-Za-z .:\-]{1,30}$/.test(data.stand)?data.stand:'',skipped};
}
try{const saved=JSON.parse(localStorage.getItem(EXTRA_KEY));if(saved&&typeof saved.text==='string'){extra=parseExtra(saved.text);extraStatus={kind:'saved',error:'',when:Number(saved.when)||0}}}catch(_){try{localStorage.removeItem(EXTRA_KEY)}catch(__){}}
try{const savedC=JSON.parse(localStorage.getItem(CUSTOM_KEY));if(savedC&&typeof savedC.text==='string')custom=parseExtra(savedC.text)}catch(_){try{localStorage.removeItem(CUSTOM_KEY)}catch(__){}}
function builtinTerms(cat,lang){const base=lang==='en'?banksEN:banks;return base[cat]?base[cat].split('|'):[]}
function extraTerms(cat,lang){return extra.cats.get(cat)?.[lang]||[]}
function customTerms(cat,lang){return custom.cats.get(cat)?.[lang]||[]}
function categoryNames(){
 if(sourceMode==='builtin')return Object.keys(banks);
 if(sourceMode==='extra')return Array.from(extra.cats.keys());
 if(sourceMode==='custom')return Array.from(custom.cats.keys());
 const names=Object.keys(banks);
 for(const c of extra.cats.keys())if(!names.includes(c))names.push(c);
 for(const c of custom.cats.keys())if(!names.includes(c))names.push(c);
 return names;
}
function allKnownCategoryNames(){
 const names=Object.keys(banks);
 for(const c of extra.cats.keys())if(!names.includes(c))names.push(c);
 for(const c of custom.cats.keys())if(!names.includes(c))names.push(c);
 return names;
}
function termPoolWithCats(cat,lang){
 const cats=cat==='Alle Kategorien'?categoryNames():[cat],out=[],seen=new Set();
 for(const c of cats){
  const list=[
   ...(sourceMode==='all'||sourceMode==='builtin'?builtinTerms(c,lang):[]),
   ...(sourceMode==='all'||sourceMode==='extra'?extraTerms(c,lang):[]),
   ...(sourceMode==='all'||sourceMode==='custom'?customTerms(c,lang):[])
  ];
  for(const w of list){const k=w.toLocaleLowerCase(lang);if(!seen.has(k)){seen.add(k);out.push({word:w,cat:c})}}
 }
 return out;
}
function builtinTotal(lang){return Object.keys(banks).reduce((n,c)=>n+builtinTerms(c,lang).length,0)}
function hsCatEnName(c){return extra.catNamesEn?.[c]||custom.catNamesEn?.[c]||'';}
function hsCatDisplay(c){return (window.gameLanguage==='en'&&hsCatEnName(c))||c;}
function hsHasCustomEnCat(c){return window.gameLanguage==='en'&&!!hsCatEnName(c);}
function categoryOptions(){const names=['Alle Kategorien',...categoryNames()];if(!names.includes(category))category='Alle Kategorien';return names.map(c=>`<option value="${esc(c)}"${hsHasCustomEnCat(c)?' data-no-translate':''}${c===category?' selected':''}>${esc(hsCatDisplay(c))}</option>`).join('')}
const EXTRA_TEXT={de:{built:'Eingebaut',extra:'Zusatzliste',stand:'Stand',none:'Keine Zusatzliste gefunden. Es werden die eingebauten Begriffe verwendet.',saved:'Gespeicherte Zusatzliste wird verwendet.',network:'Zusatzliste aktualisiert.',offline:'Keine Verbindung. Gespeicherte Zusatzliste wird verwendet.',busy:'Prüfe auf neue Begriffe …',skipped:'übersprungene Einträge',invalid:{size:'Datei zu groß.',json:'Kein gültiges JSON.',format:'Format nicht erkannt.',empty:'Keine gültigen Begriffe enthalten.'},invalidPrefix:'Zusatzliste ungültig: ',keep:' Die zuletzt gültige Liste bleibt aktiv.'},en:{built:'Built-in',extra:'Extra list',stand:'As of',none:'No extra list found. Built-in terms are used.',saved:'Using the saved extra list.',network:'Extra list updated.',offline:'No connection. Using the saved extra list.',busy:'Checking for new terms …',skipped:'skipped entries',invalid:{size:'File too large.',json:'Not valid JSON.',format:'Unrecognized format.',empty:'No valid terms found.'},invalidPrefix:'Extra list invalid: ',keep:' The last valid list stays active.'},pd:{built:'Inbuut',extra:'Tosatzlist',stand:'Stand',none:'Keene Tosatzlist funnen. De inbuuten Begrepen warrt bruukt.',saved:'Spiekerte Tosatzlist warrt bruukt.',network:'Tosatzlist aktualiseert.',offline:'Keene Verbinnen. Spiekerte Tosatzlist warrt bruukt.',busy:'Prööv op neeje Begrepen …',skipped:'översprungen Indrääg',invalid:{size:'Datei to groot.',json:'Keen gültig JSON.',format:'Formaat nich kennt.',empty:'Keene gültigen Begrepen dorin.'},invalidPrefix:'Tosatzlist ungültig: ',keep:' De letzt gültige List blifft aktiv.'}};
const CUSTOM_TEXT={
 de:{
  short:'Eigene',
  summary:'Eigene Begriffe verwalten',
  catLabel:'Kategorie (bestehend oder neu)',
  catPlaceholder:'z. B. Kegelabend oder Alltag',
  textLabel:'Begriffe eingeben (zeilenweise oder kommagetrennt)',
  textPlaceholder:'Kegelbahn\nFango, Scherebahn\n(max. 40 Zeichen pro Begriff)',
  addBtn:'+ Hinzufügen',
  importBtn:'📂 .json / .txt laden',
  exportBtn:'⤓ Als .json sichern',
  clearBtn:'🗑️ Alle eigenen löschen',
  hint:'Tipp: Bei Direkteingabe & .txt wird der Begriff für DE und EN genutzt. Für zweisprachige Paare einfach .json im Format der Zusatzliste importieren. Eigene Begriffe werden nicht von „Begriffe aktualisieren“ überschrieben und landen automatisch im Backup.',
  empty:'Noch keine eigenen Begriffe gespeichert.',
  wordOne:'1 Begriff',
  wordMany:'Begriffe',
  delCatTitle:'Kategorie entfernen',
  errNoCat:'Bitte zuerst einen Kategorienamen eingeben (oder eine Kategorie aus der Liste wählen).',
  errBadCat:'Ungültiger Kategoriename (max. 40 Zeichen, keine < > | oder „Alle Kategorien“).',
  errNoTerms:'Bitte mindestens einen Begriff eingeben.',
  errTooManyCats:'Maximal 30 eigene Kategorien möglich.',
  errTooManyTerms:'Maximal 2.000 Begriffe pro Kategorie möglich.',
  errSize:'Die eigene Liste ist zu groß (max. 200 KB).',
  errJson:'Ungültige JSON-Datei (erwartet format: 1 mit „kategorien“).',
  errFormat:'Dateiformat nicht erkannt.',
  errEmpty:'Keine gültigen Begriffe in der Eingabe/Datei gefunden.',
  errSave:'Speichern fehlgeschlagen (Speicher voll oder gesperrt).',
  added:(n,c,dups,inv)=>`${n} Begriff${n===1?'':'e'} in „${c}“ hinzugefügt`+(dups?` · ${dups} Duplikat${dups===1?'':'e'} übersprungen`:'')+(inv?` · ${inv} ungültig`:'')+'.',
  noNew:(dups,inv)=>dups?`Alle eingegebenen Begriffe sind bereits vorhanden (${dups} Duplikat${dups===1?'':'e'}).`:`Keine gültigen Begriffe gefunden${inv?` (${inv} ungültig)`:''}.`,
  importedJson:(n,cats,dups)=>`${n} Begriff${n===1?'':'e'} aus ${cats} Kategorie${cats===1?'':'n'} importiert`+(dups?` · ${dups} Duplikat${dups===1?'':'e'} übersprungen`:'')+'.',
  exported:'Eigene Begriffe als JSON gesichert.',
  deletedCat:c=>`Kategorie „${c}“ gelöscht.`,
  cleared:'Alle eigenen Begriffe wurden gelöscht.',
  confirmDelCat:c=>`Eigene Kategorie „${c}“ wirklich löschen?`,
  confirmClear:'Alle eigenen Hochstapler-Begriffe wirklich löschen?',
  defaultCat:'Eigene'
 },
 en:{
  short:'Custom',
  summary:'Manage custom words',
  catLabel:'Category (existing or new)',
  catPlaceholder:'e.g. Game night or Everyday',
  textLabel:'Enter terms (one per line or comma-separated)',
  textPlaceholder:'Bowling alley\nInside joke, Secret word\n(max 40 chars each)',
  addBtn:'+ Add terms',
  importBtn:'📂 Load .json / .txt',
  exportBtn:'⤓ Save as .json',
  clearBtn:'🗑️ Delete all custom',
  hint:'Tip: Typed entries & .txt files are used for both DE and EN. For bilingual pairs, import a .json file matching the extra-list format. Custom words are never overwritten by “Update terms” and are included in Backup automatically.',
  empty:'No custom words saved yet.',
  wordOne:'1 term',
  wordMany:'terms',
  delCatTitle:'Delete category',
  errNoCat:'Please enter a category name first (or pick one from the list).',
  errBadCat:'Invalid category name (max 40 chars, no < > | or “Alle Kategorien”).',
  errNoTerms:'Please enter at least one term.',
  errTooManyCats:'Maximum 30 custom categories allowed.',
  errTooManyTerms:'Maximum 2,000 terms per category allowed.',
  errSize:'Custom list is too large (max 200 KB).',
  errJson:'Invalid JSON file (expected format: 1 with “kategorien”).',
  errFormat:'Unrecognized file format.',
  errEmpty:'No valid terms found in input/file.',
  errSave:'Could not save (storage full or blocked).',
  added:(n,c,dups,inv)=>`Added ${n} term${n===1?'':'s'} to “${c}”`+(dups?` · ${dups} duplicate${dups===1?'':'s'} skipped`:'')+(inv?` · ${inv} invalid`:'')+'.',
  noNew:(dups,inv)=>dups?`All entered terms already exist (${dups} duplicate${dups===1?'':'s'}).`:`No valid terms found${inv?` (${inv} invalid)`:''}.`,
  importedJson:(n,cats,dups)=>`Imported ${n} term${n===1?'':'s'} across ${cats} categor${cats===1?'y':'ies'}`+(dups?` · ${dups} duplicate${dups===1?'':'s'} skipped`:'')+'.',
  exported:'Custom terms saved as JSON.',
  deletedCat:c=>`Deleted category “${c}”.`,
  cleared:'All custom terms deleted.',
  confirmDelCat:c=>`Delete custom category “${c}”?`,
  confirmClear:'Delete all custom Impostor terms?',
  defaultCat:'Custom'
 },
 pd:{
  short:'Egene',
  summary:'Egene Begrippe verwalten',
  catLabel:'Kategorie (vörhannen oder nee)',
  catPlaceholder:'t. B. Kegelabend oder Alltaag',
  textLabel:'Begrippe ingeven (Reeg för Reeg oder mit Komma)',
  textPlaceholder:'Kegelbahn\nFango, Scherebahn\n(max. 40 Teken pro Begripp)',
  addBtn:'+ Hinnerdoon',
  importBtn:'📂 .json / .txt laden',
  exportBtn:'⤓ As .json sekern',
  clearBtn:'🗑️ All egene löschen',
  hint:'Tipp: Bi Direktingaav & .txt warrt de Begripp för DE un EN bruukt. För tweespraakige Poren .json in’t Formaat vun de Tosatzlist importeren. Egene Begrippe warrt nich vun „Begrepen aktualiseren“ överschreven un sünd automatisch in’t Backup.',
  empty:'Noch keene egenen Begrippe spiekert.',
  wordOne:'1 Begripp',
  wordMany:'Begrippe',
  delCatTitle:'Kategorie wegdoon',
  errNoCat:'Bitte eerst een Kategorienaam ingeven (oder ut de List wählen).',
  errBadCat:'Ungüllige Kategorienaam (max. 40 Teken, keene < > | oder „Alle Kategorien“).',
  errNoTerms:'Bitte tominnst eenen Begripp ingeven.',
  errTooManyCats:'Maximal 30 egene Kategorien mööglich.',
  errTooManyTerms:'Maximal 2.000 Begrippe pro Kategorie mööglich.',
  errSize:'De egene List is to groot (max. 200 KB).',
  errJson:'Ungüllig JSON-Formaat.',
  errFormat:'Dateiformaat nich kennt.',
  errEmpty:'Keene gülligen Begrippe funnen.',
  errSave:'Spiekern fehlslahn (Spieker vull oder sperrt).',
  added:(n,c,dups,inv)=>`${n} Begripp${n===1?'':'e'} in „${c}“ hinnerdaan`+(dups?` · ${dups} Dubbelte översprungen`:'')+(inv?` · ${inv} ungüllig`:'')+'.',
  noNew:(dups,inv)=>dups?`All ingeven Begrippe gifft dat al (${dups} Dubbelte).`:`Keene gülligen Begrippe funnen${inv?` (${inv} ungüllig)`:''}.`,
  importedJson:(n,cats,dups)=>`${n} Begripp${n===1?'':'e'} ut ${cats} Kategorie${cats===1?'':'n'} importeert`+(dups?` · ${dups} Dubbelte översprungen`:'')+'.',
  exported:'Egene Begrippe as JSON sekert.',
  deletedCat:c=>`Kategorie „${c}“ löscht.`,
  cleared:'All egene Begrippe sünd löscht.',
  confirmDelCat:c=>`Egene Kategorie „${c}“ würklich löschen?`,
  confirmClear:'All egenen Hochstapler-Begrippe würklich löschen?',
  defaultCat:'Egene'
 }
};
function hsTodayISO(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
function cloneCustomMap(){
 const next=new Map();
 for(const [k,v] of custom.cats.entries())next.set(k,{de:v.de.slice(),en:v.en.slice()});
 return next;
}
function cleanCustomCat(raw){
 if(typeof raw!=='string')return '';
 const c=raw.trim().replace(/\s+/g,' ');
 if(!c||c.length>40||BAD_KEYS.has(c)||/[\u0000-\u001f\u007f<>|]/.test(c))return '';
 return c;
}
function serializeCustomCats(catsMap){
 const kategorien={};
 for(const [k,v] of catsMap.entries()){
  if(!v||!v.de.length)continue;
  kategorien[k]=v.de.map((de,idx)=>({de,en:v.en[idx]||de}));
 }
 return {format:1,stand:hsTodayISO(),kategorien};
}
function saveCustomMap(catsMap){
 let total=0;
 for(const v of catsMap.values())total+=v.de.length;
 if(!total){
  try{localStorage.removeItem(CUSTOM_KEY)}catch(_){return {ok:false,error:'save'}}
  custom={cats:new Map(),count:0,stand:'',skipped:0};
  if(sourceMode==='custom'){sourceMode='all';saveHSSetup();}
  return {ok:true,count:0};
 }
 const text=JSON.stringify(serializeCustomCats(catsMap));
 let parsed;
 try{parsed=parseExtra(text)}catch(err){return {ok:false,error:err?.message||'format'}}
 try{localStorage.setItem(CUSTOM_KEY,JSON.stringify({text,when:Date.now()}))}catch(_){return {ok:false,error:'save'}}
 custom=parsed;
 return {ok:true,count:parsed.count};
}
function customErrorMsg(code){
 const ct=CUSTOM_TEXT[uiLang()];
 if(code==='size')return ct.errSize;
 if(code==='json')return ct.errJson;
 if(code==='empty')return ct.errEmpty;
 if(code==='save')return ct.errSave;
 return ct.errFormat;
}
function addCustomTextTerms(catRaw,rawText,allowFallbackCat){
 const ct=CUSTOM_TEXT[uiLang()];
 let catName=cleanCustomCat(catRaw);
 if(!catName&&allowFallbackCat)catName=ct.defaultCat;
 if(!catName)return {ok:false,msg:String(catRaw||'').trim()?ct.errBadCat:ct.errNoCat};
 const parts=String(rawText||'').split(/[\r\n,;]+/).map(s=>s.trim()).filter(Boolean);
 if(!parts.length)return {ok:false,msg:ct.errNoTerms};
 const next=cloneCustomMap();
 if(!next.has(catName)&&next.size>=EXTRA_MAX_CATS)return {ok:false,msg:ct.errTooManyCats};
 const entry=next.get(catName)||{de:[],en:[]};
 const seenDe=new Set(entry.de.map(w=>w.toLocaleLowerCase('de'))),seenEn=new Set(entry.en.map(w=>w.toLocaleLowerCase('en')));
 let added=0,dups=0,inv=0;
 for(const raw of parts){
  const w=cleanTerm(raw);
  if(!w){inv++;continue}
  const kd=w.toLocaleLowerCase('de'),ke=w.toLocaleLowerCase('en');
  if(seenDe.has(kd)||seenEn.has(ke)){dups++;continue}
  if(entry.de.length>=EXTRA_MAX_TERMS)return {ok:false,msg:ct.errTooManyTerms};
  seenDe.add(kd);seenEn.add(ke);entry.de.push(w);entry.en.push(w);added++;
 }
 if(!added)return {ok:false,msg:ct.noNew(dups,inv)};
 next.set(catName,entry);
 const res=saveCustomMap(next);
 if(!res.ok)return {ok:false,msg:customErrorMsg(res.error)};
 return {ok:true,msg:ct.added(added,catName,dups,inv),cat:catName};
}
function mergeCustomParsed(parsed){
 const ct=CUSTOM_TEXT[uiLang()];
 const next=cloneCustomMap();
 let added=0,dups=0,touchedCats=0;
 for(const [catName,src] of parsed.cats.entries()){
  if(!next.has(catName)&&next.size>=EXTRA_MAX_CATS)return {ok:false,msg:ct.errTooManyCats};
  const entry=next.get(catName)||{de:[],en:[]};
  const seenDe=new Set(entry.de.map(w=>w.toLocaleLowerCase('de'))),seenEn=new Set(entry.en.map(w=>w.toLocaleLowerCase('en')));
  let catAdded=0;
  for(let i=0;i<src.de.length;i++){
   const de=src.de[i],en=src.en[i]||de;
   const kd=de.toLocaleLowerCase('de'),ke=en.toLocaleLowerCase('en');
   if(seenDe.has(kd)||seenEn.has(ke)){dups++;continue}
   if(entry.de.length>=EXTRA_MAX_TERMS)return {ok:false,msg:ct.errTooManyTerms};
   seenDe.add(kd);seenEn.add(ke);entry.de.push(de);entry.en.push(en);added++;catAdded++;
  }
  if(catAdded){next.set(catName,entry);touchedCats++;}
 }
 if(!added)return {ok:false,msg:ct.noNew(dups,0)};
 const res=saveCustomMap(next);
 if(!res.ok)return {ok:false,msg:customErrorMsg(res.error)};
 return {ok:true,msg:ct.importedJson(added,touchedCats,dups)};
}
async function exportCustomJson(){
 if(!custom.count)return;
 const ct=CUSTOM_TEXT[uiLang()];
 const payload=serializeCustomCats(custom.cats);
 const text=JSON.stringify(payload,null,2)+'\n';
 const filename=`hochstapler-eigene-${hsTodayISO()}.json`;
 const blob=new Blob([text],{type:'application/json;charset=utf-8'});
 let shared=false;
 try{
  const file=new File([blob],filename,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({title:filename,files:[file]});shared=true;}
 }catch(e){if(e&&e.name==='AbortError')return;}
 if(!shared){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 customFeedback={kind:'ok',text:ct.exported};
 renderCustomPanelParts();
}
function customPanelInnerHTML(){
 const ct=CUSTOM_TEXT[uiLang()];
 const dlOpts=allKnownCategoryNames().map(c=>`<option value="${esc(c)}"></option>`).join('');
 const fbHtml=customFeedback?`<p class="hs-custom-fb ${customFeedback.kind==='err'?'is-err':'is-ok'}" role="status">${esc(customFeedback.text)}</p>`:'';
 const listHtml=custom.cats.size
  ?Array.from(custom.cats.entries()).map(([k,v])=>`<div class="hs-custom-row"><div class="hs-custom-row-info"><strong>${esc(k)}</strong><small>${v.de.length===1?esc(ct.wordOne):esc(v.de.length+' '+ct.wordMany)}</small></div><button type="button" class="hs-custom-del-btn" data-hs-del-cat="${esc(k)}" title="${esc(ct.delCatTitle)}" aria-label="${esc(ct.delCatTitle+': '+k)}">🗑️</button></div>`).join('')
  :`<p class="hs-custom-empty">${esc(ct.empty)}</p>`;
 return `<summary id="hs-custom-summary">${esc(ct.summary)} (${custom.count})</summary>`
  +`<div class="hs-custom-body">`
  +`<label for="hs-custom-cat" id="hs-custom-cat-lbl" style="margin:0 0 3px;font-size:12.5px">${esc(ct.catLabel)}</label>`
  +`<input type="text" id="hs-custom-cat" list="hs-custom-cat-list" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(ct.catPlaceholder)}" value="${esc(customDraftCat)}">`
  +`<datalist id="hs-custom-cat-list">${dlOpts}</datalist>`
  +`<label for="hs-custom-text" id="hs-custom-text-lbl" style="margin:8px 0 3px;font-size:12.5px">${esc(ct.textLabel)}</label>`
  +`<textarea id="hs-custom-text" rows="3" placeholder="${esc(ct.textPlaceholder)}">${esc(customDraftText)}</textarea>`
  +`<div class="hs-custom-grid">`
  +`<button type="button" id="hs-custom-add-btn" class="hs-custom-primary" data-hs="customAdd">${esc(ct.addBtn)}</button>`
  +`<button type="button" id="hs-custom-import-btn" data-hs="customImport">${esc(ct.importBtn)}</button>`
  +`<button type="button" id="hs-custom-export-btn" data-hs="customExport"${custom.count?'':' disabled'}>${esc(ct.exportBtn)}</button>`
  +`<button type="button" id="hs-custom-clear-btn" class="hs-custom-danger" data-hs="customClear"${custom.count?'':' disabled'}>${esc(ct.clearBtn)}</button>`
  +`</div>`
  +`<input type="file" id="hs-custom-file" accept=".json,.txt,application/json,text/plain" hidden/>`
  +`<div id="hs-custom-fb-wrap">${fbHtml}</div>`
  +`<div id="hs-custom-list" class="hs-custom-list">${listHtml}</div>`
  +`<p id="hs-custom-hint" class="hs-note" style="margin:8px 0 0;font-size:11.5px">${esc(ct.hint)}</p>`
  +`</div>`;
}
function renderCustomPanelParts(fullLangRefresh=false){
 if(phase!=='setup'||app.hidden)return;
 const det=document.getElementById('hs-custom-panel');if(!det)return;
 det.open=customOpen;
 if(fullLangRefresh){
  const ct=CUSTOM_TEXT[uiLang()];
  const setTxt=(id,t)=>{const el=document.getElementById(id);if(el)el.textContent=t;};
  setTxt('hs-custom-cat-lbl',ct.catLabel);
  setTxt('hs-custom-text-lbl',ct.textLabel);
  setTxt('hs-custom-add-btn',ct.addBtn);
  setTxt('hs-custom-import-btn',ct.importBtn);
  setTxt('hs-custom-export-btn',ct.exportBtn);
  setTxt('hs-custom-clear-btn',ct.clearBtn);
  setTxt('hs-custom-hint',ct.hint);
  const cInp=document.getElementById('hs-custom-cat');if(cInp)cInp.placeholder=ct.catPlaceholder;
  const tInp=document.getElementById('hs-custom-text');if(tInp)tInp.placeholder=ct.textPlaceholder;
 }
 const ct=CUSTOM_TEXT[uiLang()];
 const sum=document.getElementById('hs-custom-summary');if(sum)sum.textContent=`${ct.summary} (${custom.count})`;
 const dl=document.getElementById('hs-custom-cat-list');if(dl)dl.innerHTML=allKnownCategoryNames().map(c=>`<option value="${esc(c)}"></option>`).join('');
 const fbW=document.getElementById('hs-custom-fb-wrap');
 if(fbW)fbW.innerHTML=customFeedback?`<p class="hs-custom-fb ${customFeedback.kind==='err'?'is-err':'is-ok'}" role="status">${esc(customFeedback.text)}</p>`:'';
 const listEl=document.getElementById('hs-custom-list');
 if(listEl)listEl.innerHTML=custom.cats.size
  ?Array.from(custom.cats.entries()).map(([k,v])=>`<div class="hs-custom-row"><div class="hs-custom-row-info"><strong>${esc(k)}</strong><small>${v.de.length===1?esc(ct.wordOne):esc(v.de.length+' '+ct.wordMany)}</small></div><button type="button" class="hs-custom-del-btn" data-hs-del-cat="${esc(k)}" title="${esc(ct.delCatTitle)}" aria-label="${esc(ct.delCatTitle+': '+k)}">🗑️</button></div>`).join('')
  :`<p class="hs-custom-empty">${esc(ct.empty)}</p>`;
 const expB=document.getElementById('hs-custom-export-btn');if(expB)expB.disabled=!custom.count;
 const clrB=document.getElementById('hs-custom-clear-btn');if(clrB)clrB.disabled=!custom.count;
}
function termsStatusText(){
 const wL=termLang(),t=EXTRA_TEXT[uiLang()],ct=CUSTOM_TEXT[uiLang()],lines=[`${t.built}: ${builtinTotal(wL)} · ${t.extra}: ${extra.count}${extra.stand?` (${t.stand} ${extra.stand})`:''}${extra.skipped?` · ${extra.skipped} ${t.skipped}`:''} · ${ct.short}: ${custom.count}`];
 if(extraBusy)lines.push(t.busy);
 else if(extraStatus.kind==='invalid')lines.push(t.invalidPrefix+(t.invalid[extraStatus.error]||t.invalid.format)+(extra.count?t.keep:''));
 else if(extraStatus.kind==='none')lines.push(extra.count?t.saved:t.none);
 else lines.push(t[extraStatus.kind]||'');
 return lines.filter(Boolean);
}
function renderTermsStatus(){
 if(phase!=='setup'||app.hidden)return;
 const box=document.getElementById('hs-terms-status');if(box){box.replaceChildren(...termsStatusText().map(line=>{const p=document.createElement('p');p.className='hs-note';p.textContent=line;return p}))}
 const select=document.getElementById('hs-category');if(select){select.innerHTML=categoryOptions()}
 const source=document.getElementById('hs-source');if(source)source.value=sourceMode;
 const button=document.getElementById('hs-terms-update');if(button){button.disabled=extraBusy;button.setAttribute('aria-busy',String(extraBusy))}
 renderCustomPanelParts(true);
}
async function refreshExtra(manual){
 if(extraBusy||(!manual&&Date.now()-extraLastCheck<60000))return;
 extraBusy=true;extraLastCheck=Date.now();renderTermsStatus();
 try{
  const response=await fetch(EXTRA_URL+'?pg-terms='+Date.now().toString(36),{cache:'no-store'});
  if(response.status===404){extraStatus={kind:extra.count?'offline':'none',error:'',when:Date.now()}}
  else if(!response.ok)throw new TypeError('http')
  else{
   const text=await response.text();
   try{const parsed=parseExtra(text);extra=parsed;extraStatus={kind:response.headers.get('X-Partygames-Terms')==='saved'?'offline':'network',error:'',when:Date.now()};try{localStorage.setItem(EXTRA_KEY,JSON.stringify({text,when:Date.now()}))}catch(_){}}
   catch(error){extraStatus={kind:'invalid',error:error.message,when:Date.now()}}
  }
 }catch(_){extraStatus={kind:extra.count?'offline':'none',error:'',when:Date.now()}}
 finally{extraBusy=false;renderTermsStatus()}
}
window.addEventListener('collection-languagechange',renderTermsStatus);
let names=Array.from({length:9},(_,i)=>'Spieler '+(i+1)),edited=Array(9).fill(false),activeFlags=Array(9).fill(true),count=5,category='Alle Kategorien',spyHint=false;
function saveHSSetup(){try{localStorage.setItem('collection-hochstapler-setup',JSON.stringify({names,edited,activeFlags,count,category,sourceMode,spyHint}))}catch(_){}}
try{const st=JSON.parse(localStorage.getItem('collection-hochstapler-setup'));if(st&&Array.isArray(st.names)){names=names.map((n,i)=>{const v=typeof st.names[i]==='string'?st.names[i].trim().slice(0,24):'';return v||n;});edited=edited.map((v,i)=>st.edited?.[i]===true&&names[i]!=='Spieler '+(i+1));if(Array.isArray(st.activeFlags))activeFlags=activeFlags.map((_,i)=>st.activeFlags[i]!==false);if(Number.isInteger(st.count)&&st.count>=3&&st.count<=9)count=st.count;window.pgEnsureMinActive?.(activeFlags,count,3);if(typeof st.category==='string'&&st.category.length<=60)category=st.category;if(['all','builtin','extra','custom'].includes(st.sourceMode))sourceMode=st.sourceMode;if(typeof st.spyHint==='boolean')spyHint=st.spyHint;}}catch(_){}
let phase='setup',word='',wordCat='',spy=0,index=0,visible=false,starter=0,turn=0,round=1,votes=[],revealOrder=[],roundSlots=[],used=new Set(),returnFocus=null,statsRecorded=false,keepView=false,keepFocusSels=null;
const esc=window.escapeHTML;
const hsPal=i=>window.collectionPlayerPalette(i);
const hsSlotPalIdx=i=>roundSlots[i]?roundSlots[i].palIdx:i;
const hsSlotPal=i=>hsPal(hsSlotPalIdx(i));
const hsName=(n,i)=>window.collectionNameMarkup(n,hsSlotPalIdx(i));
function rand(n){const a=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
function btn(t,a,p=false){const m=/^pick-(\d+)$/.exec(a);return `<button type="button" data-hs="${a}" class="${p?'hs-primary':''}"${m?` style="border-color:${hsSlotPal(Number(m[1])).color}"`:''}>${m?hsName(t,Number(m[1])):esc(t)}</button>`}
function paint(c){const keep=keepView;keepView=false;const fSels=keepFocusSels;keepFocusSels=null;const top=app.scrollTop,winTop=window.scrollY;out.innerHTML=c;if(keep){let focused=false;if(Array.isArray(fSels)){for(const s of fSels){const el=out.querySelector(s);if(el&&!el.disabled){el.focus({preventScroll:true});focused=true;break;}}}if(!focused)out.focus({preventScroll:true});app.scrollTop=top;if(window.scrollY!==winTop)window.scrollTo(0,winTop);}else{out.focus();app.scrollTop=0;}app.dataset.navPage=phase==='setup'?'setup':phase==='rules'?'rules':'play';window.CollectionNav?.sync();}
function setup(){phase='setup';paint(`<p class="hs-note">An einem Gerät · 3–9 Spieler · ohne Internet</p><div class="hs-card"><h2>Eure Runde</h2><p class="hs-note">Tragt eure Namen in der Sitzreihenfolge im Uhrzeigersinn ein. Die Aufdeckreihenfolge wird davon unabhängig zufällig gemischt.</p><label for="hs-count">Spieleranzahl</label><select id="hs-count">${Array.from({length:7},(_,i)=>`<option ${count===i+3?'selected':''}>${i+3}</option>`).join('')}</select><label for="hs-category">Begriffe</label><select id="hs-category">${categoryOptions()}</select><label for="hs-source">Begriffsquelle</label><select id="hs-source"><option value="all" ${sourceMode==='all'?'selected':''}>Alle (Eingebaut + Zusatzliste + Eigene)</option><option value="builtin" ${sourceMode==='builtin'?'selected':''}>Nur eingebaute Begriffe</option><option value="extra" ${sourceMode==='extra'?'selected':''}>Nur Zusatzliste</option><option value="custom" ${sourceMode==='custom'?'selected':''}>Nur eigene Begriffe</option></select><label for="hs-spy-hint" style="display:flex;align-items:center;gap:8px;margin:10px 0 4px;cursor:pointer;font-size:13.5px"><input type="checkbox" id="hs-spy-hint"${spyHint?' checked':''}><span>Hinweis für Hochstapler (Kategorie anzeigen)</span></label><div id="hs-terms-status" class="hs-terms-status" role="status" aria-live="polite" data-no-translate></div><button type="button" id="hs-terms-update" data-hs="termsUpdate">Begriffe aktualisieren</button><details id="hs-custom-panel" class="hs-custom-panel" data-no-translate${customOpen?' open':''}>${customPanelInnerHTML()}</details><h3 style="margin:14px 0 6px;font-size:15px;color:#fcd34d">Spielernamen &amp; Farben</h3>${(()=>{const activeCount=window.pgCountActive(activeFlags,count),minLock=window.pgMinActiveTitle(3);return names.slice(0,count).map((n,i)=>{const pal=hsPal(i);const isAct=activeFlags[i]!==false;const lockPause=isAct&&activeCount<=3;return `<div class="hs-player-setup${isAct?'':' pg-player-inactive'}" style="--p-color:${pal.color}"><span class="hs-swatch" style="background:${pal.color}"></span><select class="pg-roster-pos" data-hs-pos="${i}" data-no-translate aria-label="${esc(window.collectionL('Position von Spieler ','Position of player ','Positschoon vun Speler ')+(i+1))}" title="${esc(window.collectionL('Position ändern','Change position','Positschoon ännern'))}">${Array.from({length:count},(_,k)=>`<option value="${k}"${k===i?' selected':''}>${k+1}.</option>`).join('')}</select><input type="text" id="hs-name-${i}" data-name="${i}" size="1" maxlength="24" autocomplete="off" spellcheck="false" aria-label="${esc(window.collectionL('Spieler ','Player ','Speler ')+(i+1))}" value="${esc(n)}"><button type="button" class="pg-roster-toggle${isAct?'':' is-inactive'}" data-hs-toggle="${i}" aria-pressed="${isAct}"${lockPause?` disabled title="${esc(minLock)}" aria-label="${esc(minLock)}"`:''}>${isAct?'Aktiv':'Pause'}</button></div>`;}).join('');})()}<p id="hs-error" class="hs-error" role="alert"></p>${btn('Rollen verteilen','start',true)}</div>`);renderTermsStatus()}
function start(){const slots=Array.from({length:count},(_,i)=>({palIdx:i,name:(names[i]||'').trim(),act:activeFlags[i]!==false})).filter(s=>s.act);if(slots.length<3){const errEl=document.getElementById('hs-error');if(errEl)errEl.textContent='Bitte mindestens 3 aktive Spieler auswählen.';return}const active=slots.map(s=>s.name);if(active.some(n=>!n)||new Set(active.map(n=>n.toLocaleLowerCase('de'))).size!==active.length){const errEl=document.getElementById('hs-error');if(errEl)errEl.textContent='Bitte unterschiedliche, nicht leere Namen eingeben.';return}slots.forEach(s=>names[s.palIdx]=s.name);saveHSSetup();const pool=termPoolWithCats(category,termLang());if(!pool.length){const errEl=document.getElementById('hs-error');if(errEl)errEl.textContent=sourceMode==='extra'?'Keine Begriffe in der Zusatzliste für diese Auswahl. Bitte andere Begriffsquelle oder Kategorie wählen.':(sourceMode==='custom'?'Keine eigenen Begriffe für diese Auswahl. Bitte eigene Begriffe hinzufügen oder eine andere Begriffsquelle wählen.':'Keine Begriffe für diese Auswahl verfügbar.');return}const lk=termLang();let available=pool.filter(it=>!used.has(lk+':'+it.word));if(!available.length){pool.forEach(it=>used.delete(lk+':'+it.word));available=pool}const picked=available[rand(available.length)];word=picked.word;wordCat=picked.cat;used.add(lk+':'+word);window.PartygamesCelebration?.stop();statsRecorded=false;roundSlots=slots.map(s=>({name:s.name,palIdx:s.palIdx}));const nAct=roundSlots.length;spy=rand(nAct);revealOrder=Array.from({length:nAct},(_,i)=>i);for(let i=nAct-1;i>0;i--){const j=rand(i+1);[revealOrder[i],revealOrder[j]]=[revealOrder[j],revealOrder[i]]}starter=revealOrder[nAct-1];index=0;votes=[];turn=0;round=1;phase='reveal';handoff()}
function handoff(){const pIdx=revealOrder[index],pal=hsSlotPal(pIdx);visible=false;paint(`<p class="hs-note">Karte ${index+1} von ${roundSlots.length}</p><div class="hs-card" style="border-color:${pal.color}"><p>Gerät weitergeben an</p><h2>${hsName(roundSlots[pIdx].name,pIdx)}</h2><p>Erst öffnen, wenn niemand sonst auf den Bildschirm schaut.</p>${btn('Meine Karte ansehen','show',true)}</div>`)}
function reveal(){const pIdx=revealOrder[index],pal=hsSlotPal(pIdx);visible=true;paint(`<p class="hs-note">Nur für ${hsName(roundSlots[pIdx].name,pIdx)}</p><div class="hs-card" style="border-color:${pal.color}"><div class="hs-secret">${pIdx===spy?'hochstapler':'<span data-no-translate>'+esc(word)+'</span>'}</div>${pIdx===spy&&spyHint&&wordCat?`<p class="hs-spy-hint"><span>Hinweis:</span> <span${(hsHasCustomEnCat(wordCat)||!(Object.prototype.hasOwnProperty.call(banks,wordCat)||extra.cats.has(wordCat)))?' data-no-translate':''}>${esc(hsCatDisplay(wordCat))}</span></p>`:''}<p>${pIdx===spy?'Du kennst den Begriff nicht. Höre gut zu und bleib unauffällig.':'Merke dir den Begriff. Verrate ihn nicht direkt.'}</p>${btn(index===roundSlots.length-1?'Verdecken & Assoziationsrunde starten':'Verdecken & weitergeben','next',true)}</div>`)}
function discuss(){const pal=hsSlotPal(starter);phase='discuss';visible=false;paint(`<div class="hs-card" style="border-color:${pal.color}"><p>Diese Person beginnt</p><h2>${hsName(roundSlots[starter].name,starter)}</h2><p>Nennt reihum im Uhrzeigersinn jeweils einen Begriff zum geheimen Wort. Eure Sitzreihenfolge entspricht der Reihenfolge der Namenseingabe. Verratet das Wort nicht direkt.</p><p class="hs-note">Diskutiert und stimmt gemeinsam ohne App ab – oder nutzt die geheime Abstimmung direkt in der App. Wird der Hochstapler enttarnt, darf er das geheime Wort noch einmal raten.</p>${btn('In der App abstimmen & auswerten','challenge',true)}${btn('Neue Runde - gleiche Einstellungen','start')}${btn('Neue Runde - Einstellungen anpassen','setup')}</div>`)}
function challenge(){phase='challenge';paint(`<div class="hs-card"><h2>Challenge!</h2><p>Jemand hat einen Verdacht. Besprecht kurz, wer der Hochstapler sein könnte. Danach gibt jeder seine Stimme geheim ab.</p><p class="hs-note">Die allein höchste Stimmenzahl entscheidet. Bei Gleichstand oder falscher Beschuldigung gewinnt der Hochstapler.</p>${btn('Jetzt geheim abstimmen','vote',true)}${btn('Challenge zurücknehmen – weiterspielen','resume')}</div>`)}
function voteHandoff(){const pal=hsSlotPal(index);phase='vote';visible=false;paint(`<p class="hs-note">Stimme ${index+1} von ${roundSlots.length}</p><div class="hs-card" style="border-color:${pal.color}"><p>Gerät weitergeben an</p><h2>${hsName(roundSlots[index].name,index)}</h2><p>Deine Stimme bleibt bis zur Auswertung verdeckt.</p>${btn('Abstimmung öffnen','ballot',true)}</div>`)}
function ballot(){const pal=hsSlotPal(index);visible=true;paint(`<div class="hs-card" style="border-color:${pal.color}"><p>Nur für ${hsName(roundSlots[index].name,index)}</p><h2>Wer ist der Hochstapler?</h2>${roundSlots.map((s,i)=>i===index?'':btn(s.name,'pick-'+i)).join('')}<p class="hs-note">Die Auswahl gibt deine Stimme sofort verdeckt ab.</p></div>`)}
function totals(){const t=Array(roundSlots.length).fill(0);votes.forEach(v=>t[v]++);return t}
function tally(){const t=totals(),top=Math.max(...t),leaders=t.map((v,i)=>v===top?i:-1).filter(i=>i>=0);if(leaders.length===1&&leaders[0]===spy){const pal=hsSlotPal(spy);phase='guess';paint(`<div class="hs-card" style="border-color:${pal.color}"><h2>Hochstapler enttarnt!</h2><p>${hsName(roundSlots[spy].name,spy)} wurde mit ${top} von ${roundSlots.length} Stimmen erwischt.</p><p>Letzte Chance: Nenne jetzt genau einen Begriff laut. Erst danach die Lösung aufdecken.</p>${btn('Rateversuch genannt – Lösung zeigen','solution',true)}</div>`)}else result(true,leaders.length!==1?'Die Abstimmung endete unentschieden.':roundSlots[leaders[0]].name+' wurde fälschlich verdächtigt.')}
function solution(){phase='judge';paint(`<div class="hs-card"><h2>War der Rateversuch richtig?</h2><p>Der gesuchte Begriff war:</p><div class="hs-secret"><span data-no-translate>${esc(word)}</span></div><p>Entscheidet gemeinsam, ob der zuvor laut genannte Begriff stimmt.</p>${btn('Ja – richtig geraten','right',true)}${btn('Nein – falsch geraten','wrong')}</div>`)}
function result(wins,reason){const pal=hsSlotPal(spy);phase='result';visible=false;window.PartygamesCelebration?.celebrate(app,['🎭','★']);if(!statsRecorded&&window.PartygamesStats){statsRecorded=true;const activeNames=roundSlots.map(s=>s.name);window.PartygamesStats.recordMultiGame('hochstapler',{winner:wins?activeNames[spy]:'Gruppe',spyWins:wins?1:0,groupWins:wins?0:1,detail:(wins?'Hochstapler':'Gruppe')+' · '+roundSlots.length+' Sp.',players:activeNames.map((nm,i)=>({name:nm,won:wins?i===spy:i!==spy}))});}const t=totals();paint(`<div class="hs-card" style="border-color:${pal.color}"><div style="font-size:40px;margin-bottom:4px;text-align:center" aria-hidden="true">👑</div><h2 style="text-align:center">${wins?'Der Hochstapler gewinnt':'Die Gruppe gewinnt'}</h2><p>${esc(reason)}</p><p>Hochstapler: <strong>${hsName(roundSlots[spy].name,spy)}</strong></p><p>Gesuchter Begriff:</p><div class="hs-secret"><span data-no-translate>${esc(word)}</span></div><h3>Abstimmung</h3><ul>${roundSlots.map((s,i)=>`<li>${hsName(s.name,i)}: ${t[i]} ${t[i]===1?'Stimme':'Stimmen'}</li>`).join('')}</ul>${btn('Nächste Runde – gleiche Spieler','start',true)}<button type="button" onclick="window.PartygamesStats?.open('hochstapler')">▤ Statistik</button>${btn('Spieler oder Kategorie ändern','setup')}</div>`)}
function selectName(input){input.focus();input.select();input.setSelectionRange(0,input.value.length);requestAnimationFrame(()=>{if(document.activeElement===input)input.setSelectionRange(0,input.value.length)})}

window.CollectionNameSources.push(()=>names.slice(0,count).filter((_,i)=>activeFlags[i]!==false));
window.CollectionGameNav??={};window.CollectionGameNav.hs={within(){if(phase==='reveal'&&visible){handoff();return true}if(phase==='vote'&&visible){voteHandoff();return true}if(phase==='challenge'){discuss();return true}return false},leave(destination,force=false){if(!force&&!['setup','result'].includes(phase)&&typeof window.pgConfirm==='function'){window.pgConfirm('Hochstapler-Runde verlassen? Rollen und Fortschritt gehen verloren.',()=>window.CollectionGameNav.hs.leave(destination,true));return false}if(!force&&!['setup','result'].includes(phase)&&!collectionConfirm('Hochstapler-Runde verlassen? Rollen und Fortschritt gehen verloren.'))return false;window.PartygamesCelebration?.stop();word='';votes=[];visible=false;index=0;if(destination==='setup')setup();else{phase='setup';out.replaceChildren();app.hidden=true;document.getElementById('screen-menu').inert=false}return true},open(view){if(view==='rules')window.openHochstaplerRules();else window.openHochstapler()}};
window.openHochstapler=()=>{returnFocus=document.activeElement;app.hidden=false;document.getElementById('screen-menu').setAttribute('inert','');setup();refreshExtra(false)};
document.getElementById('hs-exit').onclick=()=>{const doExit=()=>{window.PartygamesCelebration?.stop();out.replaceChildren();word='';votes=[];phase='setup';visible=false;app.hidden=true;document.getElementById('screen-menu').removeAttribute('inert');returnFocus?.focus()};if(!['setup','result'].includes(phase)&&typeof window.pgConfirm==='function'){window.pgConfirm('Laufende Hochstapler-Runde beenden?',doExit);return}if(!['setup','result'].includes(phase)&&!collectionConfirm('Laufende Hochstapler-Runde beenden?'))return;doExit()};
app.addEventListener('toggle',e=>{if(e.target?.id==='hs-custom-panel')customOpen=!!e.target.open;},true);
app.addEventListener('input',e=>{if(e.target.matches('[data-name]')){const i=Number(e.target.dataset.name);names[i]=e.target.value;edited[i]=true;e.target.dataset.nameEdited='1';saveHSSetup();}else if(e.target.id==='hs-custom-cat'){customDraftCat=e.target.value;}else if(e.target.id==='hs-custom-text'){customDraftText=e.target.value;}});
app.addEventListener('focusin',e=>{if(e.target.matches('[data-name]'))selectName(e.target)});
app.addEventListener('change',e=>{if(e.target.id==='hs-count'){const n=Number(e.target.value);if(Number.isInteger(n)&&n>=3&&n<=9){count=n;window.pgEnsureMinActive?.(activeFlags,count,3);saveHSSetup();keepView=true;keepFocusSels=['#hs-count'];setup();}}if(e.target.id==='hs-category'){category=e.target.value;saveHSSetup();}if(e.target.id==='hs-source'&&['all','builtin','extra','custom'].includes(e.target.value)){sourceMode=e.target.value;saveHSSetup();renderTermsStatus();}if(e.target.id==='hs-spy-hint'){spyHint=!!e.target.checked;saveHSSetup();}if(e.target.matches?.('[data-hs-pos]')&&phase==='setup'){const i=Number(e.target.dataset.hsPos),j=Number(e.target.value);if(Number.isInteger(i)&&Number.isInteger(j)&&i!==j&&i>=0&&i<count&&j>=0&&j<count){window.pgMoveItem(names,i,j);window.pgMoveItem(edited,i,j);window.pgMoveItem(activeFlags,i,j);saveHSSetup();keepView=true;keepFocusSels=[`[data-hs-pos="${j}"]`];setup();}}
if(e.target.id==='hs-custom-file'){const file=e.target.files?.[0];e.target.value='';if(!file)return;const ct=CUSTOM_TEXT[uiLang()];if(file.size>EXTRA_MAX_CHARS*2){customFeedback={kind:'err',text:ct.errSize};renderCustomPanelParts();return;}file.text().then(raw=>{const cleanTxt=String(raw||'').replace(/^\uFEFF/,'');const isJson=/\.json$/i.test(file.name)||cleanTxt.trimStart().startsWith('{');let res;if(isJson){let parsed;try{parsed=parseExtra(cleanTxt)}catch(err){customFeedback={kind:'err',text:customErrorMsg(err?.message||'json')};renderCustomPanelParts();return;}res=mergeCustomParsed(parsed);}else{const baseName=file.name.replace(/\.[^.]+$/,'').replace(/[\u0000-\u001f\u007f<>|]+/g,' ').trim().slice(0,40);const targetCat=cleanCustomCat(customDraftCat)||cleanCustomCat(baseName)||ct.defaultCat;res=addCustomTextTerms(targetCat,cleanTxt,true);}customFeedback={kind:res.ok?'ok':'err',text:res.msg};renderTermsStatus();}).catch(()=>{customFeedback={kind:'err',text:ct.errFormat};renderCustomPanelParts();});}});
out.addEventListener('click',e=>{const tg=e.target.closest('[data-hs-toggle]');if(tg&&phase==='setup'){const i=Number(tg.dataset.hsToggle);if(i>=0&&i<count){if(activeFlags[i]!==false&&window.pgCountActive(activeFlags,count)<=3)return;activeFlags[i]=activeFlags[i]===false?true:false;saveHSSetup();keepView=true;keepFocusSels=[`[data-hs-toggle="${i}"]`];setup();}return}const delCatBtn=e.target.closest('[data-hs-del-cat]');if(delCatBtn&&phase==='setup'){const cName=delCatBtn.dataset.hsDelCat,ct=CUSTOM_TEXT[uiLang()];const doDel=()=>{const next=cloneCustomMap();next.delete(cName);const r=saveCustomMap(next);if(r.ok&&category===cName&&sourceMode!=='all')category='Alle Kategorien';customFeedback={kind:r.ok?'ok':'err',text:r.ok?ct.deletedCat(cName):customErrorMsg(r.error)};renderTermsStatus();};if(typeof window.pgConfirm==='function')window.pgConfirm(ct.confirmDelCat(cName),doDel);else if(collectionConfirm(ct.confirmDelCat(cName)))doDel();return}const b=e.target.closest('[data-hs]');if(!b)return;const a=b.dataset.hs;if(a==='termsUpdate'){if(phase==='setup')refreshExtra(true);return}
if(a==='customAdd'&&phase==='setup'){const res=addCustomTextTerms(customDraftCat,customDraftText,false);customFeedback={kind:res.ok?'ok':'err',text:res.msg};if(res.ok){customDraftText='';const tEl=document.getElementById('hs-custom-text');if(tEl)tEl.value='';const cEl=document.getElementById('hs-custom-cat');if(cEl&&res.cat){customDraftCat=res.cat;cEl.value=res.cat;}}renderTermsStatus();return}
if(a==='customImport'&&phase==='setup'){document.getElementById('hs-custom-file')?.click();return}
if(a==='customExport'&&phase==='setup'){exportCustomJson();return}
if(a==='customClear'&&phase==='setup'&&custom.count){const ct=CUSTOM_TEXT[uiLang()];const doClear=()=>{const r=saveCustomMap(new Map());customFeedback={kind:r.ok?'ok':'err',text:r.ok?ct.cleared:customErrorMsg(r.error)};renderTermsStatus();};if(typeof window.pgConfirm==='function')window.pgConfirm(ct.confirmClear,doClear);else if(collectionConfirm(ct.confirmClear))doClear();return}if(a.startsWith('edit-')&&phase==='setup'){const input=document.getElementById('hs-name-'+a.slice(5));if(input)selectName(input)}else if(a==='start'&&['setup','result','discuss'].includes(phase))start();else if(a==='setup'&&['result','discuss'].includes(phase))setup();else if(a==='show'&&phase==='reveal'&&!visible)reveal();else if(a==='next'&&phase==='reveal'&&visible){visible=false;if(++index<roundSlots.length)handoff();else discuss()}else if(a==='question'&&phase==='discuss'){if(++turn===roundSlots.length){turn=0;round++}discuss()}else if(a==='challenge'&&phase==='discuss')challenge();else if(a==='resume'&&phase==='challenge')discuss();else if(a==='vote'&&phase==='challenge'){index=0;votes=[];voteHandoff()}else if(a==='ballot'&&phase==='vote'&&!visible)ballot();else if(a.startsWith('pick-')&&phase==='vote'&&visible){if(votes.length!==index)return;const c=Number(a.slice(5));if(!Number.isInteger(c)||c<0||c>=roundSlots.length||c===index)return;votes.push(c);visible=false;if(++index<roundSlots.length)voteHandoff();else tally()}else if(a==='solution'&&phase==='guess')solution();else if(a==='right'&&phase==='judge')result(true,'Der Hochstapler hat den Begriff im letzten Versuch erraten.');else if(a==='wrong'&&phase==='judge')result(false,'Ihr habt den Hochstapler enttarnt. Sein letzter Rateversuch war falsch.')});
function cover(){if(!app.hidden){if(phase==='reveal'&&visible)handoff();if(phase==='vote'&&visible)voteHandoff()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cover()});window.addEventListener('pagehide',cover);window.addEventListener('blur',cover);
})();
