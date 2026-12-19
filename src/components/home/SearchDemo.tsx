'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

const numbers = [2, 5, 9, 12, 18, 28, 34];
function search(target:number) {
  let low=0, high=numbers.length-1;
  const steps = [];
  while (low<=high) {
    const mid = Math.floor((low+high)/2);
    const value = numbers[mid];
    const right = value < target;
    const match = value === target;
    steps.push({low,high,mid,value,match,detail:match?'Found at index '+mid:value+(right?' < ':' > ')+target});
    if (match) break;
    if (right) low=mid+1;
    else high=mid-1;
  }
  return steps;
}

export default function SearchDemo() {
  const [target, setTarget]=useState(28);
  const [index, setIndex]=useState(0);
  const [playing, play]=useState(false);
  const steps = search(target);
  const {low,high,mid,value,match,detail} = steps[index];
  const last=index===steps.length-1;
  useEffect(()=>{
    if (!playing) return;
    const hide=()=>{if(document.hidden) play(false)};
    const timer=window.setTimeout(()=>{
      if (!last) setIndex(index+1);
      if (index+2>=steps.length) play(false);
    },1300);
    document.addEventListener('visibilitychange',hide);
    return ()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',hide)};
  },[playing,last,index,steps.length]);

  function jump(step:number) { play(false); setIndex(step); }
  function change(next:number) {setTarget(next);jump(0)}
  const x=69+mid*79, y=204-mid*24;
  const ink='#172044';
  return <section className="cn-search" aria-label="Interactive binary search">
    <svg className="cn-stage" viewBox="0 0 620 345" aria-hidden="true" stroke={ink} strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id="cn-grid" width="90" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 18 45 0 90 18 45 36Z" fill="none" stroke="var(--edge)" strokeWidth=".95"/>
        </pattern>
        <pattern id="cn-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0" stroke={ink} strokeWidth=".9" opacity=".65"/>
        </pattern>
        <radialGradient id="cn-fade"><stop offset="30%" stopColor="white"/><stop offset="100%" stopColor="white" stopOpacity="0"/></radialGradient>
        <mask id="cn-mask"><rect width="620" height="345" fill="url(#cn-fade)" stroke="none"/></mask>
      </defs>
      <rect width="620" height="345" fill="url(#cn-grid)" stroke="none" mask="url(#cn-mask)"/>
      <g transform="translate(58 296) skewY(-12)">
        <path fill="#35416f" opacity=".13" stroke="none" d="M-48 -9 501 -9 564 18 15 18Z"/>
        <path fill="#c5cbed" d="M-43 -29 536 -29 555 0V9H-6L-43 -9Z"/>
        <path fill="#eef0ff" d="M-6 0H555V9H-6Z"/>
        <path fill="white" d="M-43 -19 518 -19 555 0H-6Z"/>
        <path stroke="#6255e6" strokeWidth="4" d={`M${low*79+1} 4.5H${high*79+72}`}/>
      </g>
      {numbers.map((_,order)=>{
        const i = numbers.length - order - 1;
        const n = numbers[i];
        const active=i===mid;
        const top=active?(match?'#94f9e4':'#c6c0ff'):'#fff';
        const side=active?(match?'#15ba9f':'#7e76ec'):'#c8cdee';
        const face=active?(match?'#53e5c5':'#9f97ff'):'#f0f2ff';
        const h=48+i*7;
        return <g key={n} transform={`translate(${58+i*79} ${290-i*16.79})`}>
          <g opacity={i < low || i > high ? .35 : 1} className="cn-cube" onClick={()=>change(n)} style={{transform:active?'translateY(-16px)':'none'}}>
            <path fill={side} d={`M0 0l-29 -10v-${h}l29 10Z`}/>
            <path fill="url(#cn-hatch)" d={`M0 0l-29 -10v-${h}l29 10Z`}/>
            <path fill={face} d={`M0 0l68 -14.45v-${h}l-68 14.45Z`}/>
            <path fill={top} d={`M0 -${h}l-29 -10 68 -14.45 29 10Z`}/>
            <text x="34" y={-h/2+8} transform="skewY(-12)" textAnchor="middle" stroke="none" fill={ink} fontSize="25" fontWeight="750">{n}</text>
          </g>
          <text x="35" y="28" fill="var(--muted)" fontFamily="monospace" textAnchor="middle" stroke="none" fontSize="16">{i}</text>
        </g>
      })}
      <g stroke="var(--ink)" fill="none">
        <path d={`M${mid>=5?393:273} ${mid>=5?32:56} Q${x} ${Math.min(y-45,74)} ${x} ${y-13}m-7 -9 7 9 7 -9`}/>
        <rect x="147" y="9" width="252" height="48" rx="24" fill="var(--paper)"/>
        <path d="M257 19v28" stroke="var(--edge)"/>
      </g>
      <g fontSize="18" textAnchor="middle" fontWeight="700" stroke="none">
        <text x="205" y="39" fill="var(--ink)">Find {target}</text>
        <text x="325" y="39" fill={match?'var(--mint)':'var(--accent)'} fontSize={match?15:19}>{detail}</text>
      </g>
    </svg>
    <p role="status" className="sr-only">Step {index+1} of {steps.length}. Find {target} in {numbers.join(', ')}. Check index {mid}. {detail}. {!match && (value<target?'Search the right half.':'Search the left half.')}</p>
    <div className="cn-controls">
      <a href="https://algonerve.vercel.app/visualize/binary-search" target="_blank" rel="noopener noreferrer">Binary search <ArrowUpRight size={15}/></a>
      <label>Find <select aria-label="Search target" value={target} onChange={e=>change(Number(e.target.value))}>{numbers.map(n=><option key={n}>{n}</option>)}</select></label>
      <button aria-label="Previous step" disabled={index===0} onClick={()=>jump(index-1)}><ChevronLeft/></button>
      <button aria-label={playing?'Pause':'Play'} className="cn-play" disabled={steps.length===1} onClick={()=>{if(last)setIndex(0);play(!playing)}}>{playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button>
      <button aria-label="Next step" disabled={last} onClick={()=>jump(index+1)}><ChevronRight/></button>
      <button aria-label="Restart search" onClick={()=>jump(0)}><RotateCcw size={17}/></button>
    </div>
  </section>;
}
