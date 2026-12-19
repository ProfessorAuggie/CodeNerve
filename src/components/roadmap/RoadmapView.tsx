import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, BookOpen, Play } from 'lucide-react';
import { Link } from '../../lib/router';
import { useUserStore } from '../../store/userStore';
import { getProblemsByIds } from '../../data/problems';
import { getTopicById } from '../../data/syllabus';
import { getLessonById } from '../../data/lessons';
import { getAlgoNerveUrl, getVisualizerByAlgorithmId } from '../../data/visualizers';
import { PracticeRows } from './TopicDrawer';
import { ProblemModal } from '../problems/ProblemModal';
import type { LearningPath, Problem } from '../../types';

export function RoadmapView({roadmap}: {roadmap: LearningPath}) {
  const [expanded, setExpanded] = useState(new Set([roadmap.groups[0].id]));
  const [selected, select] = useState<Problem | null>(null);
  const {completedLessons, problemProgress} = useUserStore();
  const groups = roadmap.groups.map(group => ({
    ...group,
    problems: getProblemsByIds(group.items.filter(i => i.type === 'problem').map(i => i.referenceId))
  }));
  const all = [...new Set(groups.flatMap(g => g.problems))];
  const solved = (problems: Problem[]) => problems.filter(p => problemProgress[p.id]?.status === 'SOLVED').length;
  return <div className="cm-list">
    <div className="cm-controls">
      <span className="cm-stat">{solved(all)} / {all.length} problems solved</span>
      <button className="cm-btn" onClick={() => setExpanded(new Set(groups.map(g => g.id)))}>Expand all</button>
      <button className="cm-btn" onClick={() => setExpanded(new Set())}>Collapse all</button>
    </div>
    {groups.map(group => {
      const isOpen = expanded.has(group.id);
      const before = group.prerequisites.map(id => groups.find(g => g.id === id)?.title).filter(Boolean);
      return <section key={group.id}>
        <h2><button aria-expanded={isOpen} className="cm-group-name" onClick={() => {
          const next = new Set(expanded);
          if (isOpen) next.delete(group.id);
          else next.add(group.id);
          setExpanded(next);
        }}>
          <span>{String(group.order).padStart(2,'0')}</span>
          {group.title}
          <small>{group.problems.length ? solved(group.problems)+' / '+group.problems.length+' solved' : 'Theory'}</small>
          <ChevronDown size={18}/>
        </button></h2>
        {isOpen && <div className="cm-details">
          <p>{group.description}</p>
          {!!before.length && <p><b>Previous topics</b> · {before.join(', ')}</p>}
          <div className="cm-actions">
            {group.items.map(({id,type,referenceId: ref}) => {
              if (type === 'lesson') {
                const topic = getTopicById(ref) || getLessonById(ref);
                return topic && <Link className="cm-btn" key={id} to={'/lesson/'+ref}>
                  {completedLessons.includes(ref) ? <Check size={16}/> : <BookOpen size={16}/>}{topic.title}
                </Link>;
              }
              if (type === 'visualization') return <a className="cm-btn" key={id} href={getAlgoNerveUrl(ref)} target="_blank" rel="noopener noreferrer">
                <Play size={15}/>{getVisualizerByAlgorithmId(ref)?.label || ref.replaceAll('-',' ')}<ArrowUpRight size={15}/>
              </a>;
              return null;
            })}
          </div>
          <PracticeRows problems={group.problems} select={select}/>
        </div>}
      </section>;
    })}
    {selected && <ProblemModal problem={selected} onClose={() => select(null)}/>}
  </div>;
}
