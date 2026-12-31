import { useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Circle, Hourglass, Play, RotateCcw } from 'lucide-react';
import type { Problem } from '../../types';
import { useUserStore } from '../../store/userStore';
import { APP_CONFIG } from '../../lib/config';
import { getAlgoNerveUrl } from '../../data/visualizers';
import { statuses, tagLabel, visualizerFor } from './labels';

interface ProblemTableProps {
  problems: Problem[];
  onSelectProblem: (problem: Problem) => void;
  page: number;
  setPage: (page: number) => void;
}

const icons = { SOLVED: CheckCircle2, NOT_STARTED: Circle, ATTEMPTED: Hourglass, REVISION_NEEDED: RotateCcw };

export function ProblemTable({ problems, onSelectProblem, page, setPage }: ProblemTableProps) {
  const { problemProgress, updateProblemStatus, bookmarks, toggleBookmark } = useUserStore();
  const [size, setSize] = useState(25);
  const table = useRef<HTMLTableElement>(null);
  const limit = size || problems.length;
  if (!problems.length) return <div className="pc-panel pc-empty">
    <h2>No matching problems</h2>
    <p>Try a shorter search or clear the filters.</p>
  </div>;

  const pages = Math.ceil(problems.length / limit);
  const current = Math.min(page, pages);
  const offset = (current - 1) * limit;
  const rows = problems.slice(offset, offset + limit);

  function turn(next: number) {
    setPage(next);
    table.current?.focus({ preventScroll: true });
    table.current?.scrollIntoView({ block: 'start' });
  }

  return <div className="pc-panel">
    <table className="pc-table" ref={table} tabIndex={-1} aria-label={`Problems, page ${current} of ${pages}`}>
      <thead>
        <tr><th>Status</th><th>Problem</th><th>Platform</th><th>Level</th><th>AlgoNerve</th><th>Practice</th><th>Save</th></tr>
      </thead>
      <tbody>
        {rows.map(p => {
          const status = problemProgress[p.id]?.status ?? 'NOT_STARTED';
          const solved = status === 'SOLVED';
          const Icon = icons[status] ?? Circle;
          const saved = bookmarks.includes(p.id);
          const platform = APP_CONFIG.platforms[p.platform].name;
          const vis = visualizerFor(p);
          const action = solved ? 'Mark as not started' : 'Mark as solved';
          return <tr key={p.id}>
            <td className="pc-status"><button className="pc-icon" data-status={status}
              aria-label={`${action} · ${p.title} · ${statuses[status]}`} title={`${statuses[status]} · ${action}`}
              onClick={() => updateProblemStatus(p.id, solved ? 'NOT_STARTED' : 'SOLVED')}>
              <Icon size={19} />
            </button></td>
            <th scope="row"><button className="pc-problem" onClick={() => onSelectProblem(p)} aria-haspopup="dialog" aria-label={p.title}>
              {p.title}
              <small>{p.topicTags.slice(0, 3).map(tagLabel).join(' · ')}{p.topicTags.length > 3 && ` +${p.topicTags.length - 3}`}</small>
            </button></th>
            <td className="pc-site">{platform}</td>
            <td className="pc-level"><span className="pc-difficulty" data-level={p.difficulty}>{p.difficulty}</span></td>
            <td className="pc-visual">{vis ? <a href={getAlgoNerveUrl(vis.algorithmId)} className="pc-inline" title={vis.label}
              target="_blank" rel="noopener noreferrer" aria-label={`Visualize · ${vis.label}`}>
              <Play size={14}/>Visualize
            </a> : <span className="pc-dash">—</span>}</td>
            <td className="pc-solve">{p.selfCheck ?
              <button type="button" className="pc-inline" aria-haspopup="dialog" aria-label={`Practice ${p.title}`}
                onClick={() => onSelectProblem(p)}>Practice</button> : <a className="pc-inline" href={p.externalUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`Solve ${p.title} on ${platform}`}>Solve <ArrowUpRight size={15}/></a>}</td>
            <td className="pc-save"><button className="pc-icon" onClick={() => toggleBookmark(p.id)}
              aria-label={`Bookmark ${p.title}`} aria-pressed={saved} title={saved ? 'Remove bookmark' : 'Bookmark'}>
              <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
            </button></td>
          </tr>;
        })}
      </tbody>
    </table>
    <div className="pc-pagination">
      <span aria-live="polite">{offset + 1}–{offset + rows.length} of {problems.length}</span>
      <label>Per page <select value={size} onChange={e => { setSize(Number(e.target.value)); turn(1); }}>
        {[25, 50, 100, 0].map(n => <option key={n} value={n}>{n || 'All'}</option>)}
      </select></label>
      {pages > 1 && <div>
        <button className="pc-icon" disabled={current <= 1} aria-label="Previous page" onClick={() => turn(current - 1)}><ChevronLeft size={18}/></button>
        {current} / {pages}
        <button className="pc-icon" disabled={current >= pages} aria-label="Next page" onClick={() => turn(current + 1)}><ChevronRight size={18}/></button>
      </div>}
    </div>
  </div>;
}
