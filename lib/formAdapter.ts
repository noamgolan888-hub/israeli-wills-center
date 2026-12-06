/**
 * Contact form delivery.
 *
 * There is no mailbox or CRM connected yet, so the form does not pretend to
 * send. `deliver` returns `not_configured` until a provider is set, and the UI
 * says so plainly and points the visitor at WhatsApp instead.
 *
 * To switch it on:
 *   1. set SITE_CONFIG.form.provider to 'resend' or 'webhook'
 *   2. add the matching environment variable (see README)
 * No component needs changing.
 */

import { SITE_CONFIG } from '@/lib/siteConfig';

export interface ContactSubmission {
  name: string;
  phone: string;
  email: string;
  subject: string;
  region: string;
  preferredChannel: 'phone' | 'whatsapp' | 'email';
  message: string;
  consent: boolean;
}

export type DeliveryResult =
  | { status: 'sent' }
  | { status: 'not_configured' }
  | { status: 'error'; reason: string };

const REQUIRED: (keyof ContactSubmission)[] = ['name', 'phone', 'subject', 'message'];

export function validate(input: Partial<ContactSubmission>): string[] {
  const errors: string[] = [];
  for (const field of REQUIRED) {
    if (!String(input[field] ?? '').trim()) errors.push(field);
  }
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email)) errors.push('email');
  // Israeli mobile/landline, with or without separators.
  if (input.phone && !/^0\d{1,2}[-\s]?\d{3}[-\s]?\d{4}$/.test(input.phone.trim())) errors.push('phone');
  if (!input.consent) errors.push('consent');
  return errors;
}

export async function deliver(submission: ContactSubmission): Promise<DeliveryResult> {
  const provider = SITE_CONFIG.form.provider;
  if (!provider) return { status: 'not_configured' };

  try {
    if (provider === 'webhook') {
      const url = process.env.CONTACT_WEBHOOK_URL;
      if (!url) return { status: 'not_configured' };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(submission),
      });
      return res.ok ? { status: 'sent' } : { status: 'error', reason: `webhook ${res.status}` };
    }

    if (provider === 'resend') {
      const key = process.env.RESEND_API_KEY;
      const to = SITE_CONFIG.email;
      if (!key || !to) return { status: 'not_configured' };
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          // Without a verified domain Resend only allows its shared sender,
          // which can deliver to the address the Resend account was opened with.
          from: process.env.RESEND_FROM ?? 'המרכז הישראלי לצוואות <onboarding@resend.dev>',
          to,
          ...(submission.email ? { reply_to: submission.email } : {}),
          subject: `פנייה מהאתר: ${submission.subject}`,
          text: [
            `שם: ${submission.name}`,
            `טלפון: ${submission.phone}`,
            `אימייל: ${submission.email || 'לא נמסר'}`,
            `אזור: ${submission.region || 'לא נמסר'}`,
            `דרך מועדפת: ${submission.preferredChannel}`,
            '',
            submission.message,
          ].join('\n'),
        }),
      });
      return res.ok ? { status: 'sent' } : { status: 'error', reason: `resend ${res.status}` };
    }

    return { status: 'not_configured' };
  } catch (error) {
    return { status: 'error', reason: error instanceof Error ? error.message : 'unknown' };
  }
}
