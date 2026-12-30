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

// A copied slug, a displayed topic name and the tag behind it should all work.
export function searchText(value: string) {
  return value.toLowerCase().replace(/[-_–—\s]+/g, ' ').trim().replace(/(\d) (?=[a-z])/g, '$1');
}

export function matchesProblem(problem: Problem, query: string) {
  const term = searchText(query);
  if (!term || term === searchText(problem.id)) return true;
  const link = query.trim().split(/[?#]/, 1)[0].replace(/\/$/, '');
  if (link === problem.externalUrl.replace(/\/$/, '')) return true;
  return [problem.title, problem.slug, problem.platform, ...problem.topicTags, ...problem.topicTags.map(tagLabel)]
    .some(value => searchText(value).includes(term));
}

export function visualizerFor(problem: Problem) {
  return problem.algorithmId ? getVisualizerByAlgorithmId(problem.algorithmId) : undefined;
}
