import { getProblemsByIds } from './problems';

export interface NodeData {
  id: string;
  title: string;
  x: number;
  y: number;
  problemIds: string[];
  practiceGroups?: Record<string, string[]>;
  visualizerId?: string;
  description: string;
  prerequisites?: string[];
}

// Keep the drawer sections, completion meter and shuffle pool in sync.
function groupedPractice(practiceGroups: Record<string, string[]>) {
  return { practiceGroups, problemIds: Object.values(practiceGroups).flat() };
}

// Broad tags like “arrays” and imported course numbers are often incidental.
// Keep each exercise with the technique it teaches, in a deliberate study order.
export function graphProblems(nodes: NodeData[]) {
  return Object.fromEntries(nodes.map(node => [node.id, getProblemsByIds(node.problemIds)]));
}

export interface EdgeData {
  from: string;
  to: string;
  isDotted?: boolean;
}

// ───── Core DSA Interactive Dependency Flowchart Coordinates ─────
export const GRAPH_NODES: NodeData[] = [
  // Level 0
  {
    id: 'arrays-hashing',
    title: 'Arrays & Hashing',
    x: 442,
    y: 35,
    description: 'Traverse and sort arrays, count values in hash tables and answer range queries with prefix sums or trees.',
    prerequisites: ['Basic variables & loops', 'Arrays & indexing'],
    ...groupedPractice({
      'Array operations': [
        'p-dsa-array-traversal-1', 'p-dsa-array-insert-1', 'p-dsa-linear-search-1',
        'p-lpu-205-26-remove-duplicates-from-sorted-array', 'p-lpu-205-27-remove-element',
        'p-lpu-205-283-move-zeroes', 'p-lpu-205-189-rotate-array',
        'p-lpu-205-448-find-all-numbers-disappeared-in-an-array', 'p-dsa130-product-of-array-except-self',
        'p-topic-majority-element', 'p-topic-first-missing-positive',
      ],
      'Hash tables and frequency counts': [
        'p-dsa130-contains-duplicate', 'p-dsa-two-sum-1', 'p-topic-valid-anagram', 'p-dsa130-group-anagrams',
        'p-dsa-hash-chaining-1', 'p-lpu-205-349-intersection-of-two-arrays',
        'p-lpu-205-350-intersection-of-two-arrays-ii', 'p-lpu-205-219-contains-duplicate-ii',
        'p-lpu-205-290-word-pattern', 'p-lpu-205-205-isomorphic-strings', 'p-lpu-205-36-valid-sudoku',
        'p-lpu-205-454-4sum-ii', 'p-lpu-205-128-longest-consecutive-sequence', 'p-dsa-top-k-frequent-1',
        'p-dsa-lru-cache-1', 'p-dsa130-design-a-vending-machine', 'p-dsa130-design-twitter',
      ],
      'Prefix sums, XOR and range queries': [
        'p-pattern-range-sum-query-immutable', 'p-pattern-subarray-sum-equals-k', 'p-pattern-count-xor',
        'p-pattern-range-sum-query-2d-immutable', 'p-pattern-range-sum-query-mutable',
        'p-pattern-handling-sum-queries-after-update',
      ],
      'Sorting arrays': [
        'p-dsa-bubble-sort-1', 'p-dsa-insertion-sort-1', 'p-dsa-selection-sort-1', 'p-dsa-merge-sort-1',
        'p-dsa-quick-sort-1', 'p-pattern-sort-an-array', 'p-lpu-205-179-largest-number',
        'p-lpu-205-324-wiggle-sort-ii', 'p-pattern-maximum-gap', 'p-pattern-count-inversions-1587115620',
      ],
    }),
  },

  // Level 1
  {
    id: 'two-pointers',
    title: 'Two Pointers',
    x: 330,
    y: 125,
    description: 'Move inward from two ends, advance a read and write index, or use fast and slow pointers to detect a cycle.',
    prerequisites: ['Arrays & Hashing'],
    problemIds: [
      'p-dsa130-valid-palindrome', 'p-topic-two-sum-ii-input-array-is-sorted', 'p-lpu-205-283-move-zeroes',
      'p-lpu-205-26-remove-duplicates-from-sorted-array', 'p-lpu-205-27-remove-element',
      'p-lpu-205-977-squares-of-a-sorted-array', 'p-lpu-205-905-sort-array-by-parity',
      'p-lpu-205-922-sort-array-by-parity-ii', 'p-dsa-three-sum-1', 'p-dsa-container-water-1',
      'p-dsa-trapping-rain-water-1', 'p-dsa130-sort-colors', 'p-pattern-reverse-words-in-a-string',
      'p-pattern-string-compression', 'p-dsa-ll-middle-1', 'p-dsa-ll-cycle-1',
      'p-dsa-remove-nth-from-end-1', 'p-dsa130-palindrome-linked-list',
      'p-dsa130-intersection-of-two-linked-lists', 'p-dsa-reorder-list-1', 'p-dsa-happy-number-1',
      'p-dsa130-find-the-duplicate-number', 'p-dsa130-find-the-kth-smallest-pair-distance',
    ],
  },
  {
    id: 'stack',
    title: 'Stacks & Queues',
    x: 554,
    y: 125,
    visualizerId: 'stack-ops',
    description: 'Explore last-in, first-out stacks, first-in, first-out queues, deques and expression evaluation.',
    prerequisites: ['Arrays & Hashing'],
    ...groupedPractice({
      'Stack operations and expressions': [
        'p-dsa-stack-valid-parens-1', 'p-dsa-min-stack-1', 'p-dsa-stack-postfix-1',
        'p-lpu-205-946-validate-stack-sequences', 'p-dsa130-design-a-stack-with-increment-operation',
        'p-lpu-205-71-simplify-path', 'p-lpu-205-394-decode-string',
        'p-lpu-205-1047-remove-all-adjacent-duplicates-in-string',
        'p-lpu-205-1209-remove-all-adjacent-duplicates-in-string-ii',
        'p-lpu-205-32-longest-valid-parentheses',
      ],
      'Monotonic stacks': [
        'p-dsa-next-greater-1', 'p-topic-car-fleet', 'p-dsa-daily-temperatures-1',
        'p-pattern-online-stock-span', 'p-dsa-largest-rect-histogram-1', 'p-dsa-trapping-rain-water-1',
      ],
      'Queues and deques': [
        'p-dsa-queue-1', 'p-dsa-circular-queue-1', 'p-lpu-205-225-implement-stack-using-queues',
        'p-lpu-205-641-design-circular-deque', 'p-lpu-205-933-number-of-recent-calls',
        'p-pattern-sliding-window-maximum', 'p-lpu-205-649-dota2-senate',
        'p-lpu-205-950-reveal-cards-in-increasing-order',
      ],
    }),
  },

  // Level 2
  {
    id: 'binary-search',
    title: 'Binary Search',
    x: 170,
    y: 215,
    visualizerId: 'binary-search',
    description: 'Divide-and-conquer on sorted ranges and search-on-answer spaces.',
    prerequisites: ['Arrays & Hashing', 'Two Pointers'],
    problemIds: [
      'p-dsa-binary-search-1', 'p-lpu-205-35-search-insert-position',
      'p-dsa130-find-first-and-last-position-of-element-in-sorted-array', 'p-dsa-search-rotated-1',
      'p-dsa-find-min-rotated-1', 'p-dsa-search-2d-matrix-1', 'p-dsa130-find-peak-element',
      'p-lpu-205-278-first-bad-version', 'p-lpu-205-374-guess-number-higher-or-lower', 'p-dsa130-sqrt-x',
      'p-dsa-koko-bananas-1', 'p-dsa-time-key-value-1', 'p-dsa-lis-1',
      'p-dsa130-k-th-smallest-element-in-a-sorted-matrix', 'p-dsa130-find-the-kth-smallest-pair-distance',
      'p-dsa130-median-of-two-sorted-arrays',
    ],
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window',
    x: 370,
    y: 215,
    description: 'Maintain a fixed or variable window while scanning an array or a string.',
    prerequisites: ['Two Pointers'],
    problemIds: [
      'p-pattern-maximum-average-subarray-i', 'p-dsa-stock-buy-sell-1',
      'p-dsa-longest-substring-no-repeat-1', 'p-dsa-char-replacement-1',
      'p-lpu-205-219-contains-duplicate-ii', 'p-topic-permutation-in-string',
      'p-dsa130-find-all-anagrams-in-a-string', 'p-dsa130-minimum-window-substring',
      'p-pattern-sliding-window-maximum', 'p-lpu-205-480-sliding-window-median',
      'p-pattern-find-the-index-of-the-first-occurrence-in-a-string',
    ],
  },
  {
    id: 'linked-list',
    title: 'Linked List',
    x: 570,
    y: 215,
    visualizerId: 'singly-linked-list',
    description: 'Singly, doubly, and circular node structures with pointer rewiring.',
    prerequisites: ['Two Pointers', 'Pointers / References'],
    problemIds: [
      'p-dsa-ll-middle-1', 'p-dsa-ll-reverse-1', 'p-dsa-ll-cycle-1', 'p-dsa-ll-merge-two-1', 'p-dsa-dll-1',
      'p-dsa-cll-1', 'p-dsa130-palindrome-linked-list', 'p-dsa130-add-two-numbers',
      'p-dsa130-intersection-of-two-linked-lists', 'p-dsa-remove-nth-from-end-1', 'p-dsa-reorder-list-1',
      'p-dsa-copy-list-random-1', 'p-dsa130-flatten-a-multilevel-doubly-linked-list', 'p-dsa-lru-cache-1',
      'p-dsa-merge-k-sorted-lists-1', 'p-lpu-205-147-insertion-sort-list',
      'p-lpu-205-24-swap-nodes-in-pairs', 'p-lpu-205-25-reverse-nodes-in-k-group',
      'p-lpu-205-61-rotate-list', 'p-lpu-205-82-remove-duplicates-from-sorted-list-ii',
      'p-lpu-205-83-remove-duplicates-from-sorted-list', 'p-lpu-205-86-partition-list',
      'p-lpu-205-92-reverse-linked-list-ii', 'p-lpu-205-142-linked-list-cycle-ii',
      'p-lpu-205-203-remove-linked-list-elements', 'p-lpu-205-445-add-two-numbers-ii',
    ],
  },

  // Level 3 (Trees convergence)
  {
    id: 'trees',
    title: 'Trees',
    x: 430,
    y: 310,
    visualizerId: 'bst',
    description: 'Binary trees, BST invariants, DFS traversals, and level order BFS.',
    prerequisites: ['Binary Search', 'Sliding Window', 'Linked List'],
    ...groupedPractice({
      'Traversals and tree structure': [
        'p-dsa-tree-traversal-1', 'p-lpu-205-144-binary-tree-preorder-traversal',
        'p-lpu-205-145-binary-tree-postorder-traversal', 'p-dsa-tree-level-order-1', 'p-dsa-tree-max-depth-1',
        'p-dsa-same-tree-1', 'p-lpu-205-101-symmetric-tree', 'p-dsa-invert-tree-1', 'p-dsa-subtree-of-tree-1',
        'p-topic-count-good-nodes-in-binary-tree', 'p-dsa-diameter-tree-1', 'p-dsa-balanced-tree-1',
        'p-dsa130-construct-binary-tree-from-preorder-and-inorder-traversal',
        'p-dsa130-binary-tree-zigzag-level-order-traversal', 'p-dsa130-binary-tree-right-side-view',
        'p-dsa130-serialize-and-deserialize-binary-tree',
      ],
      'Dynamic programming on trees': [
        'p-pattern-binary-tree-maximum-path-sum', 'p-pattern-house-robber-iii',
      ],
      'Binary search trees and balancing': [
        'p-lpu-205-108-convert-sorted-array-to-binary-search-tree', 'p-lpu-bst-search-1',
        'p-dsa-bst-insert-1', 'p-lpu-bst-delete-1', 'p-dsa-bst-validate-1', 'p-dsa-lca-bst-1',
        'p-dsa-kth-smallest-bst-1', 'p-lpu-205-1008-construct-binary-search-tree-from-preorder-traversal',
        'p-lpu-205-669-trim-a-binary-search-tree', 'p-dsa-avl-tree-1',
      ],
      'Order statistics with a Fenwick tree': [
        'p-dsa130-count-of-smaller-numbers-after-self',
      ],
    }),
  },

  // Level 4
  {
    id: 'tries',
    title: 'Tries',
    x: 190,
    y: 405,
    description: 'Prefix trees for efficient dictionary retrieval and autocomplete.',
    prerequisites: ['Trees'],
    problemIds: [
      'p-dsa-implement-trie-1', 'p-dsa130-longest-common-prefix', 'p-dsa-word-dictionary-trie-1',
      'p-dsa-word-search-ii-trie-1', 'p-pattern-maximum-xor-of-two-numbers-in-an-array',
      'p-dsa130-design-in-memory-file-system',
    ],
  },
  {
    id: 'heap-priority-queue',
    title: 'Heap / Priority Queue',
    x: 355,
    y: 485,
    visualizerId: 'heap-sort',
    description: 'Build min-heaps and max-heaps, track top values and use priority queues to schedule work.',
    prerequisites: ['Trees'],
    ...groupedPractice({
      'Heap operations and top K': [
        'p-dsa-heapify-1', 'p-dsa-heap-sort-1', 'p-dsa-heap-kth-1',
        'p-lpu-205-703-kth-largest-element-in-a-stream', 'p-dsa130-last-stone-weight',
        'p-dsa-top-k-frequent-1', 'p-lpu-205-692-top-k-frequent-words', 'p-dsa-k-closest-points-1',
        'p-lpu-205-373-find-k-pairs-with-smallest-sums', 'p-dsa130-k-th-smallest-element-in-a-sorted-matrix',
      ],
      'Running medians and merging sorted data': [
        'p-dsa-median-data-stream-1', 'p-lpu-205-480-sliding-window-median', 'p-dsa-merge-k-sorted-lists-1',
        'p-dsa130-merge-k-sorted-arrays', 'p-dsa130-ugly-number-ii', 'p-dsa130-design-twitter',
      ],
      'Priority queues for scheduling and greedy choices': [
        'p-dsa130-reorganize-string', 'p-dsa-task-scheduler-1', 'p-dsa130-minimum-cost-to-connect-sticks',
        'p-dsa-meeting-rooms-ii-1', 'p-dsa130-meeting-rooms-ii', 'p-dsa130-the-skyline-problem',
        'p-lpu-205-857-minimum-cost-to-hire-k-workers', 'p-pattern-course-schedule-iii', 'p-pattern-ipo',
        'p-pattern-huffman-encoding3345',
      ],
    }),
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    x: 575,
    y: 405,
    visualizerId: 'n-queens',
    description: 'Trace recursive calls and undo choices to explore permutations, combinations and paths.',
    prerequisites: ['Trees', 'Recursion'],
    ...groupedPractice({
      'Recursion warm-up': [
        'p-lpu-hanoi-1',
      ],
      'Subsets, permutations and combinations': [
        'p-dsa-subsets-1', 'p-dsa130-subsets-ii', 'p-dsa-permutations-1', 'p-dsa-combination-sum-1',
        'p-dsa130-combination-sum-ii', 'p-dsa130-letter-combinations-of-a-phone-number',
        'p-dsa-generate-parentheses-1', 'p-dsa130-generalized-abbreviation', 'p-dsa-target-sum-1',
      ],
      'Search, partitioning and paths': [
        'p-dsa-word-search-1', 'p-dsa-palindrome-partitioning-1', 'p-dsa-n-queens-1',
        'p-dsa-word-search-ii-trie-1', 'p-dsa-word-dictionary-trie-1',
        'p-dsa130-all-paths-from-source-to-target',
      ],
    }),
  },

  // Level 5
  {
    id: 'intervals',
    title: 'Intervals',
    x: 90,
    y: 580,
    description: 'Merging, inserting, and detecting overlapping time intervals.',
    prerequisites: ['Heap / Priority Queue', 'Sorting'],
    problemIds: [
      'p-dsa-merge-intervals-1', 'p-dsa-insert-interval-1', 'p-dsa-non-overlapping-intervals-1',
      'p-dsa-meeting-rooms-ii-1', 'p-dsa130-meeting-rooms-ii',
      'p-dsa130-minimum-number-of-arrows-to-burst-balloons', 'p-dsa130-my-calendar-i',
      'p-dsa130-the-skyline-problem', 'p-topic-minimum-interval-to-include-each-query',
    ],
  },
  {
    id: 'greedy',
    title: 'Greedy',
    x: 265,
    y: 585,
    description: 'Making locally optimal choices to achieve global optimization.',
    prerequisites: ['Heap / Priority Queue'],
    problemIds: [
      'p-dsa-stock-buy-sell-1', 'p-dsa-container-water-1', 'p-dsa-jump-game-1', 'p-dsa-jump-game-ii-1',
      'p-dsa-gas-station-1', 'p-dsa-partition-labels-1', 'p-dsa-non-overlapping-intervals-1',
      'p-dsa-meeting-rooms-ii-1', 'p-dsa130-minimum-number-of-arrows-to-burst-balloons',
      'p-dsa130-two-city-scheduling', 'p-dsa130-minimum-deletions-to-make-array-beautiful',
      'p-dsa130-wiggle-subsequence', 'p-dsa130-candy', 'p-dsa130-reorganize-string',
      'p-dsa-task-scheduler-1', 'p-dsa130-minimum-cost-to-connect-sticks',
      'p-lpu-205-857-minimum-cost-to-hire-k-workers', 'p-pattern-course-schedule-iii', 'p-pattern-ipo',
      'p-pattern-huffman-encoding3345', 'p-dsa-mst-prim-1', 'p-topic-hand-of-straights',
    ],
  },
  {
    id: 'advanced-graphs',
    title: 'Advanced Graphs',
    x: 440,
    y: 585,
    visualizerId: 'dijkstra',
    description: 'Connect components, find shortest paths and build a route that uses every edge exactly once.',
    prerequisites: ['Heap / Priority Queue', 'Graphs'],
    ...groupedPractice({
      'Shortest paths and weighted graphs': [
        'p-dsa-dijkstra-1', 'p-dsa-bellman-ford-1', 'p-dsa-floyd-warshall-1', 'p-dsa-network-delay-time-1',
        'p-dsa130-cheapest-flights-within-k-stops', 'p-lpu-205-1514-path-with-maximum-probability',
        'p-lpu-205-778-swim-in-rising-water', 'p-lpu-205-2290-minimum-obstacle-removal-to-reach-the-corner',
        'p-lpu-205-1976-number-of-ways-to-arrive-at-destination',
        'p-lpu-205-2045-second-minimum-time-to-reach-destination',
        'p-lpu-205-1334-find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
        'p-pattern-shortest-path-visiting-all-nodes',
      ],
      'Union-find and minimum spanning trees': [
        'p-dsa-mst-kruskal-1', 'p-dsa130-minimum-spanning-tree-mst',
        'p-dsa130-number-of-connected-components-in-an-undirected-graph', 'p-dsa130-redundant-connection',
        'p-lpu-205-721-accounts-merge',
      ],
      'Eulerian paths': [
        'p-topic-reconstruct-itinerary',
      ],
    }),
  },
  {
    id: 'graphs',
    title: 'Graphs',
    x: 580,
    y: 495,
    visualizerId: 'bfs',
    description: 'Explore adjacency lists, BFS and DFS, then apply them to cycles, grids and topological order.',
    prerequisites: ['Backtracking', 'Trees'],
    problemIds: [
      'p-dsa-bfs-1', 'p-dsa-dfs-1', 'p-dsa-cycle-graph-1', 'p-dsa130-find-the-town-judge',
      'p-dsa-clone-graph-1', 'p-dsa-num-islands-1', 'p-topic-max-area-of-island',
      'p-dsa130-rotting-oranges', 'p-dsa130-surrounded-regions', 'p-dsa-pacific-atlantic-1',
      'p-dsa-course-schedule-1', 'p-dsa-course-schedule-ii-1', 'p-dsa-word-ladder-1',
      'p-dsa130-number-of-connected-components-in-an-undirected-graph',
      'p-dsa130-all-paths-from-source-to-target', 'p-dsa130-is-graph-bipartite',
      'p-dsa130-redundant-connection', 'p-lpu-205-841-keys-and-rooms', 'p-lpu-205-547-number-of-provinces',
      'p-lpu-205-399-evaluate-division', 'p-lpu-205-721-accounts-merge',
      'p-lpu-205-433-minimum-genetic-mutation', 'p-lpu-205-909-snakes-and-ladders',
      'p-topic-reconstruct-itinerary',
    ],
  },
  {
    id: '1d-dp',
    title: '1-D Dynamic Programming',
    x: 760,
    y: 495,
    visualizerId: 'fibonacci-dp',
    description: 'Build a solution one state at a time for sequences, counts and optimization problems.',
    prerequisites: ['Backtracking', 'Recursion'],
    problemIds: [
      'p-lpu-205-509-fibonacci-number', 'p-dsa-climbing-stairs-1', 'p-topic-min-cost-climbing-stairs',
      'p-dsa-kadane-1', 'p-dsa-house-robber-1', 'p-dsa-house-robber-ii-1', 'p-dsa-coin-change-1',
      'p-dsa-counting-bits-1', 'p-dsa130-decode-ways', 'p-dsa-lis-1', 'p-dsa-word-break-1',
      'p-dsa130-wiggle-subsequence', 'p-dsa130-ugly-number-ii', 'p-dsa130-perfect-squares',
      'p-pattern-maximum-product-subarray', 'p-pattern-partition-array-for-maximum-sum',
      'p-topic-partition-equal-subset-sum', 'p-topic-palindromic-substrings', 'p-topic-combination-sum-iv',
    ],
  },

  // Level 6
  {
    id: '2d-dp',
    title: '2-D Dynamic Programming',
    x: 615,
    y: 610,
    visualizerId: 'lcs',
    description: 'Track pairs of states for grids, string matching, intervals and knapsack problems.',
    prerequisites: ['1-D Dynamic Programming', 'Graphs'],
    problemIds: [
      'p-dsa-unique-paths-1', 'p-dsa-lcs-1', 'p-dsa-edit-distance-1', 'p-dsa-target-sum-1',
      'p-dsa-stock-cooldown-1', 'p-dsa130-longest-palindromic-substring',
      'p-dsa130-longest-increasing-path-in-a-matrix', 'p-pattern-burst-balloons',
      'p-pattern-numbers-at-most-n-given-digit-set', 'p-dsa-floyd-warshall-1', 'p-topic-coin-change-ii',
      'p-topic-distinct-subsequences', 'p-topic-regular-expression-matching',
    ],
  },
  {
    id: 'bit-manipulation',
    title: 'Bit Manipulation',
    x: 795,
    y: 610,
    description: 'Bitwise AND, OR, XOR, shifts, two\'s complement, and mask tracking.',
    prerequisites: ['1-D Dynamic Programming', 'Binary math'],
    problemIds: [
      'p-dsa-single-number-1', 'p-topic-missing-number', 'p-dsa-number-of-1-bits-1', 'p-dsa-reverse-bits-1',
      'p-dsa-counting-bits-1', 'p-dsa130-power-of-two', 'p-dsa130-sum-of-two-integers',
      'p-dsa130-single-number-ii', 'p-dsa-subsets-bitmask-1', 'p-dsa130-maximum-product-of-word-lengths',
      'p-pattern-xor-queries-of-a-subarray', 'p-pattern-count-xor',
      'p-pattern-maximum-xor-of-two-numbers-in-an-array',
      'p-pattern-shortest-path-visiting-all-nodes',
    ],
  },

  // Level 7 (Bottom)
  {
    id: 'math-geometry',
    title: 'Math & Geometry',
    x: 705,
    y: 705,
    description: 'Practice integer arithmetic, counting, matrix transformations, distances and rectangle overlaps.',
    prerequisites: ['2-D Dynamic Programming', 'Bit Manipulation'],
    problemIds: [
      'p-dsa-happy-number-1', 'p-dsa-powx-n-1', 'p-dsa130-factorial-trailing-zeroes', 'p-dsa130-sqrt-x',
      'p-dsa130-ugly-number-ii', 'p-dsa130-perfect-squares', 'p-dsa-unique-paths-1', 'p-dsa-rotate-image-1',
      'p-dsa-spiral-matrix-1', 'p-dsa-set-matrix-zeroes-1', 'p-pattern-range-sum-query-2d-immutable',
      'p-dsa130-rectangle-overlap', 'p-dsa-k-closest-points-1',
    ],
  },
];

export const GRAPH_EDGES: EdgeData[] = [
  // Arrays & Hashing -> Two Pointers & Stack
  { from: 'arrays-hashing', to: 'two-pointers', isDotted: true },
  { from: 'arrays-hashing', to: 'stack', isDotted: false },

  // Two Pointers -> Binary Search, Sliding Window, Linked List
  { from: 'two-pointers', to: 'binary-search', isDotted: false },
  { from: 'two-pointers', to: 'sliding-window', isDotted: false },
  { from: 'two-pointers', to: 'linked-list', isDotted: true },

  // Convergence into Trees
  { from: 'binary-search', to: 'trees', isDotted: false },
  { from: 'sliding-window', to: 'trees', isDotted: false },
  { from: 'linked-list', to: 'trees', isDotted: false },

  // Trees -> Tries, Heap, Backtracking
  { from: 'trees', to: 'tries', isDotted: false },
  { from: 'trees', to: 'heap-priority-queue', isDotted: false },
  { from: 'trees', to: 'backtracking', isDotted: false },

  // Heap -> Intervals, Greedy, Advanced Graphs
  { from: 'heap-priority-queue', to: 'intervals', isDotted: false },
  { from: 'heap-priority-queue', to: 'greedy', isDotted: false },
  { from: 'heap-priority-queue', to: 'advanced-graphs', isDotted: false },

  // Backtracking -> Graphs, 1-D DP
  { from: 'backtracking', to: 'graphs', isDotted: false },
  { from: 'backtracking', to: '1d-dp', isDotted: false },

  // Graphs -> Advanced Graphs, 2-D DP
  { from: 'graphs', to: 'advanced-graphs', isDotted: false },
  { from: 'graphs', to: '2d-dp', isDotted: false },

  // 1-D DP -> 2-D DP, Bit Manipulation
  { from: '1d-dp', to: '2d-dp', isDotted: false },
  { from: '1d-dp', to: 'bit-manipulation', isDotted: false },

  // Convergence into Math & Geometry
  { from: '2d-dp', to: 'math-geometry', isDotted: false },
  { from: 'bit-manipulation', to: 'math-geometry', isDotted: false },
];

export interface LpuNodeData extends NodeData {
  unitNumber: number;
  unitCode: string;
  category: 'foundation' | 'core' | 'advanced';
  prerequisites: string[];
}

export interface LpuEdgeData {
  from: string;
  to: string;
  label?: string;
  isDotted?: boolean;
}

// ───── CSE205 Data Structures & Algorithms Academic DAG ─────
export const CSE205_NODES: LpuNodeData[] = [
  // Level 0: Foundations
  {
    id: 'cse205-arrays',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'Arrays & Big-O Foundations',
    category: 'foundation',
    x: 440,
    y: 40,
    prerequisites: ['Basic C++ programming', 'Loop constructs & memory addresses'],
    description: 'Contiguous 1D/2D memory addressing, element shifting, Big-O asymptotic analysis.',
    problemIds: [
      'p-lpu-array-traversal-1', 'p-lpu-array-insert-1', 'p-lpu-205-26-remove-duplicates-from-sorted-array',
      'p-lpu-205-27-remove-element', 'p-lpu-205-189-rotate-array', 'p-lpu-205-283-move-zeroes',
      'p-lpu-kadane-1', 'p-lpu-rotate-image-1', 'p-lpu-205-121-best-time-to-buy-and-sell-stock',
      'p-lpu-205-238-product-of-array-except-self',
      'p-lpu-205-448-find-all-numbers-disappeared-in-an-array', 'p-lpu-205-349-intersection-of-two-arrays',
      'p-lpu-205-350-intersection-of-two-arrays-ii', 'p-lpu-205-977-squares-of-a-sorted-array',
      'p-lpu-205-905-sort-array-by-parity', 'p-lpu-205-922-sort-array-by-parity-ii',
    ],
  },

  // Level 1: Searching & Basic Sorting
  {
    id: 'cse205-searching',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'Linear & Binary Search',
    category: 'foundation',
    x: 250,
    y: 140,
    prerequisites: ['Arrays & Big-O Foundations'],
    description: 'Sequential comparison vs logarithmic interval halving on ordered ranges.',
    visualizerId: 'binary-search',
    problemIds: [
      'p-lpu-linear-search-1', 'p-lpu-binary-search-1', 'p-lpu-205-35-search-insert-position',
      'p-lpu-205-69-sqrt-x', 'p-lpu-205-278-first-bad-version',
      'p-lpu-205-374-guess-number-higher-or-lower',
    ],
  },
  {
    id: 'cse205-sorting',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'Bubble, Insert & Select Sort',
    category: 'foundation',
    x: 630,
    y: 140,
    prerequisites: ['Arrays & Big-O Foundations'],
    description: 'Quadratic sorting paradigms, bubble passes, insertion shifts, and selection minima.',
    visualizerId: 'bubble-sort',
    problemIds: [
      'p-lpu-bubble-sort-1', 'p-lpu-insertion-sort-1', 'p-lpu-selection-sort-1',
      'p-lpu-205-147-insertion-sort-list',
    ],
  },

  // Level 2: Linked Lists & Stacks/Queues
  {
    id: 'cse205-linked-lists',
    unitNumber: 2,
    unitCode: 'Unit 2',
    title: 'Singly & Doubly Linked Lists',
    category: 'core',
    x: 250,
    y: 240,
    prerequisites: ['Arrays & Big-O Foundations', 'Pointers and dynamic memory (new/delete)'],
    description: 'Traverse, insert and delete nodes in singly linked, doubly linked and circular lists.',
    visualizerId: 'singly-linked-list',
    problemIds: [
      'p-lpu-ll-middle-1', 'p-lpu-ll-reverse-1', 'p-lpu-dll-1', 'p-lpu-ll-cycle-1', 'p-lpu-cll-1',
      'p-lpu-205-21-merge-two-sorted-lists', 'p-lpu-205-2-add-two-numbers',
      'p-lpu-205-19-remove-nth-node-from-end-of-list', 'p-lpu-205-24-swap-nodes-in-pairs',
      'p-lpu-205-25-reverse-nodes-in-k-group', 'p-lpu-205-61-rotate-list',
      'p-lpu-205-82-remove-duplicates-from-sorted-list-ii',
      'p-lpu-205-83-remove-duplicates-from-sorted-list', 'p-lpu-205-86-partition-list',
      'p-lpu-205-92-reverse-linked-list-ii', 'p-lpu-205-138-copy-list-with-random-pointer',
      'p-lpu-205-142-linked-list-cycle-ii', 'p-lpu-205-160-intersection-of-two-linked-lists',
      'p-lpu-205-203-remove-linked-list-elements', 'p-lpu-205-234-palindrome-linked-list',
      'p-lpu-205-445-add-two-numbers-ii',
    ],
  },
  {
    id: 'cse205-stacks-queues',
    unitNumber: 3,
    unitCode: 'Unit 3',
    title: 'Stacks & Circular Queues',
    category: 'core',
    x: 440,
    y: 340,
    prerequisites: ['Singly & Doubly Linked Lists', 'Arrays & Big-O Foundations'],
    description: 'Evaluate postfix expressions, validate stack operations and implement linear and circular queues.',
    visualizerId: 'stack-ops',
    ...groupedPractice({
      'Stacks and expressions': [
        'p-lpu-stack-valid-parens-1', 'p-lpu-min-stack-1', 'p-lpu-stack-postfix-1',
        'p-lpu-205-71-simplify-path', 'p-lpu-205-32-longest-valid-parentheses', 'p-lpu-205-394-decode-string',
        'p-lpu-205-946-validate-stack-sequences', 'p-lpu-205-1047-remove-all-adjacent-duplicates-in-string',
        'p-lpu-205-1209-remove-all-adjacent-duplicates-in-string-ii',
      ],
      'Queues and deques': [
        'p-lpu-queue-1', 'p-lpu-circular-queue-1', 'p-lpu-205-232-implement-queue-using-stacks',
        'p-lpu-205-225-implement-stack-using-queues', 'p-lpu-205-641-design-circular-deque',
        'p-lpu-205-933-number-of-recent-calls', 'p-lpu-205-649-dota2-senate',
        'p-lpu-205-950-reveal-cards-in-increasing-order',
      ],
    }),
  },

  // Level 3: Advanced Sorting & Trees
  {
    id: 'cse205-adv-sorting',
    unitNumber: 4,
    unitCode: 'Unit 4',
    title: 'Quick, Merge & Custom Sorts',
    category: 'core',
    x: 710,
    y: 240,
    prerequisites: ['Bubble, Insert & Select Sort', 'Divide and conquer recursion'],
    description: 'Partition, merge or compare values using custom ordering rules.',
    visualizerId: 'merge-sort',
    problemIds: [
      'p-lpu-merge-sort-1', 'p-lpu-quick-sort-1', 'p-lpu-205-179-largest-number',
      'p-lpu-205-324-wiggle-sort-ii',
    ],
  },
  {
    id: 'cse205-trees',
    unitNumber: 4,
    unitCode: 'Unit 4',
    title: 'Recursion, Trees & BSTs',
    category: 'core',
    x: 440,
    y: 440,
    prerequisites: ['Stacks & Circular Queues', 'Divide and conquer recursion'],
    description: 'Start with recursive calls, then use tree traversals to search, insert and delete nodes in a BST.',
    visualizerId: 'bst',
    ...groupedPractice({
      'Recursion and backtracking': [
        'p-lpu-205-509-fibonacci-number', 'p-lpu-hanoi-1', 'p-lpu-205-22-generate-parentheses',
        'p-lpu-205-17-letter-combinations-of-a-phone-number', 'p-lpu-205-39-combination-sum',
      ],
      'Binary trees and traversals': [
        'p-lpu-tree-traversal-1', 'p-lpu-205-144-binary-tree-preorder-traversal',
        'p-lpu-205-145-binary-tree-postorder-traversal', 'p-lpu-tree-level-order-1',
        'p-lpu-205-100-same-tree', 'p-lpu-205-101-symmetric-tree',
        'p-lpu-205-104-maximum-depth-of-binary-tree', 'p-lpu-205-110-balanced-binary-tree',
        'p-lpu-205-226-invert-binary-tree',
      ],
      'Binary search trees': [
        'p-lpu-205-108-convert-sorted-array-to-binary-search-tree', 'p-lpu-bst-search-1',
        'p-lpu-bst-insert-1', 'p-lpu-bst-delete-1', 'p-lpu-bst-validate-1', 'p-lpu-lca-bst-1',
        'p-lpu-205-1008-construct-binary-search-tree-from-preorder-traversal',
        'p-lpu-205-669-trim-a-binary-search-tree',
      ],
    }),
  },
  {
    id: 'cse205-avl',
    unitNumber: 5,
    unitCode: 'Unit 5',
    title: 'AVL Balanced Trees',
    category: 'advanced',
    x: 220,
    y: 540,
    prerequisites: ['Recursion, Trees & BSTs'],
    description: 'Self-balancing binary search trees using LL, RR, LR, and RL rotation balance factors.',
    visualizerId: 'avl-tree',
    problemIds: [
      'p-lpu-205-110-balanced-binary-tree', 'p-lpu-avl-tree-1',
    ],
  },
  {
    id: 'cse205-heaps',
    unitNumber: 5,
    unitCode: 'Unit 5',
    title: 'Binary Heaps & Priority Queues',
    category: 'advanced',
    x: 660,
    y: 540,
    prerequisites: ['Recursion, Trees & BSTs', 'Arrays & Big-O Foundations'],
    description: 'Complete binary tree layout in flat arrays, sift-up/sift-down heapify, HeapSort.',
    visualizerId: 'heap-sort',
    problemIds: [
      'p-lpu-heap-kth-1', 'p-lpu-heap-sort-1', 'p-lpu-205-1046-last-stone-weight',
      'p-lpu-205-703-kth-largest-element-in-a-stream', 'p-lpu-205-295-find-median-from-data-stream',
      'p-lpu-205-373-find-k-pairs-with-smallest-sums', 'p-lpu-205-692-top-k-frequent-words',
      'p-lpu-205-857-minimum-cost-to-hire-k-workers', 'p-lpu-205-767-reorganize-string',
      'p-lpu-205-621-task-scheduler', 'p-lpu-205-480-sliding-window-median',
    ],
  },

  // Level 5: Graphs & Hashing
  {
    id: 'cse205-graphs',
    unitNumber: 6,
    unitCode: 'Unit 6',
    title: 'Graph Traversals (BFS & DFS)',
    category: 'advanced',
    x: 330,
    y: 650,
    prerequisites: ['Stacks & Circular Queues', 'Recursion, Trees & BSTs'],
    description: 'Adjacency list representations, queue-driven BFS, recursive stack DFS, cycle detection.',
    visualizerId: 'bfs',
    problemIds: [
      'p-lpu-bfs-1', 'p-lpu-dfs-1', 'p-dsa-cycle-graph-1', 'p-lpu-205-841-keys-and-rooms',
      'p-lpu-205-547-number-of-provinces', 'p-lpu-205-130-surrounded-regions',
      'p-lpu-205-417-pacific-atlantic-water-flow', 'p-lpu-205-399-evaluate-division',
      'p-lpu-205-721-accounts-merge', 'p-lpu-205-127-word-ladder', 'p-lpu-205-433-minimum-genetic-mutation',
      'p-lpu-205-909-snakes-and-ladders', 'p-lpu-205-785-is-graph-bipartite',
    ],
  },
  {
    id: 'cse205-spanning-trees',
    unitNumber: 6,
    unitCode: 'Unit 6',
    title: 'MST & Shortest Paths',
    category: 'advanced',
    x: 550,
    y: 650,
    prerequisites: ['Graph Traversals (BFS & DFS)', 'Binary Heaps & Priority Queues'],
    description: 'Build a minimum spanning tree. Find shortest paths with Dijkstra, Bellman-Ford and Floyd-Warshall.',
    visualizerId: 'prim',
    problemIds: [
      'p-lpu-mst-kruskal-1', 'p-lpu-dijkstra-1', 'p-dsa-bellman-ford-1', 'p-dsa-floyd-warshall-1',
      'p-lpu-205-1514-path-with-maximum-probability', 'p-lpu-205-778-swim-in-rising-water',
      'p-lpu-205-2290-minimum-obstacle-removal-to-reach-the-corner',
      'p-lpu-205-1976-number-of-ways-to-arrive-at-destination',
      'p-lpu-205-2045-second-minimum-time-to-reach-destination',
      'p-lpu-205-1334-find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
    ],
  },
  {
    id: 'cse205-hashing',
    unitNumber: 5,
    unitCode: 'Unit 5',
    title: 'Hashing & Collision Resolution',
    category: 'core',
    x: 440,
    y: 750,
    prerequisites: ['Arrays & Big-O Foundations', 'Singly & Doubly Linked Lists'],
    description: 'Compare separate chaining with linear and quadratic probing, then apply hash tables to lookups and counting.',
    ...groupedPractice({
      'Collision resolution': [
        'p-lpu-hash-chaining-1', 'p-lpu-hash-probing-1', 'p-lpu-hash-quadratic-1',
      ],
      'Hash maps and sets': [
        'p-lpu-205-217-contains-duplicate', 'p-lpu-205-219-contains-duplicate-ii',
        'p-lpu-205-290-word-pattern', 'p-lpu-205-205-isomorphic-strings', 'p-lpu-205-202-happy-number',
        'p-lpu-205-36-valid-sudoku', 'p-lpu-205-454-4sum-ii', 'p-lpu-205-128-longest-consecutive-sequence',
      ],
    }),
  },
];

export const CSE205_EDGES: LpuEdgeData[] = [
  { from: 'cse205-arrays', to: 'cse205-searching' },
  { from: 'cse205-arrays', to: 'cse205-sorting' },

  { from: 'cse205-searching', to: 'cse205-linked-lists' },
  { from: 'cse205-sorting', to: 'cse205-adv-sorting' },

  { from: 'cse205-linked-lists', to: 'cse205-stacks-queues' },
  { from: 'cse205-adv-sorting', to: 'cse205-stacks-queues', isDotted: true },

  { from: 'cse205-stacks-queues', to: 'cse205-trees' },

  { from: 'cse205-trees', to: 'cse205-avl' },
  { from: 'cse205-trees', to: 'cse205-heaps' },

  { from: 'cse205-avl', to: 'cse205-graphs' },
  { from: 'cse205-heaps', to: 'cse205-spanning-trees' },
  { from: 'cse205-trees', to: 'cse205-graphs' },

  { from: 'cse205-graphs', to: 'cse205-spanning-trees' },
  { from: 'cse205-spanning-trees', to: 'cse205-hashing' },
  { from: 'cse205-linked-lists', to: 'cse205-hashing', isDotted: true },
];

// ───── CSE202 C++ Object Oriented Programming Academic DAG ─────
export const CSE202_NODES: LpuNodeData[] = [
  // Fundamentals and functions
  {
    id: 'cse202-basics',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'C++ Syntax, I/O & Functions',
    category: 'foundation',
    x: 440,
    y: 40,
    prerequisites: ['Introductory computer science concepts', 'Basic computational logic'],
    description: 'Use C++ streams, pass function arguments by value or reference, and practice control flow and recursion.',
    ...groupedPractice({
      'Input, output and formatting': [
        'p-cpp-io-1', 'p-cpp-stringstream-1', 'p-lpu-202-6-all-the-manipulators',
      ],
      'Functions, parameters and recursion': [
        'p-lpu-202-1-functions-in-c-max-of-four', 'p-lpu-202-105-c-functions-and-scope-codechef',
        'p-cpp-references-1', 'p-cpp-call-by-reference-1', 'p-cpp-recursion-1',
        'p-lpu-202-16-fibonacci-numbers-via-recursion', 'p-lpu-202-7-neon-numbers',
      ],
      'Expressions and control flow': [
        'p-lpu-202-2-watermelon-problem', 'p-lpu-202-3-theatre-square',
        'p-lpu-202-17-final-value-after-operations', 'p-lpu-202-48-bit', 'p-lpu-202-53-elephant',
        'p-lpu-202-54-bear-and-big-brother',
      ],
    }),
  },
  {
    id: 'cse202-pointers',
    unitNumber: 2,
    unitCode: 'Unit 2',
    title: 'Pointers, Arrays & Strings',
    category: 'foundation',
    x: 280,
    y: 140,
    prerequisites: ['C++ Syntax, I/O & Functions'],
    description: 'Use pointers to navigate arrays and linked lists, process strings and manage dynamic memory.',
    ...groupedPractice({
      'Pointers and dynamic memory': [
        'p-cpp-pointers-1', 'p-lpu-202-99-pointer-manipulation-in-c', 'p-cpp-dynamic-arr-1',
        'p-cpp-matrix-dynamic-2d-1', 'p-cpp-unique-ptr-1', 'p-cpp-this-pointer-1',
      ],
      'Arrays and matrices': [
        'p-lpu-202-10-remove-elements', 'p-lpu-202-11-single-number', 'p-lpu-202-12-move-zeroes',
        'p-lpu-202-13-remove-duplicates-from-sorted-array', 'p-lpu-202-18-rotate-the-array',
        'p-lpu-202-19-richest-customer-wealth', 'p-lpu-202-20-merge-sorted-arrays',
        'p-lpu-202-23-sort-array-by-parity', 'p-lpu-202-33-next-round', 'p-lpu-202-34-beautiful-matrix',
        'p-lpu-202-35-gfg-4-link-in-the-end', 'p-lpu-202-36-gfg-5-link-in-the-end',
        'p-lpu-202-37-gfg-6-link-in-the-end', 'p-lpu-202-38-gfg-7-link-in-the-end',
        'p-lpu-202-39-gfg-8-link-in-the-end', 'p-lpu-202-40-transpose-of-a-matrix',
        'p-lpu-202-41-running-sum-of-1-d-array', 'p-lpu-202-43-merge-intervals',
        'p-lpu-202-45-concatenation-of-array', 'p-lpu-202-77-matrixdiagonal-sum',
      ],
      'String processing': [
        'p-cpp-strings-1', 'p-cpp-string-pointers-reverse-1', 'p-lpu-202-14-validpalindrome',
        'p-lpu-202-15-reverse-a-string', 'p-lpu-202-4-chatroom-problem', 'p-lpu-202-32-way-too-long-strings',
        'p-lpu-202-42-longest-common-prefix', 'p-lpu-202-44-maximum-value-of-string-in-an-array',
        'p-lpu-202-46-word', 'p-lpu-202-49-whose-sentence-is-it', 'p-lpu-202-50-string-task',
        'p-lpu-202-51-two-strings', 'p-lpu-202-52-caps-lock', 'p-lpu-202-55-anton-and-danik',
        'p-lpu-202-57-to-lowercase',
      ],
      'Pointers in linked lists': [
        'p-lpu-202-21-merge-two-sorted-linked-lists', 'p-lpu-202-22-swap-nodes-in-pairs',
        'p-lpu-202-24-reverse-a-linked-list', 'p-lpu-202-25-linked-list-cycle',
        'p-lpu-202-26-middle-of-the-linked-list', 'p-lpu-202-27-intersection-of-two-linked-lists',
        'p-lpu-202-28-reverse-a-linkedlistii', 'p-lpu-202-29-design-a-linked-list',
        'p-lpu-202-30-reverse-nodes-in-k-groups', 'p-lpu-202-31-delete-node-in-a-linked-list',
        'p-lpu-202-79-remove-linked-list-elements',
      ],
    }),
  },
  {
    id: 'cse202-overloading',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'Function Overloading & Inline',
    category: 'foundation',
    x: 600,
    y: 140,
    prerequisites: ['C++ Syntax, I/O & Functions'],
    description: 'Compile-time function resolution, default arguments, inline performance trade-offs.',
    problemIds: [
      'p-cpp-func-overload-1', 'p-cpp-default-arguments-1', 'p-cpp-inline-1',
    ],
  },

  // Classes and object lifetimes
  {
    id: 'cse202-classes',
    unitNumber: 1,
    unitCode: 'Unit 1',
    title: 'Classes, Objects & Encapsulation',
    category: 'core',
    x: 440,
    y: 240,
    prerequisites: ['Pointers, Arrays & Strings', 'Function Overloading & Inline'],
    description: 'Access specifiers (public/private/protected), this pointer, member function definition.',
    problemIds: [
      'p-cpp-classes-1', 'p-cpp-encapsulation-1', 'p-cpp-structs-1', 'p-cpp-static-1',
      'p-cpp-static-counter-1', 'p-cpp-const-member-functions-1', 'p-cpp-this-pointer-1',
      'p-lpu-202-106-c-classes-and-encapsulation-codechef', 'p-lpu-202-5-swap-the-objects-problem',
      'p-lpu-202-8-calculator-method-chaining', 'p-lpu-202-56-design-parking-system',
      'p-lpu-202-58-structure-sorting-in-c', 'p-lpu-202-71-access-modifiers-in-c',
    ],
  },
  {
    id: 'cse202-constructors',
    unitNumber: 3,
    unitCode: 'Unit 3',
    title: 'Constructors, Destructors & Copy',
    category: 'core',
    x: 260,
    y: 340,
    prerequisites: ['Classes, Objects & Encapsulation'],
    description: 'Default, parameterized, copy constructor, deep vs shallow copy, and destructor lifecycles.',
    problemIds: [
      'p-cpp-constructor-overload-1', 'p-cpp-constructors-1', 'p-cpp-copy-constructor-deep-1',
      'p-cpp-destructors-1', 'p-cpp-unique-ptr-1', 'p-lpu-202-59-constructors-in-c',
      'p-lpu-202-60-destructors-in-c', 'p-lpu-202-61-copy-constructor-in-c',
      'p-lpu-202-62-constructor-vs-destructor-in-c',
      'p-lpu-202-66-box-it-operator-overloading-copy-constructors', 'p-lpu-202-56-design-parking-system',
    ],
  },
  {
    id: 'cse202-operator-overload',
    unitNumber: 4,
    unitCode: 'Unit 4',
    title: 'Operator Overloading & Friends',
    category: 'core',
    x: 620,
    y: 340,
    prerequisites: ['Classes, Objects & Encapsulation'],
    description: 'Define operators, write friend functions and convert between class and built-in types.',
    problemIds: [
      'p-cpp-operator-overload-1', 'p-lpu-202-65-matrix-operator-overloading-in-c', 'p-cpp-friend-1',
      'p-cpp-stream-overloading-1', 'p-cpp-subscript-operator-1', 'p-cpp-conversions-1',
      'p-lpu-202-66-box-it-operator-overloading-copy-constructors',
      'p-lpu-202-67-operator-overloading-in-c', 'p-lpu-202-97-messages-order-classes-operator',
      'p-lpu-202-9-array-wrapper',
    ],
  },

  // Inheritance and polymorphism
  {
    id: 'cse202-inheritance',
    unitNumber: 4,
    unitCode: 'Unit 4',
    title: 'Inheritance & Access Control',
    category: 'core',
    x: 440,
    y: 440,
    prerequisites: ['Constructors, Destructors & Copy', 'Operator Overloading & Friends'],
    description: 'Single, multiple, hierarchical, and virtual base classes to resolve diamond problem.',
    problemIds: [
      'p-cpp-inheritance-1', 'p-cpp-diamond-problem-1', 'p-cpp-multiple-inheritance-order-1',
      'p-cpp-hierarchical-inheritance-1', 'p-lpu-202-68-types-of-inheritance-in-c',
      'p-lpu-202-69-inheritance-principles-in-c', 'p-lpu-202-70-multiple-inheritance-in-c',
      'p-lpu-202-71-access-modifiers-in-c',
    ],
  },
  {
    id: 'cse202-polymorphism',
    unitNumber: 5,
    unitCode: 'Unit 5',
    title: 'Virtual Functions & Polymorphism',
    category: 'advanced',
    x: 260,
    y: 540,
    prerequisites: ['Inheritance & Access Control'],
    description: 'Virtual tables (vptr/vtable), late dynamic binding, virtual destructors.',
    problemIds: [
      'p-cpp-polymorphism-1', 'p-cpp-dynamic-cast-rtti-1', 'p-cpp-abstract-class-1',
      'p-cpp-virtual-destructor-1', 'p-lpu-202-104-abstract-book-classes-in-c',
    ],
  },
  {
    id: 'cse202-abstract',
    unitNumber: 5,
    unitCode: 'Unit 5',
    title: 'Pure Virtual & Interfaces',
    category: 'core',
    x: 620,
    y: 540,
    prerequisites: ['Inheritance & Access Control'],
    description: 'Abstract base classes, pure virtual (= 0), interface contracts for polymorphic subsystems.',
    problemIds: [
      'p-cpp-abstract-class-1', 'p-cpp-pure-virtual-interface-1',
      'p-lpu-202-104-abstract-book-classes-in-c', 'p-lpu-202-74-data-abstraction-in-c',
    ],
  },

  // Templates, the standard library and file handling
  {
    id: 'cse202-templates',
    unitNumber: 6,
    unitCode: 'Unit 6',
    title: 'Function & Class Templates',
    category: 'core',
    x: 440,
    y: 640,
    prerequisites: ['Virtual Functions & Polymorphism', 'Pure Virtual & Interfaces'],
    description: 'Generic programming, template specialization, typename and class parameters.',
    problemIds: [
      'p-cpp-fn-template-max-1', 'p-cpp-templates-1', 'p-lpu-202-92-function-class-templates-in-c',
      'p-cpp-class-templates-multi-1', 'p-lpu-202-96-c-variadic-templates',
    ],
  },
  {
    id: 'cse202-stl',
    unitNumber: 6,
    unitCode: 'Unit 6',
    title: 'STL Containers, Iterators & Algos',
    category: 'advanced',
    x: 220,
    y: 740,
    prerequisites: ['Function & Class Templates'],
    description: 'vector, list, map, set, iterators, std::sort, std::find, and lambda predicates.',
    ...groupedPractice({
      'Containers and iterators': [
        'p-cpp-stl-vector-1', 'p-cpp-stl-map-1', 'p-cpp-stl-unordered-map-1', 'p-cpp-stl-priority-queue-1',
        'p-lpu-202-73-peeking-iterator', 'p-lpu-202-76-binary-search-tree-iterator',
        'p-lpu-202-89-c-stl-pair-practice', 'p-lpu-202-90-multimap-associative-containers-in-c-stl',
        'p-lpu-202-93-vector-container-in-c-stl',
      ],
      'Sorting, searching and permutations': [
        'p-cpp-stl-algorithms-lambda-1', 'p-lpu-202-84-helpful-math',
        'p-lpu-202-87-lexicographical-compare-in-c-stl', 'p-lpu-202-88-binary-search-functions-in-c-stl',
        'p-lpu-202-94-array-permutations-using-c-stl-next-permutation',
      ],
      'Data structures with STL containers': [
        'p-lpu-202-75-minstack', 'p-lpu-202-78-my-calendari', 'p-lpu-202-80-lru-cache',
        'p-lpu-202-81-encode-and-decode-tiny-url', 'p-lpu-202-82-design-underground-system',
        'p-lpu-202-83-dinner-plate-stacks', 'p-lpu-202-85-two-sum',
        'p-lpu-202-86-first-uniquecharacter-in-a-string',
      ],
    }),
  },
  {
    id: 'cse202-files',
    unitNumber: 3,
    unitCode: 'Units 3 & 6',
    title: 'File I/O & Exceptions',
    category: 'advanced',
    x: 660,
    y: 740,
    prerequisites: ['Function & Class Templates', 'C++ Syntax, I/O & Functions'],
    description: 'Read and write files, check stream state and handle exceptions.',
    ...groupedPractice({
      'Text and binary files': [
        'p-cpp-filestreams-1', 'p-cpp-file-stream-operations-1', 'p-cpp-binary-files-1',
        'p-lpu-202-64-file-handling-with-c-classes',
      ],
      'Exceptions and error handling': [
        'p-cpp-exceptions-1', 'p-cpp-custom-exception-1', 'p-lpu-202-72-inherited-code-custom-exceptions',
        'p-lpu-202-91-exception-handling-in-c', 'p-lpu-202-98-standard-exceptions-handling',
        'p-lpu-202-101-string-to-integer-exception-parser',
      ],
    }),
  },
];

export const CSE202_EDGES: LpuEdgeData[] = [
  { from: 'cse202-basics', to: 'cse202-pointers' },
  { from: 'cse202-basics', to: 'cse202-overloading' },

  { from: 'cse202-pointers', to: 'cse202-classes' },
  { from: 'cse202-overloading', to: 'cse202-classes' },

  { from: 'cse202-classes', to: 'cse202-constructors' },
  { from: 'cse202-classes', to: 'cse202-operator-overload' },

  { from: 'cse202-constructors', to: 'cse202-inheritance' },
  { from: 'cse202-operator-overload', to: 'cse202-inheritance', isDotted: true },

  { from: 'cse202-inheritance', to: 'cse202-polymorphism' },
  { from: 'cse202-inheritance', to: 'cse202-abstract' },

  { from: 'cse202-polymorphism', to: 'cse202-templates' },
  { from: 'cse202-abstract', to: 'cse202-templates' },

  { from: 'cse202-templates', to: 'cse202-stl' },
  { from: 'cse202-templates', to: 'cse202-files' },
  { from: 'cse202-stl', to: 'cse202-files', isDotted: true },
];
