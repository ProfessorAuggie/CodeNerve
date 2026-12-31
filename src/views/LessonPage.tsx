'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { Link, useParams } from '../lib/router';
import { useUserStore } from '../store/userStore';
import { getLessonById, getLessonsByTopic } from '../data/lessons';
import { getProblemsByIds } from '../data/problems';
import { SUBJECTS } from '../data/syllabus';
import { VISUALIZER_MAPPINGS } from '../data/visualizers';
import { AlgoNerveLinks } from '../components/AlgoNerveLinks';
import { PracticeRows } from '../components/roadmap/TopicDrawer';
import { ProblemModal } from '../components/problems/ProblemModal';
import type { Problem } from '../types';
import '../components/roadmap/map.css';

const topics = SUBJECTS.flatMap(subject => subject.units.flatMap(unit => unit.topics.map(topic => ({topic,subject,unit}))));

// The local lessons use headings, short lists, bold text and inline code.
// Render those as elements so running code samples is never necessary.
function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part,i) =>
    part.startsWith('`') ? <code key={i}>{part.slice(1,-1)}</code> :
    part.startsWith('**') ? <strong key={i}>{part.slice(2,-2)}</strong> : part);
}

function Reading({text}: {text:string}) {
  return <div className="cm-reading">{text.split('\n').map((line,i) => {
    if (!line.trim()) return null;
    if (line.startsWith('### ')) return <h3 key={i}>{inline(line.slice(4))}</h3>;
    return <p key={i}>{inline(line.replace(/^\* /, '• '))}</p>;
  })}</div>;
}

export function LessonPage() {
  const {lessonId} = useParams<{ lessonId: string }>();
  const {completedLessons, markLessonComplete} = useUserStore();
  const [selected, select] = useState<Problem | null>(null);
  const direct = getLessonById(lessonId);
  const current = topics.find(t => t.topic.id === lessonId.replace(/^lesson-/, '') || t.topic.lessonId === lessonId);
  const lesson = direct ?? (current ? getLessonsByTopic(current.topic.id)[0] : undefined);
  if (!lesson && !current) return <div className="cm-lesson">
    <h1>Lesson not found</h1>
    <p>This link doesn’t match a lesson in the course.</p>
    <div className="cm-actions"><Link className="cm-btn cm-primary" to="/syllabus">Browse syllabus</Link>
      <Link className="cm-btn" to="/roadmap">Open roadmap</Link></div>
  </div>;
  const topic = current?.topic;
  const key = topic?.id ?? lesson!.id;
  const done = completedLessons.includes(key);
  const problems = getProblemsByIds(topic?.problemIds ?? lesson?.relatedProblemIds ?? []);
  const visuals = VISUALIZER_MAPPINGS.filter(v => v.topicIds.includes(key)).map(v => v.algorithmId);
  if (topic?.visualizerId) visuals.unshift(topic.visualizerId);
  if (!topic && lesson?.relatedVisualizerId) visuals.unshift(lesson.relatedVisualizerId);
  const details = topic?.subtopics ?? lesson?.objectives ?? [];
  const prereqs = topic?.prerequisites ?? lesson?.prerequisites;
  const index = current ? topics.indexOf(current) : -1;
  const next = topics[index+1];
  const source = current ?? topics.find(t => lesson?.topicIds.includes(t.topic.id));
  const syllabus = source ? '/syllabus?subject='+source.subject.id+'&unit='+source.unit.number : '/syllabus';
  return <article className="cm-lesson">
    <div className="cm-between">
      <Link to={syllabus} className="cm-btn"><ArrowLeft size={15}/>Syllabus</Link>
      <Link to="/roadmap" className="cm-btn">Roadmap<ArrowRight size={15}/></Link>
    </div>
    <header className="cm-panel">
      <div className="cm-label">{current ? current.subject.code+' · Unit '+current.unit.number+' · '+current.unit.title : 'Lesson'}</div>
      <h1>{topic?.title ?? lesson?.title}</h1>
      {topic && <p>{topic.description}</p>}
      {!!prereqs?.length && <p><b>Before you start</b> · {prereqs.join(', ')}</p>}
      <div className="cm-actions">
        <button className="cm-btn cm-primary" aria-pressed={done} onClick={() => markLessonComplete(key,!done)}>
          {done ? <CheckCircle2 size={17}/> : <Circle size={17}/>}{done ? 'Completed' : 'Mark as complete'}
        </button>
      </div>
      <AlgoNerveLinks topic={key} algorithms={visuals}/>
    </header>
    {!!details.length && <section className="cm-panel">
      <h2>{topic ? 'What to study' : 'Learning objectives'}</h2>
      <ul className="cm-bullets">{details.map((item,i) => <li key={i}>{item}</li>)}</ul>
    </section>}
    {lesson && <section className="cm-panel">
      <h2>{current ? lesson.title : 'Core concepts'}</h2>
      <Reading text={lesson.content}/>
      {lesson.complexity && <div className="cm-cost">
        <span>Time <b>{lesson.complexity.time}</b></span>
        <span>Space <b>{lesson.complexity.space}</b></span>
      </div>}
      {lesson.codeExamples.map((ex,i) => <div key={i} className="cm-code">
        <h3>{ex.title}</h3>
        <pre tabIndex={0} aria-label={ex.language+' code sample'}><code>{ex.code}</code></pre>
        <p>{ex.explanation}</p>
      </div>)}
    </section>}
    {!!problems.length && <section className="cm-panel">
      <h2>Practice problems</h2>
      <PracticeRows problems={problems} select={select}/>
    </section>}
    <div className="cm-between">
      <Link className="cm-btn" to={syllabus}>View syllabus</Link>
      {current && next?.subject.id === current.subject.id &&
        <Link className="cm-btn cm-primary" to={'/lesson/'+next.topic.id}>Next topic <ArrowRight size={15}/></Link>}
    </div>
    {selected && <ProblemModal problem={selected} onClose={() => select(null)}/>}
  </article>;
}
