'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, Bookmark, ChartColumn, Clock3, Pencil, Play,
  RotateCcw, Trash2, UserRound, type LucideIcon,
} from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { getProblemsByTrack, getProblemsByIds } from '../data/problems';
import { getAlgoNerveUrl } from '../data/visualizers';
import { ProblemModal } from '../components/problems/ProblemModal';
import { EditProfileModal } from '../components/common/EditProfileModal';
import { APP_CONFIG } from '../lib/config';
import type { Problem, ProblemProgress } from '../types';
import './practice.css';

const levels = ['easy', 'medium', 'hard'] as const;

function Activity({ solved }: { solved: ProblemProgress[] }) {
  // Wait for local calendar time rather than server UTC when grouping solved dates.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const refresh = () => setToday(new Date());
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const counts = new Map<string, number>();
  for (const record of solved) {
    if (!record.solvedAt) continue;
    const key = new Date(record.solvedAt).toDateString();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const days = Array.from({length: 7}, (_, i) => {
    const date = today && new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
    const key = date?.toDateString() ?? '';
    return { key, label: date?.toLocaleDateString('en', { weekday: 'short' }), count: counts.get(key) ?? 0 };
  });
  const high = Math.max(1, ...days.map(d => d.count));
  return <section className="pc-panel pc-report">
    <h2>Last 7 days <small>{days.reduce((sum, d) => sum + d.count, 0)} solved</small></h2>
    <ol className="pc-week" aria-label="Problems solved by date">
      {days.map(({ key, label, count }, i) =>
        <li key={i} title={key} aria-label={`${key}, ${count} solved`}>
          <strong>{count}</strong><div><span style={{height: count / high * 100 + '%'}}/></div>{label}
        </li>)}
    </ol>
  </section>;
}

function ProblemList({ items, open }: { items: Problem[]; open: (p: Problem) => void }) {
  return <ul className="pc-list">
    {items.map(problem => <li key={problem.id}>
      <button type="button" onClick={() => open(problem)} aria-haspopup="dialog">
        {problem.title}
        <small>{APP_CONFIG.platforms[problem.platform].name} · {problem.difficulty}</small>
      </button>
      {problem.algorithmId && <a className="pc-icon" href={getAlgoNerveUrl(problem.algorithmId)}
        target="_blank" rel="noopener noreferrer" aria-label={'Explore in AlgoNerve · '+problem.title}>
        <Play size={16}/>
      </a>}
      {!problem.selfCheck && <a className="pc-icon" href={problem.externalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Solve ${problem.title}`}>
        <ArrowUpRight size={18}/>
      </a>}
    </li>)}
  </ul>;
}

interface Queue {
  title: string;
  icon: LucideIcon;
  items: Problem[];
  tip: string;
  query: string;
}

export function DashboardPage() {
  const {
    user, problemProgress, bookmarks, customProblemSets, deleteCustomProblemSet, resetProgress,
    activePortal, isStudentAuthenticated, isAdminAuthenticated, updateStudentActivity,
  } = useUserStore();
  const [selected, select] = useState<Problem | null>(null);
  const [editing, edit] = useState(false);
  const [notice, setNotice] = useState('');
  const reset = useRef<HTMLDialogElement>(null);
  const signedIn = isStudentAuthenticated && user.id !== 'guest';
  const problems = getProblemsByTrack(activePortal);
  const solved = problems.filter(p => problemProgress[p.id]?.status === 'SOLVED');
  const solvedRate = problems.length ? Math.round(100 * solved.length / problems.length) : 0;
  const queues: Queue[] = [
    { title: 'To revise', icon: RotateCcw, query: 'status=REVISION_NEEDED',
      items: problems.filter(p => problemProgress[p.id]?.status === 'REVISION_NEEDED'),
      tip: 'Choose Revise on a problem to come back to it here.' },
    { title: 'Saved problems', icon: Bookmark, query: 'saved=1',
      items: problems.filter(p => bookmarks.includes(p.id)),
      tip: 'Use the bookmark icon to save a problem for later.' },
    { title: 'In progress', icon: Clock3, query: 'status=ATTEMPTED',
      items: problems.filter(p => problemProgress[p.id]?.status === 'ATTEMPTED'),
      tip: 'Mark a problem as Attempted to keep working on it.' },
  ];
  useEffect(() => {
    if (signedIn && !selected) updateStudentActivity('Viewing practice progress');
  }, [signedIn, updateStudentActivity, selected]);

  return <div className="cn-practice pc-dashboard">
    <header className="pc-heading">
      <div>
        <h1><ChartColumn/>Practice progress</h1>
        <p>{activePortal === 'lpu' ? 'LPU · CSE202 and CSE205' : 'Global DSA'} · {problems.length} problems</p>
      </div>
      <div className="pc-actions">
        {signedIn && <button className="pc-btn" onClick={() => reset.current?.showModal()}><RotateCcw size={15}/>Reset progress</button>}
        <Link href="/problems" className="pc-btn pc-primary">Practice <ArrowRight size={16}/></Link>
      </div>
    </header>
    <div className="pc-panel pc-profile">
      <UserRound size={20}/>
      <div>
        <h2>{signedIn ? user.name : isAdminAuthenticated ? 'Faculty mode' : 'Guest mode'}</h2>
        <p>{signedIn ? [user.university, user.semester && `Semester ${user.semester}`, user.registrationNumber, user.batch].filter(Boolean).join(' · ')
          : isAdminAuthenticated ? 'Leave faculty mode to view your personal progress.' : 'Sign in to sync solved problems, bookmarks and revision across devices.'}</p>
      </div>
      {signedIn && !user.id.startsWith('sb:') && <button className="pc-btn" onClick={() => edit(true)}><Pencil size={15}/>Edit profile</button>}
      <Link className="pc-btn" href={isAdminAuthenticated ? "/admin" : "/login?next=/dashboard"}>{isAdminAuthenticated ? "Faculty portal" : signedIn ? 'Switch account' : 'Sign in'}</Link>
    </div>
    {notice && <p className="pc-alert" role="status">{notice}<button onClick={() => setNotice('')}>Dismiss</button></p>}
    <div className="pc-charts">
      <section className="pc-panel pc-report">
        <h2>Problems solved <Link className="pc-inline" href="/problems?status=SOLVED">View solved <ArrowRight size={15}/></Link></h2>
        <div className="pc-totals">
          <div className="pc-ring" style={{ background: `conic-gradient(var(--accent) ${solvedRate}%, var(--soft) 0)` }}>
            <div><strong>{solvedRate}%</strong><span>{solved.length} / {problems.length}</span></div>
          </div>
          <div className="pc-levels">
            {levels.map(level => {
              const total = problems.filter(p => p.difficulty === level).length;
              const count = solved.filter(p => p.difficulty === level).length;
              return <Link key={level} href={`/problems?difficulty=${level}`} data-level={level}>
                <strong>{level}</strong><span>{count} / {total}</span>
                <div><span style={{width: (total ? count / total : 0) * 100 + '%'}}/></div>
              </Link>;
            })}
          </div>
        </div>
      </section>
      <Activity solved={solved.map(p => problemProgress[p.id])}/>
    </div>

    <div className="pc-queues">
      {queues.map(({ title, icon: Icon, query, items, tip }) =>
        <section className="pc-panel pc-report" key={title}>
          <h2><Icon size={17}/>{title}<small>{items.length}</small></h2>
          {items.length ? <>
            <ProblemList items={items.slice(0,5)} open={select}/>
            {items.length > 5 && <Link className="pc-inline" href={`/problems?${query}`}>View all <ArrowRight size={15}/></Link>}
          </> : <p>{tip}</p>}
        </section>)}
    </div>
    {signedIn && customProblemSets.length > 0 && <section className="pc-panel pc-report">
      <h2>My problem sets</h2>
      {customProblemSets.map(set => <details key={set.id}>
        <summary>{set.title} · {set.problemIds.length}</summary>
        <p>{set.description}</p>
        <ProblemList items={getProblemsByIds(set.problemIds)} open={select}/>
        <button className="pc-btn" onClick={() => {
          if (window.confirm(`Delete the set “${set.title}”? Your progress will be kept.`)) deleteCustomProblemSet(set.id);
        }}><Trash2 size={15}/>Delete set</button>
      </details>)}
    </section>}
    {signedIn && <dialog ref={reset} className="pc-dialog pc-reset" aria-labelledby="pc-reset-title">
      <h2 id="pc-reset-title">Reset both tracks?</h2>
      <p>This clears your problem statuses, notes, solution links, bookmarks, lesson completions and quiz scores for Global DSA and LPU across your synced devices. This cannot be undone.</p>
      <div className="pc-actions">
        <button className="pc-btn" onClick={() => reset.current?.close()}>Cancel</button>
        <button className="pc-btn pc-delete" onClick={() => {
          resetProgress();
          reset.current?.close();
          setNotice('Progress cleared for both tracks.');
        }}>Confirm reset</button>
      </div>
    </dialog>}
    <ProblemModal problem={selected} onClose={() => select(null)}/>
    {signedIn && editing && <EditProfileModal isOpen onClose={() => edit(false)} mode="student-self" onSuccess={setNotice}/>}
  </div>;
}
