import { useMemo, useState, type ReactNode } from 'react';
import { GitFork, Scan, Shuffle, ZoomIn, ZoomOut } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import type { Problem } from '../../types';
import type { EdgeData } from '../../data/graphNodes';
import { ProblemModal } from '../problems/ProblemModal';
import { TopicDrawer } from './TopicDrawer';
import { flowLayout, prerequisitePath, type Topic } from './flowLayout';
import { useFlowCamera } from './useFlowCamera';
import './map.css';
import './flowchart.css';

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
  const [hover, trace] = useState<string>();
  const [focused, focus] = useState<string>();
  const {width, height, cardWidth, cardHeight, cards, links, rootX} = useMemo(
    () => flowLayout(nodes, edges, !!subject), [nodes, edges, subject]);
  const {viewport, camera, zoom, reset, reveal, events, pinned, clearPin} = useFlowCamera(width, height, rootX);
  const current = selected?.id ?? pinned ?? hover ?? focused;
  const path = prerequisitePath(current, edges);
  const targetNode = nodes.find(n => n.id === current);
  const prerequisites = edges.filter(e => e.to === current).map(e => nodes.find(n => n.id === e.from)!);
  const {scale} = camera;

  // Some problems belong to multiple topics. Count each once in the chart total and shuffle.
  const all = useMemo(() => [...new Map(Object.values(problems).flat().map(p => [p.id,p])).values()], [problems]);
  const remaining = all.filter(p => progress[p.id]?.status !== 'SOLVED');
  const pool = remaining.length ? remaining : all;
  const solved = all.length-remaining.length;
  const pct = all.length ? Math.floor(100*solved/all.length) : 0;

  return <section className="cm-panel cm-graph" aria-label="Prerequisite flowchart">
    <div className="cm-controls">
      <h2><GitFork size={18}/>{subject ? subject.toUpperCase()+' Academic Flowchart' : 'Core DSA Prerequisite Flowchart'}</h2>
      {children}
      <select className="cm-field" aria-label="Open topic" value="" onChange={e => open(nodes.find(n => n.id === e.target.value))}>
        <option value="" disabled>Choose a topic</option>
        {nodes.map(n => <option key={n.id} value={n.id}>{n.title}</option>)}
      </select>
      <div className="cm-zoom">
        <button aria-label="Zoom out" title="Zoom out" disabled={scale <= .25} onClick={() => zoom(scale-.15)}><ZoomOut size={16}/></button>
        <button aria-label="Reset zoom" title="Reset to 100%" onClick={() => reset('actual')}>{Math.round(scale*100)}%</button>
        <button aria-label="Zoom in" title="Zoom in" disabled={scale >= 2} onClick={() => zoom(scale+.15)}><ZoomIn size={16}/></button>
        <button aria-label="Fit to window" title="Fit entire flowchart" onClick={() => reset('fit')}><Scan size={16}/>Fit</button>
      </div>
      <button className="cm-btn" aria-label="Random problem" title="Random problem" disabled={!pool.length}
        onClick={() => pick(pool[Math.floor(Math.random()*pool.length)])}><Shuffle size={16}/></button>
      <span className="cm-stat" title="Unique practice problems in this chart">Solved <b>{solved} / {all.length}</b> <strong>{pct}%</strong></span>
    </div>
    <div className="cm-guide" key={current}>
      {targetNode ? <>
        {pinned && <button type="button" className="cm-unpin" onClick={clearPin}>Clear path</button>}
        <span data-target="true">{targetNode.title}</span>
        {prerequisites.length ? <>Builds on {prerequisites.map(n => <span key={n.id}>{n.title}</span>)}</> : 'Start here'}
      </> :
        <p>Drag to move. Hover, focus or long-press a tile to see its path. Tap to practice.</p>}
    </div>
    <span className="sr-only" id="cm-shortcuts">Use arrow keys to pan, plus and minus to zoom, zero to fit, and Tab to explore topics.</span>
    <div ref={viewport} className="cm-viewport" tabIndex={0} aria-label="Interactive topic diagram" role="region"
      aria-describedby="cm-shortcuts"
      {...events}>
      <div className="cm-canvas" style={{width, height, transform:`translate(${camera.x}px, ${camera.y}px) scale(${scale})`}}>
        <svg aria-hidden="true" width={width} height={height} fill="none">
          {links.map(({from,to,isDotted,d}) =>
            <path key={from+to} data-active={path.has(from) && path.has(to)} strokeDasharray={isDotted ? '6 5' : undefined} d={d}/>)}
        </svg>
        {cards.map(({node,x,y}, i) => {
          const set = problems[node.id];
          const done = set.filter(p => progress[p.id]?.status === 'SOLVED').length;
          const active = path.has(node.id);
          const target = node.id === current;
          const count = set.length ? done+' / '+set.length : 'Concept';
          return <button key={node.id} onClick={() => open(node)} className="cm-node" data-node={node.id}
            style={{left:x,top:y,width:cardWidth,height:cardHeight}} data-active={active} data-target={target}
            data-dim={!!current && !active} data-root={!i} data-complete={!!set.length && done === set.length}
            aria-label={node.title+' · '+count+(set.length ? ' solved' : '')} aria-haspopup="dialog"
            onPointerEnter={e => {if (e.pointerType === 'mouse' && !e.buttons) { clearPin(); trace(node.id); }}}
            onPointerLeave={() => trace(undefined)}
            onFocus={e => {
              if (e.currentTarget.matches(':focus-visible')) {
                clearPin();
                trace(undefined);
                focus(node.id);
                reveal(e.currentTarget);
              }
            }} onBlur={() => focus(undefined)}>
            {active && <span className="cm-badge">{target ? 'Target' : 'Prereq'}</span>}
            {'unitCode' in node && <span className="cm-unit">{node.unitCode}<em data-level={node.category}>{node.category}</em></span>}
            <span className="cm-title">{node.title}</span>
            <span className="cm-meter"><i style={{width:(set.length ? 100*done/set.length : 0)+'%'}}/></span>
            <small>{count}{subject && set.length ? ' solved' : ''}</small>
          </button>;
        })}
      </div>
    </div>
    {selected && <TopicDrawer topicId={selected.id} title={selected.title} description={selected.description}
      category={subject && 'unitCode' in selected ? subject.toUpperCase()+' · '+selected.unitCode : 'DSA topic'}
      problems={problems[selected.id]} practiceGroups={selected.practiceGroups}
      prerequisites={selected.prerequisites} visualizerId={selected.visualizerId}
      onClose={() => open(undefined)}/>}
    {random && <ProblemModal problem={random} onClose={() => pick(null)}/>}
  </section>;
}
