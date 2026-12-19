import { useRef, useState } from 'react';
import { Minus, Plus, ChevronRight, ChevronDown, ArrowUpRight } from 'lucide-react';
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

export function WhimsicalMindMap({fitScreen = true}: {fitScreen?: boolean}) {
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<{x:number; y:number; left:number; top:number} | null>(null);
  const [zoom, setZoom] = useState(100);
  const [open, setOpen] = useState<Set<string>>(new Set([tree[0].id]));
  const [query, setQuery] = useState('');
  const [selected, select] = useState<Node>();
  const progress = useUserStore(s => s.problemProgress);
  const term = query.trim().toLowerCase();
  const results = term ? search(tree, term) : tree;
  const displayed = flatten(results);

  function reset() {
    pane.current?.scrollTo(0,0);
  }
  function renderTree(branch: Node[]) {
    return <ul>{branch.map(node => {
      const children = !!node.children?.length;
      const active = children && open.has(node.id);
      const local = getProblemsByIds(node.problemIds ?? []);
      const label = node.title === node.title.toUpperCase() ? node.title.charAt(0)+node.title.slice(1).toLowerCase() : node.title;
      return <li key={node.id}>
        <button aria-expanded={children ? active : undefined} aria-haspopup={children ? undefined : 'dialog'}
          onClick={() => {
            if (!children) return select(node);
            const next = new Set(open);
            if (active) next.delete(node.id);
            else next.add(node.id);
            setOpen(next);
          }}>
          <span>{label}{local.length > 0 && <small>{local.filter(p=>progress[p.id]?.status==='SOLVED').length} / {local.length} solved</small>}</span>
          {children ? (active ? <ChevronDown size={17}/> : <ChevronRight size={17}/>) : <ArrowUpRight size={15}/>}
        </button>
        {active && renderTree(node.children!)}
      </li>;
    })}</ul>;
  }
  return <section className="cm-panel cm-graph">
    <div className="cm-controls">
      <input type="search" className="cm-field" aria-label="Search patterns" placeholder="Search patterns" value={query}
        onChange={e => {
          const value = e.target.value;
          setQuery(value);
          setOpen(new Set(value.trim() ? nodes.map(n => n.id) : [tree[0].id]));
          reset();
        }}/>
      <button className="cm-btn" onClick={() => setOpen(new Set(displayed.map(n => n.id)))}>Expand all</button>
      <button className="cm-btn" onClick={() => {setOpen(new Set());reset();}}>Collapse all</button>
      <span className="cm-stat">{problems.filter(p => progress[p.id]?.status === 'SOLVED').length} / {problems.length} solved</span>
      <div className="cm-zoom">
        <button aria-label="Zoom out" disabled={zoom<=50} onClick={() => setZoom(zoom-10)}><Minus size={16}/></button>
        <button aria-label="Reset zoom" onClick={() => {setZoom(100);reset();}}>{zoom}%</button>
        <button aria-label="Zoom in" disabled={zoom>=180} onClick={() => setZoom(zoom+10)}><Plus size={16}/></button>
      </div>
    </div>
    <div className="cm-guide" role="status">{results.length ? 'Expand a branch, then choose a pattern to see its rule and practice problems.' : 'No patterns found. Try a different search.'}</div>
    <div ref={pane} className="cm-viewport" style={{height:fitScreen ? undefined : 'auto'}} role="region" aria-label="Pattern map" tabIndex={0}
      onPointerDown={e => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};
      }}
      onPointerMove={e => {
        if (drag.current) e.currentTarget.scrollTo(drag.current.left+drag.current.x-e.clientX,drag.current.top+drag.current.y-e.clientY);
      }}
      onLostPointerCapture={() => {drag.current = null;}}>
      <div className="cm-tree" style={{zoom:zoom/100}}>{renderTree(results)}</div>
    </div>
    {selected && <TopicDrawer title={selected.title} category="DSA pattern" description={selected.description}
      rule={selected.keyRule} visualizerId={demoFor(selected.id)} relatedTopic={topicById.get(selected.id)} problems={getProblemsByIds(selected.problemIds ?? [])} onClose={() => select(undefined)}/>}
  </section>;
}
