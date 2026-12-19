import { applyProfileUpdates } from "@/models/User";
import { NextResponse } from 'next/server';
import { faculty, serviceError, verifyAuth } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const auth = await verifyAuth(req);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }
  const user = auth.session.user;
  const data = user ? { user: user.toJSON() } : { admin: faculty };
  return NextResponse.json({ success: true, ...data }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function PATCH(req: Request) {
  const auth = await verifyAuth(req, ['student']);
  if (!auth.authenticated) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }
  const user = auth.session.user;
  if (!user) return NextResponse.json({ success: false, message: 'Account unavailable.' }, { status: 404 });
  try {
    if (!applyProfileUpdates(user, await req.json())) {
      return NextResponse.json({ success: false, message: 'Please check the profile details.' }, { status: 400 });
    }
    await user.save();
    return NextResponse.json({ success: true, user: user.toJSON() });
  } catch (error) {
    return serviceError(error);
  }
}
