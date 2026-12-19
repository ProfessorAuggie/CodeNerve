import { useMemo, useState } from 'react';
import { PROBLEMS, isProblemInTrack } from '../../data/problems';
import { CSE205_NODES, CSE202_NODES, CSE205_EDGES, CSE202_EDGES } from '../../data/graphNodes';
import type { Problem } from '../../types';
import { Flowchart } from './Flowchart';

export { CSE202_NODES, CSE205_NODES };

type Subject = 'cse202' | 'cse205';

export function LpuAcademicGraph({ initialSubject = 'cse205' }: { fitScreen?: boolean; initialSubject?: Subject }) {
  const [selectedSubject, select] = useState<Subject>(initialSubject);
  const currentNodes = selectedSubject === 'cse205' ? CSE205_NODES : CSE202_NODES;
  const edges = selectedSubject === 'cse205' ? CSE205_EDGES : CSE202_EDGES;

  const nodeProblemsMap = useMemo(() => {
    const map: Record<string, Problem[]> = {};
    for (const node of currentNodes) {
      const explicit = PROBLEMS.filter((p) => node.problemIds.includes(p.id));
      const explicitIds = new Set(node.problemIds);

      // Collect problems in this subject matching this node's unit & topics
      const unitKey = `${selectedSubject}-u${node.unitNumber}`;
      const additional = PROBLEMS.filter((p) => {
        if (!isProblemInTrack(p, 'lpu') || explicitIds.has(p.id)) return false;
        if (!p.syllabusUnitIds.includes(unitKey)) return false;

        const titleL = p.title.toLowerCase();
        const tagL = p.topicTags.join(' ').toLowerCase();

        if (node.id === 'cse205-searching') {
          return titleL.includes('search') || tagL.includes('search');
        }
        if (node.id === 'cse205-sorting') {
          return titleL.includes('sort') || tagL.includes('sorting') || titleL.includes('3sum');
        }
        if (node.id === 'cse205-arrays') {
          return !titleL.includes('search') && !titleL.includes('sort') && !titleL.includes('3sum');
        }
        if (node.id === 'cse205-linked-lists') {
          return true;
        }
        if (node.id === 'cse205-stacks-queues') {
          return true;
        }
        if (node.id === 'cse205-adv-sorting') {
          return titleL.includes('sort') || tagL.includes('sorting');
        }
        if (node.id === 'cse205-trees') {
          return !titleL.includes('sort') && !tagL.includes('sorting');
        }
        if (node.id === 'cse205-avl') {
          return titleL.includes('avl') || titleL.includes('balanced') || tagL.includes('balance');
        }
        if (node.id === 'cse205-heaps') {
          return titleL.includes('heap') || titleL.includes('priority') || titleL.includes('kth') || tagL.includes('heap');
        }
        if (node.id === 'cse205-graphs') {
          return titleL.includes('graph') || titleL.includes('bfs') || titleL.includes('dfs') || titleL.includes('island') || titleL.includes('course');
        }
        if (node.id === 'cse205-spanning-trees') {
          return titleL.includes('spanning') || titleL.includes('mst') || titleL.includes('dijkstra') || titleL.includes('network');
        }
        if (node.id === 'cse205-hashing') {
          return titleL.includes('hash') || tagL.includes('hashing') || titleL.includes('map');
        }

        // For CSE202 nodes:
        if (node.id === 'cse202-pointers') {
          return titleL.includes('pointer') || tagL.includes('pointer');
        }
        if (node.id === 'cse202-overloading') {
          return titleL.includes('overload') || tagL.includes('function');
        }
        if (node.id === 'cse202-basics') {
          return !titleL.includes('pointer') && !titleL.includes('overload');
        }
        if (node.id === 'cse202-constructors') {
          return titleL.includes('constructor') || titleL.includes('destructor');
        }
        if (node.id === 'cse202-classes') {
          return !titleL.includes('constructor') && !titleL.includes('destructor');
        }
        if (node.id === 'cse202-operator-overload') {
          return true;
        }
        if (node.id === 'cse202-polymorphism') {
          return titleL.includes('virtual') || titleL.includes('polymorph');
        }
        if (node.id === 'cse202-abstract') {
          return titleL.includes('abstract') || titleL.includes('interface');
        }
        if (node.id === 'cse202-inheritance') {
          return !titleL.includes('virtual') && !titleL.includes('abstract');
        }
        if (node.id === 'cse202-templates') {
          return titleL.includes('template');
        }
        if (node.id === 'cse202-stl') {
          return true;
        }
        if (node.id === 'cse202-files') {
          return true;
        }

        return true;
      });

      map[node.id] = [...explicit, ...additional];
    }
    return map;
  }, [currentNodes, selectedSubject]);

  return <Flowchart key={selectedSubject} nodes={currentNodes} edges={edges}
      problems={nodeProblemsMap} subject={selectedSubject}>
    <div className="cm-tabs" role="group" aria-label="Course">
      {(['cse205','cse202'] as const).map(id =>
        <button key={id} aria-pressed={id === selectedSubject} onClick={() => select(id)}>{id.toUpperCase()}</button>)}
    </div>
  </Flowchart>;
}
