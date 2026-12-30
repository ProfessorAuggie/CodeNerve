'use client';

import { LearnerLogin } from '../components/auth/LearnerLogin';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from '../lib/router';
import { ArrowRight, Eye, EyeOff, AlertCircle, LogOut } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { apiLogin, apiRegister, getStoredAdminToken } from '../lib/api';
import '../components/auth/account.css';

// Only return to a CodeNerve study page after signing in.
function studyDestination(path: string | null) {
  if (!path || !path.startsWith('/')) return null;
  try {
    const url = new URL(path, window.location.origin);
    if (url.origin !== window.location.origin || !/^\/(problems|lesson|roadmap|dashboard|admin|syllabus|lpu|university)(\/|$)/.test(url.pathname)) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

function PasswordField({ id, label, current = false }: { id: string; label: string; current?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="account-field">
      <label htmlFor={id}>{label}</label>
      <div className="account-password">
        <input id={id} name={id} type={visible ? 'text' : 'password'} required
          autoComplete={current ? 'current-password' : 'new-password'}
          minLength={current ? undefined : 6} maxLength={current ? undefined : 128} />
        <button type="button" aria-controls={id}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

// A small stack of completed practice cards, drawn on the same axes as the roadmap.
function PracticeCards() {
  return (
    <svg className="account-cards" aria-hidden="true" viewBox="0 0 348 182" fill="none" strokeWidth="1.6"
      stroke="var(--ink)" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id="card-grid" width="48" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 0 48 16M48 0 0 16" stroke="var(--line)" strokeWidth=".85" />
        </pattern>
      </defs>
      <path fill="url(#card-grid)" stroke="none" d="M0 58 170 1l178 58v62L166 181 0 126Z" />
      {[2,1,0].map(i => (
        <g key={i} transform={`translate(${i * 9} ${i * 17})`}>
          <path d="M52 84 193 36 266 60 125 108Z" fill="var(--paper)" />
          <path d="M52 84v11l73 24v-11Z" fill="#9290f5" />
          <path d="M125 108 266 60v11L125 119Z" fill="var(--soft)" />
          <path d="M147 108 182 96" stroke="var(--accent)" strokeWidth="3" />
        </g>
      ))}
      <path d="M124 70 190 48M141 76l67-22M158 82l36-12" strokeWidth="4" stroke="var(--accent)" />
      <path d="M93 82 109 76 125 82 109 88Z" fill="var(--mint)" />
      <path d="M214 53V19l29-10 6 4v34l-30 10Z" fill="var(--paper)" />
      <path d="M219 57V23l30-10v34Z" fill="#60edd2" />
      <path d="m227 36 5 4 10-15" stroke="#172044" strokeWidth="3.5" />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isStudentAuthenticated, isAdminAuthenticated, setAuthenticatedStudentFromBackend, logoutStudent, logoutAdmin, activePortal } = useUserStore();
  const [personal, setPersonal] = useState(searchParams.get('account') === 'independent' || searchParams.get('next') === '/admin');
  const mode = searchParams.get('mode');
  const register = mode === 'register' || (mode !== 'login' && pathname === '/register');
  const [error, setError] = useState('');
  const [help, showHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  function switchMode(next: 'login' | 'register') {
    if (busy || register === (next === 'register')) return;
    setError('');
    showHelp(false);
    const query = new URLSearchParams(searchParams.toString());
    query.set('mode', next);
    navigate(`${pathname}?${query}`, { replace: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? '');
    const password = text('password');
    const identifier = text('identifier').trim();
    const name = text('name').trim();
    const email = text('email').trim();
    const registrationNumber = text('registrationNumber').trim();
    if (register) {
      if (!name || !email || !registrationNumber) return setError('Enter your name, email and student ID.');
      if (new TextEncoder().encode(password).length > 72) return setError('Use a shorter password. The limit is 72 UTF-8 bytes.');
      if (password !== text('confirm')) return setError('The passwords do not match. Check both entries.');
    } else if (!identifier) return setError('Enter your email or student ID.');

    setBusy(true);
    try {
      const result = register
        ? await apiRegister({
            name, email, password, registrationNumber,
            batch: text('batch').trim() || 'Computer Science & Engineering',
            track: text('track') === 'lpu' ? 'lpu' : 'global',
          })
        : await apiLogin(identifier, password);
      if (!result.success || !result.token || !result.user) {
        setError(result.status === 503 || (result.status && result.status >= 500)
          ? 'Institutional accounts are temporarily unavailable. Try again later or use Independent to sign in by email.'
          : result.message || 'We couldn’t verify your account. Try again.');
        return;
      }
      setAuthenticatedStudentFromBackend(result.user);
      navigate(studyDestination(searchParams.get('next')) ?? (result.user.track === 'lpu' ? '/lpu' : '/dashboard'), { replace: true });
    } catch {
      setError('We couldn’t connect to CodeNerve. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="account-page">
      <section className="account-intro">
        <PracticeCards />
        <h1>{isStudentAuthenticated || isAdminAuthenticated ? <>Your <em>account.</em></> :
          register ? <>Create a <em>profile.</em></> : <>Welcome <em>back.</em></>}</h1>
        <p>Track the problems you solve, bookmark tricky ones and keep your revision notes together.</p>
        <Link className="account-link" to="/problems">Browse problems <ArrowRight size={16} /></Link>
      </section>
      <section className="account-panel">
        {isAdminAuthenticated ? (
          <div className="account-stack">
            <h2>Signed in as {user.name}</h2>
            <Link to="/admin" className="account-button account-primary">Open faculty portal <ArrowRight size={17} /></Link>
            <button className="account-button" onClick={logoutAdmin}>
              <LogOut size={16}/>{getStoredAdminToken()?.startsWith('sb-admin:') ? 'Return to learner' : 'Sign out of faculty portal'}
            </button>
          </div>
        ) : isStudentAuthenticated ? (
          <div className="account-stack">
            <h2>Signed in as {user.name}</h2>
            <p>{user.email || user.registrationNumber}</p>
            <Link to="/dashboard" className="account-button account-primary">Open dashboard <ArrowRight size={17} /></Link>
            {user.id.startsWith('sb:') && <Link to="/admin" className="account-button">Faculty portal <ArrowRight size={17} /></Link>}
            <button className="account-button" onClick={() => { logoutStudent(); setError(''); }}>
              <LogOut size={16}/> Sign out or switch accounts
            </button>
          </div>
        ) : (
          <>
            <div className="account-switch" role="group" aria-label="Account type">
              <button type="button" disabled={busy} aria-pressed={personal} onClick={()=>{setPersonal(true);setError('');}}>Independent</button>
              <button type="button" disabled={busy} aria-pressed={!personal} onClick={()=>setPersonal(false)}>Institutional</button>
            </div>
            {personal ? <LearnerLogin busy={busy} setBusy={setBusy} onVerified={()=>navigate(studyDestination(searchParams.get('next')) ?? '/dashboard', {replace:true})}/> : <>
            <div className="account-switch" role="group" aria-label="Student account">
              <button type="button" disabled={busy} aria-pressed={!register} onClick={() => switchMode('login')}>Sign in</button>
              <button type="button" disabled={busy} aria-pressed={register} onClick={() => switchMode('register')}>Create account</button>
            </div>
            <form className="account-stack" onSubmit={submit} key={register ? 'new' : 'existing'} aria-busy={busy}>
              {register ? (
                <div className="account-grid">
                  <label className="account-field">Full name<input name="name" required autoComplete="name" maxLength={100}/></label>
                  <label className="account-field">Email address<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
                  <label className="account-field">Student ID or registration no.<input name="registrationNumber" required maxLength={30} autoComplete="off" /></label>
                  <label className="account-field">Program or batch (optional)<input name="batch" maxLength={150} placeholder="Computer Science" /></label>
                  <label className="account-field account-full">Preferred track
                    <select name="track" defaultValue={activePortal}>
                      <option value="global">Global DSA</option>
                      <option value="lpu">LPU</option>
                    </select>
                  </label>
                  <PasswordField id="password" label="Password" />
                  <PasswordField id="confirm" label="Confirm password" />
                  <p>Use at least 6 characters. Faculty can see your student record.</p>
                </div>
              ) : (
                <>
                  <label className="account-field">Email, student ID or registration number
                    <input name="identifier" required maxLength={254} autoComplete="username" autoCapitalize="none" spellCheck={false}/>
                  </label>
                  <PasswordField id="password" current label="Password" />
                  <div>
                    <button className="account-link" type="button" aria-expanded={help} aria-controls="account-help" onClick={() => showHelp(!help)}>Forgot password?</button>
                    <p id="account-help" hidden={!help}>Contact your faculty coordinator or administrator to reset your password.</p>
                  </div>
                </>
              )}
              {error && <div role="alert" className="account-error"><AlertCircle size={17}/>{error}</div>}
              <button disabled={busy} type="submit" className="account-button account-primary">
                {busy ? (register ? 'Creating account…' : 'Signing in…') : (register ? 'Create student account' : 'Sign in to CodeNerve')}
                <ArrowRight size={17} />
              </button>
              <p>On a shared device? Sign out when you finish.</p>
            </form>
            </>}
          </>
        )}
      </section>
    </div>
  );
}
