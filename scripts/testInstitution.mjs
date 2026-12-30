// Use real Mongoose schemas and handlers, substituting only the database and network.
import { registerHooks } from 'node:module';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

const root = new URL('../src/', import.meta.url);
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/server') return nextResolve('next/server.js', context);
    if (specifier.startsWith('@/')) return nextResolve(new URL(specifier.slice(2) + '.ts', root).href, context);
    if (context.parentURL?.startsWith(root.href) && specifier.startsWith('.') && !specifier.endsWith('.js')) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.MONGODB_URI = 'mock';
mongoose.connect = async () => mongoose;
const { User } = await import('@/models/User');
const { GET, PUT } = await import('@/app/api/learning/route');
const owner = new User({
  name: 'Test', email: 'student@example.invalid', registrationNumber: 'demo', password: 'unused',
}).toObject();
const id = String(owner._id);
const token = jwt.sign({ userId: id, role: 'student' }, process.env.JWT_SECRET, { expiresIn: '5m' });
User.collection.findOne = async (filter, { projection }) => {
  assert.equal(String(filter._id), id);
  if (filter.role) {
    assert.equal(filter.role, 'student');
    assert.equal(filter.approvalStatus, 'approved');
    assert.equal(projection.learning, 1);
    return { learning: structuredClone(owner.learning) };
  }
  assert.equal(projection.learning, 0);
  const copy = { ...owner };
  delete copy.learning;
  return copy;
};
User.collection.updateOne = async (filter, update) => {
  assert.equal(String(filter._id), id);
  assert.equal(filter.role, 'student');
  assert.equal(filter.approvalStatus, 'approved');
  if (owner.learning ? filter['learning.revision'] !== owner.learning.revision :
      filter['learning.revision'].$exists !== false) return { matchedCount: 0 };
  Object.assign(owner, update.$set);
  return { matchedCount: 1 };
};
const req = (body, bearer = token) => new Request('http://localhost/api/learning', {
  method: body ? 'PUT' : 'GET', headers: { Authorization: 'Bearer ' + bearer }, body: JSON.stringify(body),
});
assert.equal((await GET(req(undefined, ''))).status, 401);
assert.equal((await PUT(req({}, 'sb-admin:irrelevant'))).status, 403);
owner.approvalStatus = 'pending';
assert.equal((await GET(req())).status, 403);
owner.approvalStatus = 'approved';
assert.deepEqual(await (await GET(req())).json(), { revision: 0, payload: null });
const today = new Date().toISOString();
const set = { id: 'set-1', title: 'Practice', description: 'Try these', problemIds: ['p-cpp-io-1'], createdAt: today };
const payload = {
  bookmarks: ['a'], completedLessons: ['l'], quizScores: { q: { score: 1, total: 2, date: today } },
  problemProgress: { a: { problemId: 'a', lastUpdated: today, status: 'SOLVED', notes: 'Private' } },
  customProblemSets: [], activePortal: 'lpu', theme: 'light', preferredPlan: '6m',
};
for (const invalid of [
  { role: 'teacher' }, { bookmarks: ['bad.id'] }, { access_token: 'should never be stored' },
  { customProblemSets: [set, set] }, { preferredPlan: 'unknown' }, { theme: 'unsupported' },
  { quizScores: { q: { total: 1, score: 2, date: today } } },
  { problemProgress: { a: { ...payload.problemProgress.a, submissionUrl: 'data:text/invalid' } } },
  { problemProgress: { a: { ...payload.problemProgress.a, submissionUrl: 'https://user:pass@example.invalid' } } },
]) assert.equal((await PUT(req({ revision: 0, payload: { ...payload, ...invalid } }))).status, 400);
assert.equal((await PUT(req({ revision: Number.MAX_SAFE_INTEGER, payload }))).status, 400);
assert.equal((await PUT(req({ revision: 0, payload, userId: 'someone else' }))).status, 400);
assert.equal((await PUT(req({ revision: 0, payload: { ...payload, notes: 'a'.repeat(1024**2) } }))).status, 413);
assert.equal((await PUT(req({ revision: 0, payload }))).status, 200);
assert.equal((await PUT(req({ revision: 0, payload }))).status, 409);
assert.deepEqual(await (await GET(req())).json(), { revision: 1, payload });
assert.deepEqual(owner.solvedProblemIds, ['a']);
assert.deepEqual(owner.completedLessons, ['l']);
assert.deepEqual(owner.quizScores, payload.quizScores);
assert.equal(new User(owner).toJSON().learning, undefined);

const cache = new Map();
globalThis.window = Object.assign(new EventTarget(), {
  localStorage: {
    getItem: key => cache.get(key) ?? null,
    setItem: (key, value) => cache.set(key, value),
    removeItem: key => cache.delete(key),
  },
});
globalThis.document = new EventTarget();
const api = await import('@/lib/api');
const { useUserStore } = await import('@/store/userStore');
const { connectInstitution } = await import('@/lib/institutionProgress');
const state = useUserStore.getState;
const login = () => {
  api.setStoredToken(token);
  state().setAuthenticatedStudentFromBackend({ ...new User(owner).toJSON(), _id: id });
};
let offline = false;
let race = false;
globalThis.fetch = async (path, options) => {
  assert.equal(path, '/api/learning');
  assert.equal(options.headers.Authorization, 'Bearer ' + token);
  if (offline) throw Error('Offline for test');
  const request = new Request('http://localhost' + path, options);
  if (options.method === 'GET') return GET(request);
  if (race) {
    race = false;
    owner.learning.payload.bookmarks = ['a', 'another-device'];
    owner.learning.revision++;
  }
  return PUT(request);
};
let status;
const start = () => connectInstitution(id, value => { status = value; });
login();
let client = start();
try {
  await client.sync();
  assert.equal(status, 'Synced');
  assert.equal(owner.learning.revision, 1, 'fresh browser must not overwrite remote work');
  assert.equal(state().problemProgress.a.notes, 'Private');
  assert.equal(state().preferredPlan, '6m');
  offline = true;
  state().toggleBookmark('b');
  state().choosePlan('1y');
  await client.sync();
  assert.match(status, /paused/);
  client.stop();
  state().logoutStudent();
  login();
  offline = false;
  race = true;
  client = start();
  await client.sync();
  assert.equal(status, 'Synced');
  assert.deepEqual(owner.learning.payload.bookmarks, ['a', 'another-device', 'b']);
  assert.equal(owner.learning.payload.preferredPlan, '1y');
  // Save private work and update the faculty summary without leaking notes.
  state().updateProblemStatus('p-cpp-io-1', 'SOLVED', 'Use a loop', 'https://example.invalid/solution');
  state().markLessonComplete('lesson-1', true);
  await client.sync();
  assert.deepEqual(owner.solvedProblemIds, ['a', 'p-cpp-io-1']);
  assert.deepEqual(owner.completedLessons, ['l', 'lesson-1']);
  assert.equal(owner.learning.payload.problemProgress['p-cpp-io-1'].notes, 'Use a loop');
  assert.equal(owner.learning.payload.problemProgress['p-cpp-io-1'].submissionUrl, 'https://example.invalid/solution');
  assert.equal(JSON.stringify(new User(owner).toJSON()).includes('Use a loop'), false);
  // Reset still wins for progress, while another device's unrelated changes survive.
  owner.learning.payload.customProblemSets = [set];
  owner.learning.payload.theme = 'dark';
  owner.learning.payload.bookmarks.push('concurrent');
  owner.learning.revision++;
  state().resetProgress();
  await client.sync();
  assert.deepEqual(owner.solvedProblemIds, []);
  assert.deepEqual(owner.learning.payload.bookmarks, []);
  assert.deepEqual(owner.learning.payload.customProblemSets, [set]);
  assert.equal(state().theme, 'dark');
  assert.deepEqual(state().customProblemSets, [set]);
  assert.equal(cache.has('codenerve:pending:' + id), false);
  client.stop();
  // Import legacy, device-only work only when the server has no snapshot yet.
  delete owner.learning;
  state().toggleBookmark('legacy');
  client = start();
  await client.sync();
  assert.deepEqual(owner.learning.payload.bookmarks, ['legacy']);
  const reading = client.sync();
  state().logoutStudent();
  await reading;
  assert.equal(state().user.id, 'guest');
  assert.deepEqual(state().bookmarks, []);
  client.stop();
  login();
  client = start();
  await client.sync();
  owner.approvalStatus = 'disapproved';
  await client.sync();
  assert.equal(state().user.id, 'guest');
  assert.equal(api.getStoredToken(), null);
  assert.deepEqual(state().customProblemSets, []);
  owner.approvalStatus = 'approved';
} finally { client.stop(); }
console.log('Passed institutional access, privacy, conflict, offline recovery, migration, reset and logout checks.');

// The institutional faculty test library accepts only an authorized admin session.
// Duplicate identical requests can follow a lost response without creating a second test.
const library = await import('@/app/api/faculty/tests/route');
const { FacultyTest } = await import('@/models/FacultyTest');
const db = new Map();
FacultyTest.collection.insertOne = async record => {
  if (db.has(record._id)) throw Object.assign(new Error('duplicate'), { code: 11000 });
  db.set(record._id, record);
  return { insertedId: record._id };
};
FacultyTest.collection.findOne = async filter => {
  const found = db.get(filter._id);
  return found?.owner === filter.owner ? found : null;
};
FacultyTest.collection.find = filter => ({
  toArray: async () => [...db.values()].filter(row => row.owner === filter.owner),
});
FacultyTest.collection.deleteOne = async filter => {
  const found = db.get(filter._id);
  if (found?.owner === filter.owner) db.delete(filter._id);
  return { deletedCount: found ? 1 : 0 };
};
process.env.ADMIN_PASSCODE = randomBytes(24).toString('hex');
const facultyToken = jwt.sign({ role: 'admin', userId: 'admin-001' }, process.env.JWT_SECRET,
  { audience: 'codenerve-faculty', expiresIn: '5m' });
const assignment = {
  id: 'test-faculty-1', title: 'A quiz', description: 'Practice before class', targetTrack: 'all',
  targetBatch: 'demo', subjectCode: 'CSE202', problemIds: ['p-cpp-io-1'], durationMinutes: 15,
  totalMarks: 10, dueDate: '2028-06-01', createdAt: today, createdBy: 'Faculty', submissionsCount: 0, totalAssignedCount: 1,
};
const facultyRequest = (body, bearer = facultyToken, key = assignment.id) =>
  new Request('http://localhost/api/faculty/tests?id=' + key, {
    method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + bearer }, body: JSON.stringify(body),
  });
for (const bearer of [token, 'sb-admin:independent']) {
  for (const fn of [library.GET, library.POST, library.DELETE]) {
    assert.equal((await fn(facultyRequest(assignment, bearer))).status, 403);
  }
}
for (const invalid of [{ id: 'test-a.b' }, { problemIds: ['missing'] }, { durationMinutes: 0 },
    { dueDate: '2028-02-31' }, { title: '' }, { problemIds: ['p-cpp-io-1', 'p-cpp-io-1'] }]) {
  assert.equal((await library.POST(facultyRequest({ ...assignment, ...invalid }))).status, 400);
}
assert.equal((await library.POST(facultyRequest({ ...assignment, description: 'x'.repeat(65536) }))).status, 413);
assert.equal((await library.GET(facultyRequest(undefined, ''))).status, 401);
db.set('other:' + assignment.id, { owner: 'other', payload: assignment });
for (let i = 0; i < 2; i++) {
  assert.equal((await library.POST(facultyRequest({ ...assignment, owner: 'other', token: 'ignored' }))).status, 200);
}
assert.equal((await library.POST(facultyRequest({ ...assignment, title: 'overwrite' }))).status, 409);
assert.equal(db.size, 2);
assert.deepEqual(await (await library.GET(facultyRequest())).json(), { success: true, tests: [assignment] });
assert.equal((await library.DELETE(facultyRequest(undefined, facultyToken, 'other'))).status, 400);
assert.equal((await library.DELETE(facultyRequest())).status, 200);
assert.deepEqual(await (await library.GET(facultyRequest())).json(), { success: true, tests: [] });
assert.equal(db.size, 1);
assert.equal(db.values().next().value.owner, 'other');
console.log('Passed institutional faculty test library access, scoping, validation and idempotency checks.');
