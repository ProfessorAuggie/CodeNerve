'use client';

import { Suspense, useState } from 'react';
import { ArrowRight, BookOpen, Check, GitFork, GraduationCap, ListChecks, Terminal, Users } from 'lucide-react';
import { Link } from '../lib/router';
import { getProblemsByIds, getProblemsByTrack } from '../data/problems';
import { SUBJECTS, LPU_CHECKLIST_DATA } from '../data/syllabus';
import { useUserStore } from '../store/userStore';
import { ProblemModal } from '../components/problems/ProblemModal';
import { LpuAcademicGraph } from '../components/roadmap/LpuAcademicGraph';
import { CoursePicker, CourseUnits, useAcademicSubject } from './SyllabusPage';
import type { AssignedTest, Problem } from '../types';

const views = [
  { id: 'units', title: 'Units', icon: BookOpen },
  { id: 'flowchart', title: 'Flowchart', icon: GitFork },
  { id: 'assignments', title: 'Assignments', icon: Users },
] as const;

function Assignments({ code }: { code: string }) {
  const { user, isStudentAuthenticated, customProblemSets, assignedTests, problemProgress } = useUserStore();
  const [selected, select] = useState<Problem | null>(null);

  if (!isStudentAuthenticated) return (
    <section className="ac-empty ac-panel">
      <h2>Class assignments</h2>
      <p>Sign in to see assignments for your batch on this device.</p>
      <Link to="/login">Sign in <ArrowRight size={15} /></Link>
    </section>
  );

  const tests = assignedTests.filter(test =>
    (test.targetTrack === 'all' || test.targetTrack === user.track)
    && (!test.subjectCode || test.subjectCode === code)
    && test.targetBatch === user.batch
  );
  const sets: (AssignedTest | typeof customProblemSets[number])[] = [...tests, ...customProblemSets];

  return (
    <section aria-label="Class assignments">
      {!sets.length && <div className="ac-empty ac-panel">
        <h2>No assignments for {code} yet</h2>
        <p>You can practice individual problems while you wait.</p>
        <Link to="/problems?track=lpu">Browse problems <ArrowRight size={15} /></Link>
      </div>}
      <div className="ac-sets">
        {sets.map(set => {
          const problems = getProblemsByIds(set.problemIds);
          const solved = problems.filter(p => problemProgress[p.id]?.status === 'SOLVED').length;
          return (
            <article key={set.id} className="ac-panel ac-set">
              <span className="ac-count">{solved} of {problems.length} solved</span>
              <h2>{set.title}</h2>
              <p>{set.description}</p>
              {'dueDate' in set && <p>{set.durationMinutes} minutes · {set.totalMarks} marks · Due {set.dueDate}</p>}
              {problems.map(problem => (
                <button key={problem.id} type="button" onClick={() => select(problem)}>
                  {problem.title}
                  {problemProgress[problem.id]?.status === 'SOLVED'
                    ? <><Check size={16} /><span className="sr-only">Solved</span></>
                    : <ArrowRight size={16} />}
                </button>
              ))}
            </article>
          );
        })}
      </div>
      {selected && <ProblemModal problem={selected} onClose={() => select(null)} />}
    </section>
  );
}

function Portal() {
  const { subject, selectSubject, unit } = useAcademicSubject('cse205');
  const [view, switchView] = useState<typeof views[number]['id']>('units');
  const total = SUBJECTS.reduce((count, course) => count + course.units.length, 0);

  return (
    <div className="academic">
      <header className="ac-heading">
        <div>
          <span className="ac-kicker"><GraduationCap size={18} />Lovely Professional University</span>
          <h1>LPU study portal</h1>
          <p>B.Tech CSE · {total} units · {LPU_CHECKLIST_DATA.length} subtopics · {getProblemsByTrack('lpu').length} problems</p>
        </div>
        <div className="ac-actions">
          <Link to={`/syllabus?subject=${subject.id}`}><ListChecks size={17} />Full syllabus</Link>
          <Link className="ac-primary" to="/problems?track=lpu"><Terminal size={17} />Practice problems</Link>
        </div>
      </header>

      <div className="ac-switch" role="group" aria-label="Portal view">
        {views.map(({ id, title, icon: Icon }) => (
          <button type="button" key={id} aria-pressed={view === id} onClick={() => switchView(id)}>
            <Icon size={16} />{title}
          </button>
        ))}
      </div>
      {view === 'flowchart' ? (
        <LpuAcademicGraph key={subject.id} initialSubject={subject.id === 'cse202' ? 'cse202' : 'cse205'} />
      ) : (
        <>
          <CoursePicker subject={subject} selectSubject={selectSubject} />
          {view === 'units'
            ? <CourseUnits key={subject.id} subject={subject} initialUnit={unit} />
            : <Assignments key={subject.id} code={subject.code} />}
        </>
      )}
    </div>
  );
}

export function LpuPortalPage() {
  return <Suspense fallback={<p className="academic" role="status">Loading courses…</p>}><Portal /></Suspense>;
}
