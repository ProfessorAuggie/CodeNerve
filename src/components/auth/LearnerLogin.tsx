'use client';

import { useState, type FormEvent } from 'react';
import { learnerClient } from '@/lib/learner';
import { getStoredAdminToken, getStoredToken } from '@/lib/api';

export function LearnerLogin({ onVerified }: { onVerified: () => void }) {
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (getStoredAdminToken() || getStoredToken()) {
      setError('Sign out of your institutional account first.');
      return;
    }
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const auth = learnerClient().auth;
      const email = String(fields.get('email')).trim();
      const result = address
        ? await auth.verifyOtp({email: address, token: String(fields.get('code')).trim(), type: 'email'})
        : await auth.signInWithOtp({email});
      if (result.error) {
        setError(result.error.status === 429 ? 'Wait a minute before trying again.' :
          address ? 'Invalid or expired code. Try again or request another code.' : 'Could not send a code. Check your email and try again.');
      } else if (address) onVerified();
      else setAddress(email);
    } catch {
      setError('Check your connection and try again.');
    } finally { setBusy(false); }
  }
  return <form className="account-stack" onSubmit={submit}>
    <h2>Independent study</h2>
    <p>Sign in or create your personal CodeNerve account. Progress stays separate from your class account.</p>
    <label className="account-field">Email address
      <input type="email" name="email" autoComplete="email" required readOnly={!!address || busy}/>
    </label>
    {address && <label className="account-field">Enter the code sent to {address}
      <input name="code" inputMode="numeric" pattern="[0-9]{6,10}" autoComplete="one-time-code" required/>
    </label>}
    {error && <p role="alert" className="account-error">{error}</p>}
    <button className="account-button account-primary" disabled={busy}>{busy ? 'Please wait…' : address ? 'Verify code' : 'Send email code'}</button>
    {address && <button type="button" disabled={busy} onClick={()=>{setAddress('');setError('');}}>Change email or request another code</button>}
  </form>;
}
