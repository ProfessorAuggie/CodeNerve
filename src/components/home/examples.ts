interface CodeSnippetPreview {
  id: keyof typeof import('../../data/homePractice').homeExamples;
  title: string;
  lang: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  code: string;
  traceSteps: string[];
}

export const examples: CodeSnippetPreview[] = [
  {
    id: 'binary-search',
    title: 'Binary Search',
    lang: 'C++',
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    description: 'Find 28 in [2, 5, 9, 12, 18, 28, 34, 40] by halving the search range.',
    code: `int binarySearch(const vector<int>& nums, int target) {
    int low = 0, high = int(nums.size()) - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target)  low = mid + 1;
        else                     high = mid - 1;
    }
    return -1; // Target not found
}`,
    traceSteps: [
      'Range: [0..7], mid = 3 (val: 12) < target (28) ➔ search right',
      'Range: [4..7], mid = 5 (val: 28) == target (28) ➔ MATCH FOUND',
      'Returned index: 5 in 2 comparisons.'
    ]
  },
  {
    id: 'bfs',
    title: 'Breadth-first search',
    lang: 'C++ STL (queue)',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    description: 'Visit each neighbor before moving to the next level of the graph.',
    code: `vector<int> bfs(int startNode, const vector<vector<int>>& adj) {
    vector<bool> visited(adj.size(), false);
    queue<int> q;
    vector<int> traversal;

    visited[startNode] = true;
    q.push(startNode);

    while (!q.empty()) {
        int u = q.front(); q.pop();
        traversal.push_back(u);
        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    return traversal;
}`,
    traceSteps: [
      'Enqueue root 0 ➔ queue: [0], visited: {0}',
      'Pop 0 ➔ push neighbors {1, 2} ➔ queue: [1, 2]',
      'Pop 1 ➔ push neighbor {3} ➔ queue: [2, 3]',
      'Shortest path distances determined level-by-level.'
    ]
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache Design',
    lang: 'C++ (List + Hash Map)',
    timeComplexity: 'O(1) average per operation',
    spaceComplexity: 'O(Capacity)',
    description: 'A list keeps the most recently used key at the front. A hash map finds each key in constant time on average.',
    code: `class LRUCache {
    int cap;
    list<pair<int, int>> dll; // {key, val}
    unordered_map<int, list<pair<int, int>>::iterator> map;
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        if (!map.count(key)) return -1;
        dll.splice(dll.begin(), dll, map[key]); // Move to front
        return map[key]->second;
    }

    void put(int key, int value) {
        if (cap <= 0) return;
        if (map.count(key)) {
            map[key]->second = value;
            dll.splice(dll.begin(), dll, map[key]);
            return;
        }
        if (dll.size() == cap) {
            map.erase(dll.back().first);
            dll.pop_back(); // Evict LRU
        }
        dll.emplace_front(key, value);
        map[key] = dll.begin();
    }
};`,
    traceSteps: [
      'put(1, 10), put(2, 20) ➔ DLL: [2:20, 1:10]',
      'get(1) ➔ moves 1 to front ➔ DLL: [1:10, 2:20]',
      'put(3, 30) (cap=2) ➔ evicts LRU key 2 ➔ DLL: [3:30, 1:10]'
    ]
  }
];
