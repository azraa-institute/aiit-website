import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { InternVerificationResult } from '@aiit/shared';
import { Layout } from '@/components/layout/Layout';
import { Seo } from '@/lib/Seo';
import { Button } from '@/components/primitives/Button';
import { TextField } from '@/components/common/Field';
import { formatDate } from '@/lib/format';
import { apiFetch, ApiError } from '@/lib/api';
import { CalendarIcon, IdCardIcon, ShieldCheckIcon, CheckCircleIcon, XCircleIcon } from './VerifyIcons';
import './verify-certificate.css';
import './verify-internship.css';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'result'; result: InternVerificationResult }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

const STATUS_LABEL: Record<string, string> = {
  offered: 'Offer extended',
  accepted: 'Offer accepted',
  active: 'Currently interning',
  completed: 'Internship completed',
  withdrawn: 'Withdrawn',
};

export default function VerifyInternshipPage() {
  const { referenceNumber: paramRef } = useParams<{ referenceNumber?: string }>();
  const [value, setValue] = useState(paramRef ?? '');
  const [state, setState] = useState<State>({ status: 'idle' });
  const ran = useRef<string>();

  function verify(referenceNumber: string) {
    const trimmed = referenceNumber.trim();
    if (!trimmed) return;
    setState({ status: 'loading' });
    apiFetch<InternVerificationResult>(`/interns/verify?referenceNumber=${encodeURIComponent(trimmed)}`)
      .then((result) => setState({ status: 'result', result }))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 404) {
          setState({ status: 'not-found' });
          return;
        }
        setState({
          status: 'error',
          message: err instanceof ApiError ? err.message : 'Could not verify this reference number right now.',
        });
      });
  }

  useEffect(() => {
    if (!paramRef || ran.current === paramRef) return;
    ran.current = paramRef;
    verify(paramRef);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramRef]);

  return (
    <Layout>
      <Seo title="Verify an internship reference number" path={`/verify-internship/${paramRef ?? ''}`} noindex />
      <div className="verify-page">
        <div className="container verify-page__inner">
          <p className="eyebrow verify-page__heading">AZRAA INTERNSHIP VERIFICATION</p>

          <form
            className="verify-lookup"
            onSubmit={(e) => {
              e.preventDefault();
              verify(value);
            }}
          >
            <TextField
              label="Reference number"
              placeholder="AZRAA/HR/INTERN/2026/014"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="verify-lookup__field"
            />
            <Button type="submit" disabled={state.status === 'loading' || !value.trim()}>
              {state.status === 'loading' ? 'Verifying…' : 'Verify'}
            </Button>
          </form>

          {state.status === 'not-found' && (
            <VerifyCardShell>
              <StatusPill tone="invalid" label="Reference number not found" />
              <h1 className="verify-card__title verify-card__title--status">We couldn&apos;t verify this reference number.</h1>
              <p className="verify-card__status-body">
                No internship record matches <strong>{value}</strong>. Double-check it against the offer letter —
                a valid reference always starts with &ldquo;AZRAA/HR/INTERN/&rdquo;.
              </p>
            </VerifyCardShell>
          )}

          {state.status === 'error' && (
            <VerifyCardShell>
              <StatusPill tone="error" label="Verification error" />
              <h1 className="verify-card__title verify-card__title--status">Something went wrong.</h1>
              <p className="verify-card__status-body">{state.message}</p>
              <Button variant="secondary" onClick={() => verify(value)}>
                Try again
              </Button>
            </VerifyCardShell>
          )}

          {state.status === 'result' && !state.result.verified && <UnverifiedCard result={state.result} />}
          {state.status === 'result' && state.result.verified && state.result.intern && <VerifiedCard intern={state.result.intern} />}
        </div>
      </div>
    </Layout>
  );
}

function VerifyCardShell({ children }: { children: React.ReactNode }) {
  return <div className="verify-card">{children}</div>;
}

function StatusPill({ tone, label }: { tone: 'verified' | 'invalid' | 'error'; label: string }) {
  return (
    <div className={`verify-status verify-status--${tone}`}>
      {tone === 'verified' ? <CheckCircleIcon className="verify-status__mark" /> : <XCircleIcon className="verify-status__mark" />}
      <span>{label}</span>
    </div>
  );
}

/**
 * The signature check (not merely "a row with this reference number exists")
 * failed -- either the row was altered outside the app, or the reference
 * number belongs to a forged/garbled record. Still shown, flagged untrusted,
 * rather than presented as a bare 404 indistinguishable from "doesn't exist"
 * -- see InternsService.verifyByReferenceNumber().
 */
function UnverifiedCard({ result }: { result: InternVerificationResult }) {
  return (
    <div className="verify-card verify-card--credential">
      <StatusPill tone="error" label="Could not be cryptographically verified" />
      <h1 className="verify-card__title verify-card__title--status">
        This reference number exists, but its record failed integrity verification.
      </h1>
      <p className="verify-card__status-body">
        The data on file for <strong>{result.intern?.referenceNumber}</strong> does not match its signed record.
        This can mean the record was altered outside the normal process. Please contact AZRAA HR directly
        (hr@aiit.network) to confirm this internship before relying on it.
      </p>
    </div>
  );
}

function VerifiedCard({ intern }: { intern: NonNullable<InternVerificationResult['intern']> }) {
  return (
    <div className="verify-card verify-card--credential">
      <StatusPill tone="verified" label="Verified AZRAA internship record" />

      <h1 className="verify-card__name">{intern.fullName}</h1>
      <p className="verify-card__body">
        holds the position of <strong>{intern.position}</strong>
        {intern.university ? (
          <>
            {' '}
            as an intern from <strong>{intern.university}</strong>
          </>
        ) : null}
        , on record with Azraa Conglomerate (AZRAA / AIIT Academy).
      </p>

      <div className="verify-divider" role="presentation">
        <span className="verify-divider__diamond" />
      </div>

      <dl className="verify-card__meta">
        <div className="verify-card__meta-item">
          <span className="verify-card__meta-icon">
            <CalendarIcon />
          </span>
          <div>
            <dt>Duration</dt>
            <dd>
              {intern.startDate && intern.endDate
                ? `${formatDate(intern.startDate)} – ${formatDate(intern.endDate)}`
                : 'Not yet scheduled'}
            </dd>
          </div>
        </div>
        <div className="verify-card__meta-item">
          <span className="verify-card__meta-icon">
            <IdCardIcon />
          </span>
          <div>
            <dt>Reference number</dt>
            <dd className="verify-card__meta-id">{intern.referenceNumber}</dd>
          </div>
        </div>
      </dl>

      <div className="verify-authentic">
        <span className="verify-authentic__icon">
          <ShieldCheckIcon />
        </span>
        <div>
          <p className="verify-authentic__title">Authenticity confirmed</p>
          <p className="verify-authentic__body">
            Status: {STATUS_LABEL[intern.status] ?? intern.status}. This record&apos;s signature matches AZRAA&apos;s
            own records and has not been altered.
          </p>
        </div>
      </div>

      <div className="verify-reference">Verification reference · {intern.referenceNumber}</div>
    </div>
  );
}
