'use client';

import Link from 'next/link';
import { useRoadmapTrack } from '@/components/roadmap/useRoadmapTrack';
import { useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { WHIMSICAL_DSA_TREE, type WhimsicalTreeNode } from '@/data/whimsicalDsaTreeData';
import { getProblemsByIds } from '@/data/problems';
import { PracticeRows } from '@/components/roadmap/TopicDrawer';
import { ProblemModal } from '@/components/problems/ProblemModal';
import { matchesProblem, searchText } from '@/components/problems/labels';
import { useUserStore } from '@/store/userStore';
import type { Problem } from '@/types';
import '@/components/roadmap/map.css';
import './pattern-questions.css';

interface Group {
  id: string;
  heading: string;
  questions: Problem[];
}

function groups(node: WhimsicalTreeNode, path: string[] = []): Group[] {
  const titles = [...path, node.title];
  if (node.children?.length) return node.children.flatMap(child => groups(child, titles));
  const questions = getProblemsByIds(node.problemIds ?? []).map(problem =>
    node.applyToPractice ? {...problem, algorithmId:node.algorithmId} : problem);
  return [{id:node.id, heading:titles.join(' › '), questions}];
}

const categories = WHIMSICAL_DSA_TREE.map(node => ({
  id:node.id, title:node.title, color:node.color,
  groups:(node.children ?? []).flatMap(child => groups(child)),
}));

function uniqueIds(groups: Group[]) {
  return [...new Set(groups.flatMap(group => group.questions.map(p => p.id)))];
}

const ids = uniqueIds(categories.flatMap(category => category.groups));
const noFilters = { query:'', categoryId:'', level:'', status:'' };
const initiallyClosed = new Set(categories.slice(1).map(category => category.id));

export function PatternQuestions() {
  const [filters,setFilters] = useState(noFilters);
  const [closed,setClosed] = useState(initiallyClosed);
  const [problem,select] = useState<Problem | null>(null);
  const progress = useUserStore(s => s.problemProgress);
  useRoadmapTrack('global');
  const solved = (id:string) => progress[id]?.status === 'SOLVED';
  const total = ids.filter(solved).length;
  const { query, categoryId, level, status } = filters;
  const term = searchText(query);
  const filtering = Boolean(term || categoryId || level || status);
  const results = categories.filter(category => !categoryId || category.id === categoryId).map(category => ({
    ...category,
    groups:category.groups.map(group => ({
      ...group,
      questions:group.questions.filter(p => (!level || p.difficulty === level) &&
        (!status || solved(p.id) === (status === 'solved')) &&
        (searchText(category.title + ' ' + group.heading).includes(term) || matchesProblem(p, query))),
    })).filter(group => group.questions.length),
  })).filter(category => category.groups.length);
  const matches = uniqueIds(results.flatMap(category => category.groups)).length;

  function update(patch: Partial<typeof filters>) {
    const next = {...filters, ...patch};
    setFilters(next);
    // A manually collapsed branch must not hide a subsequent search result.
    setClosed(Object.values(next).some(Boolean) ? new Set() : initiallyClosed);
  }

  function toggle(id:string) {
    const next = new Set(closed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setClosed(next);
  }

  return <div className="cm-lesson pq-page">
    <header>
      <Link href="/roadmap/patterns"><ArrowLeft size={16}/>Back to pattern map</Link>
      <h1>DSA Pattern Questions</h1>
      <div className="cm-between">
        <b>{total} / {ids.length} solved</b>
        <progress aria-label="DSA pattern progress" value={total} max={ids.length}/>
      </div>
      <p>Questions can appear under several patterns. Each counts once toward your total.</p>
    </header>
    <div className="cm-search" role="search" aria-label="Pattern questions">
      <input type="search" className="cm-field" aria-label="Search problems" placeholder="Search questions or patterns" value={query} onChange={e=>update({query:e.target.value})}/>
      <select className="cm-field" aria-label="Pattern category" value={categoryId} onChange={e=>update({categoryId:e.target.value})}>
        <option value="">All categories</option>
        {categories.map(category=><option key={category.id} value={category.id}>{category.title}</option>)}
      </select>
      <select className="cm-field" aria-label="Difficulty" value={level} onChange={e=>update({level:e.target.value})}>
        <option value="">All levels</option><option value="easy">Easy</option>
        <option value="medium">Medium</option><option value="hard">Hard</option>
      </select>
      <select className="cm-field" aria-label="Progress" value={status} onChange={e=>update({status:e.target.value})}>
        <option value="">All progress</option><option value="solved">Solved</option><option value="unsolved">Unsolved</option>
      </select>
    </div>
    {filtering && <div className="cm-between pq-results">
      <span role="status">{matches ? matches+' unique '+(matches===1?'question':'questions') : 'No questions found.'}</span>
      <button className="cm-btn" onClick={()=>update(noFilters)}>Clear filters</button>
    </div>}
    {results.map(category=>{
      const visibleIds = uniqueIds(category.groups);
      return <details key={category.id} className="cm-panel" open={!closed.has(category.id)}>
        <summary className="cm-group-name" onClick={event=>{event.preventDefault(); toggle(category.id);}}>
          <i style={{background:category.color}}/>
          <h2>{category.title}</h2>
          <small>{visibleIds.filter(solved).length} / {visibleIds.length} solved</small>
          <ChevronDown size={17}/>
        </summary>
        {category.groups.map(group=><section key={group.id}>
          <h3>{group.heading}</h3>
          <PracticeRows problems={group.questions} select={select}/>
        </section>)}
      </details>;
    })}
    {problem && <ProblemModal problem={problem} onClose={()=>select(null)}/>}
  </div>;
}
