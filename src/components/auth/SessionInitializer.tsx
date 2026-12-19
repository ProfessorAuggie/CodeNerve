'use client';

import { useEffect } from 'react';
import {
  ADMIN_TOKEN_KEY, TOKEN_KEY, apiGetMe, getStoredAdminToken, getStoredToken, setStoredAdminToken, setStoredToken,
} from '@/lib/api';
import { useUserStore } from '@/store/userStore';

export function SessionInitializer() {
  useEffect(() => {
    let generation = 0;
    async function restore() {
      const request = ++generation;
      const facultyToken = getStoredAdminToken();
      const studentToken = getStoredToken();
      const token = facultyToken || studentToken;
      if (!token) return;
      const result = await apiGetMe(token);
      // Ignore previous requests after a login, logout, or account change.
      if (request !== generation || facultyToken !== getStoredAdminToken() || studentToken !== getStoredToken()) return;

      const state = useUserStore.getState();
      if (result.success && facultyToken && result.admin) {
        setStoredToken(null);
        state.setAuthenticatedAdminFromBackend(result.admin);
      } else if (result.success && !facultyToken && result.user) {
        state.setAuthenticatedStudentFromBackend(result.user, true);
      } else if (result.status === 401 || result.status === 403) {
        state.clearSession();
        if (facultyToken) {
          setStoredAdminToken(null);
          if (studentToken) void restore();
        } else {
          setStoredToken(null);
        }
      }
    }

    function onChange(event: StorageEvent) {
      if (event.key === null || event.key === TOKEN_KEY || event.key === ADMIN_TOKEN_KEY) {
        useUserStore.getState().clearSession();
        void restore();
      }
    }
    function retry() {
      const state = useUserStore.getState();
      if (!state.isStudentAuthenticated && !state.isAdminAuthenticated) void restore();
    }
    void restore();
    const clear = useUserStore.getState().clearSession;
    window.addEventListener('codenerve:expired', clear);
    window.addEventListener('storage', onChange);
    window.addEventListener('online', retry);
    return () => {
      generation++;
      window.removeEventListener('codenerve:expired', clear);
      window.removeEventListener('storage', onChange);
      window.removeEventListener('online', retry);
    };
  }, []);
  return null;
}
