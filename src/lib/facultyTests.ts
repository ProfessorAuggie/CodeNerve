import { getStoredAdminToken, requestFacultyTests } from './api';
import { learnerClient } from './learner';
import type { AssignedTest } from '../types';

// Keep cloud copies private. An independent teacher uses the live Supabase
// session and its row policies. Institutional faculty use the verified API.
export async function facultyTests(action: 'load' | 'save' | 'delete', test?: AssignedTest): Promise<AssignedTest[]> {
  const token = getStoredAdminToken();
  if (!token || (action !== 'load' && !test)) throw Error('Faculty sign-in required.');
  if (!token.startsWith('sb-admin:')) {
    const result = await requestFacultyTests(action, test);
    if (!result.success || token !== getStoredAdminToken()) throw Error('Faculty service unavailable.');
    return result.tests ?? [];
  }
  const client = learnerClient();
  const {data:{session}} = await client.auth.getSession();
  if (!session || token !== 'sb-admin:' + session.access_token || token !== getStoredAdminToken()) {
    throw Error('Faculty session changed.');
  }
  const table = client.from('codenerve_faculty_tests');
  if (action === 'load') {
    const {data,error} = await table.select('id,payload').order('created_at', { ascending: false });
    if (error || token !== getStoredAdminToken()) throw Error('Could not load tests.');
    return data.filter(({payload}) => Array.isArray(payload?.problemIds) &&
      ['title','description','targetBatch','createdBy','dueDate'].every(field =>
        typeof payload[field as keyof AssignedTest] === 'string') &&
      (payload.subjectCode === undefined || typeof payload.subjectCode === 'string') &&
      [payload.durationMinutes, payload.totalMarks, payload.submissionsCount, payload.totalAssignedCount].every(Number.isFinite)
    ).map(row => ({ ...row.payload, id: row.id }));
  }
  if (action === 'delete') {
    const {error,data} = await table.delete().eq('id', test!.id).select('id');
    if (error || !data.length) throw Error('Could not delete test.');
  } else {
    const {error} = await table.insert({id: test!.id, payload: test!});
    if (error?.code === '23505') {
      // An insert may have succeeded before a connection failure. Only treat
      // an exact match as an acknowledged retry, never overwrite another test.
      const {data} = await table.select('payload').eq('id', test!.id).maybeSingle();
      if (!data || Object.entries(test!).some(([key, value]) =>
        JSON.stringify(value) !== JSON.stringify(data.payload[key as keyof AssignedTest])
      )) throw Error('Could not verify test.');
    } else if (error) throw Error('Could not save test.');
  }
  if (token !== getStoredAdminToken()) throw Error('Faculty session changed.');
  return [];
}
