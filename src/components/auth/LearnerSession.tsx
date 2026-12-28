'use client';

import { useEffect, useState } from 'react';
import { learnerClient, learnerEnabled } from '@/lib/learner';
import { getStoredAdminToken, getStoredToken } from '@/lib/api';
import { learnerAdapter, useUserStore } from '@/store/userStore';
import { connect } from '../../../learning/sync.js';

export function LearnerSession() {
  const id = useUserStore(state => state.user.id);
  const [status, setStatus] = useState('');
  const institutional = id !== 'guest' && !id.startsWith('sb:');
  // End elevated mode when the underlying learner session changes, including
  // a sign-out from another tab. A refreshed token requires a new role check.
  useEffect(() => {
    const token = getStoredAdminToken();
    if (!institutional || !learnerEnabled || !token?.startsWith('sb-admin:')) return;
    const {data} = learnerClient().auth.onAuthStateChange((_, session) => {
      if (getStoredAdminToken() === token && token !== 'sb-admin:' + session?.access_token) {
        useUserStore.getState().logoutAdmin();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [institutional]);

  useEffect(() => {
    if (!learnerEnabled || institutional) return;
    const client = learnerClient();
    let connection: ReturnType<typeof connect> | undefined;
    let current: string | undefined;
    let active = true;
    const { data } = client.auth.onAuthStateChange((_, session) => {
      // Run database requests outside the auth lock.
      setTimeout(() => {
        if (!active) return;
        const user = getStoredAdminToken() || getStoredToken() ? undefined : session?.user;
        if (user?.id === current) return;
        connection?.stop();
        connection = undefined;
        current = user?.id;
        if (user?.email) {
          setStatus('Syncing…');
          connection = connect(client, 'codenerve', user, learnerAdapter(), setStatus);
        }
      }, 0);
    });
    async function logout() {
      if (!connection) return;
      await connection.sync();
      const { error } = await client.auth.signOut({scope:'local'});
      if (error) setStatus('Sign out failed. Check your connection and try again.');
    }
    function retry() { void connection?.sync(); }
    window.addEventListener('learning:logout', logout);
    window.addEventListener('learning:retry', retry);
    return () => {
      active = false;
      data.subscription.unsubscribe();
      window.removeEventListener('learning:logout', logout);
      window.removeEventListener('learning:retry', retry);
      connection?.stop();
    };
  }, [institutional]);
  if (!id.startsWith('sb:')) return null;
  return <div className="text-center text-xs py-1" role="status">
    <button onClick={() => window.dispatchEvent(new Event('learning:retry'))} title="Sync progress now">
      Cloud progress · {status}
    </button>
  </div>;
}
