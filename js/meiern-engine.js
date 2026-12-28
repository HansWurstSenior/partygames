class MiaGame {
 static order=Object.freeze([31,32,41,42,43,51,52,53,54,61,62,63,64,65,11,22,33,44,55,66,21]);
 static rank(value){return MiaGame.order.indexOf(value)}
 static value(a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||a>6||b<1||b>6)throw Error('Invalid dice');return Math.max(a,b)*10+Math.min(a,b)}
 static random(n){if(!Number.isInteger(n)||n<1)throw Error('Invalid range');const data=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(data)}while(data[0]>=limit);return data[0]%n}
 constructor(names,lives=3,random=MiaGame.random,mode='lives'){
  if(!Array.isArray(names)||names.length<2||names.length>12||![3,5,6].includes(lives)||!['lives','drinks'].includes(mode))throw Error('Invalid setup');
  const clean=names.map(n=>String(n).trim().slice(0,24));if(clean.some(n=>!n)||new Set(clean.map(n=>n.toLocaleLowerCase())).size!==clean.length)throw Error('Invalid names');
  this.mode=mode;this.drinks=clean.map(()=>0);this.names=clean;this.lives=clean.map(()=>lives);this.random=random;this.current=this.draw(clean.length);this.phase='roll';this.round=1;this.bid=null;this.bidder=null;this.dice=null;this.mayPeek=false;this.result=null;this.winner=null;this.history=[];this.blindHigher=false;this.blindChain=0;this.blindBaseBid=null;this.unbeatenMia=false;this._allowBlindThreshold=false;
 }
 draw(n){const value=this.random(n);if(!Number.isInteger(value)||value<0||value>=n)throw Error('Invalid random result');return value}
 next(from){for(let step=1;step<=this.names.length;step++){const i=(from+step)%this.names.length;if(this.lives[i]>0)return i}throw Error('No active player')}
 roll(){
  if(this.phase!=='roll'&&this.phase!=='claim'&&!(this.phase==='respond'&&(this.bid!==21||this.blindHigher)))throw Error('Cannot roll');
  this.dice=[this.draw(6)+1,this.draw(6)+1];this.mayPeek=true;this.phase='claim';return true;
 }
 blind(){if(this.phase!=='respond'||(this.bid===21&&!this.blindHigher))throw Error('Cannot pass blind');this.mayPeek=false;this.phase='claim'}
 announce(value){
  if(this.phase!=='claim'||!this.dice||MiaGame.rank(value)<0||(this.bid!==null&&!this._allowBlindThreshold&&!this.unbeatenMia&&MiaGame.rank(value)<=MiaGame.rank(this.bid)))throw Error('Bid must rise');this._allowBlindThreshold=false;
  this.bid=value;this.bidder=this.current;this.current=this.next(this.current);this.phase='respond';this.mayPeek=false;
 }
 challenge(){
  if(this.phase!=='respond')throw Error('Cannot challenge');
  const actual=MiaGame.value(...this.dice);
  if(this.unbeatenMia){
   this.finish(this.bidder,1,{dice:this.dice.slice(),actual,truth:false,accepted:false,unbeatenMia:true,blindChain:this.blindChain||0,blindBaseBid:this.blindBaseBid??null,blindReqBid:this.bid});
   return;
  }
  const truth=MiaGame.rank(actual)>=MiaGame.rank(this.bid);
  this.finish(truth?this.current:this.bidder,this.bid===21?2:1,{dice:this.dice.slice(),actual,truth,accepted:false,unbeatenMia:false,blindChain:this.blindChain||0,blindBaseBid:this.blindBaseBid??null,blindReqBid:this.bid});
 }
 acceptMia(){if(this.phase!=='respond'||this.bid!==21||this.blindHigher)throw Error('No Mia');this.finish(this.current,1,{dice:null,actual:null,truth:null,accepted:true,unbeatenMia:false})}
 finish(loser,penalty,extra){
  if(this.mode==='drinks'){
   this.drinks[loser]++;
   this.result={...extra,loser,penalty:1,lost:0,drinks:1,bid:this.bid,bidder:this.bidder,challenger:this.current};
   this.history.push({round:this.round,loser,penalty:1,drinks:1,bid:this.bid,bidder:this.bidder,challenger:this.current,dice:extra.dice?extra.dice.slice():null,actual:extra.actual??null,truth:extra.truth??null,accepted:!!extra.accepted,unbeatenMia:!!extra.unbeatenMia,blindChain:extra.blindChain||0,blindBaseBid:extra.blindBaseBid??null});
   this.winner=null;this.phase='round';this.mayPeek=false;return;
  }
  const lost=Math.min(penalty,this.lives[loser]);this.lives[loser]-=lost;
  this.result={...extra,loser,penalty,lost,bid:this.bid,bidder:this.bidder,challenger:this.current};
  const survivors=this.lives.map((v,i)=>v>0?i:-1).filter(i=>i>=0);this.winner=survivors.length===1?survivors[0]:null;
  this.history.push({round:this.round,loser,penalty:lost,bid:this.bid,bidder:this.bidder,challenger:this.current,dice:extra.dice?extra.dice.slice():null,actual:extra.actual??null,truth:extra.truth??null,accepted:!!extra.accepted,unbeatenMia:!!extra.unbeatenMia,blindChain:extra.blindChain||0,blindBaseBid:extra.blindBaseBid??null});this.phase=this.winner===null?'round':'over';this.mayPeek=false;
 }
 nextRound(){if(this.phase!=='round')throw Error('Round not finished');this.current=this.lives[this.result.loser]>0?this.result.loser:this.next(this.result.loser);this.round++;this.phase='roll';this.bid=null;this.bidder=null;this.dice=null;this.result=null;this.mayPeek=false;this.blindHigher=false;this.blindChain=0;this.blindBaseBid=null;this.unbeatenMia=false;this._allowBlindThreshold=false}
}
window.MiaGame=MiaGame;
