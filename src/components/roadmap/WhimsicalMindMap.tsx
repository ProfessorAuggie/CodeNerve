import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, CheckCircle2, ChevronDown, ChevronUp, FoldVertical, UnfoldVertical, ListChecks, Scan, Search, Minus, Plus, Maximize, Minimize } from 'lucide-react';
import { patternLayout, type PatternBox } from './patternLayout';
import './pattern-map.css';
import { WHIMSICAL_DSA_TREE as tree, type WhimsicalTreeNode as Node } from '../../data/whimsicalDsaTreeData';
import { getProblemsByIds } from '../../data/problems';
import { matchesProblem, searchText } from '../problems/labels';
import { useUserStore } from '../../store/userStore';
import { TopicDrawer } from './TopicDrawer';

function flatten(nodes: Node[]): Node[] {
  return nodes.flatMap(node => [node, ...flatten(node.children ?? [])]);
}
const nodes = flatten(tree);
const ids = [...new Set(nodes.filter(n => !n.children?.length).flatMap(n => n.problemIds ?? []))];
const problems = getProblemsByIds(ids);
const exercises = new Map(problems.map(p => [p.id, p]));
// An exercise can appear in several leaves. A collapsed branch reports each once.
const branchIds = new Map(nodes.map(n => [n.id, [...new Set(flatten([n]).flatMap(child =>
  child.children?.length ? [] : child.problemIds ?? []))].filter(id => exercises.has(id))]));

function matchesPattern(node: Node, term: string) {
  return searchText([node.title, node.description, node.keyRule].join(' ')).includes(searchText(term));
}
function matches(node: Node, term: string): boolean {
  if (matchesPattern(node,term)) return true;
  return !!node.problemIds?.some(id => {
    const problem = exercises.get(id);
    return problem && matchesProblem(problem,term);
  });
}
function search(nodes: Node[], term: string): Node[] {
  return nodes.flatMap(node => {
    if (matches(node,term)) return [node];
    const children = search(node.children ?? [], term);
    return children.length ? [{...node, children}] : [];
  });
}

const allBranches = new Set(nodes.filter(n => n.children?.length).map(n=>n.id));
const categorySizes = new Map(tree.map(n=>[n.id,flatten(n.children ?? []).length]));
type Point = {x:number; y:number};
type Zoom = number | 'fit' | undefined;
type Focus = {node:string; reveal?:boolean; previous?:Point} | {point:Point; anchor:Point} | {scroll:Point};

function curve(box:PatternBox) {
  const parent = box.parent!;
  const from=parent.x + parent.width - (parent.level ? 9 : parent.width*.36);
  const mid=(from+box.x)/2;
  return 'M'+from+' '+parent.y+' C'+mid+' '+parent.y+' '+mid+' '+box.y+' '+box.x+' '+box.y;
}

export function WhimsicalMindMap({fitScreen = true}: {fitScreen?: boolean}) {
  const pane = useRef<HTMLDivElement>(null);
  const [fullscreen,setFullscreen] = useState(false);
  const [widths,setWidths] = useState(new Map<string,number>());
  useEffect(()=>{
    // End each curve at its label and start the next one at the count badge.
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return;
    const family = getComputedStyle(pane.current!).fontFamily;
    const measure = () => setWidths(new Map(nodes.filter(n=>n.children?.length).map(n=>{
      ctx.font = categorySizes.has(n.id) ? '700 17px '+family : '600 16px '+family;
      return [n.id, Math.ceil(ctx.measureText(n.title).width)+49];
    })));
    measure();
    document.fonts.addEventListener('loadingdone',measure);
    return ()=>document.fonts.removeEventListener('loadingdone',measure);
  },[]);
  useEffect(()=>{
    if (!fullscreen) return;
    const exit = (e:KeyboardEvent)=>{ if(e.key==='Escape' && !document.querySelector('dialog[open]')) setFullscreen(false); };
    document.addEventListener('keydown',exit);
    return ()=>document.removeEventListener('keydown',exit);
  },[fullscreen]);
  const pinch = useRef<number | null>(null);
  const drag = useRef<{pointer:number; start:Point; scroll:Point} | null>(null);
  const dragged = useRef(false);
  const [size,resize] = useState({width:1000,height:700});
  const [zoom,setZoom] = useState<Zoom>();
  const [expanded,setExpanded] = useState<Set<string>>(()=>new Set());
  const [query,setQuery] = useState('');
  const [result,setResult] = useState<string>();
  const [searchOpen,setSearchOpen] = useState(allBranches);
  const [selected,select] = useState<Node>();
  const progress = useUserStore(s => s.problemProgress);
  const solved = problems.filter(p=>progress[p.id]?.status==='SOLVED').length;
  const percent = problems.length ? Math.round(solved*100/problems.length) : 0;
  const term=query.trim().toLowerCase();
  const open=term ? searchOpen : expanded;
  const changeOpen=term ? setSearchOpen : setExpanded;
  const layout = useMemo(()=>patternLayout(term ? search(tree,term) : tree,open,size.width,widths),[term,open,size.width,widths]);
  const {compact,root,rows}=layout;
  const hits = useMemo(()=>term ? rows.filter(row=>matches(row.node,term)) : [],[rows,term]);
  const position = Math.max(0,hits.findIndex(row=>row.node.id===result));
  const currentHit = hits[position];
  const fit = Math.max(1,Math.floor(100*Math.min(1,size.width/layout.width,size.height/layout.height)));
  const overview = useMemo(()=>patternLayout(tree,new Set(),size.width,widths),[size.width,widths]);
  // Fit every category initially, even on a short screen. Open branches and
  // search results can be panned, so prioritize readable text for them.
  const overviewZoom = Math.floor(100*Math.min(1,size.width/overview.width,size.height/overview.height));
  const defaultZoom = !term && !open.size ? fit : Math.max(80,overviewZoom);
  const scale=(zoom==='fit' ? fit : zoom ?? defaultZoom)/100;
  // A screen of free space around the tree lets users drag even a fitted map.
  const left=size.width, top=size.height;
  const centered = {
    x:left+(layout.width*scale-size.width)/2,
    y:top+Math.min(0,(layout.height*scale-size.height)/2),
  };
  const focus=useRef<Focus|null>(null);
  const beforeSearch=useRef<{scroll:Point; zoom:Zoom; size:typeof size} | null>(null);

  useEffect(()=>{
    const element=pane.current!;
    const observer = new ResizeObserver(()=>{
      resize({width:element.clientWidth,height:element.clientHeight});
    });
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);

  // Preserve the point under the cursor when zooming. Expanding a branch
  // reveals its children even when the canvas is wider than the screen.
  useLayoutEffect(()=>{
    // Resizing or switching to full screen must keep an active result in view.
    const request=focus.current ?? (term && zoom!=='fit' ? {node:'match'} : null);
    const viewport=pane.current!;
    if (!request) {
      viewport.scrollTo(centered.x,centered.y);
      return;
    }
    focus.current=null;
    if ('scroll' in request) {
      viewport.scrollTo(request.scroll.x,request.scroll.y);
      return;
    }
    if ('point' in request) {
      viewport.scrollTo(left+request.point.x*scale-request.anchor.x,top+request.point.y*scale-request.anchor.y);
      return;
    }
    const box = request.node==='first-leaf' ? rows.find(row=>!row.node.children?.length) :
      request.node==='match' ? currentHit :
      rows.find(row=>row.node.id===request.node);
    if (!box) {
      viewport.scrollTo(centered.x,centered.y);
      return;
    }
    const children=request.reveal ? rows.filter(row=>row.parent===box) : [];
    const first=children[0] ?? box;
    const last=children[children.length-1] ?? box;
    const right=Math.max(box.x+box.width,...children.map(row=>row.x+row.width));
    // Keep the pressed label still unless its new children would be clipped.
    const margin=compact ? 12 : 65;
    const limitX=size.width-margin-(right-box.x)*scale;
    const limitY=size.height-margin-(last.y-box.y+last.height/2)*scale;
    const minY=margin+(box.y-first.y+first.height/2)*scale;
    const x=limitX<margin ? (size.width-first.width*scale)/2-(first.x-box.x)*scale
      : Math.max(margin,Math.min(limitX,request.previous?.x ?? limitX));
    const y=request.node==='first-leaf' ? minY : Math.max(minY,Math.min(limitY,request.previous?.y ?? size.height/2));
    viewport.scrollTo(left+box.x*scale-x,top+box.y*scale-y);
  },[layout,compact,scale,rows,left,top,size,term,zoom,currentHit,centered.x,centered.y]);

  function zoomTo(value:number, anchor={x:size.width/2,y:size.height/2}) {
    const next=Math.max(Math.min(fit,3),Math.min(180,Math.round(value)));
    if (next === zoom) return;
    const view=pane.current!;
    focus.current={anchor,point:{
      x:(view.scrollLeft+anchor.x-left)/scale,
      y:(view.scrollTop+anchor.y-top)/scale,
    }};
    setZoom(next);
  }

  useEffect(()=>{
    const view=pane.current!;
    function wheel(e:WheelEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect=view.getBoundingClientRect();
      zoomTo(scale*100+(e.deltaY<0 ? 8:-8),{x:e.clientX-rect.left,y:e.clientY-rect.top});
    }
    function touch(e:TouchEvent) {
      if (e.touches.length!==2) { pinch.current=null; return; }
      if (e.cancelable) e.preventDefault();
      const [a,b]=e.touches;
      const distance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if (pinch.current && e.type==='touchmove') {
        const rect=view.getBoundingClientRect();
        zoomTo(distance*pinch.current,{
          x:(a.clientX+b.clientX)/2-rect.left,y:(a.clientY+b.clientY)/2-rect.top,
        });
      } else if (distance) pinch.current=scale*100/distance;
    }
    const gestures=['touchstart','touchmove','touchend','touchcancel'] as const;
    for (const type of gestures) view.addEventListener(type,touch,{passive:false});
    view.addEventListener('wheel',wheel,{passive:false});
    return ()=>{
      view.removeEventListener('wheel',wheel);
      for (const type of gestures) view.removeEventListener(type,touch);
    };
  });

  function toggle(node:Node, button:HTMLButtonElement) {
    if (!node.children?.length) return select(node);
    const next = new Set(open);
    if (next.has(node.id)) next.delete(node.id);
    else next.add(node.id);
    const bounds=pane.current!.getBoundingClientRect();
    const rect=button.getBoundingClientRect();
    const previous={x:rect.left-bounds.left,y:rect.top+rect.height/2-bounds.top};
    focus.current=!term && !next.size ? null : {node:node.id,reveal:next.has(node.id),previous};
    // Fit is a snapshot of the current tree. Preserve readable labels when
    // opening a large branch and refit the overview on the last collapse.
    if (zoom==='fit' || scale<.65 || (!term && !next.size)) setZoom(undefined);
    changeOpen(next);
  }
  function showAll(expand:boolean) {
    focus.current=expand ? {node:term ? 'match' : 'first-leaf'} : null;
    changeOpen(expand ? new Set(allBranches) : new Set());
    setZoom(undefined);
  }
  function searchFor(text:string) {
    setQuery(text);
    setResult(undefined);
    if (!text.trim()) {
      if (!term) return;
      const previous=beforeSearch.current;
      focus.current=previous?.size===size ? previous : null;
      setZoom(previous?.zoom);
      return;
    }
    if (!term) {
      const view=pane.current!;
      beforeSearch.current={scroll:{x:view.scrollLeft,y:view.scrollTop},zoom,size};
    }
    focus.current={node:'match'};
    setSearchOpen(new Set(allBranches));
    setZoom(undefined);
  }
  function nextResult(direction:number) {
    if (!hits.length) return;
    const id=hits[(position+direction+hits.length)%hits.length].node.id;
    focus.current={node:id};
    setResult(id);
    setZoom(undefined);
  }
  function fitMap() {
    focus.current=null;
    setZoom('fit');
    if (zoom==='fit') pane.current?.scrollTo(centered.x,centered.y);
  }
  const labelZoom = Math.round(scale*100);
  return <section className={'cm-panel wm-map'+(fullscreen?' wm-full':'')} aria-label="DSA pattern explorer">
    <div className="wm-toolbar">
      <div className="wm-group">
        <button title="Expand all branches" aria-label="Expand all" disabled={!rows.length} onClick={()=>showAll(true)}><UnfoldVertical/></button>
        <button title="Collapse all branches" aria-label="Collapse all" disabled={!rows.length} onClick={()=>showAll(false)}><FoldVertical/></button>
      </div>
      <div className="wm-group">
        <button aria-label="Zoom out" title="Zoom out" disabled={labelZoom<=Math.min(fit,3)} onClick={()=>zoomTo(labelZoom-10)}><Minus/></button>
        <button aria-label="Reset zoom" title="Reset zoom to 100%" className="wm-scale" onClick={()=>zoomTo(100)}>{labelZoom}%</button>
        <button aria-label="Zoom in" title="Zoom in" disabled={labelZoom>=180} onClick={()=>zoomTo(labelZoom+10)}><Plus/></button>
        <button aria-label="Fit map" title="Fit map" disabled={!rows.length} onClick={fitMap}><Scan/></button>
        <button aria-label={fullscreen?'Exit full screen':'Full screen'} title={fullscreen?'Exit full screen':'Full screen'}
          onClick={()=>setFullscreen(!fullscreen)}>{fullscreen?<Minimize/>:<Maximize/>}</button>
      </div>
      <div className="wm-find">
        <Search aria-hidden="true"/>
        <input type="search" value={query} placeholder="Search map…" aria-label="Search patterns or problems"
          onChange={e=>searchFor(e.target.value)} onKeyDown={e=>{
            if (e.key==='Enter' && hits.length>1) {
              e.preventDefault();
              nextResult(e.shiftKey ? -1 : 1);
            }
          }}/>
        {hits.length>1 && <div className="wm-results">
          <span role="status" aria-label="Search matches">{position+1} / {hits.length}</span>
          <button aria-label="Previous match" title="Previous match (Shift + Enter)" onClick={()=>nextResult(-1)}><ChevronUp/></button>
          <button aria-label="Next match" title="Next match (Enter)" onClick={()=>nextResult(1)}><ChevronDown/></button>
        </div>}
      </div>
      <Link href="/roadmap/patterns/questions" className="wm-stats" title="View all DSA pattern questions"
        aria-label={`View DSA pattern questions, ${solved} of ${problems.length} solved`}>
        <ListChecks aria-hidden="true"/>Solved <b>{solved} / {problems.length}</b>
        <progress aria-hidden="true" value={solved} max={problems.length}/>{percent}%
      </Link>
    </div>
    <div ref={pane} role="region" aria-label="Pattern map" tabIndex={0}
      className="wm-viewport" style={fitScreen ? undefined : {height:720}}
      onPointerDown={e=>{
        dragged.current=false;
        if (e.pointerType==='touch'||e.button!==0) return;
        const view=e.currentTarget;
        const target=(e.target as Element).closest('button') ?? view;
        target.setPointerCapture(e.pointerId);
        drag.current={pointer:e.pointerId,start:{x:e.clientX,y:e.clientY},scroll:{x:view.scrollLeft,y:view.scrollTop}};
      }}
      onPointerMove={e=>{
        if (drag.current?.pointer!==e.pointerId) return;
        const {start,scroll}=drag.current;
        const dx=e.clientX-start.x, dy=e.clientY-start.y;
        if (!dragged.current && Math.hypot(dx,dy)<5) return;
        dragged.current=true;
        e.currentTarget.scrollTo(scroll.x-dx,scroll.y-dy);
      }}
      onClickCapture={e=>{if (e.detail && dragged.current) e.stopPropagation();}}
      onLostPointerCapture={()=>{drag.current=null}}>
      {!rows.length ? <div role="status" className="wm-empty">No patterns found. <button onClick={()=>searchFor('')}>Clear search</button></div> :
        <div className="wm-area" style={{width:left*2+layout.width*scale,height:top*2+layout.height*scale}}>
          <div className={'wm-canvas'+(compact?' wm-compact':'')} style={{left,top,width:layout.width,height:layout.height,transform:'scale('+scale+')'}}>
            <svg className="wm-links" width={layout.width} height={layout.height} aria-hidden="true">
              {rows.map(row=><path key={row.node.id} d={curve(row)} stroke={row.node.color} strokeWidth={row.level===1 ? 3.3 : 2.6}/>)}
            </svg>
            <div className="wm-root" style={{left:root.x,top:root.y-root.height/2,width:root.width,height:root.height}}>
              <h2>DSA Patterns</h2>
              <small>CodeNerve</small>
            </div>
            {rows.map(row=>{
              const {node,x,y,width,height,level}=row;
              const branch=!!node.children?.length;
              const count=categorySizes.get(node.id) ?? node.children?.length;
              const linked=branchIds.get(node.id) ?? [];
              const total=linked.length;
              const done=linked.filter(id=>progress[id]?.status==='SOLVED').length;
              const complete=total>0 && done===total;
              const label=node.title;
              const summary=label+' · '+done+' of '+total+' solved';
              return <button type="button" key={node.id} title={summary} aria-label={summary} data-node={node.id}
                className={'wm-node '+(branch ? 'wm-branch' : 'wm-leaf')+(level===1 ? ' wm-category':'')+(complete?' wm-complete':'')+(hits.includes(row)?' wm-match':'')}
                style={{left:x,top:y-height/2,width,height,'--branch':node.color} as CSSProperties}
                aria-current={currentHit?.node.id===node.id ? 'true' : undefined}
                aria-expanded={branch ? open.has(node.id) : undefined}
                aria-haspopup={branch ? undefined : 'dialog'} onClick={e=>toggle(node,e.currentTarget)}>
                {complete && !branch ? <CheckCircle2 size={15}/> : null}
                <span>{label}</span>
                {branch ? <b title={count+' topics and patterns'}>{open.has(node.id)?'−':complete?<CheckCircle2 size={15}/>:count}</b> : <>
                  {node.difficulty && <small data-difficulty={node.difficulty}>{node.difficulty}</small>}
                  {total>0 ? <strong>{done}/{total}</strong> : <ArrowUpRight size={15}/>}
                </>}
              </button>;
            })}
          </div>
        </div>}
    </div>
    {selected && <TopicDrawer title={selected.title} category="DSA pattern" description={selected.description}
      rule={selected.keyRule} comparison={selected.comparison} visualizerId={selected.algorithmId} topicId={selected.id}
      initialSearch={term && !matchesPattern(selected,term) && matches(selected,term) ? query : ''}
      problems={getProblemsByIds(selected.problemIds ?? []).map(problem =>
        selected.applyToPractice
          ? {...problem, algorithmId:selected.algorithmId} : problem)} onClose={()=>select(undefined)}/>}
  </section>;
}
