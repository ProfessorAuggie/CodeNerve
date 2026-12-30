import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  registrationNumber: string;
  role: 'student' | 'teacher' | 'admin';
  track: 'global' | 'lpu';
  batch: string;
  university: string;
  semester: number;
  avatar?: string;
  approvalStatus: 'approved' | 'pending' | 'disapproved';
  learning?: { revision: number; payload: Record<string, unknown> };
  solvedProblemIds: string[];
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number; date: string }>;
  status: 'online' | 'idle' | 'offline';
  currentActivity: string;
  lastActive: Date;
  googleSheetSyncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Student email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['student', 'teacher', 'admin'],
      default: 'student',
    },
    track: {
      type: String,
      enum: ['global', 'lpu'],
      default: 'global',
    },
    batch: {
      type: String,
      default: 'Computer Science & Engineering',
    },
    university: {
      type: String,
      default: 'Lovely Professional University (LPU)',
    },
    semester: {
      type: Number,
      default: 3,
    },
    avatar: {
      type: String,
      default: '',
    },
    approvalStatus: {
      type: String,
      enum: ['approved', 'pending', 'disapproved'],
      default: 'approved',
    },
    // Private notes, links and preferences belong only to the signed-in learner.
    learning: { type: Schema.Types.Mixed, select: false },
    solvedProblemIds: {
      type: [String],
      default: [],
    },
    completedLessons: {
      type: [String],
      default: [],
    },
    quizScores: {
      type: Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['online', 'idle', 'offline'],
      default: 'online',
    },
    currentActivity: {
      type: String,
      default: 'Registered & active on CodeNerve',
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    googleSheetSyncedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.methods.toJSON = function () {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.learning;
  return userObject;
};

// Next.js hot-reload model check
export const User: Model<IUser> =
  (mongoose.models && mongoose.models.User) || mongoose.model<IUser>('User', UserSchema);

// Account and faculty edits share a narrow allowlist. Role and password are
// managed by separate flows and cannot be changed through a profile update.
export function applyProfileUpdates(student: IUser, value: unknown, byFaculty = false): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const fields = value as Record<string, unknown>;
  const limits = { name: 100, email: 254, registrationNumber: 30, batch: 150, university: 180 };
  for (const key of Object.keys(limits) as Array<keyof typeof limits>) {
    const field = fields[key];
    if (field === undefined) continue;
    if (typeof field !== 'string' || field.length > limits[key]) return false;
    if (['name', 'registrationNumber', 'email'].includes(key) && !field.trim()) return false;
    if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.trim())) return false;
    student[key] = key === 'registrationNumber' ? field.trim().toUpperCase() : field.trim();
  }
  if (fields.track !== undefined) {
    if (fields.track !== 'global' && fields.track !== 'lpu') return false;
    student.track = fields.track;
  }
  if (fields.semester !== undefined) {
    const semester = fields.semester;
    if (typeof semester !== 'number' || !Number.isInteger(semester) || semester < 1 || semester > 20) return false;
    student.semester = semester;
  }
  if (byFaculty) {
    const { approvalStatus, status, currentActivity } = fields;
    if (approvalStatus !== undefined) {
      if (approvalStatus !== 'approved' && approvalStatus !== 'pending' && approvalStatus !== 'disapproved') return false;
      student.approvalStatus = approvalStatus;
    }
    if (status !== undefined) {
      if (status !== 'online' && status !== 'idle' && status !== 'offline') return false;
      student.status = status;
    }
    if (currentActivity !== undefined) {
      if (typeof currentActivity !== 'string' || currentActivity.length > 300) return false;
      student.currentActivity = currentActivity.trim();
    }
  }
  return true;
}
