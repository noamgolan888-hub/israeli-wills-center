import { NextResponse } from 'next/server';
import { deliver, validate, type ContactSubmission } from '@/lib/formAdapter';

/**
 * Contact endpoint. Until a provider is configured this reports
 * `not_configured` so the UI can tell the visitor the truth rather than
 * showing a success message for a message that went nowhere.
 */
export async function POST(request: Request) {
  let body: Partial<ContactSubmission>;
  try {
    body = (await request.json()) as Partial<ContactSubmission>;
  } catch {
    return NextResponse.json({ status: 'error', reason: 'invalid_json' }, { status: 400 });
  }

  const errors = validate(body);
  if (errors.length) {
    return NextResponse.json({ status: 'error', reason: 'validation', fields: errors }, { status: 422 });
  }

  const result = await deliver(body as ContactSubmission);
  const httpStatus = result.status === 'error' ? 502 : 200;
  return NextResponse.json(result, { status: httpStatus });
}
