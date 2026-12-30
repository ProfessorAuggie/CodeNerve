import mongoose, { Schema, type Model } from 'mongoose';
import type { AssignedTest } from '@/types';

interface FacultyTestRecord {
  _id: string;
  owner: string;
  payload: AssignedTest;
}

// A server-composed key makes creation atomic, including retrying a lost response.
const schema = new Schema<FacultyTestRecord>({
  _id: { type: String, required: true },
  owner: { type: String, required: true, index: true, immutable: true },
  payload: { type: Schema.Types.Mixed, required: true, immutable: true },
});

export const FacultyTest: Model<FacultyTestRecord> =
  mongoose.models.FacultyTest || mongoose.model<FacultyTestRecord>('FacultyTest', schema);
