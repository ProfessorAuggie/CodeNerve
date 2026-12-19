import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { checkRateLimit } from '@/lib/rateLimit';
import { faculty, facultyPasscode, serviceError, signingKey, unavailable } from '@/lib/serverAuth';

export async function POST(req: Request) {
  try {
    const rate = checkRateLimit(req, 'admin-auth', { limit: 5, windowMs: 60_000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many attempts. Please wait a minute and try again.' },
        { status: 429, headers: { 'Retry-After': String(rate.resetInSeconds) } }
      );
    }

    const { passcode } = await req.json() ?? {};
    if (typeof passcode !== 'string' || !passcode.trim()) {
      return NextResponse.json({ success: false, message: 'Enter the faculty passcode.' }, { status: 400 });
    }

    const key = signingKey();
    const secret = facultyPasscode();
    if (!key || !secret) return unavailable();
    const supplied = Buffer.from(passcode.trim());
    const expected = Buffer.from(secret);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return NextResponse.json({ success: false, message: 'Invalid faculty passcode.' }, { status: 401 });
    }
    const token = jwt.sign({ userId: faculty.id, role: faculty.role }, key, {
      audience: 'codenerve-faculty', expiresIn: '24h',
    });
    return NextResponse.json({ success: true, token, admin: faculty });
  } catch (error) {
    return serviceError(error);
  }
}
