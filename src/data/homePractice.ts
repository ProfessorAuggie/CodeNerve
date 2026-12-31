type Topic = [string,string,number];
const common:Topic[] = [
  ['arrays','Arrays',1],['linked-list','Linked lists',2],['stack','Stacks',3],['trees','Trees',5],
  ['hashing','Hash tables',4],['sorting','Sorting',8],['strings','Strings',25],['recursion','Recursion',14],
];
export const homeTopics:Record<'global'|'lpu',Topic[]> = {
  global:[...common,['graphs','Graphs',7],['dynamic-programming','Dynamic programming',11],
    ['binary-search','Binary search',16],['backtracking','Backtracking',10]],
  lpu:[['cpp','C++',0],['pointers','Pointers',12],['oop','Objects and classes',13],['inheritance','Inheritance',21],...common],
};

// The LPU and Global entries have separate completion records. Home practice
// should use the same ID as the learner's active roadmap.
export const homeExamples = {
  'binary-search': ['p-dsa-binary-search-1', 'p-lpu-binary-search-1'],
  'bfs': ['p-dsa-bfs-1', 'p-lpu-bfs-1'],
  'lru-cache': ['p-dsa-lru-cache-1', 'p-lpu-202-80-lru-cache'],
  'bubble-sort': ['p-dsa-bubble-sort-1', 'p-lpu-bubble-sort-1'],
  'singly-linked-list': ['p-dsa-ll-reverse-1', 'p-lpu-ll-reverse-1'],
  'dijkstra': ['p-dsa-dijkstra-1', 'p-lpu-dijkstra-1'],
  'bst': ['p-dsa-bst-insert-1', 'p-lpu-bst-insert-1'],
} as const;

export function homePracticeUrl(example: keyof typeof homeExamples, track: 'global' | 'lpu') {
  return '/problems?problem=' + homeExamples[example][track === 'global' ? 0 : 1] + '&track=' + track;
}
