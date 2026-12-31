import { getProblemsByIds } from './problems';

// Cumulative levels. For repeated LeetCode URLs, prefer the Global DSA entry
// that teaches the requested technique. Keep the original progress IDs.
export const timelineTopics = {
  arr: {
    name: 'Arrays & Hashing', visualizer: '',
    core: ['p-dsa-two-sum-1', 'p-dsa130-contains-duplicate', 'p-dsa130-group-anagrams', 'p-dsa130-product-of-array-except-self', 'p-topic-valid-anagram'],
    extra: ['p-dsa-top-k-frequent-1', 'p-lpu-205-128-longest-consecutive-sequence', 'p-pattern-subarray-sum-equals-k', 'p-lpu-205-189-rotate-array', 'p-topic-majority-element'],
    advanced: ['p-topic-first-missing-positive'],
  },
  tp: {
    name: 'Two Pointers', visualizer: '',
    core: ['p-dsa130-valid-palindrome', 'p-dsa-three-sum-1', 'p-dsa-container-water-1'],
    extra: ['p-lpu-205-283-move-zeroes', 'p-topic-two-sum-ii-input-array-is-sorted'],
    advanced: ['p-dsa-trapping-rain-water-1'],
  },
  sw: {
    name: 'Sliding Window', visualizer: '',
    core: ['p-dsa-stock-buy-sell-1', 'p-dsa-longest-substring-no-repeat-1'],
    extra: ['p-dsa-char-replacement-1', 'p-topic-permutation-in-string'],
    advanced: ['p-dsa130-minimum-window-substring', 'p-pattern-sliding-window-maximum'],
  },
  st: {
    name: 'Stack', visualizer: '',
    core: ['p-dsa-stack-valid-parens-1', 'p-dsa-min-stack-1'],
    extra: ['p-dsa-daily-temperatures-1', 'p-dsa-stack-postfix-1', 'p-topic-car-fleet'],
    advanced: ['p-dsa-largest-rect-histogram-1'],
  },
  bs: {
    name: 'Binary Search', visualizer: 'binary-search',
    core: ['p-dsa-binary-search-1', 'p-dsa-search-rotated-1'],
    extra: ['p-dsa-find-min-rotated-1', 'p-dsa-koko-bananas-1', 'p-dsa-search-2d-matrix-1'],
    advanced: ['p-dsa130-median-of-two-sorted-arrays', 'p-dsa-time-key-value-1'],
  },
  ll: {
    name: 'Linked List', visualizer: 'singly-linked-list',
    core: ['p-dsa-ll-reverse-1', 'p-dsa-ll-merge-two-1', 'p-dsa-ll-cycle-1'],
    extra: ['p-dsa-reorder-list-1', 'p-dsa-remove-nth-from-end-1', 'p-dsa130-add-two-numbers'],
    advanced: ['p-dsa-lru-cache-1', 'p-dsa-merge-k-sorted-lists-1', 'p-lpu-205-25-reverse-nodes-in-k-group'],
  },
  tr: {
    name: 'Trees', visualizer: 'bst',
    core: ['p-dsa-invert-tree-1', 'p-dsa-tree-max-depth-1', 'p-dsa-tree-level-order-1', 'p-dsa-bst-validate-1'],
    extra: ['p-dsa-same-tree-1', 'p-dsa-subtree-of-tree-1', 'p-dsa-lca-bst-1', 'p-dsa-kth-smallest-bst-1', 'p-dsa-diameter-tree-1', 'p-dsa-balanced-tree-1', 'p-dsa130-binary-tree-right-side-view', 'p-dsa130-construct-binary-tree-from-preorder-and-inorder-traversal', 'p-topic-count-good-nodes-in-binary-tree'],
    advanced: ['p-pattern-binary-tree-maximum-path-sum', 'p-dsa130-serialize-and-deserialize-binary-tree'],
  },
  hp: {
    name: 'Heap', visualizer: '',
    core: ['p-dsa-heap-kth-1'],
    extra: ['p-dsa130-last-stone-weight', 'p-dsa-k-closest-points-1', 'p-dsa-task-scheduler-1'],
    advanced: ['p-dsa-median-data-stream-1'],
  },
  bt: {
    name: 'Backtracking', visualizer: '',
    core: ['p-dsa-subsets-1', 'p-dsa-permutations-1', 'p-dsa-combination-sum-1'],
    extra: ['p-dsa130-subsets-ii', 'p-dsa130-combination-sum-ii', 'p-dsa-word-search-1', 'p-dsa-palindrome-partitioning-1', 'p-dsa130-letter-combinations-of-a-phone-number'],
    advanced: ['p-dsa-n-queens-1'],
  },
  tri: {
    name: 'Tries', visualizer: '',
    core: [],
    extra: ['p-dsa-implement-trie-1', 'p-dsa-word-dictionary-trie-1'],
    advanced: ['p-dsa-word-search-ii-trie-1'],
  },
  gr: {
    name: 'Graphs', visualizer: 'bfs',
    core: ['p-dsa-num-islands-1', 'p-dsa-clone-graph-1', 'p-dsa-course-schedule-1'],
    extra: ['p-dsa130-rotting-oranges', 'p-dsa-pacific-atlantic-1', 'p-dsa130-surrounded-regions', 'p-dsa-course-schedule-ii-1', 'p-dsa130-is-graph-bipartite', 'p-dsa130-redundant-connection', 'p-dsa-word-ladder-1', 'p-topic-max-area-of-island'],
    advanced: ['p-dsa-network-delay-time-1', 'p-dsa130-cheapest-flights-within-k-stops', 'p-dsa130-minimum-spanning-tree-mst', 'p-lpu-205-778-swim-in-rising-water', 'p-topic-reconstruct-itinerary'],
  },
  d1: {
    name: '1D DP', visualizer: '',
    core: ['p-dsa-climbing-stairs-1', 'p-dsa-house-robber-1', 'p-dsa-coin-change-1', 'p-dsa-lis-1'],
    extra: ['p-dsa-house-robber-ii-1', 'p-dsa130-longest-palindromic-substring', 'p-dsa130-decode-ways', 'p-dsa-word-break-1', 'p-pattern-maximum-product-subarray', 'p-topic-min-cost-climbing-stairs', 'p-topic-partition-equal-subset-sum'],
    advanced: ['p-topic-palindromic-substrings', 'p-topic-combination-sum-iv'],
  },
  d2: {
    name: '2D DP', visualizer: '',
    core: ['p-dsa-unique-paths-1', 'p-dsa-lcs-1'],
    extra: ['p-dsa-stock-cooldown-1', 'p-dsa-target-sum-1', 'p-dsa-edit-distance-1', 'p-topic-coin-change-ii'],
    advanced: ['p-pattern-burst-balloons', 'p-dsa130-longest-increasing-path-in-a-matrix', 'p-topic-distinct-subsequences', 'p-topic-regular-expression-matching'],
  },
  gi: {
    name: 'Greedy & Intervals', visualizer: '',
    core: ['p-dsa-kadane-1', 'p-dsa-jump-game-1', 'p-dsa-merge-intervals-1'],
    extra: ['p-dsa-jump-game-ii-1', 'p-dsa-gas-station-1', 'p-dsa-insert-interval-1', 'p-dsa-non-overlapping-intervals-1', 'p-dsa-partition-labels-1', 'p-topic-hand-of-straights'],
    advanced: ['p-topic-minimum-interval-to-include-each-query'],
  },
  bit: {
    name: 'Bits & Matrix', visualizer: '',
    core: ['p-dsa-single-number-1', 'p-dsa-number-of-1-bits-1'],
    extra: ['p-dsa-counting-bits-1', 'p-dsa-reverse-bits-1', 'p-dsa-rotate-image-1', 'p-dsa-spiral-matrix-1', 'p-dsa-set-matrix-zeroes-1', 'p-topic-missing-number'],
    advanced: ['p-dsa130-sum-of-two-integers'],
  },
};

export interface PlanTopic {
  topic: keyof typeof timelineTopics;
  level: 1 | 2 | 3;
}

export interface TimelinePlan {
  id: string;
  name: string;
  hoursPerDay: string;
  description: string;
  phases: {label: string; topics: PlanTopic[]; note?: string}[];
}

export const timelinePlans: TimelinePlan[] = [
  {
    id: '15d', name: '15 Days', hoursPerDay: '5–6',
    description: 'Focus on the core patterns and save the last day for revision.',
    phases: [
      { label: 'Days 1–2', topics: [{ topic: 'arr', level: 1 }] },
      { label: 'Day 3', topics: [{ topic: 'tp', level: 1 }, { topic: 'sw', level: 1 }] },
      { label: 'Day 4', topics: [{ topic: 'st', level: 1 }, { topic: 'bs', level: 1 }] },
      { label: 'Days 5–6', topics: [{ topic: 'll', level: 1 }] },
      { label: 'Days 7–8', topics: [{ topic: 'tr', level: 1 }] },
      { label: 'Day 9', topics: [{ topic: 'hp', level: 1 }, { topic: 'bt', level: 1 }] },
      { label: 'Days 10–11', topics: [{ topic: 'gr', level: 1 }] },
      { label: 'Days 12–13', topics: [{ topic: 'd1', level: 1 }, { topic: 'd2', level: 1 }] },
      { label: 'Day 14', topics: [{ topic: 'gi', level: 1 }, { topic: 'bit', level: 1 }] },
      { label: 'Day 15', topics: [], note: 'Revision · Revisit difficult problems and explain each solution from memory.' },
    ],
  },
  {
    id: '1m', name: '1 Month', hoursPerDay: '4–5',
    description: 'Start with extra array practice, then cover the remaining core patterns in three weeks.',
    phases: [
      { label: 'Week 1', topics: [{ topic: 'arr', level: 2 }, { topic: 'tp', level: 1 }, { topic: 'sw', level: 1 }, { topic: 'st', level: 1 }] },
      { label: 'Week 2', topics: [{ topic: 'bs', level: 1 }, { topic: 'll', level: 1 }, { topic: 'tr', level: 1 }] },
      { label: 'Week 3', topics: [{ topic: 'hp', level: 1 }, { topic: 'bt', level: 1 }, { topic: 'gr', level: 1 }] },
      { label: 'Week 4', topics: [{ topic: 'd1', level: 1 }, { topic: 'd2', level: 1 }, { topic: 'gi', level: 1 }, { topic: 'bit', level: 1 }] },
    ],
  },
  {
    id: '3m', name: '3 Months', hoursPerDay: '3',
    description: 'Build fluency with arrays and trees before moving to graphs, dynamic programming and greedy methods.',
    phases: [
      { label: 'Month 1', topics: [{ topic: 'arr', level: 2 }, { topic: 'tp', level: 2 }, { topic: 'sw', level: 2 }, { topic: 'st', level: 2 }, { topic: 'bs', level: 2 }] },
      { label: 'Month 2', topics: [{ topic: 'll', level: 2 }, { topic: 'tr', level: 2 }, { topic: 'hp', level: 2 }, { topic: 'tri', level: 2 }, { topic: 'bt', level: 2 }] },
      { label: 'Month 3', topics: [{ topic: 'gr', level: 2 }, { topic: 'd1', level: 1 }, { topic: 'd2', level: 1 }, { topic: 'gi', level: 2 }, { topic: 'bit', level: 1 }] },
    ],
  },
  {
    id: '6m', name: '6 Months', hoursPerDay: '2–3',
    description: 'Work through core and extra problems, then practice under contest conditions.',
    phases: [
      { label: 'Month 1', topics: [{ topic: 'arr', level: 2 }, { topic: 'tp', level: 2 }, { topic: 'sw', level: 2 }] },
      { label: 'Month 2', topics: [{ topic: 'st', level: 2 }, { topic: 'bs', level: 2 }, { topic: 'll', level: 2 }] },
      { label: 'Month 3', topics: [{ topic: 'tr', level: 2 }, { topic: 'hp', level: 2 }, { topic: 'tri', level: 2 }] },
      { label: 'Month 4', topics: [{ topic: 'bt', level: 2 }, { topic: 'gr', level: 2 }] },
      { label: 'Month 5', topics: [{ topic: 'd1', level: 2 }, { topic: 'd2', level: 2 }, { topic: 'gi', level: 2 }] },
      { label: 'Month 6', topics: [{ topic: 'bit', level: 2 }], note: 'Revision and contests · Review mistakes and try a timed contest.' },
    ],
  },
  {
    id: '1y', name: '1 Year', hoursPerDay: '1.5–2',
    description: 'Go from core to advanced patterns, with two months for graphs and a final month for mock interviews.',
    phases: [
      { label: 'Month 1', topics: [{ topic: 'arr', level: 3 }] },
      { label: 'Month 2', topics: [{ topic: 'tp', level: 3 }, { topic: 'sw', level: 3 }] },
      { label: 'Month 3', topics: [{ topic: 'st', level: 3 }, { topic: 'bs', level: 3 }] },
      { label: 'Month 4', topics: [{ topic: 'll', level: 3 }] },
      { label: 'Month 5', topics: [{ topic: 'tr', level: 3 }] },
      { label: 'Month 6', topics: [{ topic: 'hp', level: 3 }, { topic: 'tri', level: 3 }, { topic: 'bt', level: 3 }] },
      { label: 'Month 7', topics: [{ topic: 'gr', level: 2 }] },
      { label: 'Month 8', topics: [{ topic: 'gr', level: 3 }], note: 'Review the previous graph problems, then try the advanced set. Each problem counts once.' },
      { label: 'Month 9', topics: [{ topic: 'd1', level: 3 }] },
      { label: 'Month 10', topics: [{ topic: 'd2', level: 3 }] },
      { label: 'Month 11', topics: [{ topic: 'gi', level: 3 }, { topic: 'bit', level: 3 }] },
      { label: 'Month 12', topics: [], note: 'Revision, contests and mock interviews · Practice timed rounds and explain your approach aloud.' },
    ],
  },
];

export function resolvePlan(plan: TimelinePlan) {
  const ids = new Set<string>();
  const phases = plan.phases.map(phase => {
    const topics = phase.topics.map(({topic, level}) => {
      const data = timelineTopics[topic];
      const tiers = [data.core, data.extra, data.advanced];
      const problems = getProblemsByIds(tiers.slice(0, level).flat());
      problems.forEach(problem => ids.add(problem.id));
      const visualizer = topic === 'gr' && level === 3 ? 'dijkstra' : data.visualizer;
      return {topic, name: data.name, visualizer, problems};
    });
    return {...phase, topics};
  });
  return {...plan, phases, ids: [...ids]};
}
