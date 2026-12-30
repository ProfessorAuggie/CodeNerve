import { isDeepStrictEqual } from 'node:util';
import { NextResponse } from 'next/server';
import { PROBLEMS } from '@/data/problems';
import { connectDB } from '@/lib/db';
import { serviceError, verifyAuth } from '@/lib/serverAuth';
import { FacultyTest } from '@/models/FacultyTest';
import type { AssignedTest } from '@/types';

const known = new Set(PROBLEMS.map(p => p.id));
const maxBytes = 64 * 1024;
const validId = (id: unknown): id is string => typeof id === 'string' && /^test-[A-Za-z0-9-]{1,64}$/.test(id);
const integer = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

function parseTest(body: unknown): AssignedTest | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { id, title, description, targetTrack, targetBatch, subjectCode, problemIds, durationMinutes,
    totalMarks, dueDate, createdAt, createdBy, submissionsCount, totalAssignedCount } = body as AssignedTest;
  if (!validId(id) || typeof title !== 'string' || !title.trim() || title.length > 256 ||
      typeof description !== 'string' || description.length > 8192 ||
      !['all', 'lpu', 'global'].includes(targetTrack) || typeof targetBatch !== 'string' || targetBatch.length > 150 ||
      (subjectCode !== undefined && !['CSE202', 'CSE205', 'DSA-GLOBAL'].includes(subjectCode)) ||
      !Array.isArray(problemIds) || !problemIds.length || problemIds.length > known.size ||
      new Set(problemIds).size !== problemIds.length || !problemIds.every(key => known.has(key)) ||
      !integer(durationMinutes, 15, 180) || !integer(totalMarks, 1, 1_000_000) ||
      typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || !Number.isFinite(Date.parse(dueDate)) ||
      new Date(dueDate).toISOString().slice(0, 10) !== dueDate ||
      typeof createdAt !== 'string' || createdAt.length > 40 || !Number.isFinite(Date.parse(createdAt)) ||
      typeof createdBy !== 'string' || createdBy.length > 150 ||
      !integer(submissionsCount, 0, 1_000_000) || !integer(totalAssignedCount, 0, 1_000_000)) return null;
  return { id, title, description, targetTrack, targetBatch, ...(subjectCode && { subjectCode }), problemIds,
    durationMinutes, totalMarks, dueDate, createdAt, createdBy, submissionsCount, totalAssignedCount };
}

function error(status: number, message: string) {
  return NextResponse.json({ success: false, message }, { status });
}

async function library(req: Request, action: (owner: string) => Promise<NextResponse>) {
  // Independent administrators have a separate Supabase library. Never map
  // their session to the institutional passcode account.
  if (/^Bearer sb-admin:/i.test(req.headers.get('authorization') ?? '')) {
    return error(403, 'Use your independent faculty library.');
  }
  const auth = await verifyAuth(req, ['admin']);
  if (!auth.authenticated) return error(auth.status, auth.message);
  try {
    await connectDB();
    return await action(auth.session.userId);
  } catch (err) {
    return serviceError(err);
  }
}

export function GET(req: Request) {
  return library(req, async owner => {
    const rows = await FacultyTest.find({ owner }).select('payload').sort({ 'payload.createdAt': -1 }).lean();
    return NextResponse.json({ success: true, tests: rows.map(row => row.payload) },
      { headers: { 'Cache-Control': 'private, no-store' } });
  });
}

export function POST(req: Request) {
  return library(req, async owner => {
    if (Number(req.headers.get('content-length')) > maxBytes) return error(413, 'Test is too large.');
    const bytes = await req.arrayBuffer();
    if (bytes.byteLength > maxBytes) return error(413, 'Test is too large.');
    const payload = parseTest(JSON.parse(new TextDecoder().decode(bytes)));
    if (!payload) return error(400, 'Check the test details and selected problems.');
    const key = { owner, _id: owner + ':' + payload.id };
    try {
      await FacultyTest.create({ ...key, payload });
    } catch (err) {
      if (!err || typeof err !== 'object' || !('code' in err) || err.code !== 11000) throw err;
      const existing = await FacultyTest.findOne(key).select('payload').lean();
      if (!isDeepStrictEqual(existing?.payload, payload)) return error(409, 'This test ID is already in use.');
    }
    return NextResponse.json({ success: true });
  });
}

export function DELETE(req: Request) {
  return library(req, async owner => {
    const id = new URL(req.url).searchParams.get('id');
    if (!validId(id)) return error(400, 'Invalid test ID.');
    await FacultyTest.deleteOne({ owner, _id: owner + ':' + id });
    return NextResponse.json({ success: true });
  });
}
