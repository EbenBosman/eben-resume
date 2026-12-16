/**
 * Contact form rules, shared by the form (ContactProvider) and the server (/api/message), so the
 * two can never disagree. Each check returns the message to show, or null when the value is fine.
 */
export const MIN_MESSAGE_LENGTH = 50;
export const MAX_MESSAGE_LENGTH = 5000;
const MAX_EMAIL_LENGTH = 254;

const EMAIL_RE =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export function emailError(email: string): string | null {
  const value = email.trim();
  if (!value) return 'Please provide an email address.';
  // Length first, so the pattern never runs on oversized input.
  if (value.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(value)) {
    return 'Please provide a valid email address.';
  }
  return null;
}

export function messageError(message: string): string | null {
  const length = message.trim().length;
  if (length === 0) {
    return `Please provide a message of at least ${MIN_MESSAGE_LENGTH} characters.`;
  }
  if (length < MIN_MESSAGE_LENGTH) {
    return `The minimum required message length is ${MIN_MESSAGE_LENGTH} characters. (${MIN_MESSAGE_LENGTH - length} to go)`;
  }
  if (length > MAX_MESSAGE_LENGTH) {
    return `Please keep the message to ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }
  return null;
}
