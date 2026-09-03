'use client';

import { buttonClass } from '@/components/ui/Button';
import { track } from '@/lib/analytics';
import {
  CALL_LABEL,
  EMAIL_DISABLED_NOTE,
  EMAIL_LABEL,
  SITE_CONFIG,
  WHATSAPP_LABEL,
  mailtoUrl,
  telUrl,
  whatsappUrl,
} from '@/lib/siteConfig';
import type { ButtonSize, ButtonTone } from '@/components/ui/Button';

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.09-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.43.06-.66.31-.22.25-.87.85-.87 2.07s.89 2.4 1.02 2.57c.12.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29Z" />
    </svg>
  );
}

export function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function MailIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 6 10-6" />
    </svg>
  );
}

interface ActionProps {
  tone?: ButtonTone;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  label?: string;
  /** Prefilled WhatsApp text for this page. */
  message?: string;
  /** Where the click happened, for analytics. */
  source?: string;
}

export function WhatsAppButton({
  tone = 'whatsapp', size = 'md', block, className, label = WHATSAPP_LABEL, message, source = 'unknown',
}: ActionProps) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass({ tone, size, block, className })}
      onClick={() => track('whatsapp_click', { source })}
    >
      <WhatsAppIcon className="btn-icon" />
      {label}
    </a>
  );
}

export function CallButton({
  tone = 'outline', size = 'md', block, className, label = CALL_LABEL, source = 'unknown',
}: ActionProps) {
  return (
    <a
      href={telUrl()}
      className={buttonClass({ tone, size, block, className })}
      onClick={() => track('phone_click', { source })}
    >
      <PhoneIcon className="btn-icon" />
      {label}
    </a>
  );
}

/**
 * Disabled until an address exists. Setting SITE_CONFIG.email turns every
 * instance of this button into a live mailto link with no other change.
 */
export function EmailButton({
  tone = 'outline', size = 'md', block, className, label = EMAIL_LABEL, source = 'unknown',
}: ActionProps & { subject?: string }) {
  const href = mailtoUrl();

  if (!href) {
    return (
      <span
        className={buttonClass({ tone, size, block, className })}
        data-disabled="true"
        title={EMAIL_DISABLED_NOTE}
        aria-disabled="true"
        role="button"
        tabIndex={0}
      >
        <MailIcon className="btn-icon" />
        {label}
        <span className="visually-hidden"> – {EMAIL_DISABLED_NOTE}</span>
      </span>
    );
  }

  return (
    <a
      href={href}
      className={buttonClass({ tone, size, block, className })}
      onClick={() => track('email_click', { source })}
    >
      <MailIcon className="btn-icon" />
      {label}
    </a>
  );
}

/** Phone number rendered as a click-to-call link with the display formatting. */
export function PhoneLink({ className, source = 'unknown' }: { className?: string; source?: string }) {
  return (
    <a href={telUrl()} className={className} onClick={() => track('phone_click', { source })} dir="ltr">
      {SITE_CONFIG.phone}
    </a>
  );
}
