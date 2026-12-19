import { VISUALIZER_MAPPINGS } from '../../data/visualizers';
import type { Problem, ProblemStatus } from '../../types';

export const statuses: Record<ProblemStatus, string> = {
  NOT_STARTED: 'Not started',
  ATTEMPTED: 'Attempted',
  SOLVED: 'Solved',
  REVISION_NEEDED: 'Revise',
};

const abbreviations: Record<string, string> = {
  cpp: 'C++', oop: 'OOP', stl: 'STL', bst: 'BST', bfs: 'BFS', dfs: 'DFS',
  '1d-dp': '1D DP', '2d-dp': '2D DP', 'dsa-130': 'DSA 130',
};

export function tagLabel(tag: string) {
  return abbreviations[tag] ?? tag.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
}

// Match an entire tag, so "insertion" alone does not suggest insertion sort.
const related: Record<string, string> = {
  bst: 'vis-bst-search', 'avl-trees': 'vis-avl', 'dfs-bfs': 'vis-dfs',
  'bfs-dfs': 'vis-bfs', 'graph-dfs': 'vis-dfs', '0-1-bfs-dijkstra': 'vis-dijkstra',
  'monotonic-stack': 'vis-stack', 'circular-queue': 'vis-queue',
  'linked-list-cycle': 'vis-linked-list', 'doubly-linked-list': 'vis-linked-list',
};

export function visualizerFor(problem: Problem) {
  const exact = VISUALIZER_MAPPINGS.find(v => problem.topicTags.includes(v.algorithmId));
  return exact ?? VISUALIZER_MAPPINGS.find(v =>
    problem.topicTags.some(t => v.id === `vis-${t}` || v.id === related[t]));
}
