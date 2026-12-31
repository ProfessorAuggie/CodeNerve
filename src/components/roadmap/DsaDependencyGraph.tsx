import { GRAPH_NODES, GRAPH_EDGES, graphProblems } from '../../data/graphNodes';
import { Flowchart } from './Flowchart';

export { GRAPH_NODES };

const mapped = graphProblems(GRAPH_NODES);

export function DsaDependencyGraph() {
  return <Flowchart nodes={GRAPH_NODES} edges={GRAPH_EDGES} problems={mapped}/>;
}
