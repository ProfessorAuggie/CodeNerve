import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getProblemsByTrack, getProblemsByIds } from '../../data/problems';
import { CSE205_NODES, CSE202_NODES, CSE205_EDGES, CSE202_EDGES } from '../../data/graphNodes';
import type { Problem } from '../../types';
import { Flowchart } from './Flowchart';

export { CSE202_NODES, CSE205_NODES };

type Subject = 'cse202' | 'cse205';

// Use the syllabus tags on supplementary exercises. Imported unit numbers
// can differ from the current course, so explicit assignments take priority.
function academicTopic(subject: Subject, problem: Problem) {
  const unit = problem.syllabusUnitIds.find(id => id.startsWith(subject + '-u'));
  if (!unit) return;
  const has = (...tags: string[]) => tags.some(tag => problem.topicTags.includes(tag));
  if (subject === 'cse205') {
    switch (unit) {
      case 'cse205-u1':
        if (has('binary-search', 'linear-search')) return 'cse205-searching';
        if (has('sorting', 'sorting-two-pointer', 'insertion-sort')) return 'cse205-sorting';
        return 'cse205-arrays';
      case 'cse205-u2': return 'cse205-linked-lists';
      case 'cse205-u3': return 'cse205-stacks-queues';
      case 'cse205-u4':
        return has('sorting', 'sorting-comparator') ? 'cse205-adv-sorting' : 'cse205-trees';
      case 'cse205-u5':
        if (has('hashing')) return 'cse205-hashing';
        if (has('avl-trees')) return 'cse205-avl';
        return 'cse205-heaps';
      case 'cse205-u6':
        if (has('hashing')) return 'cse205-hashing';
        return has('mst', 'dijkstra', '0-1-bfs-dijkstra', 'shortest-path', 'floyd-warshall')
          ? 'cse205-spanning-trees' : 'cse205-graphs';
    }
    return;
  }

  // Earlier C++ imports use exercise codes as tags. Match named concepts
  // in those titles before falling back to the introductory exercises.
  if (has('stl', 'stack', 'priority-queue', 'hashing')) return 'cse202-stl';
  if (has('linked-list','arrays','strings','matrix')) return 'cse202-pointers';
  if (has('recursion', 'recursion-function')) return 'cse202-basics';
  if (has('basic-constructs-of-c')) return 'cse202-basics';
  if (has('pointers', 'dynamic-memory', 'dynamic-memory-management') || /pointer/i.test(problem.title)) return 'cse202-pointers';
  if (has('operator-overloading', 'type-conversion') || /operator/i.test(problem.title)) return 'cse202-operator-overload';
  if (has('inheritance', 'virtual-base-classes')) return 'cse202-inheritance';
  if (has('pure-virtual-functions', 'abstract-classes') || /abstract/i.test(problem.title)) return 'cse202-abstract';
  if (has('polymorphism', 'early-and-late-binding')) return 'cse202-polymorphism';
  if (has('constructors', 'copy-constructor') || /constructor|destructor/i.test(problem.title)) return 'cse202-constructors';
  if (has('file-handling') || /exception/i.test(problem.title)) return 'cse202-files';
  if (/template/i.test(problem.title)) return 'cse202-templates';
  if (has('stl') || /\bSTL\b/.test(problem.title)) return 'cse202-stl';
  if (has('function-overloading', 'non-inline-functions', 'functions-default-parameters',
      'functions-with-default-parameters-main-function')) return 'cse202-overloading';
  if (has('member-function', 'member-functions', 'oop', 'structures') || /class/i.test(problem.title)) return 'cse202-classes';
  return unit === 'cse202-u2' ? 'cse202-pointers' : 'cse202-basics';
}

export function LpuAcademicGraph({ initialSubject = 'cse205' }: { fitScreen?: boolean; initialSubject?: Subject }) {
  const router = useRouter();
  const selectedSubject = initialSubject;
  const currentNodes = selectedSubject === 'cse205' ? CSE205_NODES : CSE202_NODES;
  const edges = selectedSubject === 'cse205' ? CSE205_EDGES : CSE202_EDGES;

  const nodeProblemsMap = useMemo(() => {
    const map: Record<string, Problem[]> = {};
    const assigned = new Set(currentNodes.flatMap(node => node.problemIds));
    for (const node of currentNodes) map[node.id] = getProblemsByIds(node.problemIds);
    for (const problem of getProblemsByTrack('lpu')) {
      if (assigned.has(problem.id)) continue;
      const topic = academicTopic(selectedSubject, problem);
      if (topic) map[topic]?.push(problem);
    }
    return map;
  }, [currentNodes, selectedSubject]);

  return <Flowchart key={selectedSubject} nodes={currentNodes} edges={edges}
      problems={nodeProblemsMap} subject={selectedSubject}>
    <div className="cm-tabs" role="group" aria-label="Course">
      {(['cse205','cse202'] as const).map(id =>
        <button key={id} aria-pressed={id === selectedSubject} onClick={() => router.push('/roadmap/'+id, {scroll:false})}>{id.toUpperCase()}</button>)}
    </div>
  </Flowchart>;
}
