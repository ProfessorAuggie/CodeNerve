// CodeNerve - Official DSA Patterns Concept Mind Map Tree Data
// Replicates the complete hierarchical branching tree with 16 categories, subtopics, and leaf problem sets.
// Zero external attributions or third-party links.

export interface WhimsicalTreeNode {
  id: string;
  title: string;
  color: string;
  count?: number;
  description?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  problemIds?: string[];
  algorithmId?: string;
  // Use the displayed technique for shared exercises with several solutions.
  applyToPractice?: boolean;
  comparison?: string;
  keyRule?: string;
  children?: WhimsicalTreeNode[];
}

export const WHIMSICAL_DSA_TREE: WhimsicalTreeNode[] = [
  {
    "id": "cat-array",
    "title": "Array",
    "count": 20,
    "color": "#6366f1",
    "children": [
      {
        "id": "array-two-pointer",
        "title": "Two Pointer",
        "children": [
          {
            "id": "pat-two-pointer-opposite",
            "title": "Opposite ends (left + right)",
            "color": "#6366f1",
            "description": "Two pointers moving inward from both ends (left → ← right) for sorted pairs or palindromes.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-three-sum-1",
              "p-dsa-container-water-1"
            ],
            "keyRule": "Sorted arrays + Target Sum or Palindrome checks",
            "algorithmId": "palindrome-linked-list",
            "comparison": "Compare the inward scan with a linked-list palindrome check, which reverses the second half to compare the ends."
          },
          {
            "id": "pat-two-pointer-same-dir",
            "title": "Same direction (fast & slow pointers)",
            "color": "#6366f1",
            "description": "Read and write pointers moving in the same direction for in-place removal or compaction.",
            "difficulty": "easy",
            "problemIds": [
              "p-lpu-205-26-remove-duplicates-from-sorted-array",
              "p-lpu-205-27-remove-element",
              "p-lpu-205-283-move-zeroes"
            ],
            "keyRule": "In-place removal, duplicate filtering, compacting array elements",
            "algorithmId": "find-middle-linked-list",
            "comparison": "Compare the two speeds in the middle-node demo with read and write indices that advance at different rates."
          },
          {
            "id": "pat-two-pointer-merge",
            "title": "Partition / Dutch flag",
            "color": "#6366f1",
            "description": "Partition the array into three regions. Grow the low and high regions while inspecting the unknown middle.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa130-sort-colors",
              "p-lpu-205-905-sort-array-by-parity",
              "p-lpu-205-922-sort-array-by-parity-ii"
            ],
            "algorithmId": "quick-sort",
            "comparison": "Compare the pivot partition in quicksort with a three-way split into values below, equal to and above the pivot."
          }
        ],
        "color": "#6366f1",
        "problemIds": [],
        "description": "Two Pointer pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "array-sliding-window",
        "title": "Sliding Window",
        "children": [
          {
            "id": "pat-sw-fixed",
            "title": "Fixed Size",
            "color": "#6366f1",
            "description": "Subarray of fixed size K. Slide window by adding incoming element and subtracting outgoing.",
            "difficulty": "easy",
            "problemIds": [
              "p-pattern-maximum-average-subarray-i",
              "p-dsa130-find-all-anagrams-in-a-string"
            ],
            "algorithmId": "first-negative-integer",
            "comparison": "Watch the same fixed-size window movement. For an average, keep a running sum in place of the queue of negative numbers."
          },
          {
            "id": "array-sw-variable",
            "title": "Variable Size",
            "children": [
              {
                "id": "pat-sw-expand-shrink",
                "title": "Expand-Shrink",
                "color": "#6366f1",
                "problemIds": [
                  "p-dsa-longest-substring-no-repeat-1",
                  "p-dsa-char-replacement-1",
                  "p-dsa130-minimum-window-substring"
                ],
                "description": "Expand the right edge and move the left edge only when the window violates the constraint or can be shortened.",
                "difficulty": "medium",
                "algorithmId": "hash-frequency-count"
              },
              {
                "id": "pat-sw-monotonic",
                "title": "Monotonic Window",
                "color": "#6366f1",
                "problemIds": [
                  "p-pattern-sliding-window-maximum"
                ],
                "description": "Keep indices in a deque. Remove expired entries at the front and weaker candidates at the back.",
                "difficulty": "hard",
                "algorithmId": "sliding-window-maximum"
              }
            ],
            "color": "#6366f1",
            "problemIds": [],
            "description": "Variable Size pattern and problem set.",
            "difficulty": "medium"
          }
        ],
        "color": "#6366f1",
        "problemIds": [],
        "description": "Sliding Window pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "array-prefix-based",
        "title": "Prefix Based",
        "children": [
          {
            "id": "pat-prefix-sum",
            "title": "Prefix Sum",
            "color": "#6366f1",
            "description": "Store the sum of the first i elements at prefix[i]. The sum from left to right is prefix[right + 1] minus prefix[left].",
            "difficulty": "easy",
            "problemIds": [
              "p-pattern-range-sum-query-immutable",
              "p-pattern-subarray-sum-equals-k"
            ],
            "algorithmId": "fenwick-tree",
            "comparison": "The Fenwick tree demo shows how prefix totals can be maintained when values change."
          },
          {
            "id": "pat-prefix-xor",
            "title": "Prefix XOR",
            "color": "#6366f1",
            "description": "Use prefix[0] = 0. The XOR of prefix[right + 1] and prefix[left] cancels everything before the query.",
            "difficulty": "easy",
            "problemIds": [
              "p-pattern-xor-queries-of-a-subarray"
            ],
            "algorithmId": "single-number"
          },
          {
            "id": "pat-prefix-2d",
            "title": "2D Prefix",
            "color": "#6366f1",
            "description": "Add the top and left prefix totals, subtract their shared corner and include the new cell. Reverse this calculation for a rectangle query.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-range-sum-query-2d-immutable"
            ],
            "algorithmId": "fenwick-tree",
            "comparison": "Review the one-dimensional prefix query first. A rectangle combines four such totals extended across two axes."
          }
        ],
        "color": "#6366f1",
        "problemIds": [],
        "description": "Prefix Based pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "array-kadane",
        "title": "Kadane's / Subarray",
        "children": [
          {
            "id": "pat-kadane-max-sum",
            "title": "Max subarray sum (Kadane's)",
            "color": "#6366f1",
            "problemIds": [
              "p-dsa-kadane-1"
            ],
            "description": "At each index, either extend the previous sum or start at the current value. Initialize with the first value so all-negative arrays work.",
            "difficulty": "medium",
            "algorithmId": "house-robber",
            "comparison": "Compare two rolling DP states. House Robber skips adjacent choices, while Kadane tracks the best contiguous sum ending here."
          },
          {
            "id": "pat-kadane-product",
            "title": "Max product subarray",
            "color": "#6366f1",
            "description": "Track both maximum and minimum running products to handle negative sign reversals.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-maximum-product-subarray"
            ],
            "keyRule": "Multiplicative subarray optimization with negative integers",
            "algorithmId": "house-robber",
            "comparison": "Review how rolling DP stores only recent states. For products, keep both extremes because signs can flip."
          },
          {
            "id": "pat-kadane-xor",
            "title": "Subarray with given XOR / sum",
            "color": "#6366f1",
            "description": "Keep counts of earlier prefixes. Look up the current sum minus the target, or the current XOR combined with the target, before recording the current prefix.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-subarray-sum-equals-k",
              "p-pattern-xor-queries-of-a-subarray"
            ],
            "algorithmId": "hash-frequency-count"
          }
        ],
        "color": "#6366f1",
        "problemIds": [],
        "description": "Kadane's / Subarray pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "array-binary-search",
        "title": "Binary Search",
        "children": [
          {
            "id": "pat-bs-index",
            "title": "Search by index",
            "color": "#6366f1",
            "problemIds": [
              "p-dsa-binary-search-1",
              "p-dsa-search-rotated-1",
              "p-dsa-find-min-rotated-1",
              "p-dsa130-find-first-and-last-position-of-element-in-sorted-array"
            ],
            "description": "Keep the target index within the search interval. Derive the half to discard from the order around the midpoint.",
            "difficulty": "easy",
            "algorithmId": "binary-search"
          },
          {
            "id": "pat-bs-answer",
            "title": "Search on the answer",
            "color": "#6366f1",
            "description": "Define monotonic boolean predicate isPossible(mid) and binary search on possible output values.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-koko-bananas-1",
              "p-dsa130-find-the-kth-smallest-pair-distance"
            ],
            "keyRule": "Minimizing maximum or maximizing minimum allocation / capacity",
            "algorithmId": "binary-search"
          }
        ],
        "color": "#6366f1",
        "problemIds": [],
        "description": "Binary Search pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "cat-string",
    "title": "String",
    "count": 12,
    "color": "#d946ef",
    "children": [
      {
        "id": "string-sliding-window",
        "title": "Sliding Window",
        "children": [
          {
            "id": "pat-str-sw-repeat",
            "title": "Longest substring without repeat",
            "color": "#d946ef",
            "description": "Dynamic window using last seen character index map to advance left boundary.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-longest-substring-no-repeat-1"
            ],
            "keyRule": "Substring with strictly unique characters",
            "algorithmId": "hash-frequency-count"
          },
          {
            "id": "pat-str-sw-min-window",
            "title": "Minimum window substring",
            "color": "#d946ef",
            "description": "Two pointer expansion/shrink tracking required character count frequencies.",
            "difficulty": "hard",
            "problemIds": [
              "p-dsa130-minimum-window-substring"
            ],
            "keyRule": "Smallest substring covering all characters of a pattern",
            "algorithmId": "hash-frequency-count"
          },
          {
            "id": "pat-str-sw-anagram",
            "title": "Anagram / permutation in string",
            "color": "#d946ef",
            "description": "Fixed size window of size length(pattern) with frequency delta tracking.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa130-find-all-anagrams-in-a-string"
            ],
            "keyRule": "Fixed sliding window matching target character frequency hash",
            "algorithmId": "hash-frequency-count"
          }
        ],
        "color": "#d946ef",
        "problemIds": [],
        "description": "Sliding Window pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "string-two-pointers",
        "title": "Two Pointers",
        "children": [
          {
            "id": "pat-str-palindrome",
            "title": "Palindrome check",
            "color": "#d946ef",
            "description": "Inward pointers ignoring non-alphanumeric symbols and case differences.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa130-valid-palindrome"
            ],
            "algorithmId": "palindrome-linked-list",
            "comparison": "The list demo compares mirrored positions after reversing half the list. A string lets you access both ends directly."
          },
          {
            "id": "pat-str-reverse-words",
            "title": "Reverse words / characters",
            "color": "#d946ef",
            "description": "Two pointer character swap followed by individual word boundary swaps.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-reverse-words-in-a-string"
            ],
            "algorithmId": "reverse-linked-list",
            "comparison": "Compare reversing links in a list with swapping mirrored characters in an array."
          },
          {
            "id": "pat-str-compress",
            "title": "String compression",
            "color": "#d946ef",
            "description": "Fast and slow pointer write indexing for run-length encoding.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-string-compression"
            ],
            "keyRule": "In-place consecutive character run encoding",
            "algorithmId": "hash-frequency-count",
            "comparison": "The frequency demo counts across the whole input. For compression, restart the count whenever the character changes."
          }
        ],
        "color": "#d946ef",
        "problemIds": [],
        "description": "Two Pointers pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "string-pattern-matching",
        "title": "Pattern Matching",
        "children": [
          {
            "id": "pat-str-kmp",
            "title": "KMP (failure function)",
            "color": "#d946ef",
            "description": "Precompute LPS array to avoid backtracking text pointer upon mismatch. O(N+M).",
            "difficulty": "hard",
            "problemIds": [
              "p-pattern-find-the-index-of-the-first-occurrence-in-a-string"
            ],
            "keyRule": "Exact pattern matching without rewinding input text",
            "algorithmId": "kmp"
          },
          {
            "id": "pat-str-rabin-karp",
            "applyToPractice": true,
            "title": "Rabin-Karp (rolling hash)",
            "color": "#d946ef",
            "description": "Roll the hash one position at a time. Verify the characters on a hash match to rule out collisions.",
            "difficulty": "hard",
            "problemIds": [
              "p-pattern-find-the-index-of-the-first-occurrence-in-a-string"
            ],
            "algorithmId": "hash-rabin-karp"
          },
          {
            "id": "pat-str-z-algo",
            "applyToPractice": true,
            "title": "Z-algorithm",
            "color": "#d946ef",
            "description": "Construct Z-array where Z[i] is the length of longest prefix match starting at index i.",
            "difficulty": "hard",
            "problemIds": [
              "p-pattern-find-the-index-of-the-first-occurrence-in-a-string"
            ],
            "keyRule": "Linear time prefix matching and string period detection",
            "algorithmId": "z-algorithm"
          }
        ],
        "color": "#d946ef",
        "problemIds": [],
        "description": "Pattern Matching pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "cat-hashmap",
    "title": "Hash map",
    "count": 5,
    "color": "#0ea5e9",
    "children": [
      {
        "id": "pat-hm-freq",
        "title": "Frequency Based",
        "color": "#0ea5e9",
        "problemIds": [
          "p-dsa-top-k-frequent-1",
          "p-dsa130-find-all-anagrams-in-a-string",
          "p-lpu-205-692-top-k-frequent-words"
        ],
        "description": "Count occurrences by key, then use the counts to compare windows or rank frequent values.",
        "difficulty": "medium",
        "algorithmId": "hash-frequency-count"
      },
      {
        "id": "pat-hm-lookup",
        "title": "Lookup Based",
        "color": "#0ea5e9",
        "problemIds": [
          "p-dsa-two-sum-1",
          "p-dsa-time-key-value-1"
        ],
        "description": "Record a value under its key and look up the complement or requested entry directly.",
        "difficulty": "medium",
        "algorithmId": "hash-two-sum"
      },
      {
        "id": "pat-hm-set",
        "title": "Set Based",
        "color": "#0ea5e9",
        "problemIds": [
          "p-dsa130-contains-duplicate",
          "p-lpu-205-128-longest-consecutive-sequence"
        ],
        "description": "Use a set to detect repeated values or to start a consecutive run only at its smallest element.",
        "difficulty": "medium",
        "algorithmId": "hash-longest-consecutive"
      },
      {
        "id": "pat-hm-index",
        "title": "Index Mapping",
        "color": "#0ea5e9",
        "problemIds": [
          "p-dsa-two-sum-1",
          "p-lpu-205-219-contains-duplicate-ii",
          "p-dsa-longest-substring-no-repeat-1"
        ],
        "description": "Store the index where a value appeared. Compare positions to enforce distance limits.",
        "difficulty": "medium",
        "algorithmId": "hash-two-sum"
      },
      {
        "id": "pat-hm-grouping",
        "title": "Grouping Pattern",
        "color": "#0ea5e9",
        "problemIds": [
          "p-dsa130-group-anagrams"
        ],
        "description": "Build a canonical key, such as sorted letters, and collect all items with the same key.",
        "difficulty": "medium",
        "algorithmId": "hash-group-anagrams"
      }
    ]
  },
  {
    "id": "cat-stack",
    "title": "Stack",
    "count": 11,
    "color": "#14b8a6",
    "children": [
      {
        "id": "stack-monotonic",
        "title": "Monotonic Stack",
        "children": [
          {
            "id": "pat-stack-mono-inc",
            "title": "Increasing",
            "color": "#14b8a6",
            "description": "Keep increasing heights. A shorter bar closes the rectangles that can no longer extend to the right.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-largest-rect-histogram-1"
            ],
            "algorithmId": "monotonic-stack"
          },
          {
            "id": "pat-stack-mono-dec",
            "title": "Decreasing",
            "color": "#14b8a6",
            "description": "Keep unresolved indices in decreasing value order. A warmer or greater value resolves indices from the top.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-daily-temperatures-1",
              "p-dsa-next-greater-1"
            ],
            "algorithmId": "next-greater-element"
          }
        ],
        "color": "#14b8a6",
        "problemIds": [],
        "description": "Monotonic Stack pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "stack-nearest",
        "title": "Nearest Element",
        "children": [
          {
            "id": "pat-stack-nge",
            "title": "Next Greater",
            "color": "#14b8a6",
            "description": "Traverse array maintaining monotonic stack of candidates.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-next-greater-1",
              "p-dsa-daily-temperatures-1"
            ],
            "keyRule": "Nearest element to right strictly greater than current",
            "algorithmId": "next-greater-element"
          },
          {
            "id": "pat-stack-nse",
            "title": "Next Smaller",
            "color": "#14b8a6",
            "description": "Pop indices when a smaller bar arrives. The new bar marks the right boundary of every popped bar.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-largest-rect-histogram-1"
            ],
            "algorithmId": "monotonic-stack"
          },
          {
            "id": "pat-stack-pve",
            "title": "Previous Variants",
            "color": "#14b8a6",
            "description": "Discard entries that cannot bound the current value. The nearest remaining entry is the previous qualifying boundary.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-online-stock-span",
              "p-dsa-largest-rect-histogram-1"
            ],
            "algorithmId": "previous-greater-element"
          }
        ],
        "color": "#14b8a6",
        "problemIds": [],
        "description": "Nearest Element pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-stack-range-span",
        "title": "Range / Span",
        "color": "#14b8a6",
        "problemIds": [
          "p-pattern-online-stock-span"
        ],
        "description": "Merge consecutive earlier spans whose prices do not exceed the current price.",
        "difficulty": "medium",
        "algorithmId": "stock-span"
      },
      {
        "id": "pat-stack-min-max",
        "title": "Min / Max Stack",
        "color": "#14b8a6",
        "problemIds": [
          "p-dsa-min-stack-1"
        ],
        "description": "Store the best value alongside each stack entry so a pop restores the previous minimum.",
        "difficulty": "medium",
        "algorithmId": "min-stack"
      },
      {
        "id": "pat-stack-expression",
        "title": "Expression Handling",
        "color": "#14b8a6",
        "problemIds": [
          "p-dsa-stack-postfix-1",
          "p-dsa-stack-valid-parens-1"
        ],
        "description": "Push operands and combine them when an operator arrives. For bracket matching, store unmatched opening symbols.",
        "difficulty": "medium",
        "algorithmId": "postfix-eval"
      },
      {
        "id": "pat-stack-histogram",
        "title": "Histogram Pattern",
        "color": "#14b8a6",
        "problemIds": [
          "p-dsa-largest-rect-histogram-1"
        ],
        "description": "Track increasing bar indices. When popping a bar, measure the span between the nearest shorter bars.",
        "difficulty": "medium",
        "algorithmId": "largest-rectangle-histogram"
      }
    ]
  },
  {
    "id": "cat-queue",
    "title": "QUEUE / DEQUE",
    "count": 4,
    "color": "#f97316",
    "children": [
      {
        "id": "pat-queue-fifo",
        "title": "FIFO Processing",
        "color": "#f97316",
        "problemIds": [
          "p-dsa-queue-1",
          "p-lpu-205-933-number-of-recent-calls",
          "p-lpu-205-649-dota2-senate"
        ],
        "description": "Enqueue incoming items at the back and process the oldest pending item from the front.",
        "difficulty": "medium",
        "algorithmId": "queue-ops"
      },
      {
        "id": "pat-queue-level",
        "title": "Level-wise Processing",
        "color": "#f97316",
        "problemIds": [
          "p-dsa-tree-level-order-1",
          "p-dsa130-binary-tree-zigzag-level-order-traversal",
          "p-dsa130-binary-tree-right-side-view"
        ],
        "description": "Record the queue size before processing a level so children remain for the next round.",
        "difficulty": "medium",
        "algorithmId": "tree-levelorder"
      },
      {
        "id": "pat-queue-circular",
        "title": "Circular Queue Pattern",
        "color": "#f97316",
        "problemIds": [
          "p-dsa-circular-queue-1"
        ],
        "description": "Advance read and write positions modulo capacity. Keep a size or a reserved slot to distinguish full from empty.",
        "difficulty": "medium",
        "algorithmId": "circular-queue"
      },
      {
        "id": "pat-queue-deque",
        "title": "Deque Based",
        "color": "#f97316",
        "problemIds": [
          "p-lpu-205-641-design-circular-deque",
          "p-pattern-sliding-window-maximum"
        ],
        "description": "Use a deque when both ends need efficient insertion or removal.",
        "difficulty": "medium",
        "algorithmId": "double-ended-queue"
      }
    ]
  },
  {
    "id": "cat-linkedlist",
    "title": "LINKED LIST",
    "count": 8,
    "color": "#eab308",
    "children": [
      {
        "id": "ll-pointer-tech",
        "title": "Pointer Techniques",
        "children": [
          {
            "id": "pat-ll-fast-slow",
            "title": "Fast-Slow",
            "color": "#eab308",
            "description": "Advance one pointer twice as fast as the other to locate a midpoint or detect a cycle.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-ll-middle-1",
              "p-dsa-ll-cycle-1",
              "p-dsa-reorder-list-1"
            ],
            "algorithmId": "find-middle-linked-list"
          },
          {
            "id": "pat-ll-cycle",
            "title": "Cycle Detection",
            "color": "#eab308",
            "description": "Move at different speeds until the pointers meet or the fast pointer reaches null. Reset one pointer to the head to locate the cycle entry.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-ll-cycle-1",
              "p-lpu-205-142-linked-list-cycle-ii"
            ],
            "algorithmId": "detect-cycle-linked-list"
          },
          {
            "id": "pat-ll-middle",
            "title": "Finding Middle",
            "color": "#eab308",
            "description": "Move the slow pointer once for every two fast steps. When fast reaches the end, slow is at the middle.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-ll-middle-1",
              "p-dsa-reorder-list-1"
            ],
            "algorithmId": "find-middle-linked-list"
          }
        ],
        "color": "#eab308",
        "problemIds": [],
        "description": "Pointer Techniques pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "ll-reversal",
        "title": "Reversal",
        "children": [
          {
            "id": "pat-ll-full-reverse",
            "title": "Full Reverse",
            "color": "#eab308",
            "problemIds": [
              "p-dsa-ll-reverse-1",
              "p-dsa130-palindrome-linked-list"
            ],
            "description": "Save the next link, reverse the current link and advance the previous and current pointers.",
            "difficulty": "easy",
            "algorithmId": "reverse-linked-list"
          },
          {
            "id": "pat-ll-k-group",
            "title": "Partial (k-group)",
            "color": "#eab308",
            "description": "Check that a complete group remains, reverse its links and reconnect both ends. Leave a short final group untouched.",
            "difficulty": "hard",
            "problemIds": [
              "p-lpu-205-25-reverse-nodes-in-k-group",
              "p-lpu-205-24-swap-nodes-in-pairs"
            ],
            "algorithmId": "reverse-k-groups"
          }
        ],
        "color": "#eab308",
        "problemIds": [],
        "description": "Reversal pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-ll-merge",
        "title": "Merge Lists",
        "color": "#eab308",
        "problemIds": [
          "p-dsa-ll-merge-two-1",
          "p-dsa-merge-k-sorted-lists-1"
        ],
        "description": "Compare the current heads and append the smaller one. For many lists, keep the heads in a min-heap.",
        "difficulty": "medium",
        "algorithmId": "merge-linked-lists"
      }
    ]
  },
  {
    "id": "cat-trees",
    "title": "TREES",
    "count": 10,
    "color": "#ef4444",
    "children": [
      {
        "id": "tree-traversal",
        "title": "Traversal",
        "children": [
          {
            "id": "pat-tree-dfs",
            "title": "DFS (Pre / In / Post order)",
            "color": "#ef4444",
            "description": "Recursive and iterative traversals using stack. Inorder on BST yields sorted order.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-tree-traversal-1",
              "p-lpu-205-144-binary-tree-preorder-traversal",
              "p-lpu-205-145-binary-tree-postorder-traversal"
            ],
            "keyRule": "Depth-first hierarchical visit order",
            "algorithmId": "tree-traversals-recursive"
          },
          {
            "id": "pat-tree-bfs",
            "title": "BFS (Level Order/ zigzag/ right side view)",
            "color": "#ef4444",
            "description": "Process current queue length in a batch to separate tree/graph elements by depth level.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-tree-level-order-1",
              "p-dsa130-binary-tree-zigzag-level-order-traversal",
              "p-dsa130-binary-tree-right-side-view"
            ],
            "keyRule": "Tree level order or shortest path in unweighted graphs",
            "algorithmId": "tree-levelorder"
          }
        ],
        "color": "#ef4444",
        "problemIds": [],
        "description": "Traversal pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "tree-recursion",
        "title": "Recursion Patterns",
        "children": [
          {
            "id": "pat-tree-top-down",
            "title": "Top Down approach",
            "color": "#ef4444",
            "description": "Pass the current depth or other path state from the root into each recursive call.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-tree-max-depth-1",
              "p-dsa-invert-tree-1"
            ],
            "algorithmId": "tree-height"
          },
          {
            "id": "pat-tree-bottom-up",
            "title": "Bottom Up approach",
            "color": "#ef4444",
            "description": "Calculate left height + right height at each node while returning 1 + max height upwards.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-diameter-tree-1",
              "p-dsa-balanced-tree-1"
            ],
            "keyRule": "Longest path between any two nodes in a tree",
            "algorithmId": "tree-diameter"
          }
        ],
        "color": "#ef4444",
        "problemIds": [],
        "description": "Recursion Patterns pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "tree-path-based",
        "title": "Path Based",
        "children": [
          {
            "id": "pat-tree-max-path",
            "title": "Max path sum",
            "color": "#ef4444",
            "description": "Return the best single downward branch. At each node also test the path joining both branches, discarding negative gains.",
            "difficulty": "hard",
            "problemIds": [
              "p-pattern-binary-tree-maximum-path-sum"
            ],
            "algorithmId": "tree-max-path-sum"
          },
          {
            "id": "pat-tree-diameter",
            "title": "Diameter/Height / depth",
            "color": "#ef4444",
            "problemIds": [
              "p-dsa-diameter-tree-1",
              "p-dsa-tree-max-depth-1"
            ],
            "description": "Compute both child heights. Their sum is the path length through the current node measured in edges.",
            "difficulty": "medium",
            "algorithmId": "tree-diameter"
          }
        ],
        "color": "#ef4444",
        "problemIds": [],
        "description": "Path Based pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-tree-bst",
        "title": "BST (Binary Search Tree)",
        "color": "#ef4444",
        "problemIds": [
          "p-dsa-bst-validate-1",
          "p-dsa-bst-insert-1",
          "p-dsa-kth-smallest-bst-1"
        ],
        "description": "Use the ordering invariant to search one subtree or traverse in order to visit sorted keys.",
        "difficulty": "medium",
        "algorithmId": "bst"
      }
    ]
  },
  {
    "id": "cat-recursion",
    "title": "Recursion",
    "count": 13,
    "color": "#8b5cf6",
    "children": [
      {
        "id": "rec-backtracking",
        "title": "BACKTRACKING",
        "children": [
          {
            "id": "rec-bt-exploration",
            "title": "Exploration",
            "children": [
              {
                "id": "pat-bt-decision-tree",
                "title": "Decision Tree",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-subsets-1",
                  "p-dsa-target-sum-1"
                ],
                "description": "Represent each decision as a branch. A root-to-leaf path specifies one complete choice.",
                "difficulty": "medium",
                "algorithmId": "subset-generation"
              },
              {
                "id": "pat-bt-choose-explore",
                "title": "Choose-Explore-Unchoose",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-combination-sum-1",
                  "p-dsa-permutations-1"
                ],
                "description": "Apply a candidate choice, recursively explore the resulting state and restore the state before the next choice.",
                "difficulty": "medium",
                "algorithmId": "permutations-backtracking"
              },
              {
                "id": "pat-bt-subsets",
                "title": "Subsets (power set)",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-subsets-1",
                  "p-dsa130-subsets-ii"
                ],
                "description": "Include or exclude each element. For repeated values, skip equal candidates at the same recursion depth.",
                "difficulty": "medium",
                "algorithmId": "subset-generation"
              },
              {
                "id": "pat-bt-permutations",
                "title": "Permutations and combinations",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-permutations-1",
                  "p-dsa-combination-sum-1",
                  "p-dsa130-combination-sum-ii"
                ],
                "description": "For permutations, track used positions. For combinations, advance the starting index to avoid reordering the same choices.",
                "difficulty": "medium",
                "algorithmId": "permutations-backtracking",
                "comparison": "The demo tracks order for permutations. For combinations, restrict the next choice to later indices."
              },
              {
                "id": "pat-bt-word-search",
                "title": "Word search on grid",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-word-search-1",
                  "p-dsa-word-search-ii-trie-1"
                ],
                "description": "Match one letter per step. Mark the cell while exploring neighbors and restore it when returning.",
                "difficulty": "medium",
                "algorithmId": "word-search"
              },
              {
                "id": "pat-bt-palindrome-part",
                "title": "Palindrome partitioning",
                "color": "#8b5cf6",
                "problemIds": [
                  "p-dsa-palindrome-partitioning-1"
                ],
                "description": "Try every palindromic prefix of the remaining suffix, then recurse from the next character.",
                "difficulty": "medium",
                "algorithmId": "combination-sum",
                "comparison": "Watch how a backtracking choice is undone. Here each choice consumes a palindromic prefix."
              }
            ],
            "color": "#8b5cf6",
            "problemIds": [],
            "description": "Exploration pattern and problem set.",
            "difficulty": "medium"
          },
          {
            "id": "pat-bt-pruning",
            "title": "Pruning / State Tracking",
            "color": "#8b5cf6",
            "problemIds": [
              "p-dsa-n-queens-1",
              "p-dsa-combination-sum-1"
            ],
            "description": "Maintain occupied columns and diagonals or a remaining sum. Abandon a branch as soon as it violates the constraints.",
            "difficulty": "hard",
            "algorithmId": "n-queens"
          }
        ],
        "color": "#8b5cf6",
        "problemIds": [],
        "description": "BACKTRACKING pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "rec-divide-conquer",
        "title": "Divide & Conquer",
        "children": [
          {
            "id": "pat-dc-mergesort",
            "title": "Merge sort pattern",
            "color": "#8b5cf6",
            "problemIds": [
              "p-dsa-merge-sort-1",
              "p-pattern-count-inversions-1587115620"
            ],
            "description": "Split into halves, sort each half and merge with two read indices. Count cross-half pairs during the merge when needed.",
            "difficulty": "medium",
            "algorithmId": "merge-sort"
          },
          {
            "id": "pat-dc-quickselect",
            "applyToPractice": true,
            "title": "Quick select (Kth largest)",
            "color": "#8b5cf6",
            "problemIds": [
              "p-dsa-heap-kth-1",
              "p-dsa-k-closest-points-1"
            ],
            "description": "Partition around a pivot and continue only on the side containing the requested rank.",
            "difficulty": "medium",
            "algorithmId": "median-of-medians"
          },
          {
            "id": "pat-dc-inversions",
            "title": "Count inversions",
            "color": "#8b5cf6",
            "description": "During merge, a right value smaller than the current left value forms an inversion with each unmerged left value.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-count-inversions-1587115620",
              "p-dsa130-count-of-smaller-numbers-after-self"
            ],
            "algorithmId": "merge-sort"
          }
        ],
        "color": "#8b5cf6",
        "problemIds": [],
        "description": "Divide & Conquer pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "cat-heap",
    "title": "Heap",
    "count": 7,
    "color": "#0d9488",
    "children": [
      {
        "id": "pat-heap-top-k",
        "title": "Top K/ Kth Element/ k closest points",
        "color": "#0d9488",
        "problemIds": [
          "p-dsa-heap-kth-1",
          "p-dsa-top-k-frequent-1",
          "p-dsa-k-closest-points-1",
          "p-lpu-205-692-top-k-frequent-words"
        ],
        "description": "Keep only k candidates in a heap. Arrange the heap so the weakest retained candidate can be removed first.",
        "difficulty": "medium",
        "algorithmId": "k-largest-elements"
      },
      {
        "id": "heap-greedy-heap",
        "title": "Greedy+ Heap",
        "children": [
          {
            "id": "pat-heap-task-scheduler",
            "title": "Task scheduler",
            "color": "#0d9488",
            "description": "Max-heap of task frequencies + waiting queue tracking when tasks become eligible.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-task-scheduler-1"
            ],
            "keyRule": "CPU task scheduling with cooling intervals",
            "algorithmId": "priority-queue"
          },
          {
            "id": "pat-heap-meeting-rooms",
            "title": "Meeting rooms",
            "color": "#0d9488",
            "description": "Sort meetings by start time. min-heap stores end times of active meetings.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa130-meeting-rooms-ii",
              "p-dsa-meeting-rooms-ii-1"
            ],
            "keyRule": "Concurrent interval overlap tracking",
            "algorithmId": "priority-queue"
          },
          {
            "id": "pat-heap-reorganize-str",
            "title": "Reorganize string",
            "color": "#0d9488",
            "problemIds": [
              "p-dsa130-reorganize-string"
            ],
            "description": "Pick a high-frequency character that differs from the previous one. Hold the last choice outside the heap until the next step.",
            "difficulty": "medium",
            "algorithmId": "priority-queue"
          },
          {
            "id": "pat-heap-huffman",
            "title": "Huffman encoding",
            "color": "#0d9488",
            "problemIds": [
              "p-pattern-huffman-encoding3345"
            ],
            "description": "Repeatedly merge the two least frequent nodes and reinsert their combined weight. Tree edges define code bits.",
            "difficulty": "medium",
            "algorithmId": "huffman-coding-greedy"
          }
        ],
        "color": "#0d9488",
        "problemIds": [],
        "description": "Greedy+ Heap pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-heap-k-way-merge",
        "title": "K-way Merge",
        "color": "#0d9488",
        "problemIds": [
          "p-dsa-merge-k-sorted-lists-1",
          "p-dsa130-merge-k-sorted-arrays"
        ],
        "description": "Keep one candidate per sorted source. After extracting the smallest, advance just its source.",
        "difficulty": "medium",
        "algorithmId": "merge-k-lists"
      }
    ]
  },
  {
    "id": "cat-graphs",
    "title": "GRAPHS",
    "count": 19,
    "color": "#854d0e",
    "children": [
      {
        "id": "graph-traversal",
        "title": "Traversal",
        "children": [
          {
            "id": "pat-graph-bfs",
            "title": "BFS",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-bfs-1",
              "p-dsa-word-ladder-1",
              "p-dsa130-rotting-oranges"
            ],
            "description": "Explore a queue in layers and mark vertices on discovery to get shortest distances in an unweighted graph.",
            "difficulty": "medium",
            "algorithmId": "bfs"
          },
          {
            "id": "pat-graph-dfs",
            "title": "DFS",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-dfs-1",
              "p-dsa-num-islands-1",
              "p-dsa130-all-paths-from-source-to-target"
            ],
            "description": "Explore a branch to completion before returning. Use a visited set for reachability or path-local state for path enumeration.",
            "difficulty": "medium",
            "algorithmId": "dfs"
          }
        ],
        "color": "#854d0e",
        "problemIds": [],
        "description": "Traversal pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "graph-cycle-detection",
        "title": "Cycle Detection",
        "children": [
          {
            "id": "pat-graph-cycle-dir",
            "title": "Directed",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-cycle-graph-1",
              "p-dsa-course-schedule-1"
            ],
            "description": "A directed edge to a vertex on the current DFS path closes a cycle.",
            "difficulty": "medium",
            "algorithmId": "cycle-directed-dfs"
          },
          {
            "id": "pat-graph-cycle-undir",
            "title": "Undirected",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa130-redundant-connection"
            ],
            "description": "An edge creates a cycle if its endpoints are already connected.",
            "difficulty": "medium",
            "algorithmId": "cycle-union-find"
          }
        ],
        "color": "#854d0e",
        "description": "Track which vertices are connected and which are on the active search path.",
        "difficulty": "medium"
      },
      {
        "id": "graph-topo-sort",
        "title": "Topological Sort",
        "children": [
          {
            "id": "pat-graph-topo-bfs-dfs",
            "title": "Topological Sort (BFS / DFS)",
            "color": "#854d0e",
            "description": "Compute in-degrees. Push 0 in-degree nodes into queue. Remove, decrement neighbors, repeat.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-course-schedule-1",
              "p-dsa-course-schedule-ii-1"
            ],
            "keyRule": "Dependency resolution, task scheduling in DAGs",
            "algorithmId": "topological-sort"
          },
          {
            "id": "pat-graph-kahn",
            "applyToPractice": true,
            "title": "Kahn's algorithm (BFS in-degree)",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-course-schedule-ii-1",
              "p-dsa-course-schedule-1"
            ],
            "description": "Queue zero-indegree vertices. Remove outgoing edges as you process them. Unprocessed vertices indicate a cycle.",
            "difficulty": "medium",
            "algorithmId": "topological-kahn"
          },
          {
            "id": "pat-graph-topo-dfs",
            "applyToPractice": true,
            "title": "DFS-based topo sort",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-course-schedule-ii-1",
              "p-dsa-course-schedule-1"
            ],
            "description": "Mark vertices while visiting them to detect cycles. Reverse the finishing order of a directed acyclic graph.",
            "difficulty": "medium",
            "algorithmId": "topological-dfs"
          }
        ],
        "color": "#854d0e",
        "problemIds": [],
        "description": "Topological Sort pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "graph-shortest-path",
        "title": "Shortest Path",
        "children": [
          {
            "id": "pat-graph-dijkstra",
            "title": "Dijkstra",
            "color": "#854d0e",
            "problemIds": [
              "p-dsa-dijkstra-1",
              "p-dsa-network-delay-time-1",
              "p-lpu-205-1514-path-with-maximum-probability"
            ],
            "description": "For nonnegative costs, extract the smallest tentative distance and relax each outgoing edge. Adapt the comparison for maximum probability.",
            "difficulty": "medium",
            "algorithmId": "dijkstra"
          },
          {
            "id": "pat-graph-bellman",
            "title": "Bellman-Ford",
            "color": "#854d0e",
            "description": "Relax all edges V-1 times. A V-th relaxation improvement indicates negative weight cycle.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-bellman-ford-1",
              "p-dsa130-cheapest-flights-within-k-stops"
            ],
            "keyRule": "Shortest path with negative edge weights and cycle detection",
            "algorithmId": "bellman-ford"
          },
          {
            "id": "pat-graph-floyd",
            "title": "Floyd-Warshall (all pairs)",
            "color": "#854d0e",
            "description": "Dynamic programming matrix update: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).",
            "difficulty": "hard",
            "problemIds": [
              "p-dsa-floyd-warshall-1",
              "p-lpu-205-1334-find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance"
            ],
            "keyRule": "All-pairs shortest path in dense graphs",
            "algorithmId": "floyd-warshall"
          }
        ],
        "color": "#854d0e",
        "problemIds": [],
        "description": "Shortest Path pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "graph-spanning-tree",
        "title": "Spanning Tree",
        "children": [
          {
            "id": "pat-graph-kruskal",
            "applyToPractice": true,
            "title": "Kruskal",
            "color": "#854d0e",
            "description": "Sort edges ascending by weight. Greedily add edge if it connects two disconnected components.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-mst-kruskal-1",
              "p-dsa130-minimum-spanning-tree-mst"
            ],
            "keyRule": "Minimum spanning tree using Disjoint Set Union",
            "algorithmId": "kruskal"
          },
          {
            "id": "pat-graph-prims",
            "applyToPractice": true,
            "title": "Prim’s algorithm",
            "color": "#854d0e",
            "description": "Start at arbitrary node. Priority queue greedily pulls lightest edge crossing cut boundary.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-mst-prim-1",
              "p-dsa130-minimum-spanning-tree-mst"
            ],
            "keyRule": "MST generation in dense networks",
            "algorithmId": "prim"
          }
        ],
        "color": "#854d0e",
        "problemIds": [],
        "description": "Spanning Tree pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-graph-dsu",
        "title": "Union-Find (DSU) Detect cycle in undirected",
        "color": "#854d0e",
        "problemIds": [
          "p-dsa130-redundant-connection",
          "p-dsa130-number-of-connected-components-in-an-undirected-graph",
          "p-lpu-205-721-accounts-merge"
        ],
        "description": "Find each endpoint’s representative before joining components. Equal representatives signal an existing connection.",
        "difficulty": "medium",
        "algorithmId": "union-find"
      },
      {
        "id": "pat-graph-bipartite",
        "title": "Bipartite/ Multi-source BFS/ 0-1 BFS",
        "color": "#854d0e",
        "problemIds": [
          "p-dsa130-is-graph-bipartite",
          "p-dsa130-rotting-oranges",
          "p-lpu-205-2290-minimum-obstacle-removal-to-reach-the-corner"
        ],
        "description": "Color alternate BFS levels for bipartite checks. Initialize all sources for multi-source BFS. Use a deque for edges of cost zero or one.",
        "difficulty": "medium",
        "algorithmId": "bfs",
        "comparison": "The demo covers ordinary BFS. For 0–1 edges push zero-cost moves to the front of a deque."
      }
    ]
  },
  {
    "id": "cat-trie",
    "title": "TRIE",
    "count": 4,
    "color": "#991b1b",
    "children": [
      {
        "id": "trie-prefix-based",
        "title": "Prefix Based",
        "children": [
          {
            "id": "pat-trie-insert-search",
            "title": "Insert/Search",
            "color": "#991b1b",
            "description": "Insert words character by character; mark isEndOfWord flag. O(L) insert and lookup.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-implement-trie-1",
              "p-dsa-word-dictionary-trie-1"
            ],
            "keyRule": "Fast prefix lookups, dictionary autocomplete",
            "algorithmId": "trie-insert"
          },
          {
            "id": "pat-trie-prefix-match",
            "title": "Prefix Match",
            "color": "#991b1b",
            "description": "Follow a prefix one character at a time. Stop at a missing edge, a branching point for common prefixes or a complete word.",
            "difficulty": "hard",
            "problemIds": [
              "p-dsa130-longest-common-prefix",
              "p-dsa-word-search-ii-trie-1"
            ],
            "algorithmId": "trie-prefix-search"
          }
        ],
        "color": "#991b1b",
        "problemIds": [],
        "description": "Prefix Based pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-trie-bitwise",
        "title": "Bitwise Trie",
        "color": "#991b1b",
        "problemIds": [
          "p-pattern-maximum-xor-of-two-numbers-in-an-array"
        ],
        "description": "Read high bits first. For maximum XOR, prefer a child with the opposite bit whenever possible.",
        "difficulty": "medium",
        "algorithmId": "trie-xor-max-pair"
      }
    ]
  },
  {
    "id": "cat-dp",
    "title": "DYNAMIC PROGRAMMING",
    "count": 19,
    "color": "#64748b",
    "children": [
      {
        "id": "dp-core",
        "title": "Core",
        "children": [
          {
            "id": "pat-dp-1d",
            "title": "1D",
            "color": "#64748b",
            "problemIds": [
              "p-dsa-climbing-stairs-1",
              "p-dsa-house-robber-1",
              "p-dsa130-decode-ways"
            ],
            "description": "Define a state for each prefix. Identify which earlier positions can contribute to the next state.",
            "difficulty": "medium",
            "algorithmId": "climbing-stairs"
          },
          {
            "id": "pat-dp-2d",
            "title": "2D",
            "color": "#64748b",
            "description": "Let each table coordinate represent a pair of prefix lengths and initialize the empty-prefix row and column.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-lcs-1",
              "p-dsa-edit-distance-1"
            ],
            "algorithmId": "lcs"
          }
        ],
        "color": "#64748b",
        "problemIds": [],
        "description": "Core pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "dp-transition-type",
        "title": "Transition Type",
        "children": [
          {
            "id": "pat-dp-linear",
            "title": "Linear DP",
            "color": "#64748b",
            "description": "dp[i] = max(dp[i-1], dp[i-2] + nums[i]). Depends on immediate prior states.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-house-robber-1",
              "p-dsa-house-robber-ii-1"
            ],
            "keyRule": "Single index linear state progression",
            "algorithmId": "house-robber"
          },
          {
            "id": "pat-dp-grid",
            "title": "Grid DP",
            "color": "#64748b",
            "description": "Use cells as states. For right and down moves, add paths from the top and left. For increasing paths, consider only larger neighbors.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-unique-paths-1",
              "p-dsa130-longest-increasing-path-in-a-matrix"
            ],
            "algorithmId": "lcs",
            "comparison": "Inspect how the LCS grid is filled from earlier cells. For a path count, add the values above and to the left."
          },
          {
            "id": "pat-dp-decision",
            "title": "Decision DP",
            "color": "#64748b",
            "problemIds": [
              "p-dsa-house-robber-1",
              "p-dsa-target-sum-1",
              "p-dsa-stock-cooldown-1"
            ],
            "description": "Compare the result of taking a choice with the result of skipping it. Include any restriction on the next choice in the state.",
            "difficulty": "medium",
            "algorithmId": "house-robber"
          }
        ],
        "color": "#64748b",
        "problemIds": [],
        "description": "Transition Type pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "dp-pattern-types",
        "title": "Pattern Types",
        "children": [
          {
            "id": "pat-dp-knapsack",
            "title": "Knapsack",
            "color": "#64748b",
            "description": "Include or exclude item at index i. For 0/1 knapsack, iterate capacity backwards.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-target-sum-1"
            ],
            "keyRule": "Resource constraint selection with item weights and values",
            "algorithmId": "knapsack-dp"
          },
          {
            "id": "pat-dp-sequence",
            "title": "Sequence DP",
            "color": "#64748b",
            "problemIds": [
              "p-dsa-lcs-1",
              "p-dsa-lis-1",
              "p-dsa-edit-distance-1"
            ],
            "description": "Compare sequence prefixes or track the best subsequence ending at each position.",
            "difficulty": "medium",
            "algorithmId": "lcs"
          },
          {
            "id": "pat-dp-partition",
            "title": "Partition DP",
            "color": "#64748b",
            "description": "Try each final block up to length k. Combine its length times its maximum with the best value for the previous prefix.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-partition-array-for-maximum-sum"
            ],
            "algorithmId": "climbing-stairs",
            "comparison": "Climbing Stairs combines shorter prefixes. For partitioning, try every valid final block length and maximize its contribution."
          },
          {
            "id": "pat-dp-interval",
            "title": "Interval DP",
            "color": "#64748b",
            "description": "Solve short intervals first. Try each last balloon to split a larger interval into independent subintervals.",
            "difficulty": "hard",
            "problemIds": [
              "p-pattern-burst-balloons"
            ],
            "algorithmId": "edit-distance",
            "comparison": "Compare the edit-distance table with interval DP. Here the two indices are endpoints, so shorter intervals must be filled first."
          }
        ],
        "color": "#64748b",
        "problemIds": [],
        "description": "Pattern Types pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "dp-advanced",
        "title": "Advanced",
        "children": [
          {
            "id": "pat-dp-bitmask",
            "title": "Bitmask DP",
            "color": "#64748b",
            "problemIds": [
              "p-pattern-shortest-path-visiting-all-nodes"
            ],
            "description": "Encode visited vertices as a bitmask. Track the current vertex separately so transitions depend only on the state.",
            "difficulty": "medium",
            "algorithmId": "tsp-dp"
          },
          {
            "id": "pat-dp-digit",
            "title": "Digit DP",
            "color": "#64748b",
            "problemIds": [
              "p-pattern-numbers-at-most-n-given-digit-set"
            ],
            "description": "Process digits from left to right and record whether the constructed prefix still equals the upper bound.",
            "difficulty": "hard",
            "algorithmId": "decode-ways",
            "comparison": "Compare how Decode Ways processes a digit prefix. Digit DP also remembers whether the prefix still matches the bound."
          },
          {
            "id": "pat-dp-tree",
            "title": "DP on Trees",
            "color": "#64748b",
            "problemIds": [
              "p-pattern-house-robber-iii"
            ],
            "description": "Compute a take and skip value at every node. Taking a parent forces each child into its skip state.",
            "difficulty": "medium",
            "algorithmId": "house-robber",
            "comparison": "Compare the linear case with a tree, where each take or skip decision combines two child states."
          }
        ],
        "color": "#64748b",
        "problemIds": [],
        "description": "Advanced pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "dp-optimization",
        "title": "Optimization",
        "children": [
          {
            "id": "pat-dp-memo",
            "title": "Memoization",
            "color": "#64748b",
            "problemIds": [
              "p-dsa130-longest-increasing-path-in-a-matrix",
              "p-dsa-climbing-stairs-1"
            ],
            "description": "Store recursive results under the complete state. Reuse the result when a different path reaches that state.",
            "difficulty": "medium",
            "algorithmId": "fibonacci-dp"
          },
          {
            "id": "pat-dp-tab",
            "title": "Tabulation",
            "color": "#64748b",
            "problemIds": [
              "p-lpu-205-509-fibonacci-number",
              "p-dsa-climbing-stairs-1",
              "p-dsa-coin-change-1"
            ],
            "description": "Fill base states first, then loop in an order that computes every dependency before its use.",
            "difficulty": "medium",
            "algorithmId": "fibonacci-dp"
          }
        ],
        "color": "#64748b",
        "problemIds": [],
        "description": "Optimization pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "cat-greedy",
    "title": "GREEDY",
    "count": 12,
    "color": "#c026d3",
    "children": [
      {
        "id": "greedy-interval",
        "title": "Interval Greedy",
        "children": [
          {
            "id": "pat-greedy-activity",
            "title": "Activity Selection",
            "color": "#c026d3",
            "description": "Sort by finishing time and keep the next compatible activity. An early finish leaves space for later choices.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-non-overlapping-intervals-1",
              "p-dsa130-minimum-number-of-arrows-to-burst-balloons"
            ],
            "algorithmId": "activity-selection"
          },
          {
            "id": "pat-greedy-non-overlap",
            "title": "Non-overlapping Intervals",
            "color": "#c026d3",
            "description": "Sort by end time. Greedily keep interval with earliest finish time to maximize room for others.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-non-overlapping-intervals-1"
            ],
            "keyRule": "Minimizing interval removals by prioritizing early completion",
            "algorithmId": "activity-selection"
          },
          {
            "id": "pat-greedy-min-removals",
            "title": "Minimum Removals",
            "color": "#c026d3",
            "description": "Maximize the number of compatible intervals by earliest finish. Subtract the number kept from the input size.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-non-overlapping-intervals-1"
            ],
            "algorithmId": "activity-selection"
          }
        ],
        "color": "#c026d3",
        "problemIds": [],
        "description": "Interval Greedy pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "greedy-scheduling",
        "title": "Scheduling Greedy",
        "children": [
          {
            "id": "pat-greedy-deadline",
            "title": "Deadline Based Scheduling",
            "color": "#c026d3",
            "description": "Sort by deadline, track elapsed time and drop the longest selected course whenever the deadline is exceeded.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-course-schedule-iii"
            ],
            "algorithmId": "job-sequencing"
          },
          {
            "id": "pat-greedy-profit",
            "title": "Profit Based Selection",
            "color": "#c026d3",
            "problemIds": [
              "p-pattern-ipo"
            ],
            "description": "Move affordable projects into a max-heap of profits. Choose the largest profit before updating the available capital.",
            "difficulty": "medium",
            "algorithmId": "job-sequencing"
          }
        ],
        "color": "#c026d3",
        "problemIds": [],
        "description": "Scheduling Greedy pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "greedy-resource",
        "title": "Resource Allocation",
        "children": [
          {
            "id": "pat-greedy-min-platforms",
            "title": "Minimum Platforms / Rooms",
            "color": "#c026d3",
            "description": "Process arrivals and departures in time order and record the peak number of simultaneous trains.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa-meeting-rooms-ii-1"
            ],
            "algorithmId": "priority-queue"
          },
          {
            "id": "pat-greedy-meeting-rooms",
            "title": "Meeting Rooms",
            "color": "#c026d3",
            "description": "Sort meetings by start time. min-heap stores end times of active meetings.",
            "difficulty": "medium",
            "problemIds": [
              "p-dsa130-meeting-rooms-ii",
              "p-dsa-meeting-rooms-ii-1"
            ],
            "keyRule": "Concurrent interval overlap tracking",
            "algorithmId": "priority-queue"
          }
        ],
        "color": "#c026d3",
        "problemIds": [],
        "description": "Resource Allocation pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "pat-greedy-jump-game",
        "title": "Jump Game Pattern",
        "color": "#c026d3",
        "problemIds": [
          "p-dsa-jump-game-1",
          "p-dsa-jump-game-ii-1"
        ],
        "description": "Track the farthest reachable index. For minimum jumps, count how many times the current reachable frontier must expand.",
        "difficulty": "medium",
        "algorithmId": "bfs",
        "comparison": "Think of each jump as a graph edge. A BFS level covers all indices reachable in the same number of jumps."
      },
      {
        "id": "pat-greedy-huffman",
        "title": "Huffman / Merge Cost",
        "color": "#c026d3",
        "problemIds": [
          "p-pattern-huffman-encoding3345",
          "p-dsa130-minimum-cost-to-connect-sticks"
        ],
        "description": "Always combine the two smallest weights. Reinsert the combined weight and accumulate the merge cost.",
        "difficulty": "medium",
        "algorithmId": "optimal-merge-patterns"
      }
    ]
  },
  {
    "id": "cat-bits",
    "title": "BIT MANIPULATION",
    "count": 7,
    "color": "#2563eb",
    "children": [
      {
        "id": "bits-core",
        "title": "Core",
        "children": [
          {
            "id": "pat-bits-xor",
            "title": "XOR Pattern",
            "color": "#2563eb",
            "description": "XOR cancels equal pairs. For values appearing three times, count individual bits modulo three instead.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-single-number-1",
              "p-dsa130-single-number-ii",
              "p-pattern-xor-queries-of-a-subarray"
            ],
            "algorithmId": "single-number"
          },
          {
            "id": "pat-bits-masking",
            "title": "Bit Masking",
            "color": "#2563eb",
            "problemIds": [
              "p-dsa130-maximum-product-of-word-lengths",
              "p-dsa-reverse-bits-1"
            ],
            "description": "Use bit positions to represent membership. Test with AND, combine with OR and toggle with XOR.",
            "difficulty": "medium",
            "algorithmId": "reverse-bits"
          }
        ],
        "color": "#2563eb",
        "problemIds": [],
        "description": "Core pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "bits-usage",
        "title": "Usage",
        "children": [
          {
            "id": "pat-bits-subset",
            "title": "Subset via Bits",
            "color": "#2563eb",
            "description": "Visit masks from zero through two to the power n minus one. Include the element at every set bit.",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-subsets-bitmask-1"
            ],
            "algorithmId": "subset-generation"
          },
          {
            "id": "pat-bits-checks",
            "title": "Bit Checks",
            "color": "#2563eb",
            "description": "n = n & (n - 1) clears lowest set bit in O(number of 1s).",
            "difficulty": "easy",
            "problemIds": [
              "p-dsa-number-of-1-bits-1",
              "p-dsa-counting-bits-1",
              "p-dsa130-power-of-two"
            ],
            "algorithmId": "hamming-weight"
          },
          {
            "id": "pat-bits-prefix-xor",
            "title": "Prefix XOR",
            "color": "#2563eb",
            "description": "A prefix XOR cancels with itself. XOR the prefix ending at the right boundary with the prefix immediately before the left boundary.",
            "difficulty": "easy",
            "problemIds": [
              "p-pattern-xor-queries-of-a-subarray"
            ],
            "algorithmId": "single-number"
          }
        ],
        "color": "#2563eb",
        "problemIds": [],
        "description": "Usage pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  },
  {
    "id": "cat-sorting",
    "title": "Sorting Algorithms",
    "count": 9,
    "color": "#475569",
    "children": [
      {
        "id": "pat-sort-bubble",
        "title": "Bubble Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-bubble-sort-1"
        ],
        "description": "Compare adjacent entries and swap inverted pairs. Stop early when a full pass performs no swaps.",
        "difficulty": "medium",
        "algorithmId": "bubble-sort"
      },
      {
        "id": "pat-sort-selection",
        "title": "Selection Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-selection-sort-1"
        ],
        "description": "Select the smallest remaining value and swap it into the next position.",
        "difficulty": "medium",
        "algorithmId": "selection-sort"
      },
      {
        "id": "pat-sort-insertion",
        "title": "Insertion Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-insertion-sort-1",
          "p-lpu-205-147-insertion-sort-list"
        ],
        "description": "Grow a sorted prefix by finding a position for each incoming value.",
        "difficulty": "medium",
        "algorithmId": "insertion-sort"
      },
      {
        "id": "pat-sort-merge",
        "title": "Merge Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-merge-sort-1",
          "p-pattern-count-inversions-1587115620"
        ],
        "description": "Sort both halves recursively, then merge them by consuming the smaller front value.",
        "difficulty": "medium",
        "algorithmId": "merge-sort"
      },
      {
        "id": "pat-sort-quick",
        "title": "Quick Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-quick-sort-1"
        ],
        "description": "Partition around a pivot and sort the two resulting ranges.",
        "difficulty": "medium",
        "algorithmId": "quick-sort"
      },
      {
        "id": "pat-sort-heap",
        "title": "Heap Sort",
        "color": "#475569",
        "problemIds": [
          "p-dsa-heap-sort-1"
        ],
        "description": "Build a max-heap, exchange its root with the last unsorted value and restore the heap invariant.",
        "difficulty": "medium",
        "algorithmId": "heap-sort"
      },
      {
        "id": "pat-sort-counting",
        "title": "Counting Sort",
        "color": "#475569",
        "problemIds": [
          "p-pattern-sort-an-array"
        ],
        "description": "Count occurrences for each possible value and emit them in sorted order. Offset negative keys by the minimum value.",
        "difficulty": "medium",
        "algorithmId": "counting-sort"
      },
      {
        "id": "pat-sort-radix",
        "title": "Radix Sort",
        "color": "#475569",
        "problemIds": [
          "p-pattern-maximum-gap"
        ],
        "description": "Sort digits from least to most significant using a stable pass so earlier digit ordering survives.",
        "difficulty": "medium",
        "algorithmId": "radix-sort"
      },
      {
        "id": "pat-sort-bucket",
        "applyToPractice": true,
        "title": "Bucket Sort",
        "color": "#475569",
        "problemIds": [
          "p-pattern-maximum-gap",
          "p-dsa-top-k-frequent-1"
        ],
        "description": "Distribute keys into buckets. For maximum gap, track nonempty bucket boundaries. For top frequencies, bucket by count.",
        "difficulty": "medium",
        "algorithmId": "bucket-sort"
      }
    ]
  },
  {
    "id": "cat-range",
    "title": "RANGE STRUCTURES",
    "count": 5,
    "color": "#059669",
    "children": [
      {
        "id": "range-segment-tree",
        "title": "Segment Tree",
        "children": [
          {
            "id": "pat-range-query",
            "title": "Range Query",
            "color": "#059669",
            "description": "Query aggregate over [L..R] in O(log N). update element at index in O(log N).",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-range-sum-query-mutable"
            ],
            "algorithmId": "segment-tree-ops"
          },
          {
            "id": "pat-range-lazy",
            "title": "Lazy Propagation",
            "color": "#059669",
            "problemIds": [
              "p-pattern-handling-sum-queries-after-update"
            ],
            "description": "Record deferred changes at covered nodes. Push pending changes to the children before descending for a partial query.",
            "difficulty": "hard",
            "algorithmId": "segment-tree-lazy"
          }
        ],
        "color": "#059669",
        "problemIds": [],
        "description": "Segment Tree pattern and problem set.",
        "difficulty": "medium"
      },
      {
        "id": "range-fenwick-tree",
        "title": "Fenwick Tree",
        "children": [
          {
            "id": "pat-range-fenwick-prefix",
            "applyToPractice": true,
            "title": "Prefix Query",
            "color": "#059669",
            "description": "Compact array where node i covers interval of length (i & -i). O(log N) prefix sum & point update.",
            "difficulty": "medium",
            "problemIds": [
              "p-pattern-range-sum-query-mutable",
              "p-dsa130-count-of-smaller-numbers-after-self"
            ],
            "keyRule": "Prefix sum queries and point updates with minimal code and O(N) space",
            "algorithmId": "fenwick-tree"
          }
        ],
        "color": "#059669",
        "problemIds": [],
        "description": "Fenwick Tree pattern and problem set.",
        "difficulty": "medium"
      }
    ]
  }
];
