'use client';

import { useEffect, useRef, useState } from 'react';
import { connectInstitution } from '@/lib/institutionProgress';
import { useUserStore } from '@/store/userStore';

export function InstitutionProgress() {
  const id = useUserStore(state => state.isStudentAuthenticated ? state.user.id : '');
  return id && !id.startsWith('sb:') ? <ProgressStatus key={id} id={id} /> : null;
}

function ProgressStatus({ id }: { id: string }) {
  const [status, setStatus] = useState('Syncing…');
  const connection = useRef<ReturnType<typeof connectInstitution>>(undefined);
  useEffect(() => {
    connection.current = connectInstitution(id, setStatus);
    return () => connection.current?.stop();
  }, [id]);
  return <div className="text-center text-xs py-1" role="status">
    <button type="button" onClick={() => void connection.current?.sync()} title="Sync progress now">
      Study progress · {status}
    </button>
  </div>;
}
