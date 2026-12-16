'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

import {
  emailError,
  MAX_MESSAGE_LENGTH,
  messageError,
  MIN_MESSAGE_LENGTH,
} from '../../lib/contact-rules';
import { cx } from '../../lib/css';
import { HudButton } from '../hud/HudButton';
import Modal from '../Modal';

const STATUS_DISPLAY_MS = 5000;
const NOT_TOUCHED = { email: false, message: false };

type Status = 'idle' | 'sending' | 'sent' | 'error';

const ContactContext = createContext<{ openContact: () => void }>({ openContact: () => {} });

/** Opens the contact modal from anywhere under <ContactProvider> (desktop nav, mobile drawer, hero, footer). */
export const useContact = () => useContext(ContactContext);

/** Owns the contact form state and its modal; children open it via useContact(). */
export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  // "Reward early, punish late": the email error waits until the visitor leaves the field, the
  // message counter turns red once they have typed; both clear the moment the value is fixed.
  const [touched, setTouched] = useState(NOT_TOUCHED);
  const [status, setStatus] = useState<Status>('idle');
  const [errorText, setErrorText] = useState('');
  // Hidden honeypot field (see the form); people never see it, so only bots fill it in.
  const honeypotRef = useRef<HTMLInputElement>(null);

  // The success/error banner auto-hides after a delay. Keep the timer so a new send, closing
  // the modal, or unmounting cancels it instead of it firing into a later interaction.
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearStatusTimer = () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = null;
  };
  const scheduleStatusReset = (reset: () => void) => {
    clearStatusTimer();
    statusTimer.current = setTimeout(reset, STATUS_DISPLAY_MS);
  };
  useEffect(() => clearStatusTimer, []);

  const emailProblem = emailError(email);
  const messageProblem = messageError(message);
  const sending = status === 'sending';
  const messageLength = message.trim().length;

  const resetStatus = () => {
    clearStatusTimer();
    setStatus('idle');
    setErrorText('');
  };
  const resetFields = () => {
    setEmail('');
    setMessage('');
    setTouched(NOT_TOUCHED);
  };
  // Escape and the X keep what was typed; the "close" button also clears the form.
  const closeModal = () => {
    resetStatus();
    setOpen(false);
  };
  const clearAndClose = () => {
    resetFields();
    closeModal();
  };

  const sendMessage = async () => {
    resetStatus();
    setStatus('sending');
    try {
      const res = await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          message: message.trim(),
          company: honeypotRef.current?.value ?? '',
        }),
      });
      if (!res.ok) throw new Error((await res.text()) || 'Failed to send message');

      setStatus('sent');
      resetFields();
      scheduleStatusReset(closeModal);
    } catch (error) {
      console.error(error);
      setStatus('error');
      setErrorText(
        error instanceof Error && error.message
          ? error.message
          : 'Something went wrong. Please try again later.',
      );
      scheduleStatusReset(resetStatus);
    }
  };

  const emailShownError = touched.email ? emailProblem : null;
  const messageTooShort = touched.message && messageLength < MIN_MESSAGE_LENGTH;

  return (
    <ContactContext.Provider value={{ openContact: () => setOpen(true) }}>
      {children}
      <Modal
        isOpen={isOpen}
        onClose={() => !sending && closeModal()}
        eyebrow="// CHANNEL.OPEN"
        title="Contact Eben Bosman"
        hideTitle
        footer={
          <>
            <HudButton variant="outline" size="sm" onClick={clearAndClose} disabled={sending}>
              <span>$ close</span>
            </HudButton>
            <HudButton
              size="sm"
              onClick={sendMessage}
              disabled={sending || emailProblem !== null || messageProblem !== null}
              aria-busy={sending || undefined}
            >
              <span>{sending ? '$ sending…' : '$ send message'}</span>
              <span aria-hidden="true">&rarr;</span>
            </HudButton>
          </>
        }
      >
        <form noValidate>
          {/* Honeypot: hidden from people and assistive tech; bots that fill it are ignored. */}
          <input
            ref={honeypotRef}
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          {status === 'sent' && (
            <StatusBanner tone="success" label="// SENT">
              Thanks, I&apos;ll get back to you soon.
            </StatusBanner>
          )}
          {status === 'error' && (
            <StatusBanner tone="error" label="// ERROR">
              {errorText}
            </StatusBanner>
          )}
          <Field id="email" label="email.address" error={emailShownError}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="hud-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              // Tabbing past the empty field is not an error; the disabled Send button says it.
              onBlur={() => email && setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={emailShownError ? true : undefined}
              aria-describedby={emailShownError ? 'email-error' : undefined}
              disabled={sending}
            />
          </Field>
          <Field
            id="message-text"
            label="message"
            aside={
              <span
                id="message-text-count"
                className={cx(
                  't-mono text-xs',
                  messageTooShort
                    ? 'text-red-600 dark:text-red-400'
                    : messageLength >= MIN_MESSAGE_LENGTH
                      ? 'text-accent-text'
                      : 'text-fg-subtle',
                )}
              >
                <span aria-hidden="true">
                  {messageLength < MIN_MESSAGE_LENGTH
                    ? `${messageLength} / ${MIN_MESSAGE_LENGTH} min`
                    : `${messageLength} chars ✓`}
                </span>
                <span className="sr-only">
                  {messageLength} of at least {MIN_MESSAGE_LENGTH} characters
                </span>
              </span>
            }
          >
            <textarea
              id="message-text"
              name="message-text"
              rows={5}
              maxLength={MAX_MESSAGE_LENGTH}
              className="hud-input"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setTouched((t) => ({ ...t, message: true }));
              }}
              aria-invalid={messageTooShort || undefined}
              // The counter is the message field's only feedback, so it is always its description.
              aria-describedby="message-text-count"
              disabled={sending}
            />
          </Field>
        </form>
      </Modal>
    </ContactContext.Provider>
  );
};

const BANNER_TONES = {
  success: {
    box: 'border-green-600 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300',
    bar: 'bg-green-600',
  },
  error: {
    box: 'border-red-600 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300',
    bar: 'bg-red-600',
  },
};

/** The send result, with a bar that runs down while it is shown (.animate-progress). */
const StatusBanner: React.FC<{
  tone: keyof typeof BANNER_TONES;
  label: string;
  children: React.ReactNode;
}> = ({ tone, label, children }) => (
  <div
    className={`relative mb-4 overflow-hidden border p-3 ${BANNER_TONES[tone].box}`}
    role="alert"
  >
    <strong className="t-mono font-bold">{label}</strong>
    <span className="block sm:inline"> {children}</span>
    <div className={`animate-progress absolute bottom-0 left-0 h-1 ${BANNER_TONES[tone].bar}`} />
  </div>
);

/**
 * A labeled field with a fixed one-line helper slot under it (error on the left, an optional
 * counter on the right), so feedback appearing or clearing never changes the form's height.
 */
const Field: React.FC<{
  id: string;
  label: string;
  error?: string | null;
  aside?: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, label, error, aside, children }) => (
  <div className="mb-3">
    {/* Console-style label: a Cesium-blue prompt before the field name. */}
    <label htmlFor={id} className="t-mono mb-2 block text-sm text-fg-muted">
      <span aria-hidden="true" className="mr-1.5 text-accent-text">
        &gt;
      </span>
      {label}
    </label>
    {children}
    <div className="mt-1 flex h-5 items-center justify-between gap-3 text-sm">
      <p id={`${id}-error`} className="truncate text-red-600 dark:text-red-400">
        {error}
      </p>
      {aside}
    </div>
  </div>
);
