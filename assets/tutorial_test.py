#!/usr/bin/env python3
"""Tutorial content tests: lessons must be legal, solvable and tactically sound (Node.js required)."""
import argparse, re, shutil, subprocess, sys
from pathlib import Path

CHESS_CHECK = r"""const T=window.__t;const P=window.PartygamesChessTutorial;
const uci=m=>'abcdefgh'[m.fc]+(8-m.fr)+'abcdefgh'[m.tc]+(8-m.tr)+(m.promo?m.promo.toLowerCase():'');
const rows=[];
function isMate(fen,u){const pos=T.parseFEN(fen);const mv=T.generateLegalMoves(pos).find(x=>T.moveToUci(x)===u);if(!mv)return false;const un=T.makeMove(pos,mv);const rep=T.generateLegalMoves(pos);let inCheck=false;const ks=pos.b.findIndex(x=>x===6*pos.turn);inCheck=T.isAttacked(pos.b,ks,-pos.turn);T.unmakeMove(pos,un);return rep.length===0&&inCheck}
for(const [track,list] of [['B',P.BEGINNER_LESSONS],['A',P.ADVANCED_LESSONS]]){
 const ids=new Set();
 list.forEach((l,i)=>{
  const issues=[];if(ids.has(l.id))issues.push('dup id');ids.add(l.id);
  const pos=T.parseFEN(l.fen);const legalObj=T.generateLegalMoves(pos);const legal=legalObj.map(T.moveToUci);
  const wk=[...pos.b].filter(x=>x===6).length,bk=[...pos.b].filter(x=>x===-6).length;if(wk!==1||bk!==1)issues.push('kings '+wk+'/'+bk);
  const opp=-pos.turn;let ksq=pos.b.findIndex(x=>x===6*opp);if(T.isAttacked(pos.b,ksq,pos.turn))issues.push('side not to move in check');
  const hf=(l.highlightFrom||'')+(l.highlightTo||'');
  let note='';
  if(l.accept){for(const a of l.accept)if(!legal.includes(a))issues.push('accept illegal '+a);const bu=uci(T.searchBestMove(l.fen,10));if(!l.accept.includes(bu))issues.push('engine prefers '+bu);const an=T.analyzePosition(l.fen,l.accept[0]);if(an&&an.played&&an.played.cpLoss>120)issues.push('accepted move is refuted (loss '+an.played.cpLoss+'cp vs '+an.best.uci+')'); if(l.highlightFrom&&!l.accept.includes(hf)&&!l.accept.some(x=>x.length===5&&x.startsWith(hf)))issues.push('highlight '+hf+' not in accept')}
  else if(l.checkMode==='mate'){const mates=legal.filter(u=>isMate(l.fen,u));note='mates: '+mates.join(',');if(!mates.length)issues.push('no mate exists');if(!mates.includes(hf))issues.push('highlight '+hf+' is not mate')}
  else if(l.checkMode==='anyLegal'){note='legal '+legal.length+': '+legal.join(',');if(!legal.includes(hf))issues.push('highlight illegal')}
  else issues.push('unknown mode '+l.checkMode);
  for(const k of ['title','desc','hint','success'])for(const lg of ['de','en','pd'])if(!l[k]||!l[k][lg]||!String(l[k][lg]).trim())issues.push('missing '+k+'.'+lg);
  rows.push(track+(i+1)+' '+l.id+' '+note+' :: '+(issues.join('; ')||'ok'));
 });
}
// Engine sanity checks: isInsufficient scan-order bug + endgame Mop-Up gradient
const eqAssert = require('node:assert/strict');
const ins = f => T.isInsufficient(T.parseFEN(f).b);
eqAssert.equal(ins('4k3/8/8/8/8/8/8/4K3 w - - 0 1'), true, 'K vs K must be insufficient');
eqAssert.equal(ins('4k3/8/8/8/8/8/8/4KN2 w - - 0 1'), true, 'K+N vs K must be insufficient');
eqAssert.equal(ins('4k3/8/8/8/8/8/8/4KB2 w - - 0 1'), true, 'K+B vs K must be insufficient');
eqAssert.equal(ins('4kb2/8/8/8/8/8/8/4KB2 w - - 0 1'), false, 'Opposite-colored bishops K+B vs K+B must NOT be insufficient');
eqAssert.equal(ins('4k1b1/8/8/8/8/8/8/4KB2 w - - 0 1'), true, 'Same-colored bishops K+B vs K+B must be insufficient');
eqAssert.equal(ins('1N2k3/8/2B5/8/8/8/8/4K3 w - - 0 1'), false, 'K+N+B vs K (N before B) must NOT be insufficient');
eqAssert.equal(ins('2B1k3/8/1N6/8/8/8/8/4K3 w - - 0 1'), false, 'K+B+N vs K (B before N) must NOT be insufficient');
eqAssert.equal(ins('4kn2/8/8/8/8/8/8/4KB2 w - - 0 1'), false, 'K+B vs K+N must NOT be insufficient');
eqAssert.equal(ins('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1'), false, 'K+P vs K must NOT be insufficient');
// Mop-Up evaluation (White Q/R vs lone Black king): edge+close king strictly beats center+far king
const ev = f => T.evaluate(T.parseFEN(f), true);
eqAssert.ok(ev('k7/8/1K6/8/8/8/8/7Q w - - 0 1') > ev('8/8/8/4k3/8/8/8/K6Q w - - 0 1') + 40, 'KQ vs K mop-up must reward cornering + closing king');
eqAssert.ok(ev('k7/8/1K6/8/8/8/8/7R w - - 0 1') > ev('8/8/8/4k3/8/8/8/K6R w - - 0 1') + 50, 'KR vs K mop-up must reward cornering + closing king');
rows.push('E1 engine-insufficient-mopup :: ok');
console.log(rows.join('\n'));
"""
BG_CHECK = r"""const API=window.PartygamesBackgammonTutorial;const out=[];
for(const [track,list] of [['B',API.BEGINNER_LESSONS],['A',API.ADVANCED_LESSONS]]){list.forEach((les,i)=>{
 const issues=[];const w=les.points.reduce((s,v)=>s+(v>0?v:0),0)+les.bar.w+les.off.w;const b=les.points.reduce((s,v)=>s+(v<0?-v:0),0)+les.bar.b+les.off.b;
 if(w!==15)issues.push('white total '+w);if(b!==15)issues.push('black total '+b);
 const st={points:les.points.slice(),bar:{...les.bar},off:{...les.off}};
 const turns=bgComputeLegalTurns(st,'w',les.dice.slice());
 let good=0;for(const t of turns){const e=t.endState;const g={points:e.points,bar:e.bar,off:e.off,remDice:[]};if(OK(les,g))good++}
 const hf=bgAllowedFirstSteps(st,'w',les.dice.slice());const hintOK=hf.some(s=>s.from===les.hintFrom&&s.to===les.hintTo);
 if(!turns.length)issues.push('no legal turn');if(!good)issues.push('NO solving turn');if(!hintOK)issues.push('hint step not legal');
 if(typeof les.hintTo==='number'){
  const expPt=les.hintTo+1;
  for(const lg of ['de','en','pd']){
   const txt=String((les.hint&&les.hint[lg])||'');
   for(const m of txt.matchAll(/(?:→|->)\s*(?:Punkt|point)\s*(\d+)/gi)){
    if(Number(m[1])!==expPt)issues.push('hint-point-mismatch '+lg+' got '+m[1]+' expected '+expPt);
   }
  }
 }
 out.push(track+(i+1)+' '+les.id+' legalTurns='+turns.length+' solving='+good+' :: '+(issues.join('; ')||'ok'));});}
console.log(out.join('\n'));
"""
BG_FUNCTIONS = ["bgSideNum", "bgOppCol", "bgCanBearOff", "bgCloneBoardState", "bgLegalStepsForDie", "bgApplyStep",
                "bgStateSig", "bgComputeLegalTurns", "bgMaxFollowUpLen", "bgAllowedFirstSteps", "triedOrSeen"]


def run_node(code: str, label: str) -> list[str]:
    r = subprocess.run(["node"], input=code, text=True, capture_output=True, timeout=120)
    if r.returncode:
        return [f"{label}: {r.stderr.strip()[:800]}"]
    bad = []
    for line in r.stdout.splitlines():
        if " :: " not in line:
            continue
        head, issues = line.split(" :: ", 1)
        real = []
        for i in issues.split("; "):
            if i == "ok":
                continue
            if i.startswith("engine prefers"):
                print(f"WARN {label}: {head} :: {i}", file=sys.stderr)
            else:
                real.append(i)
        if real:
            bad.append(f"{head} :: {'; '.join(real)}")
    return [f"{label}: {l}" for l in bad]


def fn(body: str, name: str) -> str:
    """Brace-, string-, template- and comment-aware JS function extractor."""
    m = re.search(rf"\b(?:async\s+)?function\s+{re.escape(name)}\s*\([^)]*\)\s*\{{", body)
    if not m:
        raise AssertionError(f"Function {name} not found")
    depth = 1
    idx = m.end()
    n = len(body)
    state = "code"
    while idx < n and depth > 0:
        ch = body[idx]
        nxt = body[idx + 1] if idx + 1 < n else ""
        if state == "code":
            if ch == "/" and nxt == "/":
                state = "line"
                idx += 2
                continue
            if ch == "/" and nxt == "*":
                state = "block"
                idx += 2
                continue
            if ch == "'":
                state = "sq"
            elif ch == '"':
                state = "dq"
            elif ch == "`":
                state = "bt"
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
        elif state == "line":
            if ch == "\n":
                state = "code"
        elif state == "block":
            if ch == "*" and nxt == "/":
                state = "code"
                idx += 2
                continue
        elif state == "sq":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == "'":
                state = "code"
        elif state == "dq":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == '"':
                state = "code"
        elif state == "bt":
            if ch == "\\" and idx + 1 < n:
                idx += 2
                continue
            if ch == "`":
                state = "code"
        idx += 1
    if depth != 0:
        raise AssertionError(f"Unclosed braces while extracting {name}")
    return body[m.start():idx]


def load_backgammon_source(html_path: Path, js_dir: Path) -> str:
    html = html_path.read_text(encoding="utf-8")
    m = re.search(r'<script\b[^>]*id="backgammon-game"[^>]*>(.*?)</script>', html, re.S)
    if m and m.group(1).strip():
        return m.group(1)
    ext = js_dir / "backgammon-game.js"
    if ext.is_file():
        return ext.read_text(encoding="utf-8")
    raise SystemExit("FAIL: backgammon-game script not found in HTML or js/backgammon-game.js")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", default="index.html")
    ap.add_argument("--js", default="js")
    a = ap.parse_args()
    if not shutil.which("node"):
        print("FAIL: node is required", file=sys.stderr)
        return 2
    js = Path(a.js)
    chess = "global.window={};global.localStorage={getItem(){return null},setItem(){}};\n"
    ai = (js / "chess-ai.js").read_text(encoding="utf-8")
    head, tail = ai.rsplit("window.PartygamesChessAI", 1)
    chess += head + "window.__t={parseFEN,generateLegalMoves,makeMove,unmakeMove,searchBestMove,analyzePosition,moveToUci,isAttacked,isInsufficient,evaluate};\nwindow.PartygamesChessAI" + tail
    chess += (js / "chess-tutorial.js").read_text(encoding="utf-8") + CHESS_CHECK
    game = load_backgammon_source(Path(a.html), js)
    ok = re.search(r"if \(les\.id === 'bg-hit'\).*?(?=\n\s*if \(ok\))", game[game.index("function bgCheckTutorialProgress"):], re.S)[0]
    bg = "global.window={};global.localStorage={getItem(){return null},setItem(){}};\n" + "\n".join(fn(game, n) for n in BG_FUNCTIONS)
    bg += "\nconst OK=(les,g)=>{let ok=true;\n" + ok + "\nreturn ok;};\n" + (js / "backgammon-tutorial.js").read_text(encoding="utf-8") + BG_CHECK
    problems = run_node(chess, "chess-tutorial") + run_node(bg, "backgammon-tutorial")
    for p in problems:
        print("FAIL:", p, file=sys.stderr)
    if not problems:
        print("OK: Tutorial lessons are legal, solvable and tactically sound.")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
