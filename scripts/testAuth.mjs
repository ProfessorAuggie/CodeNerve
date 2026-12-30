/**
 * Offline session checks against the app's real route handlers. Run as its own
 * process so the disposable database model, keys and window stay isolated.
 */
import { registerHooks } from 'node:module';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';

const root = new URL('../src/', import.meta.url);
registerHooks({
  resolve(specifier, context, nextResolve) {
    // Node needs explicit extensions for the Next.js paths used by this app.
    if (specifier === 'next/server') return nextResolve('next/server.js', context);
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(specifier.slice(2) + '.ts', root).href, context);
    }
    if (context.parentURL?.startsWith(root.href) && specifier.startsWith('.')) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});

delete process.env.MONGODB_URI;
delete process.env.JWT_SECRET;
delete process.env.ADMIN_PASSCODE;
delete process.env.GOOGLE_SHEET_WEBHOOK_URL;
globalThis.fetch = () => { throw new Error('Network access is disabled in the offline session checks.'); };

const { default: mongoose } = await import('mongoose');
const { User } = await import('@/models/User');
const signIn = await import('@/app/api/auth/login/route');
const faculty = await import('@/app/api/auth/admin/route');
const register = await import('@/app/api/auth/register/route');
const me = await import('@/app/api/auth/me/route');
const roster = await import('@/app/api/students/route');

const request = (body, token) => new Request('http://local.test', {
  method: 'POST',
  headers: token ? { Authorization: 'Bearer ' + token } : {},
  body: JSON.stringify(body),
});
const passcode = randomBytes(16).toString('hex');
const student = {
  name: 'Test', email: 'test@example.invalid', registrationNumber: 'demo1',
  password: randomBytes(8).toString('hex'), track: 'lpu',
};
assert.equal((await faculty.POST(request({ passcode }))).status, 503);
assert.equal((await register.POST(request(student))).status, 503);
const credentials = { identifier: 'demo1', password: student.password };
assert.equal((await signIn.POST(request(credentials))).status, 503);
assert.equal((await roster.GET(request({}))).status, 401);

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.ADMIN_PASSCODE = passcode;
const login = await faculty.POST(request({ passcode }));
assert.equal(login.status, 200);
const admin = await login.json();
const verified = await me.GET(request({}, admin.token));
assert.equal((await verified.json()).admin.role, 'admin');

// Keep schema validation, serialization and password hashing. No DB connection.
let saved;
mongoose.connect = async () => mongoose;
process.env.MONGODB_URI = 'mock';
User.findOne = async () => saved;
User.findById = async () => saved;
User.prototype.save = async function () {
  await this.validate();
  saved = this;
};
const response = await register.POST(request(student));
assert.equal(response.status, 201);
const profile = await response.json();
assert.ok(!profile.user.password);
assert.equal(profile.user.role, 'student');
assert.equal((await signIn.POST(request(credentials))).status, 200);
assert.equal((await me.GET(request({}, profile.token))).status, 200);
assert.equal((await roster.GET(request({}, profile.token))).status, 403);
const edit = await me.PATCH(request({ name: 'Changed', role: 'admin' }, profile.token));
const data = await edit.json();
assert.equal(data.user.name, 'Changed');
assert.equal(data.user.role, 'student');
saved.approvalStatus = 'disapproved';
assert.equal((await me.GET(request({}, profile.token))).status, 403);
console.log('Passed offline configuration, sign-in, approval and profile updates.');

const cache = new Map();
globalThis.window = {
  localStorage: {
    getItem: key => cache.get(key) ?? null,
    setItem: (key, value) => cache.set(key, value),
    removeItem: key => cache.delete(key),
  },
  addEventListener() {},
};
const key = 'codenerve_user_storage_v2';
cache.set(key, JSON.stringify({ state: { isAdminAuthenticated: true, students: [student], theme: 'dark' } }));
const api = await import('@/lib/api');
const { useUserStore } = await import('@/store/userStore');
const state = useUserStore.getState;
assert.equal(state().isAdminAuthenticated, false);
assert.equal(state().students.length, 0);
assert.equal(state().theme, 'dark');
api.setStoredToken(profile.token);
state().setAuthenticatedStudentFromBackend(profile.user);
assert.equal(state().isStudentAuthenticated, true);
state().toggleBookmark('a');
state().updateProblemStatus('a', 'SOLVED', 'note');
state().logoutStudent();
assert.equal(state().isStudentAuthenticated, false);
assert.equal(state().bookmarks.length, 0);
assert.equal(state().students.length, 0);
api.setStoredToken('new-test-token');
state().setAuthenticatedStudentFromBackend({ ...profile.user, _id: 'different' });
assert.equal(state().bookmarks.length, 0);
state().setAuthenticatedStudentFromBackend(profile.user);
assert.equal(state().bookmarks[0], 'a');
assert.equal(state().problemProgress.a.notes, 'note');
state().resetProgress();
state().setAuthenticatedStudentFromBackend(profile.user);
assert.equal(state().bookmarks.length, 0);
assert.ok(!JSON.parse(cache.get(key)).state.user);
Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
state().logoutStudent();
state().setActivePortal('global');
assert.equal(state().activePortal, 'global');
assert.equal(api.getStoredToken(), null);
console.log('Passed profile isolation, progress, reset, logout and blocked storage checks.');

const { learnerAdapter } = await import('@/store/userStore');
const { reconcile } = await import('../learning/sync.js');
const learner = learnerAdapter();
const changes = [];
learner.start({ id: 'one', email: 'learner@example.org', role: 'admin' }, {}, (...args) => changes.push(args));
assert.equal(state().isAdminAuthenticated, false);
assert.equal(state().user.role, 'student');
assert.equal(api.getStoredToken(), null);
state().toggleBookmark('a');
assert.deepEqual(changes[0][0].bookmarks, ['a']);
learner.restore({problemProgress:{b:{problemId:'b', status:'SOLVED'}}});
assert.equal(changes.length, 1);
assert.deepEqual(state().students[0].solvedProblemIds, ['b']);
const preferences = ({ theme, activePortal, preferredPlan }) => ({ theme, activePortal, preferredPlan });
const restored = { theme: 'light', activePortal: 'lpu', preferredPlan: '6m' };
learner.restore({
  ...restored, user: { role: 'admin' }, isAdminAuthenticated: true, isStudentAuthenticated: false,
  students: [{ id: 'unknown' }], assignedTests: [{ id: 'invalid' }], choosePlan: null,
});
assert.deepEqual(preferences(state()), restored);
assert.equal(state().user.id, 'sb:one');
assert.equal(state().user.role, 'student');
assert.equal(state().isAdminAuthenticated, false);
assert.equal(state().isStudentAuthenticated, true);
assert.deepEqual(state().students.map(s => s.id), ['sb:one']);
assert.deepEqual(state().assignedTests, []);
learner.restore({ theme: 'invalid', activePortal: 'admin', preferredPlan: 'other' });
assert.deepEqual(preferences(state()), restored);
assert.equal(changes.length, 1, 'remote restores should not schedule writes');
state().setTheme('system');
state().setActivePortal('global');
state().choosePlan('1y');
assert.equal(changes.length, 4);
assert.deepEqual(changes.at(-1), [{
  problemProgress: {}, bookmarks: [], completedLessons: [], quizScores: {}, customProblemSets: [],
  theme: 'system', activePortal: 'global', preferredPlan: '1y',
}, false]);
state().resetProgress();
assert.equal(changes.at(-1)[1], true);
learner.stop();
assert.equal(state().isStudentAuthenticated, false);
learner.start({id: 'two', email: 'other@example.org'}, {}, () => {});
assert.deepEqual(state().problemProgress, {});
learner.stop();
assert.deepEqual(reconcile({bookmarks:['a']}, {bookmarks:['b']}, {bookmarks:['a','c']}), {bookmarks:['c','b']});
assert.deepEqual(reconcile({}, {quizScores:{a:2}}, {quizScores:{b:1}}), {quizScores:{b:1,a:2}});
const sets = (...customProblemSets) => ({ customProblemSets });
const first = { id: 'set-1', title: 'First' };
const second = { id: 'set-2', title: 'Second' };
const third = { id: 'set-3', title: 'Third' };
const renamed = { ...first, title: 'Renamed' };
assert.deepEqual(reconcile({}, sets(first), sets(second)), sets(second, first));
assert.deepEqual(reconcile(sets(first), sets(), sets(first, second)), sets(second));
assert.deepEqual(reconcile(sets(first), sets(first, second), sets(third)), sets(third, second));
assert.deepEqual(reconcile(sets(first), sets(first, second), sets(renamed, second)), sets(renamed, second));
assert.deepEqual(reconcile(sets(first), sets(renamed), sets(first, third)), sets(renamed, third));
const clean = { ...sets(), bookmarks: [], preferredPlan: '1m' };
assert.deepEqual(reconcile(clean, clean, { ...sets(second), bookmarks: ['a'], preferredPlan: '3m' }, true),
  { ...sets(second), bookmarks: [], preferredPlan: '3m' });
console.log('Passed independent account isolation, reset and concurrent progress checks.');

// Faculty mode must be checked on the server for each Supabase request.
const originalFetch = globalThis.fetch;
try {
  const bearer = 'sb-admin:mock-session';
  for (const [decision, expected] of [[true, 200], [false, 403], ['true', 403]]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, '/rest/v1/rpc/codenerve_is_admin');
      assert.equal(options.headers.Authorization, 'Bearer mock-session');
      assert.equal(options.cache, 'no-store');
      return Response.json(decision);
    };
    assert.equal((await me.GET(request({}, bearer))).status, expected);
  }
  globalThis.fetch = async () => new Response(null, {status:401});
  assert.equal((await me.GET(request({}, bearer))).status, 401);
  globalThis.fetch = async () => { throw new Error('offline'); };
  assert.equal((await me.GET(request({}, bearer))).status, 503);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('Passed server-side Supabase faculty authorization checks.');

// A disabled provider is distinct from an unreachable one and a closed signup list.
window.location = { origin: 'http://local.test' };
process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL = 'https://example.supabase.co';
process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_offline_only';
const { emailAvailability } = await import('@/lib/learner');
try {
  const signal = new AbortController().signal;
  for (const [settings, expected] of [
    [{ external: { email: false } }, 'disabled'],
    [{ external: { email: true } }, 'available'],
    [{ external: { email: true }, disable_signup: true }, 'signin-only'],
    [{ external: { email: 'true' } }, 'offline'],
  ]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, '/auth/v1/settings');
      assert.equal(options.cache, 'no-store');
      assert.equal(options.headers.apikey, 'sb_publishable_offline_only');
      return Response.json(settings);
    };
    assert.equal(await emailAvailability(signal), expected);
  }
  globalThis.fetch = async () => new Response(null, { status: 503 });
  assert.equal(await emailAvailability(signal), 'offline');
  globalThis.fetch = async () => { throw new Error('offline'); };
  assert.equal(await emailAvailability(signal), 'offline');
  const cancelled = new AbortController();
  cancelled.abort();
  let aborted = false;
  globalThis.fetch = async (_, options) => {
    aborted = options.signal.aborted;
    throw new Error('cancelled');
  };
  assert.equal(await emailAvailability(cancelled.signal), 'offline');
  assert.equal(aborted, true);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('Passed independent email availability, signup restrictions, offline and cancellation checks.');
