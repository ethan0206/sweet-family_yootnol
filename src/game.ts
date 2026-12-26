export type Piece = { path: number[]; done: boolean };
export type Side = { name: string; color: string; pieces: Piece[] };
export type Game = { sides: Side[]; turn: number; roll: number | null; extra: boolean; message: string; winner: number | null; referee?: string };
export const colors = ['#bf493d','#2778aa','#398255','#9962b5','#b37920'];
// Outer track 0–19, diagonal corners 20–24. Center is 22.
export const branches: Record<number, number> = {5:20,10:23,15:24};
export const innerNext: Record<number, number> = {20:21,21:22,23:22,24:22,25:15};
// The center exits toward the starting corner along the chosen diagonal.
export function movePath(path: number[], steps: number): {path:number[]; done:boolean} {
  if (steps < 0) return {path: path.length > 1 ? path.slice(0,-1) : path, done:false};
  let p = path.length ? [...path] : [0];
  for(let k=0;k<steps;k++){
    let at=p.length?p[p.length-1]:-1;
    if(at===-1){p.push(0);continue}
    if(at===0 && p.length>1) return {path:p,done:true};
    let next: number;
    if(at===22) {
      const from=p[p.length-2];
      next=from===21?25:26;
    } else if(at===26) next=0;
    else if(k===0 && branches[at]!==undefined) next=branches[at];
    else if(innerNext[at]!==undefined) next=innerNext[at];
    else next=(at+1)%20;
    p.push(next);
    if(next===0) return {path:p,done:true};
  }
  return {path:p,done:false};
}
export function createGame(names: string[], count: number): Game {
  return {sides:names.map((name,i)=>({name,color:colors[i],pieces:Array.from({length:count},()=>({path:[],done:false}))})),turn:0,roll:null,extra:false,message:'윷을 던져 시작하세요.',winner:null};
}
export function throwYut(): number {
  const sticks=Array.from({length:4},()=>Math.random()<0.5);
  if(sticks.filter(Boolean).length===1 && sticks[0]) return -1;
  return [5,1,2,3,4][sticks.filter(Boolean).length];
}
export const rollName=(n:number)=>({'-1':'빽도','1':'도','2':'개','3':'걸','4':'윷','5':'모'}[String(n)]??'');
export function playMove(game:Game, index:number):Game {
  if(game.roll===null || game.winner!==null) return game;
  const g:Game=JSON.parse(JSON.stringify(game)), side=g.sides[g.turn], piece=side.pieces[index];
  if(!piece || piece.done || (g.roll===-1 && piece.path.length<2)) return game;
  const old=piece.path.length?piece.path[piece.path.length-1]:-1;
  const dest=movePath(piece.path,g.roll!);
  const group=side.pieces.filter(p=>!p.done && (p===piece || (old!==-1 && p.path.length>0 && p.path[p.path.length-1]===old)));
  group.forEach(p=>{p.path=[...dest.path];p.done=dest.done});
  let captured=false;
  if(!dest.done){let spot=dest.path[dest.path.length-1];g.sides.forEach((s,i)=>{if(i!==g.turn)s.pieces.forEach(p=>{if(!p.done && p.path.length && p.path[p.path.length-1]===spot){p.path=[];captured=true}})})}
  g.message=side.name+' 이동'+(dest.done?' · 도착!':'')+(captured?' · 상대 말을 잡았습니다!':'');
  g.roll=null;
  if(side.pieces.every(p=>p.done)){g.winner=g.turn;return g}
  if(!(g.extra||captured)) g.turn=(g.turn+1)%g.sides.length;
  else g.message+=' · 한 번 더 던지세요.';
  g.extra=false;
  return g;
}

