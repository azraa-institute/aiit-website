/**
 * HR's internship records (not learner-portal accounts -- interns here are
 * external university candidates who never sign up on the platform, tracked
 * purely for HR documentation and public reference-number verification).
 */
export type InternStatus = 'offered' | 'accepted' | 'active' | 'completed' | 'withdrawn';

export interface Intern {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string | null;
  position: string;
  university: string | null;
  location: string | null;
  supervisorName: string | null;
  offerDate: string | null;
  startDate: string | null;
  endDate: string | null;
  status: InternStatus;
  statusNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AdminInternRow = Intern;

export interface CreateInternInput {
  referenceNumber: string;
  fullName: string;
  email?: string;
  position: string;
  university?: string;
  location?: string;
  supervisorName?: string;
  offerDate?: string;
  startDate?: string;
  endDate?: string;
  status?: InternStatus;
  statusNote?: string;
}

export type UpdateInternInput = Partial<CreateInternInput>;

/**
 * Response for the public "type a reference number, confirm it's genuine"
 * page. `verified` reflects a cryptographic signature check (HMAC-SHA256,
 * server-secret-keyed, recomputed from the row's *current* field values at
 * read time) -- not merely "a row with this reference number exists". A row
 * edited directly in the database (bypassing the app, which always
 * re-signs on write) would still be found but come back `verified: false`,
 * which is the whole point: the lookup alone can't be spoofed into looking
 * genuine, because forging a valid signature requires the server-only
 * secret. `intern` is still returned on a signature mismatch so the caller
 * can see what the record currently says -- flagged untrusted, not hidden.
 */
export interface InternVerificationResult {
  verified: boolean;
  intern: Omit<Intern, 'email'> | null;
}
