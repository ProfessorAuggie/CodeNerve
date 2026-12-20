import type { VisualizerMapping } from '../types';

// Lesson titles and routes from ProfessorAuggie/AlgoNerve, registry 60cf205.
// Existing mapping IDs are retained for saved CodeNerve links.
export const VISUALIZER_MAPPINGS: VisualizerMapping[] = [
  // searching
  { id: 'vis-linear-search', algorithmId: 'linear-search', topicIds: ['cse205-u1-t6', 'cse205-u1-t1', 'cse205-u1-t2', 'cse202-u2-t4'], label: "Linear Search", description: "Linear search checks one value at a time, starting on the left." },
  { id: 'vis-binary-search', algorithmId: 'binary-search', topicIds: ['cse205-u1-t7', 'cse205-u1-t1', 'cse202-u6-t4'], label: "Binary Search", description: "Binary search halves the search interval after each unsuccessful comparison." },
  { id: 'vis-ternary-search', algorithmId: 'ternary-search', topicIds: [], label: "Ternary Search", description: "Finds the position of a target value within a sorted array by dividing the search space into three parts." },
  { id: 'vis-jump-search', algorithmId: 'jump-search', topicIds: [], label: "Jump Search", description: "Searches in a sorted array by jumping ahead by fixed steps (usually √n) and then performing a linear search." },
  { id: 'vis-exponential-search', algorithmId: 'exponential-search', topicIds: [], label: "Exponential Search", description: "Finds a range where the target resides by doubling indices exponentially, then applies binary search in that range." },
  { id: 'vis-interpolation-search', algorithmId: 'interpolation-search', topicIds: [], label: "Interpolation Search", description: "An improved binary search variant for uniformly distributed sorted arrays, estimating target location like searching a phonebook." },
  { id: 'vis-fibonacci-search', algorithmId: 'fibonacci-search', topicIds: [], label: "Fibonacci Search", description: "A comparison-based search algorithm that uses Fibonacci numbers to divide the search intervals in a sorted array." },
  // sorting
  { id: 'vis-bubble-sort', algorithmId: 'bubble-sort', topicIds: ['cse205-u1-t3'], label: "Bubble Sort", description: "Bubble sort swaps neighboring values when they are in the wrong order." },
  { id: 'vis-selection-sort', algorithmId: 'selection-sort', topicIds: ['cse205-u1-t5'], label: "Selection Sort", description: "Each pass moves the smallest remaining value to the front for ascending order, or the largest for descending order." },
  { id: 'vis-insertion-sort', algorithmId: 'insertion-sort', topicIds: ['cse205-u1-t4'], label: "Insertion Sort", description: "Builds the sorted array one element at a time by insertion." },
  { id: 'vis-merge-sort', algorithmId: 'merge-sort', topicIds: ['cse205-u4-t4'], label: "Merge Sort", description: "Divides array in half, sorts each half, then merges them." },
  { id: 'vis-quick-sort', algorithmId: 'quick-sort', topicIds: ['cse205-u4-t5'], label: "Quick Sort", description: "Partition around a pivot and recursively sort both sides. Repeatedly choosing an extreme pivot can take quadratic time and linear stack space." },
  { id: 'vis-heap-sort', algorithmId: 'heap-sort', topicIds: ['cse205-u5-t1'], label: "Heap Sort", description: "Build a max-heap for ascending order or a min-heap for descending order. Each extraction uses recursive heap repair." },
  { id: 'vis-counting-sort', algorithmId: 'counting-sort', topicIds: [], label: "Counting Sort", description: "Count the occurrences of each of the k possible values. Use the totals to place all n items in an output array." },
  { id: 'vis-radix-sort', algorithmId: 'radix-sort', topicIds: [], label: "Radix Sort", description: "Sorts integers digit by digit, from least significant to most significant, using Counting Sort as a subroutine." },
  { id: 'vis-bucket-sort', algorithmId: 'bucket-sort', topicIds: [], label: "Bucket Sort", description: "Distributes elements into buckets, sorts each bucket individually, and gathers them back." },
  { id: 'vis-shell-sort', algorithmId: 'shell-sort', topicIds: [], label: "Shell Sort", description: "Compare distant values using insertion sort. Halve the gap each pass until adjacent values are in order." },
  { id: 'vis-tim-sort', algorithmId: 'tim-sort', topicIds: [], label: "Tim Sort", description: "Hybrid sorting algorithm derived from Merge Sort and Insertion Sort. Used as standard in Python and Java." },
  { id: 'vis-introsort', algorithmId: 'introsort', topicIds: ['cse202-u6-t4'], label: "IntroSort", description: "Hybrid sort starting with Quick Sort, switching to Heap Sort if recursion depth is too high, and Insertion Sort for small arrays." },
  { id: 'vis-cycle-sort', algorithmId: 'cycle-sort', topicIds: [], label: "Cycle Sort", description: "In-place sorting algorithm that minimizes the number of memory writes, theoretically optimal for memory write cost." },
  { id: 'vis-comb-sort', algorithmId: 'comb-sort', topicIds: [], label: "Comb Sort", description: "Improves Bubble Sort by using a gap size larger than 1 to eliminate turtles (small values near the end of list)." },
  { id: 'vis-pigeonhole-sort', algorithmId: 'pigeonhole-sort', topicIds: [], label: "Pigeonhole Sort", description: "Suitable for sorting lists of elements where the number of elements (n) and length of range (N) are roughly the same." },
  // recursion
  { id: 'vis-recursion', algorithmId: 'factorial', topicIds: ['cse202-u1-t13', 'cse205-u4-t1'], label: "Factorial (Recursion)", description: "Demonstrates recursive call stack with factorial computation." },
  { id: 'vis-hanoi', algorithmId: 'tower-of-hanoi', topicIds: ['cse205-u4-t1'], label: "Tower of Hanoi", description: "Move disks between pegs using recursive decomposition." },
  { id: 'vis-fibonacci-recursive', algorithmId: 'fibonacci-recursive', topicIds: ['cse205-u4-t1', 'cse202-u1-t13'], label: "Fibonacci (Recursive)", description: "Calculates Fibonacci numbers recursively without memoization, demonstrating exponential call tree growth." },
  { id: 'vis-sum-of-n-recursive', algorithmId: 'sum-of-n-recursive', topicIds: [], label: "Sum of N Numbers", description: "Computes sum of first N natural numbers recursively to illustrate base case and head/tail recursion." },
  { id: 'vis-power-function-recursive', algorithmId: 'power-function-recursive', topicIds: [], label: "Power Function (xⁿ)", description: "Compute a power by halving the exponent, squaring the smaller result and multiplying by the base for odd exponents." },
  { id: 'vis-binary-search-recursive', algorithmId: 'binary-search-recursive', topicIds: [], label: "Recursive Binary Search", description: "Performs binary search in a sorted array using recursive boundary partitioning instead of iteration." },
  { id: 'vis-tree-traversals-recursive', algorithmId: 'tree-traversals-recursive', topicIds: [], label: "Recursive Tree Traversals", description: "Traverses binary tree recursively in Inorder, Preorder, and Postorder styles using system stack frames." },
  // backtracking
  { id: 'vis-nqueens', algorithmId: 'n-queens', topicIds: [], label: "N-Queens (Backtracking)", description: "Place n queens on an n × n board, with one per column. Backtrack after each solution to find every valid placement." },
  { id: 'vis-sudoku-solver', algorithmId: 'sudoku-solver', topicIds: [], label: "Sudoku Solver", description: "Solves a standard 9x9 Sudoku grid by recursively trying digits and backtracking on conflicts." },
  { id: 'vis-rat-in-a-maze', algorithmId: 'rat-in-a-maze', topicIds: [], label: "Rat in a Maze", description: "Find a route through an n × n grid by marking each visited square and backtracking from dead ends." },
  { id: 'vis-word-search', algorithmId: 'word-search', topicIds: [], label: "Word Search (Grid)", description: "Finds if a word exists in a 2D character board by traversing adjacent cells recursively." },
  { id: 'vis-knights-tour', algorithmId: 'knights-tour', topicIds: [], label: "Knight's Tour", description: "Attempts to move a knight across every single chessboard square exactly once." },
  { id: 'vis-hamiltonian-path', algorithmId: 'hamiltonian-path', topicIds: [], label: "Hamiltonian Path", description: "Determines if there is a path in a graph that visits every vertex exactly once." },
  { id: 'vis-combination-sum', algorithmId: 'combination-sum', topicIds: [], label: "Combination Sum", description: "Finds all unique combinations of candidates that sum up to a target number." },
  { id: 'vis-subset-generation', algorithmId: 'subset-generation', topicIds: [], label: "Subset Generation", description: "Generates all subsets (power set) of a given array of elements." },
  { id: 'vis-permutations-backtracking', algorithmId: 'permutations-backtracking', topicIds: [], label: "Permutations", description: "Generates all possible orderings (permutations) of a set of distinct elements." },
  { id: 'vis-generate-parentheses', algorithmId: 'generate-parentheses', topicIds: [], label: "Generate Parentheses", description: "Generates all combinations of well-formed parentheses containing n open and closed brackets." },
  // stack
  { id: 'vis-stack', algorithmId: 'stack-ops', topicIds: ['cse205-u3-t1'], label: "Stack Operations", description: "Push, Pop, and Peek operations on a Last-In-First-Out (LIFO) stack." },
  { id: 'vis-postfix-eval', algorithmId: 'postfix-eval', topicIds: ['cse205-u3-t2'], label: "Postfix Evaluation", description: "Evaluation of mathematical expressions in Postfix (Reverse Polish) notation using a Stack." },
  { id: 'vis-prefix-eval', algorithmId: 'prefix-eval', topicIds: ['cse205-u3-t2'], label: "Prefix Evaluation", description: "Evaluation of mathematical expressions in Prefix notation using a Stack." },
  { id: 'vis-balanced-parentheses', algorithmId: 'balanced-parentheses', topicIds: ['cse205-u3-t1'], label: "Balanced Parentheses", description: "Validates bracket nesting in an expression using an open-bracket stack push/pop mapping." },
  { id: 'vis-next-greater-element', algorithmId: 'next-greater-element', topicIds: [], label: "Next Greater Element", description: "Finds the nearest greater element to the right for each array item in a single pass using a stack." },
  { id: 'vis-previous-greater-element', algorithmId: 'previous-greater-element', topicIds: [], label: "Previous Greater Element", description: "Finds the nearest greater element to the left for each array item using a monotonic stack." },
  { id: 'vis-stock-span', algorithmId: 'stock-span', topicIds: [], label: "Stock Span Problem", description: "Calculates the span of stock prices (consecutive days of lesser/equal price) using a stack." },
  { id: 'vis-largest-rectangle-histogram', algorithmId: 'largest-rectangle-histogram', topicIds: [], label: "Largest Rectangle in Histogram", description: "Finds the maximum rectangular area in a histogram array using a monotonic stack." },
  { id: 'vis-min-stack', algorithmId: 'min-stack', topicIds: ['cse205-u3-t1'], label: "Min Stack", description: "A stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time." },
  { id: 'vis-infix-to-postfix', algorithmId: 'infix-to-postfix', topicIds: ['cse205-u3-t2'], label: "Infix to Postfix Conversion", description: "Converts a standard mathematical Infix expression (e.g. A+B) to Postfix (e.g. AB+) using stack operator precedence parsing." },
  { id: 'vis-prefix-conversion', algorithmId: 'prefix-conversion', topicIds: ['cse205-u3-t2'], label: "Infix to Prefix Conversion", description: "Converts an Infix expression to Prefix notation by reversing strings and parsing operators." },
  { id: 'vis-monotonic-stack', algorithmId: 'monotonic-stack', topicIds: [], label: "Monotonic Stack Template", description: "A stack skeleton that maintains elements in strict increasing or decreasing order for range queries." },
  // queue-deque
  { id: 'vis-queue', algorithmId: 'queue-ops', topicIds: ['cse205-u3-t3'], label: "Queue Operations", description: "Enqueue and Dequeue operations on a First-In-First-Out (FIFO) queue." },
  { id: 'vis-double-ended-queue', algorithmId: 'double-ended-queue', topicIds: ['cse205-u3-t4', 'cse202-u6-t3'], label: "Double-Ended Queue (Deque)", description: "A queue where insertion and deletion can occur at both front and rear ends." },
  { id: 'vis-circular-queue', algorithmId: 'circular-queue', topicIds: ['cse205-u3-t3'], label: "Circular Queue", description: "A linear queue that wraps around the end of the array to reuse empty slots." },
  { id: 'vis-priority-queue', algorithmId: 'priority-queue', topicIds: ['cse205-u3-t4', 'cse205-u5-t1', 'cse202-u6-t3'], label: "Priority Queue", description: "Keep the largest priority at the front of a sorted list. Insert new entries after others with equal priority." },
  { id: 'vis-sliding-window-maximum', algorithmId: 'sliding-window-maximum', topicIds: [], label: "Sliding Window Maximum", description: "Finds the maximum value in every sliding subarray window of size k using a Deque." },
  { id: 'vis-first-negative-integer', algorithmId: 'first-negative-integer', topicIds: [], label: "First Negative in Window", description: "Finds the first negative number in every window of size k in an array using a queue." },
  { id: 'vis-deque-operations', algorithmId: 'deque-operations', topicIds: [], label: "Deque Operations (DLL representation)", description: "Visualizes pointer changes when appending/deleting from head/tail of a deque." },
  // linkedlist
  { id: 'vis-linked-list', algorithmId: 'singly-linked-list', topicIds: ['cse205-u2-t1', 'cse202-u2-t1'], label: "Singly Linked List", description: "Nodes connected sequentially, showing search, insertion, and deletion." },
  { id: 'vis-doubly-linked-list', algorithmId: 'doubly-linked-list', topicIds: ['cse205-u2-t3'], label: "Doubly Linked List", description: "Nodes containing values and two pointers pointing to the next and previous nodes." },
  { id: 'vis-circular-linked-list', algorithmId: 'circular-linked-list', topicIds: ['cse205-u2-t4'], label: "Circular Linked List", description: "A linked list where the last node points back to the first node, forming a loop." },
  { id: 'vis-reverse-linked-list', algorithmId: 'reverse-linked-list', topicIds: ['cse205-u2-t2'], label: "Reverse Linked List", description: "Inverts node pointer directions so the head points to the tail and nodes link backwards." },
  { id: 'vis-reverse-k-groups', algorithmId: 'reverse-k-groups', topicIds: ['cse205-u2-t2'], label: "Reverse in K-Groups", description: "Reverses segments of a linked list in chunks of size k recursively." },
  { id: 'vis-detect-cycle-linked-list', algorithmId: 'detect-cycle-linked-list', topicIds: ['cse205-u2-t4'], label: "Detect Cycle (Linked List)", description: "Finds if a loop exists in pointers using Floyd’s Tortoise and Hare pointers." },
  { id: 'vis-find-middle-linked-list', algorithmId: 'find-middle-linked-list', topicIds: ['cse205-u2-t1'], label: "Find Middle Node", description: "Locates middle node in a single pass using slow and fast runner pointers." },
  { id: 'vis-merge-linked-lists', algorithmId: 'merge-linked-lists', topicIds: ['cse205-u2-t1'], label: "Merge Two Sorted Lists", description: "Combines two sorted lists into one sorted output list by splicing pointers." },
  { id: 'vis-palindrome-linked-list', algorithmId: 'palindrome-linked-list', topicIds: [], label: "Palindrome Linked List", description: "Checks if linked values are identical forward/backward by reversing half the list." },
  { id: 'vis-remove-nth-node', algorithmId: 'remove-nth-node', topicIds: ['cse205-u2-t2'], label: "Remove Nth Node From End", description: "Deletes the N-th node from the tail using a pointer gap offset." },
  { id: 'vis-intersection-point-linked-list', algorithmId: 'intersection-point-linked-list', topicIds: [], label: "Intersection of Two Lists", description: "Finds the node where two lists merge using length differences or pointer resets." },
  { id: 'vis-flatten-linked-list', algorithmId: 'flatten-linked-list', topicIds: [], label: "Flatten Multi-level List", description: "Transforms a multi-level list with down and next links into a flat single list." },
  { id: 'vis-lru-cache', algorithmId: 'lru-cache', topicIds: [], label: "LRU Cache Design", description: "Least Recently Used Cache implementation using a Doubly Linked List and Hash Map." },
  // binarytrees
  { id: 'vis-tree-inorder', algorithmId: 'tree-inorder', topicIds: ['cse205-u4-t2'], label: "Inorder Traversal", description: "Traverses binary tree nodes in Left -> Root -> Right sequence." },
  { id: 'vis-tree-preorder', algorithmId: 'tree-preorder', topicIds: ['cse205-u4-t2'], label: "Preorder Traversal", description: "Traverses binary tree nodes in Root -> Left -> Right sequence." },
  { id: 'vis-tree-postorder', algorithmId: 'tree-postorder', topicIds: ['cse205-u4-t2'], label: "Postorder Traversal", description: "Traverses binary tree nodes in Left -> Right -> Root sequence." },
  { id: 'vis-tree-levelorder', algorithmId: 'tree-levelorder', topicIds: ['cse205-u4-t2'], label: "Level Order Traversal", description: "Traverses binary tree breadth-first (BFS) level by level using a queue." },
  { id: 'vis-tree-zigzag', algorithmId: 'tree-zigzag', topicIds: [], label: "Zigzag Spiral Traversal", description: "Traverses tree level-by-level, reversing directions (left-to-right then right-to-left) dynamically." },
  { id: 'vis-tree-height', algorithmId: 'tree-height', topicIds: [], label: "Height of Binary Tree", description: "Computes maximum depth of a binary tree (max path length from root to leaf)." },
  { id: 'vis-tree-max-path-sum', algorithmId: 'tree-max-path-sum', topicIds: [], label: "Maximum Path Sum", description: "Finds the path in a tree that has the maximum sum of node values, which does not need to pass through root." },
  { id: 'vis-tree-boundary', algorithmId: 'tree-boundary', topicIds: [], label: "Boundary Traversal", description: "Prints left boundary nodes, leaves, and reverse right boundary nodes of a binary tree." },
  { id: 'vis-tree-vertical', algorithmId: 'tree-vertical', topicIds: [], label: "Vertical Order Traversal", description: "Traverses a tree from left to right vertical lines, mapped by nodes’ horizontal coordinates." },
  { id: 'vis-lca-tree', algorithmId: 'lca-tree', topicIds: [], label: "Lowest Common Ancestor (LCA)", description: "Finds the lowest node in a tree that has both given nodes as descendants." },
  { id: 'vis-tree-diameter', algorithmId: 'tree-diameter', topicIds: [], label: "Tree Diameter", description: "Finds the length of the longest path between any two nodes in a tree." },
  { id: 'vis-tree-isomorphism', algorithmId: 'tree-isomorphism', topicIds: [], label: "Tree Isomorphism", description: "Check whether two labeled trees match after swapping the left and right children of selected nodes." },
  { id: 'vis-tree-serialize', algorithmId: 'tree-serialize', topicIds: [], label: "Tree Serialize / Deserialize", description: "Convert a tree structure into string format and reconstruct the tree back." },
  { id: 'vis-syntax-tree', algorithmId: 'syntax-tree', topicIds: [], label: "Abstract Syntax Tree (AST)", description: "Represents the hierarchical syntactic structure of source code written in a programming language." },
  // bst
  { id: 'vis-bst-insert', algorithmId: 'bst', topicIds: ['cse205-u4-t3'], label: "BST Insert & Traverse", description: "Build a BST by inserting n distinct keys, then read them in sorted order with an inorder traversal. Sorted input can take quadratic time to insert." },
  { id: 'vis-bst-delete', algorithmId: 'bst-delete', topicIds: ['cse205-u4-t3'], label: "BST Delete Node", description: "Deletes a node from a BST, handling leaf nodes, single child nodes, and nodes with two children (inorder successor swap)." },
  { id: 'vis-bst-search', algorithmId: 'bst-search', topicIds: ['cse205-u4-t3'], label: "BST Search Key", description: "Finds if a key exists in a BST by traversing left or right based on comparisons." },
  { id: 'vis-validate-bst', algorithmId: 'validate-bst', topicIds: ['cse205-u4-t3'], label: "Validate BST", description: "Validates if a binary tree satisfies BST properties using lower and upper bounds." },
  { id: 'vis-kth-smallest-bst', algorithmId: 'kth-smallest-bst', topicIds: [], label: "K-th Smallest in BST", description: "Finds the K-th smallest node element in a BST using inorder traversal tracking." },
  { id: 'vis-bst-floor-ceil', algorithmId: 'bst-floor-ceil', topicIds: [], label: "BST Floor & Ceil", description: "Calculates floor (largest key <= val) and ceil (smallest key >= val) values in a BST." },
  { id: 'vis-bst-range-queries', algorithmId: 'bst-range-queries', topicIds: [], label: "BST Range Queries", description: "Queries and returns all keys in a BST that fall within a range [L, R]." },
  // balancedtrees
  { id: 'vis-avl', algorithmId: 'avl-tree', topicIds: ['cse205-u5-t2'], label: "AVL Tree (Rotations)", description: "Self-balancing BST using Left, Right, Left-Right, and Right-Left rotations." },
  { id: 'vis-red-black-tree', algorithmId: 'red-black-tree', topicIds: [], label: "Red-Black Tree", description: "A self-balancing binary search tree where each node has a color attribute (Red or Black)." },
  { id: 'vis-splay-tree', algorithmId: 'splay-tree', topicIds: [], label: "Splay Tree", description: "Self-balancing BST where recently accessed elements are rotated (splayed) to the root for fast lookup." },
  { id: 'vis-treap', algorithmId: 'treap', topicIds: [], label: "Treap (Tree + Heap)", description: "A randomized binary search tree where nodes are assigned random priorities and follow BST + Max-Heap structures." },
  { id: 'vis-b-tree', algorithmId: 'b-tree', topicIds: [], label: "B-Tree", description: "A self-balancing search tree designed to work well on direct-access storage devices." },
  { id: 'vis-b-plus-tree', algorithmId: 'b-plus-tree', topicIds: [], label: "B+ Tree", description: "A multi-way balanced tree variant where data elements are stored in leaf nodes only, linked sequentially." },
  // heap
  { id: 'vis-heapify-ops', algorithmId: 'heapify-ops', topicIds: ['cse205-u5-t1'], label: "Heapify Operations", description: "Shifts a node down a binary tree recursively to restore the Max/Min Heap property." },
  { id: 'vis-build-heap', algorithmId: 'build-heap', topicIds: ['cse205-u5-t1'], label: "Build Heap (Floyd)", description: "Converts an unordered array into a Max-Heap in linear time by running heapify on non-leaf nodes." },
  { id: 'vis-k-largest-elements', algorithmId: 'k-largest-elements', topicIds: [], label: "K Largest Elements", description: "Finds the K largest elements in a stream/array using a min-heap structure." },
  { id: 'vis-median-stream', algorithmId: 'median-stream', topicIds: [], label: "Median in a Stream", description: "Finds the median of numbers added to a stream in real-time using Max-Heap and Min-Heap balances." },
  { id: 'vis-merge-k-lists', algorithmId: 'merge-k-lists', topicIds: [], label: "Merge K Sorted Lists", description: "Merges k sorted lists into a single sorted list using a min-heap tracking head nodes." },
  { id: 'vis-priority-scheduling', algorithmId: 'priority-scheduling', topicIds: [], label: "Priority Scheduling", description: "Visualizes how tasks with varying priority attributes are scheduled and resolved using heaps." },
  // trie
  { id: 'vis-trie-insert', algorithmId: 'trie-insert', topicIds: [], label: "Trie Word Insert", description: "Inserts a word into a Trie by creating character node path segments." },
  { id: 'vis-trie-search', algorithmId: 'trie-search', topicIds: [], label: "Trie Word Search", description: "Searches if a complete word exists in the prefix tree." },
  { id: 'vis-trie-prefix-search', algorithmId: 'trie-prefix-search', topicIds: [], label: "Trie Prefix Search", description: "Finds if a prefix exists as a starting fragment of any word in the tree." },
  { id: 'vis-trie-autocomplete', algorithmId: 'trie-autocomplete', topicIds: [], label: "Autocomplete Suggestions", description: "Generates all suffix word suggestions matching a typed prefix query." },
  { id: 'vis-trie-word-dictionary', algorithmId: 'trie-word-dictionary', topicIds: [], label: "Word Dictionary (Regex)", description: "A trie supporting wildcards (like \".\" matching any character) using recursive backtracking search." },
  { id: 'vis-trie-xor-max-pair', algorithmId: 'trie-xor-max-pair', topicIds: [], label: "Maximum XOR Pair", description: "Finds two numbers in an array that produce the maximum XOR result using a binary Trie." },
  // hashing
  { id: 'vis-hash-frequency-count', algorithmId: 'hash-frequency-count', topicIds: ['cse205-u5-t3', 'cse202-u6-t3'], label: "Frequency Count", description: "Counts the occurrences of unique elements in a dataset in a single pass using a hash map." },
  { id: 'vis-hash-two-sum', algorithmId: 'hash-two-sum', topicIds: ['cse205-u5-t3'], label: "Two Sum Problem", description: "Finds indices of two elements that sum up to a target using hash map value check-ups." },
  { id: 'vis-hash-group-anagrams', algorithmId: 'hash-group-anagrams', topicIds: [], label: "Group Anagrams", description: "Groups words that are anagrams of each other by sorting keys and mapping them in a hash table." },
  { id: 'vis-hash-longest-consecutive', algorithmId: 'hash-longest-consecutive', topicIds: [], label: "Longest Consecutive Sequence", description: "Finds the length of the longest consecutive elements sequence in an unsorted array using hash sets." },
  { id: 'vis-hash-rolling-hash', algorithmId: 'hash-rolling-hash', topicIds: [], label: "Rolling Hash (Rabin-Karp)", description: "Calculates hashes of sliding substrings efficiently in constant time using modular arithmetic offsets." },
  { id: 'vis-hash-rabin-karp', algorithmId: 'hash-rabin-karp', topicIds: [], label: "Rabin-Karp String Matching", description: "Finds occurrences of a pattern in a text using rolling hashes to compare substring hashes." },
  // graphtraversal
  { id: 'vis-bfs', algorithmId: 'bfs', topicIds: ['cse205-u6-t1'], label: "Breadth-First Search", description: "Explores all neighbors at the current depth before going deeper." },
  { id: 'vis-dfs', algorithmId: 'dfs', topicIds: ['cse205-u6-t2'], label: "Depth-First Search", description: "Explores as deep as possible before backtracking." },
  { id: 'vis-graph-iterative-dfs', algorithmId: 'graph-iterative-dfs', topicIds: ['cse205-u6-t2'], label: "Iterative DFS", description: "Traverses graphs depth-first using an explicit stack structure instead of recursion." },
  { id: 'vis-adjacency-matrix', algorithmId: 'adjacency-matrix', topicIds: ['cse205-u6-t1'], label: "Adjacency Matrix", description: "A 2D array representation of a graph where indices indicate edge presence and weight." },
  { id: 'vis-adjacency-list', algorithmId: 'adjacency-list', topicIds: ['cse205-u6-t1'], label: "Adjacency List", description: "An array of lists representing the vertices connected to each vertex in the graph." },
  // shortestpath
  { id: 'vis-dijkstra', algorithmId: 'dijkstra', topicIds: ['cse205-u6-t3'], label: "Dijkstra's Algorithm", description: "Find shortest paths from one source when every edge has a nonnegative weight. The usual heap implementation prioritizes the nearest unsettled vertex." },
  { id: 'vis-astar', algorithmId: 'a-star', topicIds: [], label: "A* Search Algorithm", description: "Heuristic-guided shortest path search algorithm." },
  { id: 'vis-bellman-ford', algorithmId: 'bellman-ford', topicIds: ['cse205-u6-t4'], label: "Bellman-Ford Algorithm", description: "Computes single-source shortest paths on weighted graphs containing negative edges, detecting cycles." },
  { id: 'vis-floyd-warshall', algorithmId: 'floyd-warshall', topicIds: ['cse205-u6-t5'], label: "Floyd-Warshall Algorithm", description: "An all-pairs shortest path dynamic programming algorithm." },
  { id: 'vis-johnson-algorithm', algorithmId: 'johnson-algorithm', topicIds: [], label: "Johnson's Algorithm", description: "All-pairs shortest path algorithm combining Bellman-Ford reweighting and Dijkstra." },
  { id: 'vis-spfa', algorithmId: 'spfa', topicIds: [], label: "SPFA (Shortest Path Faster)", description: "Queue-optimized version of Bellman-Ford which is much faster on random graphs." },
  // mst
  { id: 'vis-prim', algorithmId: 'prim', topicIds: ['cse205-u6-t5'], label: "Prim's MST Algorithm", description: "Greedy algorithm to find a Minimum Spanning Tree for a weighted graph." },
  { id: 'vis-kruskal', algorithmId: 'kruskal', topicIds: ['cse205-u6-t5'], label: "Kruskal's MST Algorithm", description: "Builds a Minimum Spanning Tree by sorting edges and using Disjoint Set." },
  { id: 'vis-boruvka', algorithmId: 'boruvka', topicIds: [], label: "Boruvka's MST Algorithm", description: "Oldest MST algorithm, adding cheapest edges out of components in parallel phases." },
  // topological
  { id: 'vis-topological-sort', algorithmId: 'topological-sort', topicIds: [], label: "Topological Sort", description: "Linear ordering of vertices in a DAG such that for every directed edge uv, u comes before v." },
  { id: 'vis-topological-kahn', algorithmId: 'topological-kahn', topicIds: [], label: "Kahn's Algorithm (BFS)", description: "BFS-style topological sorting using node indegrees and tracking queue states." },
  { id: 'vis-topological-dfs', algorithmId: 'topological-dfs', topicIds: [], label: "DFS Topological Sort", description: "Topological sorting using recursion stack callbacks and pushing to array upon backtrack." },
  // connectivity
  { id: 'vis-union-find', algorithmId: 'union-find', topicIds: [], label: "Union Find (Disjoint Set)", description: "Keeps track of partitioned sets, optimized with union by rank and path compression." },
  { id: 'vis-dsu-ops', algorithmId: 'dsu-ops', topicIds: [], label: "DSU Rank and Compression", description: "Highlights path compression and tree balance updates during union operations." },
  { id: 'vis-connected-components', algorithmId: 'connected-components', topicIds: [], label: "Connected Components", description: "Finds subsets of connected nodes in undirected graphs using BFS/DFS traversals." },
  { id: 'vis-strongly-connected-components', algorithmId: 'strongly-connected-components', topicIds: [], label: "Strongly Connected Components", description: "Locates components in directed graphs where every vertex is reachable from any other." },
  { id: 'vis-kosaraju', algorithmId: 'kosaraju', topicIds: [], label: "Kosaraju's SCC Algorithm", description: "Finds SCCs using graph transpose and double DFS traversals." },
  { id: 'vis-tarjan', algorithmId: 'tarjan', topicIds: [], label: "Tarjan's SCC Algorithm", description: "Finds SCCs in a single DFS pass using node indices and low-link numbers." },
  // cycledetection
  { id: 'vis-cycle-undirected-dfs', algorithmId: 'cycle-undirected-dfs', topicIds: [], label: "Cycle Undirected DFS", description: "Detects loops in undirected graphs by tracking node parent pointers during DFS traversal." },
  { id: 'vis-cycle-directed-dfs', algorithmId: 'cycle-directed-dfs', topicIds: ['cse205-u6-t2'], label: "Cycle Directed DFS", description: "Detects cycles in directed graphs by tracking nodes currently in the recursion stack (back-edges)." },
  { id: 'vis-cycle-union-find', algorithmId: 'cycle-union-find', topicIds: [], label: "Cycle Detection (DSU)", description: "Finds cycles in undirected graphs by adding edges to a DSU and checking if endpoints share a parent." },
  { id: 'vis-cycle-floyd', algorithmId: 'cycle-floyd', topicIds: [], label: "Floyd Cycle Detection", description: "Floyd’s loop detection using pointer speed differentials (tortoise and hare)." },
  // dp
  { id: 'vis-fibonacci-dp', algorithmId: 'fibonacci-dp', topicIds: [], label: "Fibonacci (DP)", description: "Tabulate Fibonacci numbers from the base cases up to the requested index." },
  { id: 'vis-climbing-stairs', algorithmId: 'climbing-stairs', topicIds: [], label: "Climbing Stairs", description: "Finds total ways to reach step n taking 1 or 2 steps (combinatorial 1D DP)." },
  { id: 'vis-house-robber', algorithmId: 'house-robber', topicIds: [], label: "House Robber", description: "Maximizes rob amount without picking adjacent indexes (1D DP optimization)." },
  { id: 'vis-decode-ways', algorithmId: 'decode-ways', topicIds: [], label: "Decode Ways", description: "Counts the number of ways to decode a numeric string into alphabet sequences." },
  { id: 'vis-lcs', algorithmId: 'lcs', topicIds: [], label: "Longest Common Subsequence", description: "Finds the longest subsequence common to two strings." },
  { id: 'vis-edit-distance', algorithmId: 'edit-distance', topicIds: [], label: "Edit Distance", description: "Minimum operations to transform one string into another." },
  { id: 'vis-knapsack', algorithmId: 'knapsack-dp', topicIds: [], label: "0/1 Knapsack (DP)", description: "Maximize item values in a knapsack of limited weight capacity W." },
  // greedy
  { id: 'vis-fractional-knapsack', algorithmId: 'fractional-knapsack', topicIds: [], label: "Fractional Knapsack", description: "Maximizes the value of items placed in a knapsack of capacity W by taking fractions of items if needed." },
  { id: 'vis-activity-selection', algorithmId: 'activity-selection', topicIds: [], label: "Activity Selection (Interval Scheduling)", description: "Selects the maximum number of mutually compatible activities that can be performed by a single person." },
  { id: 'vis-huffman-coding-greedy', algorithmId: 'huffman-coding-greedy', topicIds: [], label: "Huffman Coding (Greedy Design)", description: "A greedy algorithm that assigns variable-length codes to input characters based on their frequencies of occurrence." },
  { id: 'vis-job-sequencing', algorithmId: 'job-sequencing', topicIds: [], label: "Job Sequencing with Deadlines", description: "Schedules jobs to maximize profit, ensuring each scheduled job is completed before its deadline." },
  { id: 'vis-optimal-merge-patterns', algorithmId: 'optimal-merge-patterns', topicIds: [], label: "Optimal Merge Pattern", description: "Finds the optimal sequence to merge multiple sorted files such that the total comparison cost is minimized." },
  // divideandconquer
  { id: 'vis-strassen-matrix', algorithmId: 'strassen-matrix', topicIds: [], label: "Strassen's Matrix Multiplication", description: "An efficient algorithm to multiply two square matrices using block division and fewer recursive multiplications." },
  { id: 'vis-median-of-medians', algorithmId: 'median-of-medians', topicIds: [], label: "Median of Medians", description: "A deterministic selection algorithm that finds the k-th smallest element in an unsorted array in linear time." },
  { id: 'vis-closest-pair', algorithmId: 'closest-pair', topicIds: [], label: "Closest Pair of Points", description: "Finds the closest pair of points in a 2D coordinate plane using a recursive divide-and-conquer strategy." },
  // strings
  { id: 'vis-kmp', algorithmId: 'kmp', topicIds: ['cse202-u2-t5'], label: "KMP String Matching", description: "Searches for a pattern within a text by precomputing a prefix lookup table to skip redundant matching alignments." },
  { id: 'vis-z-algorithm', algorithmId: 'z-algorithm', topicIds: [], label: "Z-Algorithm", description: "Finds occurrences of a pattern in a text using a Z-array where each element is the length of the longest common prefix starting at that index." },
  { id: 'vis-manachers', algorithmId: 'manachers', topicIds: [], label: "Manacher's Algorithm", description: "Finds the longest palindromic substring in a given string in linear time using symmetry properties and boundary mirrors." },
  { id: 'vis-boyer-moore', algorithmId: 'boyer-moore', topicIds: [], label: "Boyer-Moore String Search", description: "A highly efficient string searching algorithm that aligns pattern and shifts it from right to left using bad character and good suffix rules." },
  { id: 'vis-aho-corasick', algorithmId: 'aho-corasick', topicIds: [], label: "Aho-Corasick Automaton", description: "A multi-pattern search algorithm that matches a dictionary of keywords simultaneously in a text using a trie-based state machine." },
  { id: 'vis-lcp-array', algorithmId: 'lcp-array', topicIds: [], label: "LCP Array Construction", description: "Constructs the Longest Common Prefix array of adjacent sorted suffixes using Kasai’s linear time algorithm." },
  // bitmanipulation
  { id: 'vis-single-number', algorithmId: 'single-number', topicIds: [], label: "Single Number Solver", description: "Identifies the unique number in an array where every other element appears twice, using XOR self-canceling properties." },
  { id: 'vis-hamming-weight', algorithmId: 'hamming-weight', topicIds: [], label: "Hamming Weight (1-Bits Count)", description: "Counts the number of set bits (1s) in a word using bitwise subtraction masks or popcount updates." },
  { id: 'vis-counting-bits', algorithmId: 'counting-bits', topicIds: [], label: "Counting Bits Array", description: "Computes the number of set bits for all numbers in the range 0 to n using a 1D bitwise dynamic programming relation." },
  { id: 'vis-reverse-bits', algorithmId: 'reverse-bits', topicIds: [], label: "Reverse Bits (32-bit)", description: "Reverses the binary digits of a 32-bit unsigned integer using hierarchical bitwise mask swaps." },
  { id: 'vis-power-of-two', algorithmId: 'power-of-two', topicIds: [], label: "Power of Two Check", description: "Determines if an integer is a power of two using the bitwise check n & (n - 1) == 0." },
  { id: 'vis-bitwise-and-range', algorithmId: 'bitwise-and-range', topicIds: [], label: "Bitwise AND of Numbers Range", description: "Calculates the bitwise AND of all numbers in a range [M, N] by identifying their common binary prefix." },
  // numbertheory
  { id: 'vis-euclidean-gcd', algorithmId: 'euclidean-gcd', topicIds: [], label: "Euclidean GCD Algorithm", description: "Finds the Greatest Common Divisor of two numbers recursively using remainder modulo updates." },
  { id: 'vis-extended-gcd', algorithmId: 'extended-gcd', topicIds: [], label: "Extended Euclidean GCD", description: "Calculates the GCD and finding the coefficients x, y such that ax + by = gcd(a,b), used in modular inverses." },
  { id: 'vis-sieve-eratosthenes', algorithmId: 'sieve-eratosthenes', topicIds: [], label: "Sieve of Eratosthenes", description: "Generates all prime numbers up to a given limit by iteratively marking multiples of found primes as composite." },
  { id: 'vis-prime-factorization', algorithmId: 'prime-factorization', topicIds: [], label: "Prime Factorization", description: "Breaks down a number into its prime components, traversing up to its square root." },
  { id: 'vis-modular-exponentiation', algorithmId: 'modular-exponentiation', topicIds: [], label: "Modular Exponentiation", description: "Computes (base^power) % mod efficiently using binary base-squaring shifts." },
  { id: 'vis-euler-totient', algorithmId: 'euler-totient', topicIds: [], label: "Euler's Totient Phi Function", description: "Calculates the count of positive integers up to n that are relatively prime (coprime) to n." },
  // matrix
  { id: 'vis-matrix-rotation', algorithmId: 'matrix-rotation', topicIds: ['cse205-u1-t2'], label: "Matrix Rotation (90°)", description: "Rotates a square 2D array 90 degrees clockwise in-place by swapping transpose and horizontal reflect bounds." },
  { id: 'vis-spiral-traversal', algorithmId: 'spiral-traversal', topicIds: [], label: "Spiral Matrix Traversal", description: "Traverses and prints a 2D matrix in a clockwise spiral outer boundary pattern." },
  { id: 'vis-matrix-transpose', algorithmId: 'matrix-transpose', topicIds: ['cse202-u2-t6'], label: "Matrix Transpose", description: "Transforms rows of a matrix into columns and vice-versa, reflecting indices across the main diagonal." },
  { id: 'vis-set-matrix-zeroes', algorithmId: 'set-matrix-zeroes', topicIds: [], label: "Set Matrix Zeroes", description: "Finds cells containing 0 and sets their entire row and column to 0 using the matrix borders as state markers." },
  { id: 'vis-flood-fill', algorithmId: 'flood-fill', topicIds: [], label: "Flood Fill Algorithm", description: "Fills connected components of target color pixels with a new replacement color using DFS/BFS boundaries." },
  // geometry
  { id: 'vis-graham-scan', algorithmId: 'graham-scan', topicIds: [], label: "Graham Scan (Convex Hull)", description: "Finds the convex hull of a set of 2D points by sorting polar angles and using orientation cross-product checks." },
  { id: 'vis-jarvis-march', algorithmId: 'jarvis-march', topicIds: [], label: "Jarvis March (Gift Wrapping)", description: "Computes the convex hull perimeter points by repeatedly scanning coordinates to locate the leftmost orientations." },
  { id: 'vis-line-intersection', algorithmId: 'line-intersection', topicIds: [], label: "Line Segment Intersection", description: "Determines if two line segments cross in a plane using coordinate orientation collinearity checks." },
  { id: 'vis-point-in-polygon', algorithmId: 'point-in-polygon', topicIds: [], label: "Point in Polygon (Ray Casting)", description: "Checks if a query coordinate point lies inside a custom polygon by casting a horizontal ray and counting edge crossings." },
  { id: 'vis-shoelace-formula', algorithmId: 'shoelace-formula', topicIds: [], label: "Shoelace Area Formula", description: "Calculates the area of a non-self-intersecting polygon using coordinate diagonal products." },
  // networkflow
  { id: 'vis-ford-fulkerson', algorithmId: 'ford-fulkerson', topicIds: [], label: "Ford-Fulkerson Method", description: "Finds the maximum network flow by repeatedly searching for augmenting paths in residual capacity networks." },
  { id: 'vis-edmonds-karp', algorithmId: 'edmonds-karp', topicIds: [], label: "Edmonds-Karp Algorithm", description: "An implementation of Ford-Fulkerson using BFS to locate the shortest augmenting paths first." },
  { id: 'vis-dinics', algorithmId: 'dinics', topicIds: [], label: "Dinic's Algorithm", description: "Accelerates network max flow search using level graphs created via BFS and blocking flows routed via DFS." },
  { id: 'vis-push-relabel', algorithmId: 'push-relabel', topicIds: [], label: "Push-Relabel Algorithm", description: "Maintains preflow states on nodes, pushing excess capacities to adjacent nodes and adjusting node heights." },
  { id: 'vis-min-cut-max-flow', algorithmId: 'min-cut-max-flow', topicIds: [], label: "Min-Cut Max-Flow Theorem", description: "Determines the minimum capacity cut dividing source and sink, proving it matches the maximum achievable flow." },
  // segmenttrees
  { id: 'vis-segment-tree-ops', algorithmId: 'segment-tree-ops', topicIds: [], label: "Segment Tree Build & Query", description: "Constructs a binary tree over an array range to answer range-min/sum queries and perform point updates in logarithmic time." },
  { id: 'vis-segment-tree-lazy', algorithmId: 'segment-tree-lazy', topicIds: [], label: "Lazy Propagation Segment Tree", description: "Performs range updates on a segment tree efficiently by delaying updates to children until node values are accessed." },
  { id: 'vis-fenwick-tree', algorithmId: 'fenwick-tree', topicIds: [], label: "Fenwick Tree (Binary Indexed Tree)", description: "A compact array representation that enables dynamic prefix sum updates and query ranges in O(log n) time." },
  { id: 'vis-rurq-fenwick', algorithmId: 'rurq-fenwick', topicIds: [], label: "Range Update Range Query (DSU representation)", description: "Utilizes two internal Fenwick trees to support range-add operations alongside range-sum queries in logarithmic time." },
  // advancedgraph
  { id: 'vis-eulerian-path', algorithmId: 'eulerian-path', topicIds: [], label: "Hierholzer's Eulerian Path", description: "Finds a walk in a graph that visits every edge exactly once using recursive cycle merges." },
  { id: 'vis-tsp-dp', algorithmId: 'tsp-dp', topicIds: [], label: "TSP (Held-Karp Dynamic Programming)", description: "Finds the optimal Traveling Salesman tour using subproblems tracked via state bitmasks." },
  { id: 'vis-two-sat', algorithmId: 'two-sat', topicIds: [], label: "2-SAT Solver", description: "Solves 2-Satisfiability boolean problems in linear time by analyzing strongly connected components in implication graphs." },
  { id: 'vis-bridges-articulation', algorithmId: 'bridges-articulation', topicIds: [], label: "Bridges & Articulation Points", description: "Locates critical edges (bridges) and nodes (articulation points) whose removal increases graph component count using DFS traversal discovery logs." },
  // randomized
  { id: 'vis-fisher-yates', algorithmId: 'fisher-yates', topicIds: [], label: "Fisher-Yates Shuffle", description: "Shuffles array elements into unbiased random permutations by swapping elements with random index selections." },
  { id: 'vis-reservoir-sampling', algorithmId: 'reservoir-sampling', topicIds: [], label: "Reservoir Sampling", description: "Selects K items randomly from a stream of unknown/infinite length with uniform probability using replacement logic." },
  { id: 'vis-monte-carlo', algorithmId: 'monte-carlo', topicIds: [], label: "Monte Carlo Area Estimation", description: "Approximates complex values (like Pi or integrals) by running large numbers of randomized coordinate sampling trials." },
  { id: 'vis-las-vegas-pivot', algorithmId: 'las-vegas-pivot', topicIds: [], label: "Las Vegas Pivot Choice", description: "Demonstrates algorithms that always return correct results but utilize randomized choices to optimize expected runtime boundaries." },
  // parallel
  { id: 'vis-mapreduce', algorithmId: 'mapreduce', topicIds: [], label: "MapReduce Concept Model", description: "Visualizes parallel chunk partitioning (Map stage) and aggregation sorting (Reduce stage) across nodes." },
  { id: 'vis-parallel-merge-sort', algorithmId: 'parallel-merge-sort', topicIds: [], label: "Parallel Merge Sort", description: "Divides sorting subproblems across multiple worker processes, merging sorted subsections concurrently." },
  { id: 'vis-producer-consumer', algorithmId: 'producer-consumer', topicIds: [], label: "Producer-Consumer Pattern", description: "Concurrently schedules producer threads writing to a buffer and consumer threads reading, using locks/semaphores." },
  { id: 'vis-dining-philosophers', algorithmId: 'dining-philosophers', topicIds: [], label: "Dining Philosophers Solver", description: "Classic synchronization puzzle demonstrating resource deadlock and dynamic fork reservation checks to avoid starvation." },
  // ml
  { id: 'vis-gradient-descent', algorithmId: 'gradient-descent', topicIds: [], label: "Gradient Descent Optimization", description: "Optimizes linear regression line coefficients (w, b) by taking step offsets opposite to computed loss function derivatives." },
  { id: 'vis-k-means', algorithmId: 'k-means', topicIds: [], label: "K-Means Clustering", description: "Partitions unlabeled data coordinates into K separate clusters, shifting centroids to coordinate averages iteratively." },
  { id: 'vis-knn', algorithmId: 'knn', topicIds: [], label: "K-Nearest Neighbors (KNN)", description: "Classifies coordinates based on label majorities among their K closest distance neighbors." },
  { id: 'vis-decision-tree-induction', algorithmId: 'decision-tree-induction', topicIds: [], label: "Decision Tree Induction", description: "Constructs a classification flowchart tree by sorting attributes based on Information Gain split bounds." },
  { id: 'vis-perceptron', algorithmId: 'perceptron', topicIds: [], label: "Single-Layer Perceptron", description: "A basic neural network neuron that models binary classification boundaries by shifting weight vectors based on sign mistakes." },
];

export function getVisualizerForTopic(topicId: string): VisualizerMapping | undefined {
  return VISUALIZER_MAPPINGS.find(v => v.topicIds.includes(topicId));
}

export function getVisualizerById(id: string): VisualizerMapping | undefined {
  return VISUALIZER_MAPPINGS.find(v => v.id === id);
}

// Resolve older saved links to the current lesson slugs.
const legacyIds = new Map([
  ['stack-operations', 'stack-ops'],
  ['queue-operations', 'queue-ops'],
  ['hanoi', 'tower-of-hanoi'],
  ['bst-insert', 'bst'],
  ['avl-balancing', 'avl-tree'],
  ['knapsack', 'knapsack-dp'],
]);

const bySlug = new Map(VISUALIZER_MAPPINGS.map(v => [v.algorithmId, v]));

export function getVisualizerByAlgorithmId(algoId: string): VisualizerMapping | undefined {
  return bySlug.get(legacyIds.get(algoId) ?? algoId);
}

export function getAllVisualizers(): VisualizerMapping[] {
  return VISUALIZER_MAPPINGS;
}

export function getAlgoNerveUrl(algorithmId?: string): string {
  if (!algorithmId) return 'https://algonerve.vercel.app';
  const lesson = getVisualizerByAlgorithmId(algorithmId) ?? getVisualizerById(algorithmId);
  return lesson ? 'https://algonerve.vercel.app/visualize/' + lesson.algorithmId : 'https://algonerve.vercel.app/';
}
