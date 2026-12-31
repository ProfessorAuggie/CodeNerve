'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight, ArrowUpRight, Award, BookMarked, BookOpen, Check, ChevronDown,
  Code2, GraduationCap, Layers, ListChecks, Map, Search, Terminal,
} from 'lucide-react';
import { Link } from '../lib/router';
import {
  SUBJECTS, getSubjectById, LPU_CHECKLIST_DATA,
  CSE202_TEXTBOOKS, CSE202_REFERENCES, CSE202_COURSE_OUTCOMES, CSE202_PRACTICALS,
  CSE205_TEXTBOOKS, CSE205_REFERENCES, CSE205_COURSE_OUTCOMES, CSE205_PRACTICALS,
} from '../data/syllabus';
import { getLessonsByTopic } from '../data/lessons';
import { VISUALIZER_MAPPINGS, getAlgoNerveUrl, getVisualizerByAlgorithmId } from '../data/visualizers';
import { getProblemById, getProblemsByIds } from '../data/problems';
import { useUserStore } from '../store/userStore';
import { ProblemModal } from '../components/problems/ProblemModal';
import type { Problem, Subject, Topic } from '../types';
import './academic.css';

// The same subject selection works for shared links, the portal and its /university alias.
export function useAcademicSubject(defaultId: string) {
  const params = useSearchParams();
  const subjectId = params.get('subject')?.toLowerCase() || defaultId;
  const chooseTrack = useUserStore(state => state.chooseTrack);
  const needsLpu = useUserStore(state => state.activePortal !== 'lpu' || !state.hasChosenTrack);
  const updateActivity = useUserStore(state => state.updateStudentActivity);
  const subject = getSubjectById(subjectId) ?? getSubjectById(defaultId) ?? SUBJECTS[0];
  const unit = subject.units.find(u => u.number === Number(params.get('unit')))?.number;

  useEffect(() => {
    if (needsLpu) chooseTrack('lpu');
  }, [chooseTrack, needsLpu]);
  useEffect(() => {
    updateActivity(`Studying LPU · ${subject.code}`);
  }, [subject.code, updateActivity]);

  function selectSubject(id: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('subject', id);
    url.searchParams.delete('unit');
    window.history.replaceState(null, '', url);
  }
  return { subject, selectSubject, unit };
}

type CourseProps = { subject: Subject; selectSubject: (id: string) => void };

export function CoursePicker({ subject, selectSubject }: CourseProps) {
  const completed = useUserStore(state => state.completedLessons);
  return (
    <div className="ac-picker" role="group" aria-label="Select course">
      {SUBJECTS.map(course => {
        const topics = course.units.flatMap(unit => unit.topics);
        const count = topics.filter(topic => completed.includes(topic.id)).length;
        return (
          <button key={course.id} type="button" aria-pressed={course.id === subject.id} onClick={() => selectSubject(course.id)}>
            <span className="ac-code">{course.code}</span>
            <span className="ac-course-name">{course.name}</span>
            <span className="ac-meter" aria-hidden="true"><span style={{ width: `${100 * count / topics.length}%` }} /></span>
            <span className="ac-count">{count} of {topics.length} topics complete</span>
          </button>
        );
      })}
    </div>
  );
}

type PracticeProps = { onOpen: (problem: Problem) => void };

function PracticeList({ ids, onOpen }: { ids: string[] } & PracticeProps) {
  const progress = useUserStore(state => state.problemProgress);
  const problems = getProblemsByIds(ids);
  if (!problems.length) return null;
  return (
    <div className="ac-practice" role="group" aria-label="Practice problems">
      {problems.map(problem => (
        <button key={problem.id} type="button" aria-haspopup="dialog" onClick={() => onOpen(problem)}>
          {progress[problem.id]?.status === 'SOLVED'
            ? <><Check size={15} /><span className="sr-only">Solved</span></>
            : <Terminal size={15} />}
          {problem.title}
        </button>
      ))}
    </div>
  );
}

function TopicRow({ topic, onOpen }: { topic: Topic } & PracticeProps) {
  const done = useUserStore(state => state.completedLessons.includes(topic.id));
  const markComplete = useUserStore(state => state.markLessonComplete);
  const lessons = getLessonsByTopic(topic.id);
  const visualizers = VISUALIZER_MAPPINGS.filter(v =>
    v.topicIds.includes(topic.id) || v.algorithmId === topic.visualizerId || v.id === topic.visualizerId
  );
  return (
    <article className="ac-topic">
      <button type="button" className="ac-check" role="checkbox" aria-checked={done}
        aria-label={topic.title} title={done ? 'Mark incomplete' : 'Mark complete'}
        onClick={() => markComplete(topic.id, !done)}>
        {done && <Check size={17} aria-hidden="true" />}
      </button>
      <div>
        <h4>{topic.title}</h4>
        <p>{topic.description}</p>
        {topic.prerequisites.length > 0 && <p><strong>Review first</strong> · {topic.prerequisites.join(' · ')}</p>}
        {!!topic.subtopics?.length && (
          <ul className="ac-concepts">{topic.subtopics.map(item => <li key={item}>{item}</li>)}</ul>
        )}
        {(lessons.length > 0 || visualizers.length > 0) && <div className="ac-actions">
          {lessons.map(lesson => (
            <Link key={lesson.id} to={`/lesson/${lesson.id}`}>
              <BookOpen size={15} /> {lesson.title}
            </Link>
          ))}
          {visualizers.map(v => (
            <a key={v.id} href={getAlgoNerveUrl(v.algorithmId)} target="_blank" rel="noopener noreferrer">
              {v.label} <ArrowUpRight size={15} /><span className="sr-only">Opens in a new tab</span>
            </a>
          ))}
        </div>}
        <h5>Practice problems</h5>
        <PracticeList ids={topic.problemIds} onOpen={onOpen} />
      </div>
    </article>
  );
}

export function CourseUnits({ subject, initialUnit }: { subject: Subject; initialUnit?: number }) {
  const completed = useUserStore(state => state.completedLessons);
  const [selected, setSelected] = useState<Problem | null>(null);
  const [expanded, setExpanded] = useState<number[]>(initialUnit ? [initialUnit] : []);
  const allOpen = expanded.length === subject.units.length;

  useEffect(() => {
    if (initialUnit) {
      const target = document.getElementById(`ac-unit-${initialUnit}`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'start' });
    }
  }, [initialUnit]);

  return (
    <section className="ac-units" aria-label="Course units">
      <div className="ac-section-title">
        <h2>{subject.code} units</h2>
        <button type="button" onClick={() => setExpanded(allOpen ? [] : subject.units.map(u => u.number))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      {subject.units.map(unit => {
        const open = expanded.includes(unit.number);
        const done = unit.topics.filter(t => completed.includes(t.id)).length;
        return (
          <div className="ac-panel" key={unit.id}>
            <h3>
              <button className="ac-unit" id={`ac-unit-${unit.number}`} type="button" aria-expanded={open}
                aria-controls={unit.id}
                onClick={() => setExpanded(prev => open ? prev.filter(n => n !== unit.number) : [...prev, unit.number])}>
                <span className="ac-number"><span className="sr-only">Unit </span>{String(unit.number).padStart(2, '0')}</span>
                <span>{unit.title}</span>
                <span className="ac-count">{done} / {unit.topics.length} topics</span>
                <ChevronDown size={17} aria-hidden="true" />
              </button>
            </h3>
            <div id={unit.id} hidden={!open}>
              {open && unit.topics.map(topic => <TopicRow key={topic.id} topic={topic} onOpen={setSelected} />)}
            </div>
          </div>
        );
      })}
      {selected && <ProblemModal problem={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

function RelatedLessons({ids}: {ids?: string[]}) {
  if (!ids?.length) return null;
  return <div className="ac-demos" role="group" aria-label="Related AlgoNerve lessons">
    {ids.map(id => <a key={id} target="_blank" rel="noopener noreferrer" href={getAlgoNerveUrl(id)}>
      {getVisualizerByAlgorithmId(id)?.label}<ArrowUpRight size={14}/>
    </a>)}
  </div>;
}

function Resources({ subject, onOpen }: { subject: Subject } & PracticeProps) {
  const cpp = subject.id === 'cse202';
  const outcomes = cpp ? CSE202_COURSE_OUTCOMES : CSE205_COURSE_OUTCOMES;
  const textbooks = cpp ? CSE202_TEXTBOOKS : CSE205_TEXTBOOKS;
  const references = cpp ? CSE202_REFERENCES : CSE205_REFERENCES;
  const labs = cpp ? CSE202_PRACTICALS : CSE205_PRACTICALS;
  return (
    <aside className="ac-resources" aria-label="Course references">
      <h2>Course resources</h2>
      <div className="ac-panel">
        <p>Semester {subject.semester} {subject.credits && <>· {subject.credits.total} credits</>}</p>
        {subject.credits && <small>Lectures {subject.credits.lecture} · Tutorials {subject.credits.tutorial} · Labs {subject.credits.practical}</small>}
        <details>
          <summary><Award size={18} />Course outcomes<ChevronDown size={16} /></summary>
          <ul>{outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        </details>
        <details>
          <summary><BookMarked size={18} />Reading list<ChevronDown size={16} /></summary>
          <strong>Textbooks</strong>
          <ul>{textbooks.map(book => <li key={book}>{book}</li>)}</ul>
          <strong>References</strong>
          <ul>{references.map(book => <li key={book}>{book}</li>)}</ul>
        </details>
        <details>
          <summary><Code2 size={18} />Practical labs<ChevronDown size={16} /></summary>
          <ol>{labs.map(lab => (
            <li key={lab.title}>
              <strong>{lab.title}</strong>
              <p>{lab.description}</p>
              <RelatedLessons ids={lab.algorithmIds} />
              <PracticeList ids={lab.problemIds} onOpen={onOpen} />
            </li>
          ))}</ol>
        </details>
      </div>
    </aside>
  );
}

function Checklist({ subject, showUnit, onOpen }: { subject: Subject; showUnit: (id: number) => void } & PracticeProps) {
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState('');
  const search = query.toLowerCase().trim();
  const rows = LPU_CHECKLIST_DATA.filter(item =>
    item.subjectCode === subject.code && (!unit || item.unitNumber === Number(unit))
    && ([item.subtopic, item.topicGroup, item.unitTitle, item.exercise].some(s => s.toLowerCase().includes(search))
      || item.problemIds.some(id => getProblemById(id)?.title.toLowerCase().includes(search)))
  );

  return (
    <section className="ac-checklist ac-panel" aria-label="Syllabus checklist">
      <div className="ac-filter">
        <label><Search size={18} />
          <input type="search" value={query} placeholder="Find a subtopic or problem" aria-label="Search checklist"
            onChange={event => setQuery(event.target.value)} />
        </label>
        <select value={unit} aria-label="Filter by unit" onChange={event => setUnit(event.target.value)}>
          <option value="">All units</option>
          {subject.units.map(u => <option value={u.number} key={u.id}>Unit {u.number}</option>)}
        </select>
        <span role="status">{rows.length} {rows.length === 1 ? 'subtopic' : 'subtopics'}</span>
      </div>
      {rows.length ? (
        <table>
          <caption className="sr-only">Select a unit to view its topics and record completion.</caption>
          <thead><tr><th scope="col">No.</th><th scope="col">Unit</th><th scope="col">Topic group</th><th scope="col">Subtopic and practice</th></tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.sno}>
                <td>{row.sno}</td>
                <td>
                  <button type="button" onClick={() => showUnit(row.unitNumber)}>
                    Unit {row.unitNumber} <ArrowRight size={14} />
                  </button>
                </td>
                <td>{row.topicGroup}</td>
                <td>
                  <strong>{row.subtopic}</strong>
                  <p>{row.exercise}</p>
                  <RelatedLessons ids={row.algorithmIds} />
                  <PracticeList ids={row.problemIds} onOpen={onOpen} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="ac-empty">
          <p>No matching subtopics in {subject.code}.</p>
          <button type="button" onClick={() => { setQuery(''); setUnit(''); }}>Clear filters</button>
        </div>
      )}
    </section>
  );
}

function Syllabus() {
  const { subject, selectSubject, unit: linkedUnit } = useAcademicSubject('cse202');
  const [mode, setMode] = useState<'units' | 'checklist'>('units');
  const [unit, setUnit] = useState<number>();
  const [selected, setSelected] = useState<Problem | null>(null);
  const total = LPU_CHECKLIST_DATA.filter(item => item.subjectCode === subject.code).length;
  return (
    <div className="academic">
      <header className="ac-heading">
        <div>
          <Link className="ac-kicker" to={`/lpu?subject=${subject.id}`}><GraduationCap size={17} />LPU study portal</Link>
          <h1>Course syllabus</h1>
          <p>Check off topics as you study. Open the checklist to search individual subtopics.</p>
        </div>
        <div className="ac-actions">
          <Link to={`/roadmap/${subject.id}`}><Map size={17} />Roadmap</Link>
          <Link className="ac-primary" to="/problems?track=lpu"><Terminal size={17} />Practice problems</Link>
        </div>
      </header>
      <CoursePicker subject={subject} selectSubject={id => { setUnit(undefined); selectSubject(id); }} />
      <div className="ac-switch" role="group" aria-label="Syllabus view">
        <button type="button" aria-pressed={mode === 'units'} onClick={() => setMode('units')}><Layers size={16} />Units</button>
        <button type="button" aria-pressed={mode === 'checklist'} onClick={() => setMode('checklist')}><ListChecks size={16} />Checklist ({total})</button>
      </div>
      {mode === 'units' ? (
        <div className="ac-grid">
          <CourseUnits key={subject.id + linkedUnit} subject={subject} initialUnit={unit ?? linkedUnit} />
          <Resources subject={subject} key={subject.id + '-resources'} onOpen={setSelected} />
        </div>
      ) : (
        <Checklist key={subject.id} subject={subject} onOpen={setSelected}
          showUnit={number => { setUnit(number); setMode('units'); }} />
      )}
      {selected && <ProblemModal problem={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}


export function SyllabusPage() {
  return <Suspense fallback={<p className="academic" role="status">Loading syllabus…</p>}><Syllabus /></Suspense>;
}
