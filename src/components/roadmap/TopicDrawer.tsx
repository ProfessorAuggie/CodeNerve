import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, CheckCircle2, Circle, Play, X } from 'lucide-react';
import type { Problem } from '../../types';
import { useUserStore } from '../../store/userStore';
import { Link } from '../../lib/router';
import { APP_CONFIG } from '../../lib/config';
import { getAlgoNerveUrl } from '../../data/visualizers';
import { ProblemModal } from '../problems/ProblemModal';
import { statuses, tagLabel } from '../problems/labels';

interface TopicDrawerProps {
  onClose: () => void;
  title: string;
  description?: string;
  category?: string;
  rule?: string;
  relatedTopic?: string;
  prerequisites?: string[];
  visualizerId?: string;
  problems: Problem[];
}

export function PracticeRows({problems, select}: {problems: Problem[]; select: (p: Problem) => void}) {
  const { problemProgress, bookmarks, updateProblemStatus, toggleBookmark } = useUserStore();
  return <ul className="cm-practice">
    {problems.map(p => {
      const status = problemProgress[p.id]?.status || 'NOT_STARTED';
      const solved = status === 'SOLVED';
      const saved = bookmarks.includes(p.id);
      return <li key={p.id}>
        <button className="cm-tool" aria-pressed={solved} title={solved ? 'Undo completion' : 'Mark as solved'}
          aria-label={'Solved · '+p.title} onClick={() => updateProblemStatus(p.id, solved ? 'NOT_STARTED' : 'SOLVED')}>
          {solved ? <CheckCircle2 size={19}/> : <Circle size={19}/>}
        </button>
        <button className="cm-problem-title" onClick={() => select(p)} aria-haspopup="dialog">
          {p.title}
          <small>{APP_CONFIG.platforms[p.platform].name} · {p.difficulty} · {p.estimatedTime} min{status !== 'NOT_STARTED' && ' · '+statuses[status]}</small>
        </button>
        <button className="cm-tool" aria-label={'Bookmark '+p.title} aria-pressed={saved} onClick={() => toggleBookmark(p.id)}>
          <Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/>
        </button>
        <a className="cm-btn cm-solve" href={p.externalUrl} target="_blank" rel="noopener noreferrer" aria-label={'Solve '+p.title}>
          <span>Solve</span><ArrowUpRight size={15}/>
        </a>
      </li>;
    })}
  </ul>;
}

export function TopicDrawer({title, description, problems, category, visualizerId, prerequisites, rule, relatedTopic, onClose}: TopicDrawerProps) {
  const [query, search] = useState('');
  const [level, filter] = useState('');
  const [problem, select] = useState<Problem | null>(null);
  const progress = useUserStore(s => s.problemProgress);
  const authOpen = useUserStore(s => s.isAuthModalOpen);
  const drawer = useRef<HTMLDialogElement>(null);
  const solved = problems.filter(p => progress[p.id]?.status === 'SOLVED').length;
  const filtered = problems.filter(p => (!level || p.difficulty === level) &&
    (p.title+' '+p.platform+' '+p.topicTags.join(' ')).toLowerCase().includes(query.trim().toLowerCase()));

  // Keep the topic and filters while the problem or login dialog has focus.
  useEffect(() => {
    if (authOpen || problem) return;
    const dialog = drawer.current!;
    dialog.showModal();
    return () => dialog.close();
  }, [authOpen,problem]);

  return <>
    <dialog ref={drawer} aria-labelledby="cm-title" className="cm-drawer"
      onCancel={onClose} onClick={e => {if (e.target === e.currentTarget) onClose();}}>
      <div className="cm-inner">
        <div className="cm-between">
          <div className="cm-label">{category}</div>
          <button className="cm-btn" aria-label="Close topic" onClick={onClose}><X size={18}/></button>
        </div>
        <h2 id="cm-title">{title}</h2>
        {description && <p>{description}</p>}
        {rule && <p><b>Key idea</b> · {rule}</p>}
        {!!prerequisites?.length && <p><b>Before you start</b> · {prerequisites.join(' · ')}</p>}
        {visualizerId && <a href={getAlgoNerveUrl(visualizerId)} className="cm-btn cm-primary" target="_blank" rel="noopener noreferrer">
          <Play size={16}/>Open in AlgoNerve<ArrowUpRight size={15}/>
        </a>}
        {problems.length > 0 ? <>
          <div className="cm-between cm-progress"><h3>Practice</h3><span>{solved} / {problems.length} solved</span></div>
          <progress value={solved} max={problems.length} aria-label="Solved problems"/>
          <div className="cm-search">
            <input type="search" placeholder="Search problems" aria-label="Search problems" className="cm-field" value={query} onChange={e => search(e.target.value)}/>
            <select className="cm-field" aria-label="Difficulty" value={level} onChange={e => filter(e.target.value)}>
              <option value="">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
          </div>
          <PracticeRows problems={filtered} select={select}/>
          {!filtered.length && <p role="status">No matches. Try a different search or difficulty.</p>}
        </> : <div className="cm-actions">
          <Link className="cm-btn" to={relatedTopic ? '/problems?topic='+encodeURIComponent(relatedTopic) : '/problems'}>
            {relatedTopic ? 'Related problems · '+tagLabel(relatedTopic) : 'Browse problems'}
          </Link>
        </div>}
      </div>
    </dialog>
    {problem && <ProblemModal problem={problem} onClose={() => select(null)}/>}
  </>;
}
