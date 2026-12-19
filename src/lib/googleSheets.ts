import type { IUser } from '../models/User';

export interface GoogleSheetSyncResult {
  success: boolean;
  message: string;
  statusCode?: number;
}

// Text authored by students must stay text when written to a sheet.
function sheetText(value: string) {
  return /^\s*[=+@-]/.test(value) ? "'" + value : value;
}

function rosterRow(user: IUser) {
  return {
    id: String(user._id),
    name: sheetText(user.name),
    email: sheetText(user.email),
    registrationNumber: sheetText(user.registrationNumber),
    track: user.track,
    batch: sheetText(user.batch || ''),
    university: sheetText(user.university || ''),
    semester: user.semester,
    role: user.role,
    approvalStatus: user.approvalStatus,
    solvedCount: user.solvedProblemIds?.length || 0,
    completedLessonsCount: user.completedLessons?.length || 0,
    status: user.status,
    currentActivity: sheetText(user.currentActivity || ''),
    registeredAt: user.createdAt?.toISOString(),
    lastActive: user.lastActive?.toISOString(),
  };
}

async function send(payload: object): Promise<GoogleSheetSyncResult> {
  const webhook = process.env.GOOGLE_SHEET_WEBHOOK_URL?.trim();
  if (!webhook) return { success: false, message: 'Google Sheets sync is not configured.' };

  try {
    const response = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, timestamp: new Date().toISOString() }),
      signal: AbortSignal.timeout(12_000),
    });
    // Apps Script may report a rejected write inside a successful HTTP response.
    const success = response.ok && (await response.json())?.success === true;
    return {
      success,
      message: success ? 'Student records synced to Google Sheets.' : 'Google Sheets did not confirm the update.',
      statusCode: response.status,
    };
  } catch {
    return { success: false, message: 'Could not confirm the Google Sheets update. Check the webhook configuration.' };
  }
}

export const syncUserToGoogleSheet = (user: IUser) =>
  send({ action: 'UPSERT_USER', user: rosterRow(user) });

export const syncBatchToGoogleSheet = (users: IUser[]) =>
  send({ action: 'SYNC_ALL', users: users.map(rosterRow) });
