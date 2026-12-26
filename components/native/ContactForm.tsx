'use client';
import { useState, type FormEvent } from 'react';
import type { UiStrings } from '../../lib/ui-strings';

const EMAIL = /\S+@\S+\.\S+/;
const MIN_MESSAGE = 10;

/** The contact form: one message and the address for the answer, stored by the site's own Worker. */
export default function ContactForm({ t }: { t: UiStrings }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const ready = EMAIL.test(email) && message.trim().length >= MIN_MESSAGE && !busy;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const badEmail = EMAIL.test(email) ? '' : t.badEmail;
    const badMessage = message.trim().length >= MIN_MESSAGE ? '' : t.badMessage;
    setEmailError(badEmail);
    setMessageError(badMessage);
    if (badEmail || badMessage) return;
    setBusy(true);
    setStatus(t.sending);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, message }),
      });
      const stored = await response.json().catch(() => null);
      setStatus(response.ok && stored && stored.ok ? t.sent : t.failed);
    } catch {
      setStatus(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="contact-form"
      data-shipsite-contact
      data-capability="contact-message"
      data-operation="text-transform"
      onSubmit={submit}
      noValidate
    >
      <div className="field">
        <label htmlFor="contact-email">{t.emailLabel}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? 'contact-email-error' : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {emailError && <p className="field-error" id="contact-email-error" role="alert">{emailError}</p>}
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.messageLabel}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          aria-invalid={messageError ? true : undefined}
          aria-describedby={messageError ? 'contact-message-error' : undefined}
          onChange={(e) => setMessage(e.target.value)}
        />
        {messageError && <p className="field-error" id="contact-message-error" role="alert">{messageError}</p>}
      </div>
      <button
        type="submit"
        className={ready ? 'ss-primary' : 'ss-primary is-notready'}
        data-jtbd-action="contact-message"
        aria-disabled={!ready}
        aria-busy={busy || undefined}
      >
        {ready || busy ? t.submitLabel : t.notReadyContact}
      </button>
      <p className="form-status" data-tool-output="text" data-state={status === t.sent ? 'success' : busy ? 'working' : status ? 'error' : undefined} data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
  );
}
