'use client';

import { useEffect, useRef } from 'react';
import { useNavigate } from '../../lib/router';
import { BookmarkCheck, LogIn, X } from 'lucide-react';
import { useUserStore } from '../../store/userStore';
import './account.css';

export function AuthPromptModal() {
  const navigate = useNavigate();
  const isOpen = useUserStore(s => s.isAuthModalOpen);
  const action = useUserStore(s => s.authModalAction);
  const close = useUserStore(s => s.closeAuthModal);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!isOpen || !el) return;
    el.showModal();
    return () => el.close();
  }, [isOpen]);

  function goTo(path: '/login' | '/register') {
    const { pathname, search, hash } = window.location;
    const query = new URLSearchParams({ next: pathname + search + hash });
    close();
    navigate(path + '?' + query.toString());
  }

  if (!isOpen) return null;
  return (
    <dialog ref={dialog} className="account-dialog" aria-labelledby="auth-modal-title" aria-describedby="auth-modal-description"
      onCancel={close}>
      <button type="button" className="account-close" onClick={close} aria-label="Close sign-in prompt"><X size={20}/></button>
      <div className="account-symbol"><BookmarkCheck size={26}/></div>
      <h2 id="auth-modal-title">Save your progress</h2>
      <p id="auth-modal-description">
        Sign in to {action || 'save your work'}. You can browse problems, roadmaps and the syllabus as a guest.
      </p>
      <div className="account-row">
        <button className="account-button account-primary" onClick={() => goTo('/login')}><LogIn size={17}/> Sign in</button>
        <button className="account-button" onClick={() => goTo('/register')}>Create account</button>
      </div>
      <button className="account-link" onClick={close}>Keep exploring as a guest</button>
    </dialog>
  );
}
