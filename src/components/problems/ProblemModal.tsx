'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Bookmark, Check, Clock, Play, X } from 'lucide-react';
import type { Problem, ProblemStatus } from '../../types';
import { useUserStore } from '../../store/userStore';
import { APP_CONFIG } from '../../lib/config';
import { getAlgoNerveUrl } from '../../data/visualizers';
import { statuses, tagLabel, visualizerFor } from './labels';
import '../../views/practice.css';

interface ProblemModalProps {
  problem: Problem | null;
  onClose: () => void;
}

export function ProblemModal({ problem, onClose }: ProblemModalProps) {
  const account = useUserStore(state => state.user.id);
  if (!problem) return null;
  return <ProblemDetails key={account + ':' + problem.id} problem={problem} onClose={onClose}/>;
}

function ProblemDetails({ problem, onClose }: { problem: Problem; onClose: () => void }) {
  const { problemProgress, updateProblemStatus, bookmarks, toggleBookmark, updateStudentActivity, isStudentAuthenticated, user } = useUserStore();
  const track = useUserStore(state => state.activePortal);
  const canSave = isStudentAuthenticated && user.id !== 'guest';
  const current = problemProgress[problem.id];
  const status = current?.status ?? 'NOT_STARTED';
  const bookmarked = bookmarks.includes(problem.id);
  const [notes, setNotes] = useState(current?.notes ?? '');
  const [url, setUrl] = useState(current?.submissionUrl ?? '');
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const platform = APP_CONFIG.platforms[problem.platform].name;
  const visualizer = visualizerFor(problem);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    updateStudentActivity(`Practicing ${problem.title}`);
    return () => el.close();
  }, [problem.title, updateStudentActivity]);

  function close() {
    const dirty = notes !== (current?.notes ?? '') || url !== (current?.submissionUrl ?? '');
    if (canSave && dirty && !window.confirm('Discard your unsaved notes and solution link?')) return false;
    onClose();
    return true;
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSave) return;
    if (url.trim()) {
      try {
        const link = new URL(url.trim());
        if (link.username || link.password || !['http:', 'https:'].includes(link.protocol)) throw Error();
      } catch {
        setNotice('Enter an HTTP or HTTPS link without credentials.');
        return;
      }
    }
    updateProblemStatus(problem.id, status, notes, url.trim());
    setUrl(url.trim());
    setNotice('Saved. Check the sync status before signing out.');
  }

  function mark(value: ProblemStatus) {
    updateProblemStatus(problem.id, value);
  }

  return <dialog ref={dialog} className="pc-dialog" aria-labelledby={title}
    onCancel={e => { e.preventDefault(); close(); }}>
    <header>
      <div className="pc-facts">
        <span className="pc-difficulty" data-level={problem.difficulty}>{problem.difficulty}</span>
        <strong>{platform}</strong>
        {problem.estimatedTime && <span><Clock size={14}/>{problem.estimatedTime} min</span>}
      </div>
      {canSave && <button className="pc-icon" onClick={() => toggleBookmark(problem.id)}
        aria-label="Bookmark" aria-pressed={bookmarked}><Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'}/></button>}
      <button className="pc-icon" onClick={close} aria-label="Close problem"><X size={20}/></button>
    </header>
    <div className="pc-body">
      <div>
        <h2 id={title}>{problem.title}</h2>
        <p>{problem.description}</p>
        <div className="pc-tags">{[...new Set(problem.topicTags)].map(t => <Link key={t}
          href={'/problems?topic=' + encodeURIComponent(t) + '&track=' + (problem.track === 'both' ? track : problem.track ?? 'global')}
          onNavigate={event => { if (!close()) event.preventDefault(); }}
          aria-label={'Practice more · ' + tagLabel(t)}>{tagLabel(t)}</Link>)}</div>
        {problem.selfCheck && <section className="pc-check">
          <h3>Try this example</h3>
          <pre>{problem.selfCheck.example}</pre>
          <details>
            <summary>Check your result</summary>
            <pre>{problem.selfCheck.expected}</pre>
            <p>{problem.selfCheck.reason}</p>
          </details>
        </section>}
        {problem.platform !== 'codenerve' && <a className="pc-btn pc-primary" href={problem.externalUrl} target="_blank" rel="noopener noreferrer">
          Solve on {platform}{problem.selfCheck && ' Premium'}<ArrowUpRight size={16}/>
        </a>}
        {visualizer && <a aria-label={"AlgoNerve · "+visualizer.label} className="pc-visual-link" href={getAlgoNerveUrl(visualizer.algorithmId)} target="_blank" rel="noopener noreferrer">
          <strong><Play size={14}/>Related lesson · {visualizer.label}<ArrowUpRight size={14}/></strong>
          <span>{visualizer.description}</span>
        </a>}
      </div>
      {canSave ? <form onSubmit={save}>
        <fieldset>
          <legend>Progress</legend>
          <div className="pc-choices">
            {Object.entries(statuses).map(([key, label]) =>
              <button key={key} type="button" className="pc-btn" aria-pressed={status === key}
                onClick={() => mark(key as ProblemStatus)}>
                {status === key && <Check size={15}/>}{label}
              </button>)}
          </div>
        </fieldset>
        <label>Solution notes
          <textarea maxLength={65536} value={notes} onChange={e => { setNotes(e.target.value); setNotice(''); }} rows={4}
            placeholder="What worked? Which edge cases matter?"/>
        </label>
        <label>Solution link
          <input type="url" maxLength={4096} value={url} pattern="https?://.+" title="Use a link beginning with https:// or http://"
            onChange={e => { setUrl(e.target.value); setNotice(''); }} placeholder="https://"/>
        </label>
        <div className="pc-note-actions">
          <button className="pc-btn pc-primary">Save notes</button>
          <span role="status">{notice}</span>
        </div>
      </form> : <div className="pc-guest">
        <h3>Track your solution</h3>
        <p>Sign in to bookmark this problem, record your progress and save solution notes.</p>
        <Link className="pc-btn" href={{ pathname: '/login', query: { next: '/problems?problem=' + encodeURIComponent(problem.id) } }}>Sign in</Link>
      </div>}
    </div>
  </dialog>;
}
