import { PROBLEMS } from '../data/problems';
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

  // 2. Check Problem URLs, Platforms, and Domain Consistency
  const validDifficulties = new Set(['easy', 'medium', 'hard']);
  const unitIds = new Set(SUBJECTS.flatMap(s => s.units.map(u => u.id)));
  const pathIds = new Set([DSA_ROADMAP.id, CPP_PATH.id]);

  for (const prob of PROBLEMS) {
    const platform = APP_CONFIG.platforms[prob.platform];
    const url = URL.parse(prob.externalUrl);
    if (!platform || !url || url.protocol !== 'https:' || url.username || url.password ||
        (url.hostname !== platform.domain && !url.hostname.endsWith('.' + platform.domain))) {
      errors.push(`Problem ${prob.id} has an invalid ${prob.platform} destination: ${prob.externalUrl}`);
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
    for (const pId of lesson.relatedProblemIds) {
      if (!validProblemIds.has(pId)) {
        errors.push(`Lesson "${lesson.id}" references non-existent problem ID: "${pId}".`);
      }
    }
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
        if (topic.problemIds) {
          for (const pId of topic.problemIds) {
            if (!validProblemIds.has(pId)) {
              errors.push(`Syllabus Topic "${topic.id}" (${topic.title}) references non-existent problem ID: "${pId}".`);
            }
          }
        }
      }
    }
  }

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
  for (const path of paths) {
    for (const group of path.groups) {
      for (const id of group.prerequisites ?? []) {
        if (!path.groups.some(g => g.id === id)) errors.push(`Missing prerequisite ${id} for ${group.id}.`);
      }
      for (const item of group.items) {
        if (item.type === 'lesson' && !validTopicIds.has(item.referenceId)) {
          errors.push(`Learning path item ${item.id} references missing topic ${item.referenceId}.`);
        }
        if (item.type === 'visualization' && !registeredAlgoIds.has(item.referenceId)) {
          errors.push(`Learning path item ${item.id} references missing visualizer ${item.referenceId}.`);
        }
        if (item.type === 'problem' && !validProblemIds.has(item.referenceId)) {
          errors.push(`Learning Path "${path.id}" group "${group.id}" references non-existent problem ID: "${item.referenceId}".`);
        }
      }
    }
  }

  // 8. Check Interactive Roadmap Graph Nodes (LPU CSE205, CSE202)
  const allLpuNodes = [...CSE205_NODES, ...CSE202_NODES];
  for (const node of allLpuNodes) {
    for (const pId of node.problemIds) {
      if (!validProblemIds.has(pId)) {
        errors.push(`LPU Node "${node.id}" (${node.title}) references non-existent problem ID: "${pId}".`);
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

  const patternIds = new Set<string>();
  function checkBranches(nodes: WhimsicalTreeNode[]) {
    for (const node of nodes) {
      if (patternIds.has(node.id)) errors.push(`Duplicate pattern ${node.id}.`);
      patternIds.add(node.id);
      if (!node.children?.length) {
        if (!node.algorithmId || !registeredAlgoIds.has(node.algorithmId)) errors.push(`Missing or invalid lesson for ${node.id}.`);
        if (!node.problemIds?.length) errors.push(`Missing practice for ${node.id}.`);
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
      totalVisualizers: VISUALIZER_MAPPINGS.length,
      totalLessons: LESSONS.length,
      totalSyllabusTopics: totalTopics,
      totalGraphNodes: GRAPH_NODES.length + allLpuNodes.length,
    },
  };
}
