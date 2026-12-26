import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createGame, playMove, throwYut, rollName, type Game} from './game';
import './style.css';

const initialNames=['가족 1','가족 2','가족 3','가족 4','가족 5'];
const coords:Record<number,[number,number]>={20:[31,89],21:[46,74],22:[61,59],23:[31,29],24:[91,29],25:[76,44],26:[76,74]};
const corners:[[number,number],[number,number],[number,number],[number,number],[number,number]]=[[111,109],[11,109],[11,9],[111,9],[111,109]];
for(let i=0;i<20;i++){let side=Math.floor(i/5), t=(i%5)/5;let a=corners[side],b=corners[side+1];coords[i]=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function load():Game|null{try{return JSON.parse(localStorage.getItem('yut-family-v1')||'null')}catch{return null}}
function loungeTeams(){
 let names=initialNames,order=[0,1,2,3,4];
 try{const s=JSON.parse(localStorage.getItem('family-lounge-v2')||'null');if(s?.names?.length===5)names=s.names;if(s?.order?.length===5)order=s.order}catch{}
 return {a:[names[order[1]],names[order[4]]],b:[names[order[2]],names[order[3]]],ref:names[order[0]]};
}
function App(){
 const [game,setGame]=useState<Game|null>(load);
 const [names,setNames]=useState(initialNames);
 const [mode,setMode]=useState('team');
 const [count,setCount]=useState(2);
 const [setup,setSetup]=useState(!game);
 const [result,setResult]=useState<number|null>(null);
 const [throwing,setThrowing]=useState(false);
 const [nak,setNak]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 function update(g:Game){setGame(g);try{localStorage.setItem('yut-family-v1',JSON.stringify(g))}catch{}}
 function start(){
  const n=names.map((x,i)=>x.trim()||'가족 '+(i+1));
  const t=loungeTeams();
  const sides=mode==='team'?['A팀 · '+t.a.join(' · '),'B팀 · '+t.b.join(' · ')]:n;
  update({...createGame(sides,count),referee:mode==='team'?t.ref:undefined});setSetup(false);setResult(null);
 }
 function roll(){
  if(!game||throwing||game.roll!==null||game.winner!==null)return;
  setThrowing(true);setResult(null);setNak(false);
  const isNak=Math.random()<0.06;
  const n=throwYut();
  timer.current=setTimeout(()=>{
  setThrowing(false);
  if(isNak){setNak(true);update({...game,turn:(game.turn+1)%game.sides.length,roll:null,extra:false,message:'낙! 윷이 판 밖으로 나가 차례가 넘어갑니다.'});return}
  let valid=game.sides[game.turn].pieces.some(p=>!p.done&&(n!==-1||p.path.length>1));
  setResult(n);
  if(!valid){update({...game,turn:(game.turn+1)%game.sides.length,roll:null,extra:false,message:rollName(n)+' · 이동할 말이 없어 다음 차례로 넘어갑니다.'});return}
  update({...game,roll:n,extra:n>=4,message:rollName(n)+'! 이동할 말을 고르세요.'});
  },1200);
 }
 return <main>
  <header><div><div className="eyebrow">FAMILY BOARD CLUB</div><h1>가족 윷놀이</h1></div><a href="/lounge.html">게임 라운지 ↗</a></header>
  {setup?<section className="panel"><h2>새 경기 설정</h2><p>가족 이름과 경기 방식을 골라주세요.</p>
   {mode==='individual'&&<div className="fields">{names.map((n,i)=><label key={i}>가족 {i+1}<input maxLength={12} value={n} onChange={e=>setNames(names.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>}
   <label>경기 방식<select value={mode} onChange={e=>setMode(e.target.value)}><option value="individual">5명 개인전</option><option value="team">2 대 2 + 깍두기(심판)</option></select></label>
   {mode==='team'&&<div className="message">라운지 윷놀이 배정<br/>A팀 · {loungeTeams().a.join(', ')}<br/>B팀 · {loungeTeams().b.join(', ')}<br/>깍두기(심판) · {loungeTeams().ref}<br/><a href="/lounge.html">라운지에서 이름·팀 설정</a></div>}
   <label>각 편의 말 수<select value={count} onChange={e=>setCount(+e.target.value)}>{[2,3,4].map(n=><option key={n} value={n}>{n}개</option>)}</select></label>
   <button className="primary" onClick={start}>경기 시작</button>{game&&<button onClick={()=>setSetup(false)}>기존 경기로</button>}
  </section>:game&&<>
   <section className="panel boardPanel"><div className="sectionHead"><h2>윷판</h2><span className="pill">가족 보드게임</span></div>
    <svg viewBox="0 0 122 120" role="img" aria-label="윷놀이 진행 윷판">
     <rect x="3" y="1" width="116" height="116" rx="6" fill="#f3e5c5"/>
     {[[0,5],[5,10],[10,15],[15,0],[5,20],[20,21],[21,22],[22,25],[25,15],[10,23],[23,22],[22,26],[26,0],[15,24],[24,22]].map(([a,b],i)=><line key={i} x1={coords[a][0]} y1={coords[a][1]} x2={coords[b][0]} y2={coords[b][1]} stroke="#a58b5d" strokeWidth=".85"/>)}
     {Object.entries(coords).map(([key,[x,y]])=>{let n=+key;let occupants=game.sides.flatMap((s,i)=>s.pieces.filter(p=>!p.done&&p.path.length>0&&p.path[p.path.length-1]===n&&!(n===0&&p.path.length===1)).map(()=>i));return <g key={key}><circle cx={x} cy={y} r={[0,5,10,15,22].includes(n)?3.7:2.5} fill="#fff8e9" stroke="#866c41" strokeWidth=".75"/>{occupants.map((side,k)=><circle key={k} cx={x+(k%3-1)*2.5} cy={y+Math.floor(k/3)*2.5} r="1.8" fill={game.sides[side].color} stroke="white" strokeWidth=".4"/>)}</g>})}
    </svg><p className="hint">출발·도착은 오른쪽 아래입니다. 같은 편 말은 만나면 함께 이동합니다.</p>
   </section>
   <section className="panel"><div className="sectionHead"><h2>{game.winner!==null?'경기 종료':'현재 차례'}</h2><span className="pill" style={{background:game.sides[game.turn].color,color:'white'}}>{game.sides[game.turn].name}</span></div>
    <p className="message">{game.winner!==null?game.sides[game.winner].name+' 승리!':game.message}</p>
    {(throwing||result!==null||nak)&&<div className={'throwStage '+(throwing?'tossing':nak?'landedNak':'landed')} aria-live="polite">
      <div className="throwMat">{Array.from({length:4},(_,i)=><span className={'yutStick stick'+i+((result!==null && (result===5?false:result===-1?i===0:i<result))?' flat':'')} key={i}><i/></span>)}</div>
      <b>{throwing?'윷을 던지는 중…':nak?'낙!':result!==null?rollName(result):''}</b>
    </div>}
    {game.winner===null&&(game.roll===null?<button className="primary" disabled={throwing} onClick={roll}>{throwing?'던지는 중…':'윷 던지기'}</button>:<div className="moves">{game.sides[game.turn].pieces.map((p,i)=><button key={i} disabled={p.done||(game.roll===-1&&p.path.length<2)} onClick={()=>{setResult(null);setNak(false);update(playMove(game,i))}}>말 {i+1} · {p.done?'도착':p.path.length?'이동 중':'대기'}</button>)}</div>)}
   </section>
   <section className="panel"><h2>말 현황</h2>{game.sides.map((s,i)=><div className="side" key={i}><strong><i style={{background:s.color}}/>{s.name}</strong><span>{s.pieces.filter(p=>p.done).length} / {s.pieces.length} 도착</span></div>)}</section>
   {game.referee&&<p className="hint">깍두기(심판) · {game.referee}</p>}
   <button className="secondary" disabled={throwing} onClick={()=>{if(confirm('새 경기 설정으로 돌아갈까요? 시작하면 현재 경기가 교체됩니다.'))setSetup(true)}}>새 경기 설정</button>
  </>}
  <details className="panel"><summary>윷놀이 규칙</summary><p>도 1칸, 개 2칸, 걸 3칸, 윷 4칸, 모 5칸을 이동합니다. 빽도는 지나온 길로 1칸 돌아갑니다. 윷이나 모가 나오거나 상대 말을 잡으면 한 번 더 던집니다. 같은 편 말이 만나면 업어서 함께 이동합니다. 모서리에서 출발할 때 지름길을 이용하며 모든 말을 먼저 도착시키면 승리합니다. 이 게임에서는 약 6% 확률로 낙이 발생하며, 낙이면 다음 사람에게 차례가 넘어갑니다.</p></details>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>);

