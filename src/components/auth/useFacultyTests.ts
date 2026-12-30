'use client';

import { useEffect, useState } from 'react';
import { getStoredAdminToken } from '@/lib/api';
import { facultyTests } from '@/lib/facultyTests';
import { useUserStore } from '@/store/userStore';
import type { AssignedTest } from '@/types';

export function useFacultyTests(enabled: boolean) {
  const device = useUserStore(state => state.assignedTests);
  const [cloud, setCloud] = useState<AssignedTest[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!enabled) return;
    let current = true;
    void facultyTests('load').then(tests => {
      if (!current) return;
      setCloud(tests);
      setStatus('ready');
    }, () => {
      if (current) setStatus('error');
    });
    return () => { current = false; };
  }, [enabled, attempt]);

  const saved = new Set(cloud.map(test => test.id));
  // A browser can hold older assignments for multiple teachers. Only import
  // one when its teacher explicitly saves it. Keep remote-only tests private.
  const tests = [...cloud, ...device.filter(test => !saved.has(test.id))];

  async function change(action: 'save' | 'delete', test: AssignedTest) {
    const token = getStoredAdminToken();
    if (!enabled || busy || status === 'loading' || !token) return;
    if (action === 'delete' && !window.confirm(saved.has(test.id)
      ? 'Delete this test from your server library and this device?'
      : 'Remove this test from this device?')) return;
    setBusy(true);
    setNotice('');
    try {
      if (action === 'save' || saved.has(test.id)) await facultyTests(action, test);
      if (getStoredAdminToken() !== token) return;
      if (action === 'delete') {
        setCloud(rows => rows.filter(row => row.id !== test.id));
        useUserStore.getState().deleteAssignedTest(test.id);
        setNotice('Test removed.');
      } else {
        setCloud(rows => [test, ...rows.filter(row => row.id !== test.id)]);
        setNotice('Test saved to your server library.');
      }
    } catch {
      setNotice(action === 'delete'
        ? 'Could not delete the test. Refresh your library and try again.'
        : 'Saved on this device. Choose Save to server to retry.');
    } finally {
      setBusy(false);
    }
  }

  function refresh() {
    setStatus('loading');
    setNotice('');
    setAttempt(value => value + 1);
  }

  return { tests, saved, status, busy, notice, change, refresh };
}
