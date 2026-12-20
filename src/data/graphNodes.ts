export interface NodeData {
  id: string;
  title: string;
  x: number;
  y: number;
  topicTags: string[];
  problemIds?: string[];
  visualizerId?: string;
  description: string;
  prerequisites?: string[];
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
    topicTags: ['arrays', 'hashing', 'array-operations', 'array-traversal', 'linear-search',
      'bubble-sort', 'selection-sort', 'merge-sort', 'quick-sort'],
    problemIds: ['p-dsa-insertion-sort-1', 'p-lpu-205-905-sort-array-by-parity',
      'p-lpu-205-922-sort-array-by-parity-ii', 'p-lpu-205-324-wiggle-sort-ii'],
    description: 'Core arrays, hash sets, hash maps, and linear frequency tracking.',
    prerequisites: ['Basic variables & loops', 'Arrays & indexing'],
  },

  // Level 1
  {
    id: 'two-pointers',
    title: 'Two Pointers',
    x: 330,
    y: 125,
    topicTags: ['two-pointers', 'sorting-two-pointer'],
    description: 'Inward and outward pointer traversal paradigms on linear collections.',
    prerequisites: ['Arrays & Hashing'],
  },
  {
    id: 'stack',
    title: 'Stacks & Queues',
    x: 554,
    y: 125,
    visualizerId: 'stack-ops',
    topicTags: ['stack', 'monotonic-stack', 'stack-queue', 'polish-notation', 'queue', 'deque'],
    description: 'Explore last-in, first-out stacks, first-in, first-out queues, deques and expression evaluation.',
    prerequisites: ['Arrays & Hashing'],
  },

  // Level 2
  {
    id: 'binary-search',
    title: 'Binary Search',
    x: 170,
    y: 215,
    visualizerId: 'binary-search',
    topicTags: ['binary-search'],
    description: 'Divide-and-conquer on sorted ranges and search-on-answer spaces.',
    prerequisites: ['Arrays & Hashing', 'Two Pointers'],
  },
  {
    id: 'sliding-window',
    title: 'Sliding Window',
    x: 370,
    y: 215,
    topicTags: ['sliding-window'],
    description: 'Dynamic subarray and substring window expansion and contraction.',
    prerequisites: ['Two Pointers'],
  },
  {
    id: 'linked-list',
    title: 'Linked List',
    x: 570,
    y: 215,
    visualizerId: 'singly-linked-list',
    topicTags: ['linked-list', 'linked-list-cycle', 'doubly-linked-list', 'circular-linked-list'],
    problemIds: ['p-lpu-205-147-insertion-sort-list', 'p-lpu-205-142-linked-list-cycle-ii'],
    description: 'Singly, doubly, and circular node structures with pointer rewiring.',
    prerequisites: ['Two Pointers', 'Pointers / References'],
  },

  // Level 3 (Trees convergence)
  {
    id: 'trees',
    title: 'Trees',
    x: 430,
    y: 310,
    visualizerId: 'bst',
    topicTags: ['trees', 'bst', 'tree-traversal', 'binary-tree'],
    description: 'Binary trees, BST invariants, DFS traversals, and level order BFS.',
    prerequisites: ['Binary Search', 'Sliding Window', 'Linked List'],
  },

  // Level 4
  {
    id: 'tries',
    title: 'Tries',
    x: 190,
    y: 405,
    topicTags: ['tries'],
    description: 'Prefix trees for efficient dictionary retrieval and autocomplete.',
    prerequisites: ['Trees'],
  },
  {
    id: 'heap-priority-queue',
    title: 'Heap / Priority Queue',
    x: 355,
    y: 485,
    visualizerId: 'heap-sort',
    topicTags: ['heaps', 'priority-queue', 'heap-sort', 'heap', 'max-heap', 'min-heap', 'two-heaps'],
    description: 'Min/Max heaps, priority queues, and top-K frequent patterns.',
    prerequisites: ['Trees'],
  },
  {
    id: 'backtracking',
    title: 'Backtracking',
    x: 575,
    y: 405,
    visualizerId: 'n-queens',
    topicTags: ['backtracking', 'recursion-backtracking'],
    problemIds: ['p-lpu-205-22-generate-parentheses', 'p-lpu-205-17-letter-combinations-of-a-phone-number'],
    description: 'Systematic state space tree exploration with pruning.',
    prerequisites: ['Trees', 'Recursion'],
  },

  // Level 5
  {
    id: 'intervals',
    title: 'Intervals',
    x: 90,
    y: 580,
    topicTags: ['intervals'],
    description: 'Merging, inserting, and detecting overlapping time intervals.',
    prerequisites: ['Heap / Priority Queue', 'Sorting'],
  },
  {
    id: 'greedy',
    title: 'Greedy',
    x: 265,
    y: 585,
    topicTags: ['greedy', 'heap-greedy', 'sorting-comparator'],
    description: 'Making locally optimal choices to achieve global optimization.',
    prerequisites: ['Heap / Priority Queue'],
  },
  {
    id: 'advanced-graphs',
    title: 'Advanced Graphs',
    x: 440,
    y: 585,
    visualizerId: 'dijkstra',
    topicTags: ['shortest-path', 'dijkstra', 'bellman-ford', 'floyd-warshall', 'mst', 'disjoint-set', '0-1-bfs-dijkstra'],
    description: 'Shortest path algorithms: Dijkstra, Bellman-Ford, and Prim/Kruskal MST.',
    prerequisites: ['Heap / Priority Queue', 'Graphs'],
  },
  {
    id: 'graphs',
    title: 'Graphs',
    x: 580,
    y: 495,
    visualizerId: 'bfs',
    topicTags: ['graphs', 'bfs', 'dfs', 'dfs-bfs', 'bfs-dfs', 'graph-dfs'],
    description: 'Adjacency structures, BFS layer traversal, and DFS cycle detection.',
    prerequisites: ['Backtracking', 'Trees'],
  },
  {
    id: '1d-dp',
    title: '1-D Dynamic Programming',
    x: 760,
    y: 495,
    visualizerId: 'fibonacci-dp',
    topicTags: ['1d-dp'],
    problemIds: ['p-dsa-climbing-stairs-1', 'p-dsa-coin-change-1', 'p-lpu-205-509-fibonacci-number'],
    description: 'Optimal substructure and memoization on linear state arrays.',
    prerequisites: ['Backtracking', 'Recursion'],
  },

  // Level 6
  {
    id: '2d-dp',
    title: '2-D Dynamic Programming',
    x: 615,
    y: 610,
    visualizerId: 'lcs',
    topicTags: ['2d-dp'],
    problemIds: ['p-dsa-lcs-1'],
    description: 'Grid-based dynamic programming, LCS, Knapsack, and matrix states.',
    prerequisites: ['1-D Dynamic Programming', 'Graphs'],
  },
  {
    id: 'bit-manipulation',
    title: 'Bit Manipulation',
    x: 795,
    y: 610,
    topicTags: ['bit-manipulation'],
    description: 'Bitwise AND, OR, XOR, shifts, two\'s complement, and mask tracking.',
    prerequisites: ['1-D Dynamic Programming', 'Binary math'],
  },

  // Level 7 (Bottom)
  {
    id: 'math-geometry',
    title: 'Math & Geometry',
    x: 705,
    y: 705,
    topicTags: ['math', 'geometry'],
    description: 'GCD, modular arithmetic, matrix rotations, and computational geometry.',
    prerequisites: ['2-D Dynamic Programming', 'Bit Manipulation'],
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

export interface LpuNodeData {
  id: string;
  unitNumber: number;
  unitCode: string;
  title: string;
  category: 'foundation' | 'core' | 'advanced';
  x: number;
  y: number;
  prerequisites: string[];
  description: string;
  visualizerId?: string;
  problemIds: string[];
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
    problemIds: ['p-lpu-array-traversal-1', 'p-lpu-array-insert-1', 'p-lpu-kadane-1', 'p-lpu-rotate-image-1'],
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
    problemIds: ['p-lpu-linear-search-1', 'p-lpu-binary-search-1'],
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
    problemIds: ['p-lpu-bubble-sort-1', 'p-lpu-insertion-sort-1', 'p-lpu-selection-sort-1'],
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
    description: 'Non-contiguous node allocation, next/prev pointer rewiring, insertion and deletion.',
    visualizerId: 'singly-linked-list',
    problemIds: ['p-lpu-ll-middle-1', 'p-lpu-ll-reverse-1', 'p-lpu-dll-1', 'p-lpu-ll-cycle-1', 'p-lpu-cll-1'],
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
    description: 'LIFO stack semantics, expression evaluation (Infix to Postfix), and FIFO circular queues.',
    visualizerId: 'stack-ops',
    problemIds: ['p-lpu-stack-valid-parens-1', 'p-lpu-queue-1', 'p-lpu-circular-queue-1', 'p-lpu-min-stack-1', 'p-lpu-stack-postfix-1'],
  },

  // Level 3: Advanced Sorting & Trees
  {
    id: 'cse205-adv-sorting',
    unitNumber: 4,
    unitCode: 'Unit 4',
    title: 'Quick & Merge Sort',
    category: 'core',
    x: 710,
    y: 240,
    prerequisites: ['Bubble, Insert & Select Sort', 'Divide and conquer recursion'],
    description: 'Divide and conquer partitioning, recursive stack unwinding, and guaranteed O(n log n) merges.',
    visualizerId: 'merge-sort',
    problemIds: ['p-lpu-merge-sort-1', 'p-lpu-quick-sort-1'],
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
    description: 'Hierarchical node branching, in-order/pre-order/post-order, BST search invariant.',
    visualizerId: 'bst',
    problemIds: ['p-lpu-tree-traversal-1', 'p-lpu-bst-insert-1', 'p-lpu-bst-validate-1', 'p-lpu-tree-level-order-1', 'p-lpu-lca-bst-1'],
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
    problemIds: ['p-lpu-avl-tree-1'],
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
    problemIds: ['p-lpu-heap-kth-1', 'p-lpu-heap-sort-1'],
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
    problemIds: ['p-lpu-bfs-1', 'p-lpu-dfs-1'],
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
    description: 'Compare Prim’s and Kruskal’s minimum spanning trees with shortest paths using Dijkstra’s algorithm.',
    visualizerId: 'prim',
    problemIds: ['p-lpu-mst-kruskal-1', 'p-lpu-dijkstra-1'],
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
    description: 'Hash functions, open addressing linear probing, chaining, load factor amortized O(1).',
    problemIds: ['p-lpu-hash-chaining-1'],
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
    description: 'Primitive types, std::cin/cout, namespaces, call-by-reference vs call-by-value.',
    problemIds: ['p-cpp-io-1', 'p-cpp-references-1', 'p-cpp-stringstream-1', 'p-cpp-call-by-reference-1'],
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
    description: 'Use pointers to traverse arrays, work with strings and manage dynamic memory.',
    problemIds: ['p-cpp-pointers-1', 'p-cpp-dynamic-arr-1', 'p-cpp-matrix-dynamic-2d-1', 'p-cpp-unique-ptr-1'],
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
    problemIds: ['p-cpp-func-overload-1', 'p-cpp-constructor-overload-1'],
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
    problemIds: ['p-cpp-classes-1', 'p-cpp-encapsulation-1', 'p-cpp-structs-1', 'p-cpp-const-member-functions-1', 'p-cpp-static-counter-1'],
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
    problemIds: ['p-cpp-constructors-1', 'p-cpp-destructors-1', 'p-cpp-copy-constructor-deep-1', 'p-cpp-constructor-overload-1'],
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
    description: 'Overloading +, -, <<, >> operators, friend functions, and symmetric binary operands.',
    problemIds: ['p-cpp-operator-overload-1', 'p-cpp-friend-1', 'p-cpp-stream-overloading-1', 'p-cpp-subscript-operator-1'],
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
    problemIds: ['p-cpp-inheritance-1', 'p-cpp-diamond-problem-1', 'p-cpp-multiple-inheritance-order-1', 'p-cpp-hierarchical-inheritance-1'],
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
    problemIds: ['p-cpp-polymorphism-1', 'p-cpp-dynamic-cast-rtti-1'],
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
    problemIds: ['p-cpp-abstract-class-1', 'p-cpp-virtual-destructor-1', 'p-cpp-pure-virtual-interface-1'],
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
    problemIds: ['p-cpp-templates-1', 'p-cpp-fn-template-max-1', 'p-cpp-class-templates-multi-1'],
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
    problemIds: ['p-cpp-stl-vector-1', 'p-cpp-stl-map-1', 'p-cpp-stl-unordered-map-1', 'p-cpp-stl-priority-queue-1', 'p-cpp-stl-algorithms-lambda-1'],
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
    problemIds: ['p-cpp-filestreams-1', 'p-cpp-file-stream-operations-1', 'p-cpp-exceptions-1', 'p-cpp-custom-exception-1'],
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
