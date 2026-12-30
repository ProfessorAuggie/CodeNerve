import type { AssignedTest, StudentRecord, UserProfile } from '../types';

export const TOKEN_KEY = 'codenerve_auth_token';
export const ADMIN_TOKEN_KEY = 'codenerve_admin_token';

// A storage-restricted browser can still use the site for the current tab.
const memory = new Map<string, string | null>();
function readToken(key: string) {
  if (typeof window === 'undefined') return null;
  if (memory.has(key)) return memory.get(key) ?? null;
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function storeToken(key: string, value: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

export const getStoredToken = () => readToken(TOKEN_KEY);
export const getStoredAdminToken = () => readToken(ADMIN_TOKEN_KEY);
export const setStoredToken = (token: string | null) => storeToken(TOKEN_KEY, token);
export function setStoredAdminToken(token: string | null) {
  // Elevated mode is scoped to the current tab and ends on reload.
  if (token?.startsWith('sb-admin:')) memory.set(ADMIN_TOKEN_KEY, token);
  else storeToken(ADMIN_TOKEN_KEY, token);
}

export type StudentData = Partial<StudentRecord> & {
  _id?: string;
  createdAt?: string;
  role?: UserProfile['role'];
  name: string;
  email: string;
  registrationNumber: string;
};

export type FacultyData = Partial<UserProfile> & { id: string; name: string; role: 'admin' };

export interface ApiResponse {
  success: boolean;
  message?: string;
  status?: number;
  token?: string;
  user?: StudentData;
  admin?: FacultyData;
  student?: StudentData;
  students?: StudentData[];
  tests?: AssignedTest[];
  count?: number;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  registrationNumber: string;
  track?: 'global' | 'lpu';
  batch?: string;
}

async function request(path: string, method: string, body?: object, token?: string | null): Promise<ApiResponse> {
  try {
    const response = await fetch('/api/' + path, {
      method,
      signal: AbortSignal.timeout(20000),
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: 'Bearer ' + token }),
      },
      cache: 'no-store',
      body: body && JSON.stringify(body),
    });
    if (token && !(path === 'auth/me' && method === 'GET') && (response.status === 401 || response.status === 403)) {
      if (token === getStoredAdminToken()) setStoredAdminToken(null);
      else if (token === getStoredToken()) setStoredToken(null);
      if (!getStoredToken() && !getStoredAdminToken() && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('codenerve:expired'));
      }
    }
    const result = await response.json();
    return { ...result, status: response.status, success: response.ok && result?.success === true };
  } catch {
    return { success: false, message: 'Could not reach CodeNerve. Check your connection and try again.' };
  }
}

export async function apiCheckHealth() {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    const details = await response.json();
    return { isOnline: response.ok, mongoConnected: Boolean(details?.database?.connected), details };
  } catch {
    return { isOnline: false, mongoConnected: false };
  }
}

async function authenticate(path: 'login' | 'register' | 'admin', body: object): Promise<ApiResponse> {
  const result = await request('auth/' + path, 'POST', body);
  if (!result.success) return result;
  const validProfile = path === 'admin' ? result.admin?.role === 'admin' && result.admin.id
    : (result.user?._id || result.user?.id) && result.user?.role === 'student' && result.user.approvalStatus === 'approved';
  if (!validProfile || typeof result.token !== 'string' || !result.token) {
    return { success: false, message: 'CodeNerve could not confirm your account. Please sign in again.' };
  }
  if (path === 'admin') {
    setStoredToken(null);
    setStoredAdminToken(result.token);
  } else {
    setStoredAdminToken(null);
    setStoredToken(result.token);
  }
  return result;
}

export const apiRegister = (payload: RegisterPayload) => authenticate('register', payload);
export const apiLogin = (identifier: string, password: string) => authenticate('login', { identifier, password });
export const apiAdminLogin = (passcode: string) => authenticate('admin', { passcode });
export const apiGetMe = (token = getStoredToken()) => request('auth/me', 'GET', undefined, token);
export const apiUpdateProfile = (profile: Partial<UserProfile>) => request('auth/me', 'PATCH', profile, getStoredToken());
export const apiCreateStudent = (payload: RegisterPayload) =>
  request('auth/register', 'POST', { ...payload, byFaculty: true }, getStoredAdminToken());
export const apiGetStudents = () => request('students', 'GET', undefined, getStoredAdminToken());
export const apiSyncGoogleSheet = () => request('students/sync-sheet', 'POST', undefined, getStoredAdminToken());
export const apiUpdateStudentApproval = (id: string, status: 'approved' | 'pending' | 'disapproved') =>
  request('students/' + encodeURIComponent(id) + '/approval', 'PUT', { status }, getStoredAdminToken());
export const apiDeleteStudent = (id: string) =>
  request('students/' + encodeURIComponent(id), 'DELETE', undefined, getStoredAdminToken());
export const apiUpdateStudent = (id: string, profile: Partial<StudentRecord>) =>
  request('students/' + encodeURIComponent(id), 'PATCH', profile, getStoredAdminToken());


export function requestFacultyTests(action: 'load' | 'save' | 'delete', test?: AssignedTest) {
  const path = 'faculty/tests';
  const token = getStoredAdminToken();
  if (action === 'delete' && test) return request(path + '?id=' + encodeURIComponent(test.id), 'DELETE', undefined, token);
  return action === 'save' ? request(path, 'POST', test, token) : request(path, 'GET', undefined, token);
}
