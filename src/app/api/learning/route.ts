import { NextResponse } from 'next/server';
import { serviceError, verifyAuth } from '@/lib/serverAuth';
import { User } from '@/models/User';
import type { Progress } from '@/store/userStore';

const maxBytes = 1024 * 1024;
const headers = { 'Cache-Control': 'private, no-store' };
function error(status: number, message: string) {
  return NextResponse.json({ success: false, message }, { status, headers });
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function only(value: unknown, keys: string[]): value is Record<string, unknown> {
  return record(value) && Object.keys(value).every(key => keys.includes(key));
}

const identifier = (value: unknown) => typeof value === 'string' &&
  /^[a-z0-9][a-z0-9_:-]{0,127}$/i.test(value) && !Object.hasOwn(Object.prototype, value);
const ids = (value: unknown) => Array.isArray(value) && value.every(identifier) && new Set(value).size === value.length;
const date = (value: unknown) => typeof value === 'string' && value.length <= 40 && Number.isFinite(Date.parse(value));
const text = (value: unknown, length: number) => typeof value === 'string' && value.length <= length;

function solutionUrl(value: unknown) {
  if (value === undefined || value === '') return true;
  if (typeof value !== 'string' || value.length > 4096 || !URL.canParse(value)) return false;
  const url = new URL(value);
  return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
}

// Accept only the fields written by CodeNerve. Reject unexpected fields rather
// than retaining arbitrary profile or session objects in a private snapshot.
function validProgress(value: unknown): value is Progress {
  if (!only(value, ['theme', 'activePortal', 'preferredPlan', 'problemProgress', 'bookmarks', 'completedLessons', 'customProblemSets', 'quizScores'])) return false;
  const { theme, activePortal, preferredPlan, problemProgress, bookmarks, completedLessons, customProblemSets, quizScores } = value;
  return (theme === 'dark' || theme === 'light' || theme === 'system') &&
    typeof preferredPlan === 'string' && ['15d', '1m', '3m', '6m', '1y'].includes(preferredPlan) &&
    (activePortal === 'lpu' || activePortal === 'global') && ids(bookmarks) && ids(completedLessons) &&
    record(problemProgress) && Object.entries(problemProgress).every(([id, item]) =>
      identifier(id) && only(item, ['problemId', 'status', 'firstAttempted', 'solvedAt', 'lastUpdated', 'notes', 'submissionUrl']) &&
      item.problemId === id && typeof item.status === 'string' &&
      ['NOT_STARTED', 'ATTEMPTED', 'SOLVED', 'REVISION_NEEDED'].includes(item.status) &&
      date(item.lastUpdated) && (item.firstAttempted === undefined || date(item.firstAttempted)) &&
      (item.solvedAt === undefined || date(item.solvedAt)) && (item.notes === undefined || text(item.notes, 65536)) &&
      solutionUrl(item.submissionUrl)) &&
    Array.isArray(customProblemSets) && customProblemSets.every(set =>
      only(set, ['id', 'title', 'description', 'problemIds', 'createdAt']) && identifier(set.id) &&
      text(set.title, 256) && text(set.description, 8192) && ids(set.problemIds) && date(set.createdAt)) &&
    new Set(customProblemSets.map(set => set.id)).size === customProblemSets.length &&
    record(quizScores) && Object.entries(quizScores).every(([key, quiz]) =>
      identifier(key) && only(quiz, ['score', 'total', 'date']) && date(quiz.date) &&
      typeof quiz.total === 'number' && typeof quiz.score === 'number' &&
      Number.isSafeInteger(quiz.total) && Number.isSafeInteger(quiz.score) &&
      quiz.total > 0 && quiz.score >= 0 && quiz.score <= quiz.total);
}

function approvedStudent(id: string) {
  return { _id: id, role: 'student', approvalStatus: 'approved' } as const;
}

export async function GET(req: Request) {
  const auth = await verifyAuth(req, ['student']);
  if (!auth.authenticated) return error(auth.status, auth.message);
  try {
    const user = await User.findOne(approvedStudent(auth.session.userId)).select('learning').lean();
    if (!user) return error(403, 'This student account is unavailable.');
    return NextResponse.json(user.learning ?? { revision: 0, payload: null }, { headers });
  } catch (err) {
    return serviceError(err);
  }
}

export async function PUT(req: Request) {
  const auth = await verifyAuth(req, ['student']);
  if (!auth.authenticated) return error(auth.status, auth.message);
  try {
    if (Number(req.headers.get('content-length')) > maxBytes) return error(413, 'Progress is too large to sync.');
    const buffer = await req.arrayBuffer();
    if (buffer.byteLength > maxBytes) return error(413, 'Progress is too large to sync.');
    const body: unknown = JSON.parse(new TextDecoder().decode(buffer));
    if (!only(body, ['payload', 'revision']) || !validProgress(body.payload) ||
        typeof body.revision !== 'number' || !Number.isSafeInteger(body.revision) ||
        body.revision < 0 || body.revision >= Number.MAX_SAFE_INTEGER) {
      return error(400, 'Invalid progress data.');
    }
    const { payload, revision } = body;
    const solvedProblemIds = Object.values(payload.problemProgress)
      .filter(p => p.status === 'SOLVED').map(p => p.problemId);
    // One atomic update keeps the faculty summary consistent with the private
    // snapshot. Even a racing suspension or a second device prevents a write.
    const result = await User.updateOne({
      ...approvedStudent(auth.session.userId),
      'learning.revision': revision === 0 ? { $exists: false } : revision,
    }, {
      $set: {
        learning: { payload, revision: revision + 1 },
        solvedProblemIds, completedLessons: payload.completedLessons, quizScores: payload.quizScores,
        lastActive: new Date(), currentActivity: 'Synced study progress',
      },
    });
    if (!result.matchedCount) return error(409, 'Progress changed. Refresh before saving.');
    return NextResponse.json({ revision: revision + 1 }, { headers });
  } catch (err) {
    return serviceError(err);
  }
}
