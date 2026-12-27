'use client';
import { useState, type FormEvent } from 'react';
import type { UiStrings } from '../../lib/ui-strings';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE = 10;

/** The contact form: one message and the address for the answer, stored by the site's own Worker. */
export default function ContactForm({ t }: { t: UiStrings }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [state, setState] = useState<'idle' | 'working' | 'success' | 'error'>('idle');
  const busy = state === 'working';
  const validation = [emailError, messageError].filter(Boolean).join(' ');
  const status = busy ? t.sending : state === 'success' ? t.sent : state === 'error' ? validation || t.failed : '';

  const ready = EMAIL.test(email.trim()) && message.trim().replace(/\s+/g, ' ').length >= MIN_MESSAGE && !busy;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const email = String(values.get('email') ?? '').trim();
    const message = String(values.get('message') ?? '').trim().replace(/\s+/g, ' ');
    const badEmail = email.length <= 254 && EMAIL.test(email) ? '' : t.badEmail;
    const badMessage = message.length <= 5000 && message.length >= MIN_MESSAGE ? '' : t.badMessage;
    setEmailError(badEmail);
    setMessageError(badMessage);
    if (badEmail || badMessage) { setState('error'); return; }
    setState('working');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        signal: AbortSignal.timeout(9000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, message }),
      });
      const stored = await response.json().catch(() => null);
      setState(response.ok && stored?.ok === true && stored.stored === true ? 'success' : 'error');
    } catch {
      setState('error');
    }
  }

  return (
    <form
      className="contact-form"
      data-shipsite-contact
      data-capability="contact-message"
      data-operation="text-transform"
      data-state={state}
      onSubmit={submit}
      noValidate
    >
      <div className="field">
        <label htmlFor="contact-email">{t.emailLabel}</label>
        <input
          id="contact-email"
          name="email"
          data-tool-input="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          readOnly={busy}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? 'contact-status' : undefined}
          onChange={(e) => { setEmail(e.target.value); setEmailError(''); setState(messageError ? 'error' : 'idle'); }}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.messageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          data-tool-input="message"
          rows={5}
          required
          maxLength={5000}
          readOnly={busy}
          aria-invalid={messageError ? true : undefined}
          aria-describedby={messageError ? 'contact-status' : undefined}
          onChange={(e) => { setMessage(e.target.value); setMessageError(''); setState(emailError ? 'error' : 'idle'); }}
        />
      </div>
      <button
        type="submit"
        className={ready ? 'ss-primary' : 'ss-primary is-notready'}
        data-jtbd-action="contact-message"
        disabled={busy}
        aria-busy={busy || undefined}
      >
        {busy ? t.sending : ready ? t.submitLabel : t.notReadyContact}
      </button>
      <p id="contact-status" className="form-status" data-tool-output="text" data-state={state} data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
  );
}
