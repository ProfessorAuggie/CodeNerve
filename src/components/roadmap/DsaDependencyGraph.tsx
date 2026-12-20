import { GRAPH_NODES, GRAPH_EDGES } from '../../data/graphNodes';
import { getProblemsByTrack } from '../../data/problems';
import { Flowchart } from './Flowchart';

export { GRAPH_NODES };

const problems = getProblemsByTrack('global');
const mapped = Object.fromEntries(GRAPH_NODES.map(node => [
  node.id, problems.filter(problem =>
    node.problemIds?.includes(problem.id) || problem.topicTags.some(tag => node.topicTags.includes(tag))
  )
]));

export function DsaDependencyGraph() {
  return <Flowchart nodes={GRAPH_NODES} edges={GRAPH_EDGES} problems={mapped}/>;
}
