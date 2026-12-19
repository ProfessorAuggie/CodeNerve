import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { syncUserToGoogleSheet } from '@/lib/googleSheets';
import { checkRateLimit } from '@/lib/rateLimit';

import { serviceError, signingKey, unavailable } from '@/lib/serverAuth';

export async function POST(req: Request) {
  try {
    // 1. Rate Limiting: max 10 attempts per minute per IP
    const rateCheck = checkRateLimit(req, 'login', { limit: 10, windowMs: 60 * 1000 });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many login attempts. Please wait ${rateCheck.resetInSeconds} seconds before trying again.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.resetInSeconds) },
        }
      );
    }

    const body = await req.json() ?? {};
    const { identifier, password } = body;

    // 2. Input Validation & Bounds
    if (!identifier || typeof identifier !== 'string' || !identifier.trim() || identifier.length > 254) {
      return NextResponse.json(
        { success: false, message: 'Please enter your email or registration number.' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Please enter your password.' },
        { status: 400 }
      );
    }

    if (password.length > 128) {
      return NextResponse.json(
        { success: false, message: 'Password exceeds maximum allowed length of 128 characters.' },
        { status: 400 }
      );
    }

    const clean = identifier.trim();

    const key = signingKey();
    if (!key || !process.env.MONGODB_URI) return unavailable();
    await connectDB();

    // 3. Query student by email or registration number
    const user = await User.findOne({
      $or: [
        { email: clean.toLowerCase() },
        { registrationNumber: clean.toUpperCase() },
      ],
    });

    if (!user || user.role !== 'student' || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json(
        { success: false, message: 'Check your email or registration number and password.' },
        { status: 401 }
      );
    }

    if (user.approvalStatus !== 'approved') {
      const message = user.approvalStatus === 'pending'
        ? 'Your account is waiting for faculty approval.'
        : 'Account access has been declined. Please contact your faculty coordinator.';
      return NextResponse.json({ success: false, message }, { status: 403 });
    }

    // 6. Update status and activity
    user.status = 'online';
    user.lastActive = new Date();
    user.currentActivity = `Active in ${user.track === 'lpu' ? 'LPU Portal' : 'Global DSA Track'}`;
    await user.save();

    // Background sync to Google Sheet
    syncUserToGoogleSheet(user).catch(() => {});

    // 7. Issue Session Token
    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      key,
      { expiresIn: '7d' }
    );

    return NextResponse.json({
      success: true,
      message: `Welcome back, ${user.name}! Signed in successfully.`,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return serviceError(error);
  }
}
