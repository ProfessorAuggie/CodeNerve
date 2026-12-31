import { useRouter } from 'next/navigation';
import { CSE205_NODES, CSE202_NODES, CSE205_EDGES, CSE202_EDGES, graphProblems } from '../../data/graphNodes';
import { Flowchart } from './Flowchart';

export { CSE202_NODES, CSE205_NODES };

type Subject = 'cse202' | 'cse205';

const practice = {
  cse202: graphProblems(CSE202_NODES),
  cse205: graphProblems(CSE205_NODES),
};

export function LpuAcademicGraph({ initialSubject = 'cse205' }: { fitScreen?: boolean; initialSubject?: Subject }) {
  const router = useRouter();
  const selectedSubject = initialSubject;
  const currentNodes = selectedSubject === 'cse205' ? CSE205_NODES : CSE202_NODES;
  const edges = selectedSubject === 'cse205' ? CSE205_EDGES : CSE202_EDGES;

  return <Flowchart key={selectedSubject} nodes={currentNodes} edges={edges}
      problems={practice[selectedSubject]} subject={selectedSubject}>
    <div className="cm-tabs" role="group" aria-label="Course">
      {(['cse205','cse202'] as const).map(id =>
        <button key={id} aria-pressed={id === selectedSubject} onClick={() => router.push('/roadmap/'+id, {scroll:false})}>{id.toUpperCase()}</button>)}
    </div>
  </Flowchart>;
}
