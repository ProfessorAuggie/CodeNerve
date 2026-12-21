import { Suspense } from 'react';
import { TimelinePage } from '@/views/TimelinePage';

export const metadata = { title: 'Plan by timeline | CodeNerve' };

export default function Page() {
  return <Suspense fallback={<p className="cn-wrap">Loading plans…</p>}>
    <TimelinePage />
  </Suspense>;
}
