'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { emailAvailability, learnerClient, type EmailAvailability } from '@/lib/learner';
import { getStoredAdminToken, getStoredToken } from '@/lib/api';

type Props = {
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onVerified: () => void;
};

function errorMessage(error: {code?: string; status?: number}, verifying: boolean) {
  if (error.status === 429) return 'Too many requests. Wait a minute and try again.';
  if (error.code === 'email_provider_disabled' || error.code === 'otp_disabled')
    return 'Email sign-in is temporarily unavailable.';
  if (error.code === 'email_address_not_authorized')
    return 'This sign-in service can only send codes to approved test addresses.';
  if (error.code === 'signup_disabled')
    return 'New accounts are unavailable. Use an existing learner email.';
  if (verifying && (error.code === 'otp_expired' || error.status === 400 || error.status === 403))
    return 'Invalid or expired code. Enter the latest code or request another.';
  return verifying ? 'Could not verify your code. Check your connection and try again.'
    : 'Could not send a code. Check your email address and connection, then try again.';
}

export function LearnerLogin({ busy, setBusy, onVerified }: Props) {
  const [provider, setProvider] = useState<EmailAvailability | 'checking'>('checking');
  const [attempt, setAttempt] = useState(0);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [lastSent, setLastSent] = useState('');
  const [wait, setWait] = useState(0);
  const code = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    void emailAvailability(controller.signal).then(status => {
      if (!controller.signal.aborted) setProvider(status);
    });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function retry() {
    setProvider('checking');
    setError('');
    setAttempt(value => value + 1);
  }

  async function send(form: HTMLFormElement, verify: boolean) {
    if (busy || !form.isConnected) return;
    if (getStoredAdminToken() || getStoredToken()) {
      setError('Sign out of your institutional account first.');
      return;
    }
    const fields = new FormData(form);
    const email = address || String(fields.get('email')).trim().toLowerCase();
    if (!verify && lastSent === email && wait) {
      setAddress(email);
      setError('Check your inbox for the latest code or wait to resend it.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const auth = learnerClient().auth;
      if (verify) {
        const { data, error } = await auth.verifyOtp({
          email, token: String(fields.get('code')).trim(), type: 'email',
        });
        if (!form.isConnected) return;
        if (error || !data.session) {
          setError(errorMessage(error ?? {}, true));
          code.current?.select();
        } else onVerified();
      } else {
        const { error } = await auth.signInWithOtp({
          email, options: { shouldCreateUser: provider === 'available' },
        });
        if (!form.isConnected) return;
        if (error) {
          setError(errorMessage(error, false));
          return;
        }
        setLastSent(email);
        setWait(60);
        setAddress(email);
        if (code.current) {
          code.current.value = '';
          code.current.focus();
        }
      }
    } catch {
      setError('Check your connection and try again.');
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(event.currentTarget, !!address);
  }

  if (provider !== 'available' && provider !== 'signin-only') {
    return <div className="account-stack">
      <h2>Independent study</h2>
      <p role="status">{{
        checking: 'Checking email sign-in…',
        disabled: 'Email sign-in is temporarily unavailable. You can still browse as a guest or use an institutional account.',
        unconfigured: 'Independent sign-in isn’t configured on this site. You can browse as a guest or use an institutional account.',
        offline: 'Could not reach the email sign-in service. Check your connection and try again.',
      }[provider]}</p>
      {(provider === 'disabled' || provider === 'offline') &&
        <button className="account-button" type="button" onClick={retry}>Try again</button>}
    </div>;
  }
  const cooling = lastSent === address && wait > 0;
  return <form className="account-stack" onSubmit={submit} aria-busy={busy}>
    <h2>Independent study</h2>
    <p>{provider === 'signin-only' ? 'Enter your existing learner email.' : 'Sign in or create a personal account by email.'} Your progress stays separate from your class account.</p>
    <label className="account-field">Email address
      <input type="email" name="email" autoComplete="email" maxLength={254} required readOnly={!!address || busy}/>
    </label>
    {address && <label className="account-field">Enter the latest email code
      <input ref={code} name="code" inputMode="numeric" pattern="[0-9]{6,10}" minLength={6} maxLength={10}
        autoComplete="one-time-code" autoFocus readOnly={busy} required/>
    </label>}
    {error && <p role="alert" className="account-error">{error}</p>}
    <button type="submit" className="account-button account-primary" disabled={busy}>
      {busy ? 'Please wait…' : address ? 'Verify code' : 'Send email code'}
    </button>
    {address ? <div className="account-code-actions">
      <button type="button" className="account-link" disabled={busy} onClick={()=>{setAddress('');setError('');}}>Change email</button>
      <button type="button" className="account-link" disabled={busy || cooling} onClick={event => void send(event.currentTarget.form!, false)}>
        {cooling ? `Resend in ${wait}s` : 'Resend code'}
      </button>
    </div> : <button type="button" className="account-link" disabled={busy} onClick={event => {
      const form = event.currentTarget.form!;
      if (!form.reportValidity()) return;
      setAddress(String(new FormData(form).get('email')).trim().toLowerCase());
      setError('');
    }}>I already have a code</button>}
  </form>;
}
