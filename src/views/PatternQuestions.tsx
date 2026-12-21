'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { WHIMSICAL_DSA_TREE, type WhimsicalTreeNode } from '@/data/whimsicalDsaTreeData';
import { getProblemsByIds } from '@/data/problems';
import { PracticeRows } from '@/components/roadmap/TopicDrawer';
import { ProblemModal } from '@/components/problems/ProblemModal';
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

export function PatternQuestions() {
  const [query,setQuery] = useState('');
  const [level,setLevel] = useState('');
  const [problem,select] = useState<Problem | null>(null);
  const progress = useUserStore(s => s.problemProgress);
  const count = (items:string[]) => items.filter(id => progress[id]?.status === 'SOLVED').length;
  const solved = count(ids);
  const term = query.trim().toLowerCase();
  const filtering = Boolean(term || level);
  const results = categories.map(category => ({
    ...category,
    groups:category.groups.map(group => ({
      ...group,
      questions:group.questions.filter(p => (!level || p.difficulty === level) &&
        [category.title,group.heading,p.title,p.platform,...p.topicTags].join(' ').toLowerCase().includes(term)),
    })).filter(group => group.questions.length),
  })).filter(category => category.groups.length);

  return <div className="cm-lesson pq-page">
    <header>
      <Link href="/roadmap/patterns"><ArrowLeft size={16}/>Back to pattern map</Link>
      <h1>DSA Pattern Questions</h1>
      <div className="cm-between">
        <b>{solved} / {ids.length} solved</b>
        <progress aria-label="DSA pattern progress" value={solved} max={ids.length}/>
      </div>
      <p>Questions can appear under several patterns. Each counts once toward your total.</p>
    </header>
    <div className="cm-search">
      <input type="search" className="cm-field" aria-label="Search problems" placeholder="Search questions or patterns" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select className="cm-field" aria-label="Difficulty" value={level} onChange={e=>setLevel(e.target.value)}>
        <option value="">All levels</option><option value="easy">Easy</option>
        <option value="medium">Medium</option><option value="hard">Hard</option>
      </select>
    </div>
    {!results.length && <p role="status">No questions found. Try another search or difficulty.</p>}
    {results.map((category,index)=>{
      const visibleIds = uniqueIds(category.groups);
      return <details key={category.id} className="cm-panel" open={filtering || index===0}>
        <summary className="cm-group-name">
          <i style={{background:category.color}}/>
          <h2>{category.title}</h2>
          <small>{count(visibleIds)} / {visibleIds.length} solved</small>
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
