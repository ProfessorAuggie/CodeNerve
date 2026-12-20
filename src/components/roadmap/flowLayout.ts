import type { EdgeData, NodeData, LpuNodeData } from '../../data/graphNodes';

export type Topic = NodeData | LpuNodeData;

export function flowLayout(nodes:Topic[], edges:EdgeData[], academic:boolean) {
  const cardWidth = academic ? 226 : 176;
  const cardHeight = academic ? 82 : 60;
  const dx = academic ? 1.28 : 1.15;
  const dy = academic ? 1.28 : 1.12;
  const padX = academic ? 62 : 32;
  const left = Math.min(...nodes.map(n => n.x));
  const top = Math.min(...nodes.map(n => n.y));
  const cards = nodes.map(node => ({
    node, x: Math.round((node.x-left)*dx)+padX, y: Math.round((node.y-top)*dy)+38,
  }));
  const width = Math.max(...cards.map(c => c.x))+cardWidth+padX;
  const height = Math.max(...cards.map(c => c.y))+cardHeight+44;
  const positions = new Map(cards.map(c => [c.node.id,c]));

  function connector({from,to}:EdgeData) {
    const a = positions.get(from)!;
    const b = positions.get(to)!;
    const start = a.x+cardWidth/2;
    const end = b.x+cardWidth/2;
    const bottom = a.y+cardHeight;
    const middle = (bottom+b.y)/2;
    const ya = a.y+cardHeight/2;
    const yb = b.y+cardHeight/2;
    if (a.y === b.y) {
      return `M${Math.min(a.x,b.x)+cardWidth} ${ya} H${Math.max(a.x,b.x)}`;
    }
    // The hashing dependency spans five rows. Route around the outside of the tree.
    if (from === 'cse205-linked-lists' && to === 'cse205-hashing') {
      return `M${a.x} ${ya} H54 Q24 ${ya} 24 ${ya+30} V${yb-30} Q24 ${yb} 54 ${yb} H${b.x}`;
    }
    // Stay in the gap between AVL and heaps before joining graph traversals.
    if (from === 'cse205-trees' && to === 'cse205-graphs') {
      return `M${start} ${bottom} V${b.y-64} C${start} ${b.y-18} ${end} ${b.y-46} ${end} ${b.y}`;
    }
    return `M${start} ${bottom} C${start} ${middle} ${end} ${middle} ${end} ${b.y}`;
  }
  const links = edges.map(edge => ({...edge,d:connector(edge)}));
  return {width,height,cards,cardWidth,cardHeight,links,rootX:cards[0].x+cardWidth/2};
}

export function prerequisitePath(id:string | undefined, edges:EdgeData[]) {
  const path = new Set<string>();
  function collect(current:string) {
    if (path.has(current)) return;
    path.add(current);
    for (const edge of edges) if (edge.to === current) collect(edge.from);
  }
  if (id) collect(id);
  return path;
}
