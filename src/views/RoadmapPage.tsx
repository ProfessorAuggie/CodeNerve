'use client';

import { useEffect, useState } from 'react';
import { Link, useParams } from '../lib/router';
import { ArrowRight, GitFork, List, Network } from 'lucide-react';
import { DSA_ROADMAP, CPP_PATH } from '../data/learningPaths';
import { RoadmapView } from '../components/roadmap/RoadmapView';
import { DsaDependencyGraph } from '../components/roadmap/DsaDependencyGraph';
import { LpuAcademicGraph } from '../components/roadmap/LpuAcademicGraph';
import { DsaMindMapGraph } from '../components/roadmap/DsaMindMapGraph';
import { useUserStore } from '../store/userStore';
import '../components/roadmap/map.css';

const tabs = [
  { value: 'flowchart', label: 'Flowchart', Icon: GitFork },
  { value: 'list', label: 'Topics', Icon: List },
  { value: 'patterns', label: 'Patterns', Icon: Network },
] as const;

export function RoadmapPage() {
  const { pathId } = useParams<{pathId: string}>();
  const { activePortal, setActivePortal, updateStudentActivity } = useUserStore();
  const requested = ['cpp-path','cse202','cse205'].includes(pathId) ? 'lpu'
    : ['dsa-roadmap','patterns'].includes(pathId) ? 'global' : undefined;
  useEffect(() => {
    if (requested) setActivePortal(requested);
  }, [requested, setActivePortal]);
  useEffect(() => {
    updateStudentActivity(activePortal === 'lpu' ? 'Studying the LPU roadmap' : 'Exploring the DSA roadmap');
  }, [activePortal, updateStudentActivity]);
  return <TrackMap key={activePortal + pathId} academic={activePortal === 'lpu'} path={pathId}/>;
}

function TrackMap({academic, path}: { academic: boolean; path?: string }) {
  const [view, setView] = useState<typeof tabs[number]['value']>(
    path === 'patterns' && !academic ? 'patterns' :
    path === 'cpp-path' || path === 'dsa-roadmap' ? 'list' : 'flowchart'
  );
  return <div className="cn-map">
    <header className="cm-head">
      <div>
        <h1>{academic ? 'LPU roadmap' : 'DSA roadmap'}</h1>
        <p>{academic ? 'Explore the CSE202 and CSE205 course maps or review C++ topics.' : 'Follow the connections between topics and pick a problem to practice.'}</p>
      </div>
      <Link className="cm-btn cm-primary" to={academic ? '/lpu' : '/problems'}>
        {academic ? 'LPU portal' : 'All problems'}<ArrowRight size={16}/>
      </Link>
    </header>
    <div className="cm-tabs" role="group" aria-label="Roadmap view">
      {tabs.slice(0, academic ? 2 : 3).map(({value, label, Icon}) =>
        <button key={value} onClick={() => setView(value)} aria-pressed={view === value}>
          <Icon size={17}/>{academic && value === 'list' ? 'C++ topics' : label}
        </button>)}
    </div>
    {view === 'list' ? <RoadmapView roadmap={academic ? CPP_PATH : DSA_ROADMAP}/> :
     view === 'patterns' ? <DsaMindMapGraph/> :
     academic ? <LpuAcademicGraph initialSubject={path === 'cse202' ? 'cse202' : 'cse205'}/> : <DsaDependencyGraph/>}
  </div>;
}
