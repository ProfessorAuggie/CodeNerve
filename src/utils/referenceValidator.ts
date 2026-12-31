import { PROBLEMS, getProblemsByTrack, isProblemInTrack } from '../data/problems';
import { homeExamples, homeTopics } from '../data/homePractice';
import { resolvePlan, timelinePlans, timelineTopics } from '../data/timelinePlans';
import { topicDemos, demosFor } from '../data/topicDemos';
import { VISUALIZER_MAPPINGS } from '../data/visualizers';
import { LESSONS } from '../data/lessons';
import { SUBJECTS, LPU_CHECKLIST_DATA, CSE202_PRACTICALS, CSE205_PRACTICALS } from '../data/syllabus';
import { DSA_ROADMAP, CPP_PATH } from '../data/learningPaths';
import {
  CSE205_NODES, CSE202_NODES, GRAPH_NODES, CSE205_EDGES, CSE202_EDGES, GRAPH_EDGES,
} from '../data/graphNodes';
import { WHIMSICAL_DSA_TREE, type WhimsicalTreeNode } from '../data/whimsicalDsaTreeData';
import { APP_CONFIG } from '../lib/config';
import { GLOBAL_DSA_PATTERNS, LPU_ACADEMIC_PATTERNS } from '../data/dsaPatternsData';

export interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  metrics: {
    totalProblems: number;
    totalVisualizers: number;
    totalLessons: number;
    totalSyllabusTopics: number;
    totalGraphNodes: number;
    pathGroups: number;
    patterns: number;
    checklistRows: number;
    labs: number;
    timelineTopics: number;
    distinctDestinations: number;
  };
}

/**
 * Validates cross-reference integrity across problems, visualizers, lessons,
 * syllabi, and interactive dependency graphs.
 */
export function validateReferences(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Set of valid canonical problem IDs
  const problemIdCounts = new Map<string, number>();
  for (const prob of PROBLEMS) {
    problemIdCounts.set(prob.id, (problemIdCounts.get(prob.id) || 0) + 1);
  }

  // 1. Check for Duplicate Problem IDs
  for (const [id, count] of problemIdCounts.entries()) {
    if (count > 1) {
      errors.push(`Duplicate canonical problem ID found: "${id}" appears ${count} times in PROBLEMS.`);
    }
  }

  const validProblemIds = new Set(problemIdCounts.keys());

  const byId = new Map(PROBLEMS.map(p => [p.id, p]));
  type Track = 'global' | 'lpu';
  // Check the raw lists, before getProblemsByIds can silently filter out a
  // missing entry. Different lessons can teach the same exercise separately.
  function checkPractice(label: string, ids: string[] = [], track?: Track) {
    if (!ids.length) errors.push('No practice for ' + label);
    const destinations = new Set<string>();
    for (const id of ids) {
      const p = byId.get(id);
      if (!p?.isActive) {
        errors.push(label + ' has a missing or inactive exercise ' + id);
        continue;
      }
      if (track && !isProblemInTrack(p, track)) errors.push(label + ' has an out-of-track exercise ' + id);
      if (destinations.has(p.externalUrl)) errors.push(label + ' repeats a destination at ' + id);
      destinations.add(p.externalUrl);
    }
    return destinations;
  }

  // 2. Check Problem URLs, Platforms, and Domain Consistency
  const validDifficulties = new Set(['easy', 'medium', 'hard']);
  const unitIds = new Set(SUBJECTS.flatMap(s => s.units.map(u => u.id)));
  const pathIds = new Set([DSA_ROADMAP.id, CPP_PATH.id]);

  for (const prob of PROBLEMS) {
    const platform = APP_CONFIG.platforms[prob.platform];
    if (!prob.topicTags.length || !prob.title.trim() || !prob.description.trim()) {
      errors.push('Incomplete question ' + prob.id);
    }
    if (prob.selfCheck && (!prob.selfCheck.example.trim() || !prob.selfCheck.expected.trim() || !prob.selfCheck.reason.trim())) {
      errors.push('Incomplete self-check for ' + prob.id);
    }
    if (prob.platform === 'codenerve') {
      if (prob.externalUrl !== '/problems?problem=' + prob.id || !prob.selfCheck) {
        errors.push('Missing CodeNerve exercise or invalid practice link for ' + prob.id);
      }
    } else {
      const url = URL.parse(prob.externalUrl);
      const paths = {
        leetcode: /^\/problems\/[a-z0-9-]+\/?$/,
        geeksforgeeks: /^\/problems\/[a-z0-9_-]+\/1\/?$/i,
        hackerrank: /^\/challenges\/[a-z0-9_-]+\/problem\/?$/i,
        codeforces: /^\/problemset\/problem\/\d+\/\w+\/?$/,
        codechef: /\/problems\/\w+\/?$/,
        hackerearth: /\/problem\//,
      };
      if (!platform || !url || url.protocol !== 'https:' || url.username || url.password ||
          (url.hostname !== platform.domain && !url.hostname.endsWith('.' + platform.domain)) ||
          !paths[prob.platform].test(url.pathname)) {
        errors.push(`Problem ${prob.id} has an invalid ${prob.platform} destination: ${prob.externalUrl}`);
      }
    }
    if (!validDifficulties.has(prob.difficulty)) {
      errors.push(`Problem ${prob.id} has invalid difficulty ${prob.difficulty}.`);
    }
    for (const id of prob.syllabusUnitIds) {
      if (!unitIds.has(id)) errors.push(`Problem ${prob.id} references missing unit ${id}.`);
    }
    for (const id of prob.learningPathIds) {
      if (!pathIds.has(id)) errors.push(`Problem ${prob.id} references missing path ${id}.`);
    }
  }

  // 3. Check Canonical Linked-List Reversal identifier consistency
  const canonicalLlId = 'p-dsa-ll-reverse-1';
  if (!validProblemIds.has(canonicalLlId)) {
    errors.push(`Canonical linked-list reversal problem ID "${canonicalLlId}" missing from PROBLEMS.`);
  }

  // 4. Check Lesson-related Problem IDs
  for (const lesson of LESSONS) {
    checkPractice(lesson.id, lesson.relatedProblemIds);
  }

  // 5. Check Syllabus Topic Problem IDs
  const validTopicIds = new Set<string>();
  let totalTopics = 0;
  for (const subject of SUBJECTS) {
    for (const unit of subject.units) {
      for (const topic of unit.topics) {
        totalTopics++;
        if (validTopicIds.has(topic.id)) errors.push(`Duplicate topic ID ${topic.id}.`);
        if (topic.unitId !== unit.id) errors.push(`Topic ${topic.id} references the wrong unit.`);
        validTopicIds.add(topic.id);
        checkPractice(topic.id, topic.problemIds, 'lpu');
      }
    }
  }

  const labs = [...CSE202_PRACTICALS, ...CSE205_PRACTICALS];
  for (const row of LPU_CHECKLIST_DATA) {
    if (!row.exercise.trim()) errors.push('Missing exercise prompt for ' + row.subtopic);
    checkPractice(row.subtopic, row.problemIds, 'lpu');
  }
  for (const lab of labs) checkPractice(lab.title, lab.problemIds, 'lpu');

  // 6. Check Lesson topic IDs against valid syllabus topics
  for (const lesson of LESSONS) {
    for (const tId of lesson.topicIds) {
      if (!validTopicIds.has(tId)) {
        errors.push(`Lesson "${lesson.id}" maps to topicId "${tId}" which is not found in SUBJECTS syllabus.`);
      }
    }
  }

  // 7. Check Learning Paths (DSA_ROADMAP & CPP_PATH)
  const registeredAlgoIds = new Set(VISUALIZER_MAPPINGS.map(v => v.algorithmId));
  for (const problem of PROBLEMS) {
    if (problem.algorithmId && !registeredAlgoIds.has(problem.algorithmId)) {
      errors.push(`Unknown AlgoNerve lesson ${problem.algorithmId} for ${problem.id}.`);
    }
  }
  for (const item of [...LPU_CHECKLIST_DATA, ...CSE202_PRACTICALS, ...CSE205_PRACTICALS]) {
    for (const id of item.algorithmIds ?? []) {
      if (!registeredAlgoIds.has(id)) errors.push('Unknown course demonstration ' + id);
    }
  }
  for (const [key, demos] of Object.entries(topicDemos)) {
    for (const id of demos) {
      if (!registeredAlgoIds.has(id)) errors.push(`Unknown AlgoNerve lesson ${id} for ${key}.`);
    }
  }
  for (const topic of [...GRAPH_NODES, ...CSE205_NODES, ...DSA_ROADMAP.groups]) {
    if (!demosFor(topic.id).length) errors.push(`Missing lesson for ${topic.id}.`);
  }
  for (const topic of SUBJECTS.find(subject => subject.id === 'cse205')!.units.flatMap(unit => unit.topics)) {
    if (!VISUALIZER_MAPPINGS.some(v => v.topicIds.includes(topic.id))) errors.push(`No visualization for ${topic.id}.`);
  }
  const paths = [DSA_ROADMAP, CPP_PATH];
  const pathLessons = new Set<string>();
  for (const path of paths) {
    for (const group of path.groups) {
      checkPractice(group.id, group.items.filter(item => item.type === 'problem').map(item => item.referenceId),
        path === CPP_PATH ? 'lpu' : 'global');
      for (const id of group.prerequisites ?? []) {
        if (!path.groups.some(g => g.id === id)) errors.push(`Missing prerequisite ${id} for ${group.id}.`);
      }
      for (const item of group.items) {
        if (item.type === 'lesson') pathLessons.add(item.referenceId);
        if (item.type === 'lesson' && !validTopicIds.has(item.referenceId)) {
          errors.push(`Learning path item ${item.id} references missing topic ${item.referenceId}.`);
        }
        if (item.type === 'visualization' && !registeredAlgoIds.has(item.referenceId)) {
          errors.push(`Learning path item ${item.id} references missing visualizer ${item.referenceId}.`);
        }
      }
    }
  }
  for (const id of validTopicIds) {
    if (!pathLessons.has(id)) errors.push('Topic missing from the learning paths ' + id);
  }

  // 8. Check every displayed chart and the home cards against the active catalog.
  const allLpuNodes = [...CSE205_NODES, ...CSE202_NODES];
  for (const track of ['global', 'lpu'] as const) {
    const chart = track === 'global' ? GRAPH_NODES : allLpuNodes;
    const available = getProblemsByTrack(track);
    const linked = new Set<string>();
    for (const node of chart) {
      for (const url of checkPractice(node.id, node.problemIds, track)) linked.add(url);
      for (const [name, ids] of Object.entries(node.practiceGroups ?? {})) {
        checkPractice(node.id + ' / ' + name, ids, track);
      }
    }
    // Some course-specific IDs share an external challenge and keep separate progress.
    for (const p of available) {
      if (!linked.has(p.externalUrl)) errors.push('No ' + track + ' chart topic links to ' + p.id);
    }
    for (const [tag] of homeTopics[track]) {
      if (!available.some(p => p.topicTags.includes(tag))) errors.push('Empty ' + track + ' home topic ' + tag);
    }
    for (const [name, pair] of Object.entries(homeExamples)) {
      checkPractice('Home ' + name, [pair[track === 'global' ? 0 : 1]], track);
    }
  }
  for (const topic of Object.values(timelineTopics)) {
    checkPractice(topic.name, [...topic.core, ...topic.extra, ...topic.advanced], 'global');
  }
  for (const plan of timelinePlans) {
    const resolved = resolvePlan(plan);
    for (const phase of resolved.phases) {
      for (const topic of phase.topics) {
        if (!topic.problems.length) errors.push('Empty timeline topic ' + plan.id + ' / ' + topic.name);
      }
    }
  }

  // 9. Check Registered Visualizer IDs
  if (registeredAlgoIds.size !== VISUALIZER_MAPPINGS.length ||
      new Set(VISUALIZER_MAPPINGS.map(v => v.id)).size !== VISUALIZER_MAPPINGS.length) {
    errors.push('Duplicate visualizer or algorithm ID.');
  }
  for (const mapping of VISUALIZER_MAPPINGS) {
    for (const id of mapping.topicIds) {
      if (!validTopicIds.has(id)) errors.push(`Visualizer ${mapping.id} references missing topic ${id}.`);
    }
  }

  // Check LPU Nodes visualizer IDs
  for (const node of allLpuNodes) {
    if (node.visualizerId && !registeredAlgoIds.has(node.visualizerId)) {
      errors.push(`LPU Node "${node.id}" references unregistered visualizerId: "${node.visualizerId}".`);
    }
  }

  // Check DSA Dependency Flowchart Nodes visualizer IDs
  for (const node of GRAPH_NODES) {
    if (node.visualizerId && !registeredAlgoIds.has(node.visualizerId)) {
      errors.push(`DSA Graph Node "${node.id}" references unregistered visualizerId: "${node.visualizerId}".`);
    }
  }

  // Check Lesson visualizer IDs
  for (const lesson of LESSONS) {
    if (lesson.relatedVisualizerId && !registeredAlgoIds.has(lesson.relatedVisualizerId)) {
      errors.push(`Lesson "${lesson.id}" references unregistered visualizerId: "${lesson.relatedVisualizerId}".`);
    }
  }

  // Check Syllabus topic visualizer IDs
  for (const subject of SUBJECTS) {
    for (const unit of subject.units) {
      for (const topic of unit.topics) {
        if (topic.visualizerId && !registeredAlgoIds.has(topic.visualizerId)) {
          errors.push(`Syllabus Topic "${topic.id}" references unregistered visualizerId: "${topic.visualizerId}".`);
        }
      }
    }
  }

  // 10. Check Mind Map Pattern Nodes (Global & LPU Concept Tree)
  const allMindMapCategories = [...GLOBAL_DSA_PATTERNS, ...LPU_ACADEMIC_PATTERNS];
  for (const cat of allMindMapCategories) {
    for (const sub of cat.subPatterns) {
      for (const pat of sub.patterns) {
        for (const pId of pat.problemIds) {
          if (!validProblemIds.has(pId)) {
            errors.push(`Mind Map Pattern "${pat.id}" (${pat.title}) references non-existent problem ID: "${pId}".`);
          }
        }
        if (pat.visualizerId && !registeredAlgoIds.has(pat.visualizerId)) {
          errors.push(`Mind Map Pattern "${pat.id}" references unregistered visualizerId: "${pat.visualizerId}".`);
        }
      }
    }
  }

  let patterns = 0;
  const patternIds = new Set<string>();
  function checkBranches(nodes: WhimsicalTreeNode[]) {
    for (const node of nodes) {
      if (patternIds.has(node.id)) errors.push(`Duplicate pattern ${node.id}.`);
      patternIds.add(node.id);
      if (!node.children?.length) {
        if (!node.algorithmId || !registeredAlgoIds.has(node.algorithmId)) errors.push(`Missing or invalid lesson for ${node.id}.`);
        patterns++;
        checkPractice(node.id, node.problemIds, 'global');
        for (const [id, exercise] of Object.entries(node.practice ?? {})) {
          if (!node.problemIds?.includes(id)) errors.push('Unlinked practice override ' + node.id + ' / ' + id);
          for (const tag of exercise.topicTags ?? []) {
            if (!byId.get(id)?.topicTags.includes(tag)) errors.push('Unlinked topic filter ' + tag + ' for ' + id);
          }
          if (exercise.algorithmId && !registeredAlgoIds.has(exercise.algorithmId)) errors.push('Missing practice demo ' + id);
        }
      }
      for (const id of node.problemIds ?? []) {
        if (!validProblemIds.has(id)) errors.push(`Pattern ${node.id} references missing problem ${id}.`);
      }
      if (node.children) checkBranches(node.children);
    }
  }
  checkBranches(WHIMSICAL_DSA_TREE);
  for (const [nodes, edges] of [
    [GRAPH_NODES, GRAPH_EDGES], [CSE202_NODES, CSE202_EDGES], [CSE205_NODES, CSE205_EDGES],
  ] as const) {
    const ids = new Set(nodes.map(n => n.id));
    if (ids.size !== nodes.length) errors.push('Duplicate roadmap node ID.');
    for (const { from, to } of edges) {
      if (!ids.has(from) || !ids.has(to)) errors.push(`Broken roadmap edge ${from} to ${to}.`);
    }
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    metrics: {
      totalProblems: PROBLEMS.length,
      distinctDestinations: new Set(PROBLEMS.filter(p => p.isActive).map(p => p.externalUrl)).size,
      pathGroups: paths.reduce((sum, path) => sum + path.groups.length, 0),
      patterns,
      labs: labs.length,
      checklistRows: LPU_CHECKLIST_DATA.length,
      timelineTopics: Object.keys(timelineTopics).length,
      totalVisualizers: VISUALIZER_MAPPINGS.length,
      totalLessons: LESSONS.length,
      totalSyllabusTopics: totalTopics,
      totalGraphNodes: GRAPH_NODES.length + allLpuNodes.length,
    },
  };
}
