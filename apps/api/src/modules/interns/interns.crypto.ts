import { createHmac, timingSafeEqual } from 'crypto';

/**
 * The signed payload shape, version 1. Bumping `signatureVersion` on a row
 * and adding a new `signFieldsVN()` here is how a future field/secret
 * rotation stays compatible with rows signed under an older shape --
 * verifyByReferenceNumber() dispatches on the row's own signatureVersion
 * rather than assuming the current shape.
 */
export interface InternSignableFields {
  id: string;
  referenceNumber: string;
  fullName: string;
  position: string;
  startDate: Date | null;
  endDate: Date | null;
  status: string;
}

/** `id` is included so one row's signature can't be copy-pasted onto another with otherwise-matching fields. */
function payloadV1(fields: InternSignableFields): string {
  const d = (v: Date | null) => (v ? v.toISOString().slice(0, 10) : '');
  return [fields.id, fields.referenceNumber, fields.fullName, fields.position, d(fields.startDate), d(fields.endDate), fields.status].join('|');
}

/** Resolved lazily (not at module load) so tests can set/unset the env var per case, same convention as the payment webhook clients. */
function signingSecret(): string {
  const secret = process.env.INTERN_SIGNING_SECRET;
  if (!secret) {
    throw new Error('INTERN_SIGNING_SECRET is not set -- cannot sign or verify internship records.');
  }
  return secret;
}

export function signIntern(fields: InternSignableFields, version = 1): string {
  if (version !== 1) throw new Error(`Unknown intern signature version ${version}.`);
  return hmacHex(payloadV1(fields), signingSecret());
}

export function verifyInternSignature(fields: InternSignableFields, signature: string, version = 1): boolean {
  if (version !== 1) return false;
  return safeCompare(hmacHex(payloadV1(fields), signingSecret()), signature);
}

function hmacHex(data: string, secret: string): string {
  return createHmac('sha256', secret).update(data).digest('hex');
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
