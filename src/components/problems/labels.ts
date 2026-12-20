import { getVisualizerByAlgorithmId } from '../../data/visualizers';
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

export function visualizerFor(problem: Problem) {
  return problem.algorithmId ? getVisualizerByAlgorithmId(problem.algorithmId) : undefined;
}
