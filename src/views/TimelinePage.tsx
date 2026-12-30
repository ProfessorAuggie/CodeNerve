'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRoadmapTrack } from '@/components/roadmap/useRoadmapTrack';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, Check, ChevronDown, ChevronRight, Clock3, Flag, Map, PlayCircle } from 'lucide-react';
import { resolvePlan, timelinePlans } from '@/data/timelinePlans';
import { getAlgoNerveUrl } from '@/data/visualizers';
import { useUserStore } from '@/store/userStore';
import './timeline.css';

const schedules = timelinePlans.map(resolvePlan);

export function TimelinePage() {
  const key = useSearchParams().get('plan');
  const preferredPlan = useUserStore(s => s.preferredPlan);
  const choosePlan = useUserStore(s => s.choosePlan);
  const plan = schedules.find(item => item.id === (key || preferredPlan)) ?? schedules[2];
  useRoadmapTrack('global');

  return <div className="tl-page cn-wrap">
    <Link className="tl-back" href="/roadmap"><Map size={16}/>Roadmap<ChevronRight size={14}/>Global DSA</Link>
    <h1>Plan by timeline</h1>
    <nav className="tl-plans" aria-label="Study duration">
      {schedules.map(item => <Link key={item.id} href={'/roadmap/plans?plan='+item.id}
        aria-current={item === plan ? 'page' : undefined} scroll={false}
        onNavigate={() => choosePlan(item.id)}>
        <strong>{item.name}</strong>
        <span><Clock3 size={14}/>{item.hoursPerDay} hrs/day</span>
      </Link>)}
    </nav>
    <Schedule key={plan.id} plan={plan}/>
  </div>;
}

function Schedule({plan}: {plan: ReturnType<typeof resolvePlan>}) {
  const progress = useUserStore(s => s.problemProgress);
  const update = useUserStore(s => s.updateProblemStatus);
  const solved = (id:string) => progress[id]?.status === 'SOLVED';
  const done = plan.ids.filter(solved).length;
  const total = plan.ids.length;
  const percent = total ? Math.floor(done*100/total) : 0;
  const [expanded, setExpanded] = useState(() => new Set([0]));
  const allOpen = expanded.size === plan.phases.length;

  return <>
    <section className="tl-overview" aria-label="Plan progress">
      <div>
        <h2 data-hours={plan.hoursPerDay+" hrs/day"}><CalendarDays size={21}/>{plan.name}</h2>
        <p>{plan.description}</p>
      </div>
      <div className="tl-progress">
        <div><strong aria-live="polite">{done} of {total} solved</strong><b>{percent}%</b></div>
        <progress aria-label="Problems solved" max={total || 1} value={done}/>
      </div>
    </section>
    <div className="tl-heading">
      <h2>Study schedule</h2>
      <button type="button" onClick={() => setExpanded(new Set(allOpen ? [] : plan.phases.map((_,i) => i)))}>
        {allOpen ? 'Collapse all' : 'Expand all'}
      </button>
    </div>
    {plan.phases.map(({label,topics,note},index) => {
      const open = expanded.has(index);
      const problems = topics.flatMap(t => t.problems);
      const count = problems.filter(p => solved(p.id)).length;
      const complete = problems.length > 0 && count === problems.length;
      return <section className="tl-phase" key={label}>
        <span className="tl-marker" data-complete={complete} aria-hidden="true">
          {complete ? <Check size={17}/> : !topics.length ? <Flag size={16}/> : index+1}
        </span>
        <div className="tl-panel">
          <h3><button type="button" aria-expanded={open} aria-controls={'phase-'+index}
            onClick={() => {
              const next = new Set(expanded);
              if (open) next.delete(index);
              else next.add(index);
              setExpanded(next);
            }}>
            <strong>{label}</strong>
            <span>{topics.length ? topics.map(t => t.name).join(' · ') : "Revision"}</span>
            {!!problems.length && <small>{count} / {problems.length} solved</small>}
            <ChevronDown size={18}/>
          </button></h3>
          <div id={'phase-'+index} hidden={!open}>
            {note && <p className="tl-note">{note}</p>}
            {topics.map(({name,topic,visualizer,problems}) => <div className="tl-topic" key={topic}>
              <h4>{visualizer ? <a target="_blank" rel="noopener noreferrer" href={getAlgoNerveUrl(visualizer)}
                aria-label={name+' · Open in AlgoNerve'} title="Open in AlgoNerve">{name}<PlayCircle size={16}/></a> : name}</h4>
              {!problems.length && <p className="tl-note">No matching problems in CodeNerve yet.</p>}
              <ul>{problems.map(problem => {
                const checked = solved(problem.id);
                return <li key={problem.id}>
                  <label>
                    <input type="checkbox" checked={checked} aria-label={'Solved · '+problem.title}
                      onChange={() => update(problem.id,checked ? 'NOT_STARTED' : 'SOLVED')}/>
                  </label>
                  <Link href={'/problems?problem='+encodeURIComponent(problem.id)} prefetch={false}>
                    <span>{problem.title}</span>
                    <small data-level={problem.difficulty}>{problem.difficulty}</small>
                    <ChevronRight size={16}/>
                  </Link>
                </li>;
              })}</ul>
            </div>)}
          </div>
        </div>
      </section>;
    })}
  </>;
}
