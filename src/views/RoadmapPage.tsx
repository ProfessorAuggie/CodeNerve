'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CalendarDays, CodeXml, GitFork, Globe, GraduationCap, ListTree, Network } from 'lucide-react';
import { DSA_ROADMAP, CPP_PATH } from '../data/learningPaths';
import { GRAPH_NODES } from '../data/graphNodes';
import { WHIMSICAL_DSA_TREE } from '../data/whimsicalDsaTreeData';
import { getAllTopics, SUBJECTS } from '../data/syllabus';
import { getProblemsByTrack } from '../data/problems';
import { RoadmapView } from '../components/roadmap/RoadmapView';
import { DsaDependencyGraph } from '../components/roadmap/DsaDependencyGraph';
import { LpuAcademicGraph } from '../components/roadmap/LpuAcademicGraph';
import { DsaMindMapGraph } from '../components/roadmap/DsaMindMapGraph';
import { useUserStore } from '../store/userStore';
import '../components/roadmap/map.css';

const branches = WHIMSICAL_DSA_TREE.length;
const stats = {
  global: [
    [GRAPH_NODES.length+' Nodes', 'Prerequisite roadmap'],
    [DSA_ROADMAP.groups.length+' Units', 'Topic groups'],
    [branches+' Branches', 'DSA pattern tree'],
    [getProblemsByTrack('global').length+' Problems', 'Practice bank'],
  ],
  lpu: [
    [SUBJECTS.length+' Courses', 'CSE205 & CSE202'],
    [SUBJECTS.reduce((sum, s) => sum+s.units.length, 0)+' Units', 'Course syllabus'],
    [getAllTopics().length+' Topics', 'Study checklist'],
    [getProblemsByTrack('lpu').length+' Problems', 'Practice bank'],
  ],
};

export function RoadmapPage() {
  const { pathId } = useParams<{pathId?: string}>();
  const { activePortal, setActivePortal, updateStudentActivity } = useUserStore();
  const requested = ['cpp-path','cse202','cse205'].includes(pathId ?? '') ? 'lpu'
    : ['flowchart','dsa-roadmap','patterns'].includes(pathId ?? '') ? 'global' : undefined;
  const track = requested ?? activePortal;
  const academic = track === 'lpu';
  const roadmap = academic ? CPP_PATH : DSA_ROADMAP;
  const view = pathId === 'patterns' ? 'patterns' : pathId === roadmap.id ? 'list' : 'flowchart';
  const subject = pathId === 'cse202' ? 'cse202' : 'cse205';
  const tabs = [
    {id:'flowchart', path:academic ? subject : 'flowchart', Icon:GitFork, short:'Flowchart',
      name:academic ? 'LPU Academic Flowchart' : 'Global DSA Flowchart', tag:'Interactive'},
    {id:'list', path:roadmap.id, Icon:ListTree, short:academic ? 'C++ Units' : 'Topics',
      name:academic ? 'C++ & OOP Units' : 'Topic Groups List', tag:roadmap.groups.length+' Units'},
    ...academic ? [] : [{id:'patterns', path:'patterns', Icon:Network, short:'Patterns',
      name:'DSA Patterns Tree', tag:branches+' Branches'}],
    {id:'plans', path:'plans', Icon:CalendarDays, short:'Plans', name:'Plan by timeline', tag:'5 plans'},
  ];

  useEffect(() => {
    if (requested) setActivePortal(requested);
  }, [requested, setActivePortal]);
  useEffect(() => {
    updateStudentActivity(academic ? 'Studying the LPU roadmap' : 'Exploring the DSA roadmap');
  }, [academic, updateStudentActivity]);

  return <div className={view === 'patterns' ? 'cn-map cn-board' : 'cn-map'} data-track={track}>
    {view === 'patterns' ? <h1 className="sr-only">DSA Patterns</h1> : <header className="cm-head">
      <div>
        <span className="cm-track">{academic ? <><GraduationCap size={15}/>LPU · B.Tech CSE</> : <><Globe size={14}/>Global DSA · Any language</>}</span>
        <h1>{academic ? 'LPU Academic Flowchart & Units' : 'Global DSA Learning Roadmap'}</h1>
        <p>{academic ? 'Trace the connections between CSE205 and CSE202 topics and practice each course unit.'
          : 'Start with arrays and hashing, then follow the paths to graphs and dynamic programming. Open a topic to practice or watch an algorithm run.'}</p>
      </div>
      <Link className="cm-btn cm-primary" href={academic ? '/lpu' : '/problems'}>
        {academic ? <><GraduationCap size={16}/>LPU Portal</> : <><CodeXml size={16}/>Explore All Problems</>}
      </Link>
      <dl>{stats[track].map(([value,label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </header>}
    <nav className="cm-views" aria-label="Roadmap view">
      {tabs.map(({id, path, name, Icon, short, tag}) =>
        <Link key={id} href={'/roadmap/'+path} scroll={false} aria-current={view === id ? 'page' : undefined}>
          <Icon size={16}/><span>{name}</span><strong>{short}</strong><small>{tag}</small>
        </Link>)}
    </nav>
    {view === 'list' ? <RoadmapView key={roadmap.id} roadmap={roadmap}/> :
     view === 'patterns' ? <DsaMindMapGraph/> :
     academic ? <LpuAcademicGraph initialSubject={subject}/> : <DsaDependencyGraph/>}
  </div>;
}
