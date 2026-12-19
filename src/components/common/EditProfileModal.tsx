'use client';

import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, Save, X } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import type { StudentRecord, ApprovalStatus } from '../../types';
import '../auth/account.css';

export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'student-self' | 'admin-self' | 'admin-student';
  student?: StudentRecord | null;
  onSuccess?: (message: string) => void;
}

export function EditProfileModal(props: EditProfileModalProps) {
  if (!props.isOpen || (props.mode === 'admin-student' && !props.student)) return null;
  return <ProfileForm key={props.student?.id ?? props.mode} {...props}/>;
}

function ProfileForm({ onClose, mode, student, onSuccess }: EditProfileModalProps) {
  const { user, updateUserProfile, updateStudentByAdmin } = useUserStore();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const faculty = mode === 'admin-self';
  const roster = mode === 'admin-student';
  const profile = roster && student ? student : user;
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? '').trim();
    const common = {
      name: value('name'),
      email: value('email'),
      registrationNumber: value('registrationNumber'),
      batch: value('batch'),
    };
    if (!common.name || (!faculty && !common.registrationNumber)) {
      setError(faculty ? 'Enter your name.' : 'Enter a name and student ID.');
      return;
    }
    setBusy(true);
    setError('');
    const track = value('track') === 'lpu' ? 'lpu' : 'global';
    try {
      if (roster && student) {
        await updateStudentByAdmin(student.id, {
          ...common, track,
          approvalStatus: value('approvalStatus') as ApprovalStatus,
          status: value('status') as StudentRecord['status'],
          currentActivity: value('activity'),
        });
      } else {
        await updateUserProfile({
          ...common, university: value('university'),
          ...(!faculty && { track, semester: Number(value('semester')) }),
        });
      }
      onSuccess?.(faculty ? 'Faculty profile updated for this session.' : 'Student profile updated.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="account-dialog account-profile" aria-labelledby={titleId}
      onCancel={event => { if (busy) event.preventDefault(); else onClose(); }}>
      <button type="button" className="account-close" onClick={onClose} disabled={busy} aria-label="Close profile"><X size={19}/></button>
      <h2 id={titleId}>{faculty ? 'Faculty profile' : roster ? 'Edit student profile' : 'Edit your profile'}</h2>
      {faculty && <p>These details apply to the current session. The faculty sign-in passcode stays the same.</p>}
      <form onSubmit={save} className="account-stack" aria-busy={busy}>
        <fieldset className="account-grid" disabled={busy}>
          <label className="account-field">Full name
            <input required maxLength={100} name="name" defaultValue={profile.name}/>
          </label>
          <label className="account-field">Email address
            <input required={!faculty} maxLength={254} type="email" name="email" defaultValue={profile.email}/>
          </label>
          <label className="account-field">{faculty ? 'Faculty ID' : 'Student ID or registration no.'}
            <input required={!faculty} maxLength={30} name="registrationNumber" defaultValue={profile.registrationNumber}/>
          </label>
          <label className="account-field">{faculty ? 'Designation or department' : 'Batch or section'}
            <input name="batch" maxLength={150} defaultValue={profile.batch}/>
          </label>
          {!faculty && <label className="account-field">Track
            <select name="track" defaultValue={profile.track ?? 'global'}>
              <option value="lpu">LPU</option>
              <option value="global">Global DSA</option>
            </select>
          </label>}
          {roster && student ? (
            <>
              <label className="account-field">Account access
                <select name="approvalStatus" defaultValue={student.approvalStatus ?? 'approved'}>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending review</option>
                  <option value="disapproved">Suspended</option>
                </select>
              </label>
              <label className="account-field">Presence
                <select name="status" defaultValue={student.status}>
                  <option value="online">Online</option>
                  <option value="idle">Idle</option>
                  <option value="offline">Offline</option>
                </select>
              </label>
              <label className="account-field">Activity note
                <input name="activity" maxLength={300} defaultValue={student.currentActivity}/>
              </label>
            </>
          ) : (
            <>
              {!faculty && <label className="account-field">Current semester
                <input type="number" required min={1} max={20} name="semester" defaultValue={user.semester || 1}/>
              </label>}
              <label className="account-field account-full">University or institution
                <input maxLength={180} name="university" defaultValue={user.university}/>
              </label>
            </>
          )}
        </fieldset>
        {error && <div role="alert" className="account-error"><AlertCircle size={16}/>{error}</div>}
        <div className="account-row">
          <button type="button" className="account-button" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="account-button account-primary" disabled={busy}>
            <Save size={16}/>{busy ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
