'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, GraduationCap, LayoutGrid, List, Map, Pause, Play, RotateCcw } from 'lucide-react';
import { getProblemsByTrack } from '@/data/problems';
import { useUserStore } from '@/store/userStore';
import SearchDemo from '@/components/home/SearchDemo';
import { illustrationDefs, topicArt } from '@/components/home/topics';
import { examples } from '@/components/home/examples';
import { homeTopics as topics, homePracticeUrl } from '@/data/homePractice';
import './home.css';

const visualizers=[['Bubble sort','bubble-sort'],['Binary search','binary-search'],['Linked list','singly-linked-list'],['Breadth-first search','bfs'],["Dijkstra’s algorithm",'dijkstra'],['Binary search tree','bst']] as const;

function Examples() {
  const track = useUserStore(state => state.activePortal);
  const [example,select]=useState(0);
  const [frame,go]=useState(0);
  const [playing,play]=useState(false);
  const {id,title,code,description,lang,timeComplexity,spaceComplexity,traceSteps}=examples[example];
  const end=traceSteps.length-1;
  useEffect(()=>{
    if (!playing) return;
    const timer=window.setTimeout(()=>{
      go(Math.min(frame+1,end));
      if(frame+1>=end) play(false);
    },2200);
    return ()=>window.clearTimeout(timer);
  },[playing,frame,end]);
  function seek(i:number){play(false);go(i)}
  return <section className="cn-section">
    <h2>Code walkthroughs</h2>
    <div className="cn-examples">
      <div>
        <div className="cn-tabs">{examples.map((e,i)=><button key={e.id} type="button" aria-pressed={i===example}
          onClick={()=>{select(i);seek(0)}}>{e.title}</button>)}</div>
        <h3>{title}</h3>
        <p>{description}</p>
        <dl><div><dt>Time</dt><dd>{timeComplexity}</dd></div><div><dt>Space</dt><dd>{spaceComplexity}</dd></div></dl>
        <div className="cn-explanation" role="status"><strong>Step {frame+1} of {end+1}</strong><p>{traceSteps[frame]}</p></div>
        <div className="cn-controls">
          <button aria-label="Previous code step" disabled={!frame} onClick={()=>seek(frame-1)}><ChevronLeft/></button>
          <button className="cn-play" aria-label={playing?'Pause code':'Play code'} onClick={()=>{if(frame===end)go(0);play(!playing)}}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}</button>
          <button aria-label="Next code step" disabled={frame===end} onClick={()=>seek(frame+1)}><ChevronRight/></button>
          <button aria-label="Restart code" onClick={()=>seek(0)}><RotateCcw size={17}/></button>
          <Link className="cn-try" href={homePracticeUrl(id, track)}>Practice {title} <ArrowRight size={15}/></Link>
        </div>
      </div>
      <div className="cn-source"><strong>{lang}</strong><pre tabIndex={0}><code>{code}</code></pre></div>
    </div>
  </section>;
}

export function HomePage() {
  const {activePortal,problemProgress,chooseTrack}=useUserStore();
  const [list,showList]=useState(false);
  const academic=activePortal==='lpu';
  const problems=getProblemsByTrack(activePortal);
  const solved=problems.filter(p=>problemProgress[p.id]?.status==='SOLVED').length;
  return <div className="cn-home cn-wrap">
    <div aria-hidden="true" dangerouslySetInnerHTML={{__html:illustrationDefs}}/>
    <div className="cn-hero">
      <div className="cn-copy">
        <h1>Practice coding, <br/><span>topic by topic.<svg viewBox="0 0 420 17" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14Q175 -7 417 10Q182 2 3 17Z" fill="#08bda9" stroke="#08bda9" strokeWidth="3" strokeLinejoin="round"/></svg></span></h1>
        <p>{academic?'Work through C++ and data structures exercises from CSE202 and CSE205.':'Pick a topic, solve a problem, and track which ones to revisit before your next interview.'}</p>
        <div className="cn-actions">
          <Link href="/problems">{solved?'Continue practice':'Start practicing'} <ArrowRight size={18}/></Link>
          <Link href="/roadmap"><Map size={17}/> View roadmap</Link>
        </div>
      </div>
      <SearchDemo/>
    </div>
    <section className="cn-section" aria-labelledby="practice-topics">
      <div className="cn-row">
        <h2 id="practice-topics">Practice by topic <small>{topics[activePortal].length}</small></h2>
        <div className="cn-view">
          <button aria-label="Grid view" aria-pressed={!list} onClick={()=>showList(false)}><LayoutGrid size={17}/></button>
          <button aria-label="List view" aria-pressed={list} onClick={()=>showList(true)}><List size={18}/></button>
        </div>
      </div>
      <div className={list?'cn-topics cn-list':'cn-topics'}>
        {topics[activePortal].map(([slug,name,art],i)=>{
          const questions=problems.filter(p=>p.topicTags.includes(slug));
          const finished=questions.filter(p=>problemProgress[p.id]?.status==='SOLVED').length;
          return <Link href={'/problems?topic='+slug+'&track='+activePortal} key={slug}>
            <span className="cn-number">{String(i+1).padStart(2,'0')}</span>
            <div className="cn-illustration" dangerouslySetInnerHTML={{__html:topicArt[art]}}/>
            <h3>{name}</h3>
            <span className="cn-total">{finished?finished+' / '+questions.length+' solved':questions.length+' problems'}</span>
            <ArrowUpRight size={18}/>
          </Link>;
        })}
      </div>
      <div className="cn-catalogue">
        <Link href="/problems">All {problems.length} problems <ArrowRight size={16}/></Link>
        <Link href="/dashboard">{solved} solved · View progress</Link>
      </div>
    </section>
    <section className="cn-section cn-routes" aria-label="Study tracks">
      <Link href="/roadmap/patterns" onClick={()=>chooseTrack('global')}><Map/><span><strong>Global DSA</strong>Follow a roadmap of coding patterns and problems.</span><ArrowRight/></Link>
      <Link href="/lpu" onClick={()=>chooseTrack('lpu')}><GraduationCap/><span><strong>LPU courses</strong>Study C++ and data structures by syllabus unit.</span><ArrowRight/></Link>
    </section>
    <Examples/>
    <section className="cn-section"><h2>Explore in AlgoNerve</h2>
      <div className="cn-resources">{visualizers.map(([name,id])=><div key={id}>
        <a href={'https://algonerve.vercel.app/visualize/'+id} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={15}/></a>
        <Link aria-label={'Practice '+name} href={homePracticeUrl(id, activePortal)}>Practice<ArrowRight size={15}/></Link>
      </div>)}</div>
    </section>
  </div>;
}
