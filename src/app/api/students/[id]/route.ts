import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User, applyProfileUpdates } from '@/models/User';
import { verifyAuth, serviceError } from '@/lib/serverAuth';

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await verifyAuth(req, ['admin', 'teacher']);
    if (!authResult.authenticated) {
      return NextResponse.json(
        { success: false, message: authResult.message || 'Unauthorized access' },
        { status: authResult.status || 401 }
      );
    }

    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json({ success: false, message: 'Invalid student ID.' }, { status: 400 });
    }
    await connectDB();
    const deleted = await User.findOneAndDelete({ _id: id, role: 'student' });

    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Student record not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Student ${deleted.name} (${deleted.registrationNumber}) has been deleted.`,
    });
  } catch (error) {
    return serviceError(error);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await verifyAuth(req, ['admin', 'teacher']);
    if (!authResult.authenticated) {
      return NextResponse.json(
        { success: false, message: authResult.message || 'Unauthorized access' },
        { status: authResult.status || 401 }
      );
    }

    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json({ success: false, message: 'Invalid student ID.' }, { status: 400 });
    }
    const body = await req.json();

    await connectDB();
    const student = await User.findOne({ _id: id, role: 'student' });

    if (!student) {
      return NextResponse.json({ success: false, message: 'Student record not found.' }, { status: 404 });
    }

    if (!applyProfileUpdates(student, body, true)) {
      return NextResponse.json({ success: false, message: 'Please check the profile details.' }, { status: 400 });
    }

    await student.save();

    return NextResponse.json({
      success: true,
      message: 'Student record updated successfully.',
      student: student.toJSON(),
    });
  } catch (error) {
    return serviceError(error);
  }
}
