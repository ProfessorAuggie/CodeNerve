import { projectUrl, publishableKey } from './productionProject';
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { connectDB } from './db';
import { User, type IUser } from '@/models/User';

export const faculty = {
  id: 'admin-001',
  name: 'Faculty admin',
  email: '',
  role: 'admin',
  batch: 'CSE Faculty',
  university: 'Lovely Professional University (LPU)',
} as const;

// Unset secrets and the public example from older builds must never sign sessions.
export function signingKey() {
  const secret = process.env.JWT_SECRET?.trim();
  return secret && !secret.startsWith('codenerve_super_secret_jwt_key_') ? secret : null;
}

export function facultyPasscode() {
  const code = process.env.ADMIN_PASSCODE?.trim();
  return code && !/^(admin(123)?|faculty|codenerve)$/i.test(code) ? code : null;
}

export function unavailable() {
  return NextResponse.json(
    { success: false, message: 'Sign-in is unavailable. Please contact the site administrator.' },
    { status: 503 }
  );
}

export function serviceError(error: unknown) {
  if (error instanceof SyntaxError) {
    return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
  }
  if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
    return NextResponse.json({ success: false, message: 'This email or registration number is already in use.' }, { status: 409 });
  }
  return NextResponse.json(
    { success: false, message: 'The account service is unavailable. Please try again later.' },
    { status: 503 }
  );
}

export interface AuthSession {
  userId: string;
  role: 'student' | 'admin' | 'teacher';
  user?: IUser;
}

export type AuthVerificationResult =
  | { authenticated: true; session: AuthSession }
  | { authenticated: false; status: number; message: string };

export async function verifyAuth(
  req: Request,
  allowedRoles?: AuthSession['role'][]
): Promise<AuthVerificationResult> {
  const token = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  const denied = { authenticated: false, status: 401, message: 'Please sign in again.' } as const;
  const forbidden = { authenticated: false, status: 403, message: 'This account does not have access.' } as const;
  const offline = { authenticated: false, status: 503, message: 'Sign-in is unavailable. Please contact the site administrator.' } as const;
  if (!token) return denied;
  // Supabase verifies the bearer token. The RPC also checks the current
  // session, confirmed address and private grant on every privileged request.
  if (token.startsWith('sb-admin:')) {
    if (allowedRoles && !allowedRoles.includes('admin')) return forbidden;
    const url = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_URL || projectUrl;
    const apikey = process.env.NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY || publishableKey;
    try {
      const response = await fetch(new URL('/rest/v1/rpc/codenerve_is_admin', url), {
        method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
        headers: { apikey, Authorization: 'Bearer ' + token.slice('sb-admin:'.length), 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!response.ok) return response.status >= 500 ? offline : denied;
      if (await response.json() !== true) return forbidden;
      return { authenticated: true, session: { userId: faculty.id, role: 'admin' } };
    } catch { return offline; }
  }
  const key = signingKey();
  if (!key) return offline;
  let claims: jwt.JwtPayload | string;
  try {
    claims = jwt.verify(token, key, { algorithms: ['HS256'] });
  } catch {
    return denied;
  }
  if (typeof claims === 'string' || typeof claims.exp !== 'number') return denied;
  const { userId, role } = claims;
  if (typeof userId !== 'string' || !['admin', 'teacher', 'student'].includes(role)) return denied;
  if (allowedRoles && !allowedRoles.includes(role)) return forbidden;

  // Only the passcode endpoint may create the faculty session. Sessions made by
  // older versions with a built-in passcode require a fresh sign-in.
  if (role === 'admin' && userId === faculty.id) {
    if (claims.aud !== 'codenerve-faculty' || !facultyPasscode()) return denied;
    return { authenticated: true, session: { userId, role } };
  }

  if (!/^[a-f\d]{24}$/i.test(userId)) return denied;
  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user || user.role !== role || user.approvalStatus !== 'approved') return forbidden;
    return { authenticated: true, session: { userId, role, user } };
  } catch {
    return offline;
  }
}
