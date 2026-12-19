import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Maximize, Minus, Plus, Shuffle } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import type { Problem } from '../../types';
import type { NodeData, LpuNodeData, EdgeData } from '../../data/graphNodes';
import { ProblemModal } from '../problems/ProblemModal';
import { TopicDrawer } from './TopicDrawer';
import './map.css';

type Topic = NodeData | LpuNodeData;
interface ChartProps {
  nodes: Topic[];
  edges: EdgeData[];
  problems: Record<string, Problem[]>;
  subject?: string;
  children?: ReactNode;
}

export function Flowchart({nodes, edges, problems, subject, children}: ChartProps) {
  const progress = useUserStore(s => s.problemProgress);
  const [selected, open] = useState<Topic>();
  const [random, pick] = useState<Problem | null>(null);
  const [highlighted, trace] = useState<string>();
  const [scale, zoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{x:number; y:number; left:number; top:number} | null>(null);

  const all = [...new Set(Object.values(problems).flat())];
  const remaining = all.filter(p => progress[p.id]?.status !== 'SOLVED');
  const pool = remaining.length ? remaining : all;
  const size = subject ? 208 : 178;
  const left = Math.min(...nodes.map(n => n.x));
  const width = Math.round((Math.max(...nodes.map(n => n.x)) - left)*1.18 + size + 56);
  const height = Math.max(...nodes.map(n => n.y)) + 90;
  const coords = new Map(nodes.map(n => [n.id, {x:(n.x-left)*1.18 + 28, y:n.y}]));
  const root = coords.get(nodes[0].id)!;
  const path = new Set<string>();
  function collect(id: string) {
    if (path.has(id)) return;
    path.add(id);
    for (const edge of edges) if (edge.to === id) collect(edge.from);
  }
  if (highlighted) collect(highlighted);
  const ancestors = nodes.filter(n => path.has(n.id)).sort((a,b) => a.y - b.y);

  useEffect(() => {
    const pane = viewport.current!;
    const center = () => {
      const initial = Math.min(1, Math.max(.9, pane.clientWidth / width));
      zoom(initial);
      requestAnimationFrame(() => pane.scrollTo((root.x + size / 2)*initial - pane.clientWidth / 2, 0));
    };
    const observer = new ResizeObserver(center);
    observer.observe(pane);
    return () => observer.disconnect();
  }, [root.x, size, width]);

  function changeScale(value: number, reset = false) {
    const pane = viewport.current!;
    const x = (pane.scrollLeft + pane.clientWidth/2 - Math.max(0, (pane.clientWidth-width*scale)/2))/scale;
    const y = (pane.scrollTop + pane.clientHeight/2)/scale;
    zoom(value);
    requestAnimationFrame(() => pane.scrollTo(
      (reset ? root.x + size/2 : x) * value - pane.clientWidth/2,
      reset ? 0 : y*value - pane.clientHeight/2
    ));
  }
  function fit() {
    const pane = viewport.current!;
    changeScale(Math.min((pane.clientWidth-4)/width,(pane.clientHeight-4)/height), true);
  }
  return <section className="cm-panel cm-graph" aria-label="Prerequisite flowchart">
    <div className="cm-controls">
      {children}
      <select className="cm-field" aria-label="Open topic" value="" onChange={e => open(nodes.find(n => n.id === e.target.value))}>
        <option value="" disabled>Choose a topic</option>
        {nodes.map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
      </select>
      <span className="cm-stat">{all.length-remaining.length} / {all.length} solved</span>
      <button type="button" className="cm-btn" disabled={!pool.length} onClick={() => pick(pool[Math.floor(Math.random()*pool.length)])}>
        <Shuffle size={16}/>Random problem
      </button>
      <div className="cm-zoom">
        <button aria-label="Zoom out" disabled={scale <= .25} onClick={() => changeScale(Math.max(.25, scale-.15))}><Minus size={16}/></button>
        <button aria-label="Reset zoom" title="Reset zoom" onClick={() => changeScale(1,true)}>{Math.round(scale*100)}%</button>
        <button aria-label="Zoom in" disabled={scale >= 2} onClick={() => changeScale(Math.min(2, scale+.15))}><Plus size={16}/></button>
        <button aria-label="Fit to window" title="Fit to window" onClick={fit}><Maximize size={16}/></button>
      </div>
    </div>
    <div className="cm-guide">
      {ancestors.length ? ancestors.map(n => n.title).join(' · ') : 'Drag to explore. Select a topic for prerequisites and practice problems.'}
    </div>
    <div ref={viewport} className="cm-viewport" tabIndex={0} aria-label="Scrollable diagram" role="region"
      onPointerDown={e => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};
      }}
      onPointerMove={e => {
        if (drag.current) {
          e.currentTarget.scrollTo(drag.current.left + drag.current.x - e.clientX, drag.current.top + drag.current.y - e.clientY);
        }
      }}
      onLostPointerCapture={() => {drag.current = null;}}>
      <div style={{position:'relative',width:width*scale,height:height*scale,overflow:'hidden',margin:'0 auto'}}>
        <div style={{position:'absolute',width,height,transform:'scale('+scale+')',transformOrigin:'top left'}}>
          <svg aria-hidden="true" width={width} height={height} style={{maxWidth:'none'}} fill="none">
            {edges.map(({from,to,isDotted}) => {
              const a = coords.get(from)!, b = coords.get(to)!;
              const x = a.x + size/2, y = a.y + 64, x2 = b.x + size/2, mid = (y+b.y)/2;
              const active = path.has(from) && path.has(to);
              return <path key={from+to} stroke={active ? 'var(--accent)' : 'var(--muted)'}
                opacity={active ? 1 : .55} strokeWidth={active ? 2.8 : 1.6} strokeDasharray={isDotted ? '5 4' : undefined}
                d={`M ${x} ${y} C ${x} ${mid}, ${x2} ${mid}, ${x2} ${b.y}`}/>;
            })}
          </svg>
          {nodes.map((node, i) => {
            const {x,y} = coords.get(node.id)!;
            const set = problems[node.id];
            const done = set.filter(p => progress[p.id]?.status === 'SOLVED').length;
            return <button key={node.id} onClick={() => open(node)} className="cm-node"
              style={{left:x,top:y,width:size}} data-active={path.has(node.id)} data-root={!i}
              onMouseEnter={() => trace(node.id)} onFocus={() => trace(node.id)}
              onMouseLeave={() => trace(undefined)} onBlur={() => trace(undefined)}>
              <span>{node.title}</span>
              <small>{'unitCode' in node && node.unitCode+' · '}{set.length ? done+' / '+set.length+' solved' : 'Concept'}</small>
              {done > 0 && <i style={{width:(100*done/set.length)+'%'}}/>}
            </button>;
          })}
        </div>
      </div>
    </div>
    {selected && <TopicDrawer title={selected.title} description={selected.description}
      category={subject && 'unitCode' in selected ? subject.toUpperCase()+' · '+selected.unitCode : 'DSA topic'}
      problems={problems[selected.id]} prerequisites={selected.prerequisites} visualizerId={selected.visualizerId}
      onClose={() => open(undefined)}/>}
    {random && <ProblemModal problem={random} onClose={() => pick(null)}/>}
  </section>;
}
