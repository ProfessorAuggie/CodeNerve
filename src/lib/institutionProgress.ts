import { getStoredToken, setStoredToken } from './api';
import { learningData, useUserStore, type Progress } from '@/store/userStore';
import { reconcile } from '../../learning/sync.js';

type State = ReturnType<typeof useUserStore.getState>;
type Snapshot = Progress & Pick<State, 'theme' | 'activePortal' | 'preferredPlan'>;
type Pending = { base: Snapshot; local: Snapshot; reset: boolean };

function snapshot(state: Snapshot): Snapshot {
  return {
    ...learningData(state),
    theme: state.theme === 'light' || state.theme === 'dark' ? state.theme : 'system',
    activePortal: state.activePortal === 'lpu' ? 'lpu' : 'global',
    preferredPlan: ['15d', '1m', '3m', '6m', '1y'].includes(state.preferredPlan) ? state.preferredPlan : '3m',
  };
}

const same = (a: Snapshot, b: Snapshot) => JSON.stringify(a) === JSON.stringify(b);

// The existing device cache has all progress for offline study. Only unacknowledged
// changes need a baseline for merging when the server becomes available again.
export function connectInstitution(id: string, report: (status: string) => void) {
  const token = getStoredToken();
  let disposed = false;
  function current() {
    const state = useUserStore.getState();
    return !disposed && token && getStoredToken() === token && state.isStudentAuthenticated &&
      state.user.id === id && id !== 'guest' && !id.startsWith('sb:');
  }
  if (!current()) return;

  const key = 'codenerve:pending:' + id;
  let applying = false;
  let timer: ReturnType<typeof setTimeout>;
  let flight: Promise<void> | undefined;
  let local = snapshot(useUserStore.getState());
  let base = local;
  let reset = false;
  let queued: string | null = null;

  function restore(value: Snapshot) {
    if (!current() || same(snapshot(useUserStore.getState()), value)) return;
    const solvedProblemIds = Object.values(value.problemProgress)
      .filter(item => item.status === 'SOLVED').map(item => item.problemId);
    applying = true;
    try {
      useUserStore.setState(state => ({
        ...value,
        students: state.students.map(s => s.id === id ? {
          ...s, solvedProblemIds, totalSolved: solvedProblemIds.length,
          quizScores: value.quizScores, completedLessons: value.completedLessons,
        } : s),
      }));
    } finally { applying = false; }
  }

  try {
    queued = window.localStorage.getItem(key);
    if (queued) {
      const pending: Pending = JSON.parse(queued);
      base = snapshot(pending.base);
      local = snapshot(pending.local);
      reset = pending.reset === true;
      restore(local);
    }
  } catch { /* Use the in-memory snapshot when storage is restricted. */ }

  function cache() {
    try {
      queued = JSON.stringify({ base, local, reset });
      window.localStorage.setItem(key, queued);
    } catch { /* Keep retrying this page's unsent changes while the tab is open. */ }
  }

  async function request(body?: { payload: Snapshot; revision: number }) {
    const res = await fetch('/api/learning', {
      method: body ? 'PUT' : 'GET', redirect: 'error', cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, ...(body && { 'Content-Type': 'application/json' }) },
      signal: AbortSignal.timeout(15_000), body: body && JSON.stringify(body),
    });
    if (current() && (res.status === 401 || res.status === 403)) {
      setStoredToken(null);
      useUserStore.getState().clearSession();
    }
    return res;
  }

  async function run() {
    for (let attempt = 0; attempt < 5 && current(); attempt++) {
      const read = await request();
      if (!read.ok) throw Error('Read failed');
      const row: { revision: number; payload: Snapshot | null } = await read.json();
      if (!current()) return;
      if (!Number.isSafeInteger(row.revision) || row.revision < 0 ||
          (row.revision === 0 ? row.payload !== null : !row.payload || typeof row.payload !== 'object' || Array.isArray(row.payload))) {
        throw Error('Invalid progress');
      }
      const before = local;
      // A device without queued edits must accept a newer server snapshot,
      // including an empty reset. Only the very first save imports legacy work.
      const remote = row.payload && snapshot(row.payload);
      const merged: Snapshot = !remote ? local : reconcile(base, local, remote, reset);
      if (!remote || !same(merged, remote)) {
        const write = await request({ payload: merged, revision: row.revision });
        if (!current()) return;
        if (write.status === 409) continue;
        if (write.status === 413) {
          report('Sync paused · Shorten your notes or remove unused sets to fit the 1 MB limit');
          return;
        }
        if (write.status === 400) {
          report('Sync paused · Check your notes, solution links and problem sets');
          return;
        }
        if (!write.ok || (await write.json()).revision !== row.revision + 1) throw Error('Write failed');
        if (!current()) return;
      }
      base = merged;
      if (before !== local) {
        local = reconcile(before, local, merged, reset);
        cache();
        continue;
      }
      local = merged;
      reset = false;
      restore(local);
      try {
        if (queued && queued === window.localStorage.getItem(key)) window.localStorage.removeItem(key);
      } catch { /* Storage may be unavailable. */ }
      queued = null;
      report('Synced');
      return;
    }
    if (current()) throw Error('Concurrent edits');
  }

  function sync() {
    if (!flight) flight = run().catch(() => {
      if (current()) report('Sync paused · Retry');
    }).finally(() => { flight = undefined; });
    return flight;
  }
  const unsubscribe = useUserStore.subscribe((state, previous) => {
    if (!current() || applying) return;
    if (state.problemProgress === previous.problemProgress && state.bookmarks === previous.bookmarks &&
        state.completedLessons === previous.completedLessons && state.quizScores === previous.quizScores &&
        state.customProblemSets === previous.customProblemSets && state.theme === previous.theme &&
        state.activePortal === previous.activePortal && state.preferredPlan === previous.preferredPlan) return;
    const next = snapshot(state);
    if (same(next, snapshot(previous))) return;
    local = next;
    // A reset empties all progress fields together and retains personal sets.
    reset ||= state.problemProgress !== previous.problemProgress && !Object.keys(next.problemProgress).length &&
      !next.bookmarks.length && !next.completedLessons.length && !Object.keys(next.quizScores).length;
    cache();
    report('Saving…');
    clearTimeout(timer);
    timer = setTimeout(sync, 450);
  });

  function refresh() { if (!document.hidden || queued) void sync(); }
  window.addEventListener('online', refresh);
  document.addEventListener('visibilitychange', refresh);
  const interval = setInterval(refresh, 60_000);
  void sync();
  return {
    sync,
    stop() {
      disposed = true;
      clearTimeout(timer);
      clearInterval(interval);
      unsubscribe();
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', refresh);
    },
  };
}
