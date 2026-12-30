'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Bookmark, CodeXml, Search } from 'lucide-react';
import { PROBLEMS, getProblemsByTrack } from '../data/problems';
import { ProblemTable } from '../components/problems/ProblemTable';
import { ProblemModal } from '../components/problems/ProblemModal';
import { matchesProblem, statuses, tagLabel } from '../components/problems/labels';
import { useUserStore } from '../store/userStore';
import { APP_CONFIG } from '../lib/config';
import { AlgoNerveLinks } from '../components/AlgoNerveLinks';
import './practice.css';

const noFilters = { q: '', topic: '', platform: '', difficulty: '', status: '', saved: false };
const topicsByTrack = {
  global: new Set(getProblemsByTrack('global').flatMap(p => p.topicTags).filter(tag => !/^(lpu-|cse20)/.test(tag))),
  lpu: new Set(getProblemsByTrack('lpu').flatMap(p => p.topicTags)),
};

// Search parameters can change while the catalogue stays mounted, including on Back.
function Catalogue() {
  const params = useSearchParams();
  const active = useUserStore(s => s.activePortal);
  const setPortal = useUserStore(s => s.setActivePortal);
  const track = params.get('track');
  const topic = params.get('topic') ?? '';
  const other = active === 'lpu' ? 'global' : 'lpu';
  // A shared link to a track-only topic should not silently open the full catalogue.
  const portal = track === 'global' || track === 'lpu' ? track
    : !topicsByTrack[active].has(topic) && topicsByTrack[other].has(topic) ? other : active;
  useEffect(() => {
    if (portal !== active) setPortal(portal);
  }, [active, portal, setPortal]);
  return <ProblemBrowser key={portal + ':' + params.get('problem')} params={params} portal={portal} />;
}

function ProblemBrowser({ params, portal }: {
  params: Pick<URLSearchParams, 'get'>;
  portal: 'global' | 'lpu';
}) {
  const { problemProgress, bookmarks, updateStudentActivity } = useUserStore();
  const problems = useMemo(() => getProblemsByTrack(portal), [portal]);
  const platforms = Array.from(new Set(problems.map(p => p.platform))).sort();
  const topics = Array.from(topicsByTrack[portal]).sort();
  const filters = {
    q: params.get('q') ?? '',
    topic: topics.find(t => t === params.get('topic')) ?? '',
    platform: platforms.find(p => p === params.get('platform')) ?? '',
    difficulty: ['easy', 'medium', 'hard'].find(d => d === params.get('difficulty')) ?? '',
    status: Object.keys(statuses).find(s => s === params.get('status')) ?? '',
    saved: params.get('saved') === '1',
  };
  const [selected, select] = useState(() => {
    const id = params.get('problem');
    if (!id) return null;
    const match = (p: typeof problems[number]) => p.isActive && (p.id === id || p.slug === id);
    // A shared problem link can belong to the other track. Keep the user's chosen track intact.
    return problems.find(match) ?? PROBLEMS.find(match) ?? null;
  });
  function closeProblem() {
    select(null);
    if (params.get('problem')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('problem');
      window.history.replaceState(null, '', url);
    }
  }
  const [page, setPage] = useState(1);
  function update(patch: Partial<typeof filters>) {
    const url = new URL(window.location.href);
    for (const [key,value] of Object.entries(patch)) {
      if (value) url.searchParams.set(key, value === true ? '1' : value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', url);
    setPage(1);
  }
  const track = portal === 'lpu' ? 'LPU' : 'Global DSA';
  useEffect(() => {
    if (!selected) updateStudentActivity(`Browsing ${track} problems`);
  }, [track, selected, updateStudentActivity]);

  const featured = portal === 'lpu'
    ? ['cpp', 'oop', 'arrays', 'pointers', 'linked-list']
    : ['arrays', 'binary-search', 'linked-list', 'graphs', 'dynamic-programming'];
  const { q, topic, platform, difficulty, status, saved } = filters;
  // Next schedules URL updates in a transition. Keep keystrokes in the native
  // input so a delayed render cannot overwrite a newer character.
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (search.current && q === (new URLSearchParams(window.location.search).get('q') ?? '')) {
      search.current.value = q;
    }
  }, [q]);
  const visible = problems.filter(p =>
    (!topic || p.topicTags.includes(topic)) &&
    (!platform || p.platform === platform) &&
    (!difficulty || p.difficulty === difficulty) &&
    (!saved || bookmarks.includes(p.id)) &&
    (!status || (problemProgress[p.id]?.status ?? 'NOT_STARTED') === status) &&
    matchesProblem(p, q)
  );
  const solved = problems.filter(p => problemProgress[p.id]?.status === 'SOLVED').length;
  const review = problems.filter(p => problemProgress[p.id]?.status === 'REVISION_NEEDED').length;

  return <div className="cn-practice">
    <header className="pc-heading">
      <div>
        <h1><CodeXml />{portal === 'lpu' ? 'LPU problems' : 'Practice problems'}</h1>
        <p>{portal === 'lpu' ? 'CSE202 and CSE205' : 'Global DSA'} · {problems.length} problems</p>
      </div>
      <div className="pc-summary">
        <button aria-pressed={status === 'SOLVED'} onClick={() => update({status: status === 'SOLVED' ? '' : 'SOLVED'})}>{solved} solved</button>
        <button aria-pressed={status === 'REVISION_NEEDED'} onClick={() => update({status: status === 'REVISION_NEEDED' ? '' : 'REVISION_NEEDED'})}>{review} to revise</button>
      </div>
    </header>
    {params.get('problem') && !selected && <p role="status" className="pc-alert">
      Problem unavailable. Choose a different problem below.
      <button onClick={closeProblem}>Dismiss</button>
    </p>}
    <section className="pc-filters" aria-label="Problem filters">
      <label className="pc-search">
        <Search size={17} />
        <input ref={search} type="search" aria-label="Search problems" placeholder="Search problems, topics or sites" defaultValue={q} onChange={e => update({q: e.target.value})} />
      </label>
      <select aria-label="Topic" value={topic} onChange={e => update({topic: e.target.value})}>
        <option value="">All topics</option>
        {topics.map(t => <option key={t} value={t}>{tagLabel(t)}</option>)}
      </select>
      <select aria-label="Difficulty" value={difficulty} onChange={e => update({difficulty: e.target.value})}>
        <option value="">All levels</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
      <select aria-label="Platform" value={platform} onChange={e => update({platform: e.target.value})}>
        <option value="">All platforms</option>
        {platforms.map(p => <option key={p} value={p}>{APP_CONFIG.platforms[p].name}</option>)}
      </select>
      <select aria-label="Status" value={status} onChange={e => update({status: e.target.value})}>
        <option value="">All statuses</option>
        {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <button className="pc-btn" aria-pressed={saved} onClick={() => update({saved: !saved})}><Bookmark size={15}/>Saved</button>
      <div className="pc-shortcuts">
        {featured.filter(t => topics.includes(t)).map(t => <button key={t}
          onClick={() => update({ topic: t === topic ? '' : t })}
          aria-pressed={topic === t}>{tagLabel(t)}</button>)}
      </div>
    </section>
    {topic && <AlgoNerveLinks topic={topic}/>}
    <div className="pc-meta">
      <span role="status">{visible.length} {visible.length === 1 ? 'problem' : 'problems'}</span>
      {Object.values(filters).some(Boolean) && <button onClick={() => update(noFilters)}>Clear filters</button>}
    </div>
    <ProblemTable problems={visible} onSelectProblem={select} page={page} setPage={setPage} />
    <ProblemModal problem={selected} onClose={closeProblem} />
  </div>;
}

export function ProblemsPage() {
  return <Suspense fallback={<p className="cn-practice" role="status">Loading problems…</p>}><Catalogue /></Suspense>;
}
