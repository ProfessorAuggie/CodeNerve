import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, CheckCircle2, Folder, FolderOpen, Scan, Search, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { patternLayout, type PatternBox } from './patternLayout';
import './pattern-map.css';
import { WHIMSICAL_DSA_TREE as tree, type WhimsicalTreeNode as Node } from '../../data/whimsicalDsaTreeData';
import { getProblemsByIds } from '../../data/problems';
import { useUserStore } from '../../store/userStore';
import { TopicDrawer } from './TopicDrawer';

function flatten(nodes: Node[]): Node[] {
  return nodes.flatMap(node => [node, ...flatten(node.children ?? [])]);
}
const categories: Record<string,string> = {
  array:'arrays', string:'strings', hashmap:'hashing', stack:'stack', queue:'queue', linkedlist:'linked-list',
  trees:'trees', recursion:'recursion', heap:'heaps', graphs:'graphs', trie:'tries', dp:'dynamic-programming',
  greedy:'greedy', bits:'bit-manipulation', sorting:'sorting', range:'arrays'
};
const topicById = new Map(tree.flatMap(category => flatten([category]).map(n =>
  [n.id, categories[category.id.slice(4)]] as const
)));
const demos: Record<string,string> = {
  'sw-monotonic':'sliding-window-maximum', 'bs-index':'binary-search', 'hm-freq':'hash-frequency-count',
  'hm-grouping':'hash-group-anagrams', 'stack-range-span':'stock-span', 'stack-min-max':'min-stack',
  'stack-expression':'postfix-eval', 'stack-histogram':'largest-rectangle-histogram', 'queue-fifo':'queue-ops',
  'queue-level':'tree-levelorder', 'queue-circular':'circular-queue', 'queue-deque':'double-ended-queue',
  'll-full-reverse':'reverse-linked-list', 'll-merge':'merge-linked-lists', 'tree-diameter':'tree-diameter',
  'tree-bst':'bst', 'bt-subsets':'subset-generation', 'bt-permutations':'permutations-backtracking',
  'bt-word-search':'word-search', 'dc-mergesort':'merge-sort', 'heap-top-k':'k-largest-elements',
  'heap-huffman':'huffman-coding-greedy', 'heap-k-way-merge':'merge-k-lists', 'graph-bfs':'bfs',
  'graph-dfs':'dfs', 'graph-kahn':'topological-kahn', 'graph-topo-dfs':'topological-dfs',
  'graph-dijkstra':'dijkstra', 'graph-dsu':'union-find', 'trie-bitwise':'trie-xor-max-pair',
  'dp-1d':'climbing-stairs', 'dp-sequence':'lcs', 'dp-bitmask':'tsp-dp', 'dp-tab':'fibonacci-dp',
  'greedy-huffman':'huffman-coding-greedy', 'range-lazy':'segment-tree-lazy',
};
function demoFor(id: string) {
  return id.startsWith('pat-sort-') ? id.slice(9)+'-sort' : demos[id.slice(4)];
}

const nodes = flatten(tree);
const ids = [...new Set(nodes.filter(n => !n.children?.length).flatMap(n => n.problemIds ?? []))];
const problems = getProblemsByIds(ids);

function matches(node: Node, term: string): boolean {
  return [node.title, node.description, node.keyRule].join(' ').toLowerCase().includes(term);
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
type Focus = {node:string; reveal?:boolean} | {point:Point; anchor:Point} | {scroll:Point};

function curve(box:PatternBox) {
  const parent = box.parent!;
  const from=parent.x + parent.width;
  const mid=(from+box.x)/2;
  return 'M'+from+' '+parent.y+' C'+mid+' '+parent.y+' '+mid+' '+box.y+' '+box.x+' '+box.y;
}

export function WhimsicalMindMap({fitScreen = true}: {fitScreen?: boolean}) {
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<Point | null>(null);
  const [size,resize] = useState({width:1000,height:700});
  const [zoom,setZoom] = useState<number>();
  const [expanded,setExpanded] = useState<Set<string>>(()=>new Set());
  const [query,setQuery] = useState('');
  const [searchOpen,setSearchOpen] = useState(allBranches);
  const [selected,select] = useState<Node>();
  const progress = useUserStore(s => s.problemProgress);
  const solved = problems.filter(p=>progress[p.id]?.status==='SOLVED').length;
  const percent = problems.length ? Math.round(solved*100/problems.length) : 0;
  const term=query.trim().toLowerCase();
  const open=term ? searchOpen : expanded;
  const changeOpen=term ? setSearchOpen : setExpanded;
  const layout = useMemo(()=>patternLayout(term ? search(tree,term) : tree,open,size.width),[term,open,size.width]);
  const {compact,root,rows}=layout;
  const fit = Math.floor(100*Math.min(size.width/layout.width,size.height/layout.height));
  const overview = useMemo(()=>patternLayout(tree,new Set(),size.width),[size.width]);
  // Keep labels legible on narrow screens and preserve the overview scale while branching.
  const defaultZoom = Math.max(76,Math.floor(100*Math.min(1,size.width/overview.width,
    compact ? 1 : size.height/overview.height)));
  const scale=(zoom ?? defaultZoom)/100;
  const left=Math.max(0,(size.width-layout.width*scale)/2);
  const top=Math.max(0,(size.height-layout.height*scale)/2);
  const focus=useRef<Focus|null>(null);
  const beforeSearch=useRef<{scroll:Point; zoom?:number}>({scroll:{x:0,y:0}});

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
    const request=focus.current;
    const viewport=pane.current!;
    if (!request) return;
    focus.current=null;
    if ('scroll' in request) {
      viewport.scrollTo(request.scroll.x,request.scroll.y);
      return;
    }
    if ('point' in request) {
      viewport.scrollTo(left+request.point.x*scale-request.anchor.x,top+request.point.y*scale-request.anchor.y);
      return;
    }
    const box = request.node==='match' ? rows.find(row=>matches(row.node,term)) :
      rows.find(row=>row.node.id===request.node);
    if (!box) return;
    const child=request.reveal && rows.find(row=>row.parent===box);
    const end=child || box;
    const center=child && (child.x+child.width-box.x)*scale > size.width-20 ?
      child.x+child.width/2 : (box.x+end.x+end.width)/2;
    const y=child && (box.y-child.y)*scale>size.height/2-35 ? child.y : box.y;
    viewport.scrollTo(left+center*scale-size.width/2,top+y*scale-size.height/2);
  },[layout,scale,root,rows,left,top,size,term,zoom]);

  function zoomTo(value:number, anchor={x:size.width/2,y:size.height/2}) {
    const next=Math.max(3,Math.min(180,Math.round(value)));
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
    view.addEventListener('wheel',wheel,{passive:false});
    return ()=>view.removeEventListener('wheel',wheel);
  });

  function toggle(node:Node) {
    if (!node.children?.length) return select(node);
    const next = new Set(open);
    if (next.has(node.id)) next.delete(node.id);
    else next.add(node.id);
    focus.current={node:node.id,reveal:next.has(node.id)};
    if (scale<.65) setZoom(undefined);
    changeOpen(next);
  }
  function showAll(expand:boolean) {
    focus.current=expand ? {node:rows[0]?.node.id,reveal:true} : {scroll:{x:0,y:0}};
    changeOpen(expand ? new Set(allBranches) : new Set());
    setZoom(undefined);
  }
  function searchFor(text:string) {
    setQuery(text);
    if (!text.trim()) {
      if (!term) return;
      focus.current=beforeSearch.current;
      setZoom(beforeSearch.current.zoom);
      return;
    }
    if (!term) {
      const view=pane.current!;
      beforeSearch.current={scroll:{x:view.scrollLeft,y:view.scrollTop},zoom};
    }
    focus.current={node:'match'};
    setSearchOpen(new Set(allBranches));
    setZoom(undefined);
  }
  const labelZoom = Math.round(scale*100);
  return <section className="cm-panel wm-map" aria-label="DSA pattern explorer">
    <div className="wm-toolbar">
      <div className="wm-group">
        <button title="Expand all branches" aria-label="Expand all" disabled={!rows.length} onClick={()=>showAll(true)}><FolderOpen/><span>Expand all</span></button>
        <button title="Collapse all branches" aria-label="Collapse all" disabled={!rows.length} onClick={()=>showAll(false)}><Folder/><span>Collapse</span></button>
      </div>
      <div className="wm-group">
        <button aria-label="Zoom out" title="Zoom out" disabled={labelZoom<=25} onClick={()=>zoomTo(Math.max(25,labelZoom-10))}><ZoomOut/></button>
        <button aria-label="Reset zoom" title="Reset zoom to 100%" className="wm-scale" onClick={()=>zoomTo(100)}>{labelZoom}%</button>
        <button aria-label="Zoom in" title="Zoom in" disabled={labelZoom>=180} onClick={()=>zoomTo(labelZoom+10)}><ZoomIn/></button>
        <button aria-label="Fit map" title="Fit map" disabled={!rows.length} onClick={()=>zoomTo(Math.min(100,fit))}><Scan/></button>
      </div>
      <label className="wm-find"><Search/><input type="search" value={query} placeholder="Search patterns…" aria-label="Search patterns" onChange={e=>searchFor(e.target.value)}/></label>
      <div className="wm-stats">Solved <b>{solved} / {problems.length}</b><progress value={solved} max={problems.length}/>{percent}%</div>
    </div>
    <div ref={pane} role="region" aria-label="Pattern map" tabIndex={0}
      className="wm-viewport" style={fitScreen ? undefined : {height:720}}
      onPointerDown={e=>{
        if (e.pointerType==='touch'||e.button!==0||(e.target as HTMLElement).closest('button')) return;
        const view=e.currentTarget;
        view.setPointerCapture(e.pointerId);
        drag.current={x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop};
      }}
      onPointerMove={e=>{
        if (drag.current) e.currentTarget.scrollTo(drag.current.x-e.clientX,drag.current.y-e.clientY);
      }}
      onLostPointerCapture={()=>{drag.current=null}}>
      {!rows.length ? <div role="status" className="wm-empty">No patterns found. <button onClick={()=>searchFor('')}>Clear search</button></div> :
        <div className="wm-area" style={{width:Math.max(size.width,layout.width*scale),height:Math.max(size.height,layout.height*scale)}}>
          <div className={'wm-canvas'+(compact?' wm-compact':'')} style={{left,top,width:layout.width,height:layout.height,transform:'scale('+scale+')'}}>
            <svg className="wm-links" width={layout.width} height={layout.height} aria-hidden="true">
              {rows.map(row=><path key={row.node.id} d={curve(row)} stroke={row.node.color} strokeWidth={row.level===1 ? 3 : 2.25}/>)}
            </svg>
            <div className="wm-root" style={{left:root.x,top:root.y-root.height/2,width:root.width,height:root.height}}>
              <div><Sparkles size={14}/>Mind map<span>{tree.length} categories</span></div>
              <h2>DSA Patterns</h2>
              <small>{compact ? tree.length+' categories' : 'Choose a branch to explore'}</small>
            </div>
            {rows.map(({node,x,y,width,height,level})=>{
              const branch=!!node.children?.length;
              const count=level===1 ? categorySizes.get(node.id) : node.children?.length;
              const total=node.problemIds?.length ?? 0;
              const done=node.problemIds?.filter(id=>progress[id]?.status==='SOLVED').length ?? 0;
              const complete=total>0 && done===total;
              const label=node.title===node.title.toUpperCase() ? node.title[0]+node.title.slice(1).toLowerCase() : node.title;
              return <button type="button" key={node.id} title={label} data-node={node.id}
                className={'wm-node '+(branch ? 'wm-branch' : 'wm-leaf')+(level===1 ? ' wm-category':'')+(complete?' wm-complete':'')+(term && matches(node,term)?' wm-match':'')}
                style={{left:x,top:y-height/2,width,height,'--branch':node.color} as CSSProperties}
                aria-expanded={branch ? open.has(node.id) : undefined}
                aria-haspopup={branch ? undefined : 'dialog'} onClick={()=>toggle(node)}>
                {complete ? <CheckCircle2 size={15}/> : (level===1 || !branch) && <i/>}
                <span>{label}</span>
                {branch ? <>
                  <b title={count+(level===1?' topics and patterns':' branches')}>{count}</b>
                  <em aria-hidden="true">{open.has(node.id)?'−':'+'}</em>
                </> : <>
                  {node.difficulty && <small data-difficulty={node.difficulty}>{node.difficulty}</small>}
                  {total>0 ? <strong>{done}/{total}</strong> : <ArrowUpRight size={15}/>}
                </>}
              </button>;
            })}
          </div>
        </div>}
    </div>
    {selected && <TopicDrawer title={selected.title} category="DSA pattern" description={selected.description}
      rule={selected.keyRule} visualizerId={demoFor(selected.id)} relatedTopic={topicById.get(selected.id)}
      problems={getProblemsByIds(selected.problemIds ?? [])} onClose={()=>select(undefined)}/>}
  </section>;
}
