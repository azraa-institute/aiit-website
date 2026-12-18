import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { CreateInternInput, Intern, InternStatus, Paginated, UpdateInternInput } from '@aiit/shared';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/cn';
import { CopyButton } from '@/components/common/CopyButton';
import { useAdminFetch } from './adminData';

const PAGE_SIZE = 25;

const STATUS_LABEL: Record<InternStatus, string> = {
  offered: 'Offer extended',
  accepted: 'Offer accepted',
  active: 'Active',
  completed: 'Completed',
  withdrawn: 'Withdrawn',
};

function formatDateInput(iso: string | null): string {
  return iso ? iso.slice(0, 10) : '';
}

function formatDisplayDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString() : '—';
}

/** Shared by the create and edit drawers -- same fields either way, just a different submit target. */
function InternForm({
  initial,
  busy,
  error,
  submitLabel,
  onSubmit,
  onClose,
}: {
  initial?: Intern;
  busy: boolean;
  error?: string;
  submitLabel: string;
  onSubmit: (input: CreateInternInput) => void;
  onClose: () => void;
}) {
  const [referenceNumber, setReferenceNumber] = useState(initial?.referenceNumber ?? '');
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [position, setPosition] = useState(initial?.position ?? '');
  const [university, setUniversity] = useState(initial?.university ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [supervisorName, setSupervisorName] = useState(initial?.supervisorName ?? '');
  const [offerDate, setOfferDate] = useState(formatDateInput(initial?.offerDate ?? null));
  const [startDate, setStartDate] = useState(formatDateInput(initial?.startDate ?? null));
  const [endDate, setEndDate] = useState(formatDateInput(initial?.endDate ?? null));
  const [status, setStatus] = useState<InternStatus>(initial?.status ?? 'offered');
  const [statusNote, setStatusNote] = useState(initial?.statusNote ?? '');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      referenceNumber: referenceNumber.trim(),
      fullName: fullName.trim(),
      email: email.trim() || undefined,
      position: position.trim(),
      university: university.trim() || undefined,
      location: location.trim() || undefined,
      supervisorName: supervisorName.trim() || undefined,
      offerDate: offerDate || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      status,
      statusNote: statusNote.trim() || undefined,
    });
  }

  return (
    <form className="adm-form" onSubmit={handleSubmit}>
      <div className="adm-grid">
        <label className="adm-field adm-field--wide">
          <span>Reference number</span>
          <input
            required
            minLength={3}
            maxLength={100}
            placeholder="AZRAA/HR/INTERN/2026/018"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
          />
        </label>
        <label className="adm-field adm-field--wide">
          <span>Full name</span>
          <input required minLength={2} maxLength={200} value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Email (optional)</span>
          <input type="email" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as InternStatus)}>
            {(Object.keys(STATUS_LABEL) as InternStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="adm-field adm-field--wide">
          <span>Position</span>
          <input required minLength={2} maxLength={200} value={position} onChange={(e) => setPosition(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>University (optional)</span>
          <input maxLength={200} value={university} onChange={(e) => setUniversity(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Location (optional)</span>
          <input maxLength={200} value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label className="adm-field adm-field--wide">
          <span>Supervisor (optional)</span>
          <input maxLength={200} value={supervisorName} onChange={(e) => setSupervisorName(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Offer date</span>
          <input type="date" value={offerDate} onChange={(e) => setOfferDate(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Start date</span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>End date</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        <label className="adm-field adm-field--wide">
          <span>Status note (optional)</span>
          <input maxLength={500} value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />
        </label>
      </div>

      {error ? <p className="adm-error" role="alert">{error}</p> : null}

      <div className="adm-actions">
        <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="adm-btn adm-btn--ghost" disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function CreateInternDrawer({ onCreated, onClose }: { onCreated: () => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function handleSubmit(input: CreateInternInput) {
    setBusy(true);
    setError(undefined);
    try {
      await apiFetch<Intern>('/admin/interns', { method: 'POST', body: JSON.stringify(input) });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add this internship record.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="adm-drawer" aria-label="Add an internship record">
      <div className="adm-drawer__head">
        <h2>Add internship record</h2>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="adm-muted">
        Use the reference number already on the intern&apos;s offer letter (assigned when the letter was written,
        not generated here).
      </p>
      <InternForm busy={busy} error={error} submitLabel="Add record" onSubmit={handleSubmit} onClose={onClose} />
    </aside>
  );
}

function EditInternDrawer({ intern, onSaved, onClose }: { intern: Intern; onSaved: () => void; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function handleSubmit(input: UpdateInternInput) {
    setBusy(true);
    setError(undefined);
    try {
      await apiFetch<Intern>(`/admin/interns/${intern.id}`, { method: 'PATCH', body: JSON.stringify(input) });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this internship record.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="adm-drawer" aria-label={`Edit internship record for ${intern.fullName}`}>
      <div className="adm-drawer__head">
        <h2>Edit {intern.fullName}</h2>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
          Close
        </button>
      </div>
      <InternForm initial={intern} busy={busy} error={error} submitLabel="Save changes" onSubmit={handleSubmit} onClose={onClose} />
    </aside>
  );
}

export default function AdminInternsPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') ?? '');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Intern | null>(null);

  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const page = Math.max(1, Number(params.get('page') ?? 1));

  const query = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (q) query.set('q', q);
  if (status) query.set('status', status);
  const list = useAdminFetch<Paginated<Intern>>(`/admin/interns?${query.toString()}`);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  }

  // Debounce the search box so we don't query on every keystroke -- same convention as AdminCertificatesPage.tsx.
  useEffect(() => {
    if (search === q) return;
    const t = window.setTimeout(() => setParam('q', search.trim()), 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const totalPages = list.status === 'ready' ? Math.max(1, Math.ceil(list.data.total / PAGE_SIZE)) : 1;

  return (
    <div className="adm-page">
      <div className="adm-page__head">
        <div>
          <p className="adm-eyebrow">People</p>
          <h1 className="adm-title">Interns</h1>
          <p className="adm-intro">
            Every internship offered, across every university, with its HR reference number — the same reference
            number that appears on the offer letter and can be typed into the public{' '}
            <Link to="/verify-internship" target="_blank" rel="noopener noreferrer">
              <code>/verify-internship</code>
            </Link>{' '}
            page to confirm it&apos;s genuine. Each record is
            cryptographically signed; editing it here keeps that signature valid, editing the database directly
            would not.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={() => setCreating(true)}>
          Add intern record
        </button>
      </div>

      <div className="adm-toolbar">
        <label className="adm-field">
          <span>Search</span>
          <input
            type="search"
            placeholder="Name, reference number, or position"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label className="adm-field">
          <span>Status</span>
          <select value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="">All</option>
            {(Object.keys(STATUS_LABEL) as InternStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.status === 'loading' ? <p className="adm-muted">Loading interns…</p> : null}
      {list.status === 'error' ? <p className="adm-error" role="alert">{list.message}</p> : null}

      {list.status === 'ready' ? (
        <>
          <p className="adm-muted">
            {list.data.total.toLocaleString()} internship record{list.data.total === 1 ? '' : 's'}
          </p>
          {list.data.items.length === 0 ? (
            <p className="adm-muted">No internship records match those filters.</p>
          ) : (
            <div className="adm-tablewrap">
              <table className="adm-table adm-table--rows">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Reference number</th>
                    <th>Position</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <strong>{i.fullName}</strong>
                        <br />
                        <span className="adm-muted">{i.email ?? '—'}</span>
                      </td>
                      <td>
                        <span className="adm-copyrow">
                          <code className="adm-code">{i.referenceNumber}</code>
                          <CopyButton value={i.referenceNumber} title="Copy reference number" />
                        </span>
                      </td>
                      <td>
                        {i.position}
                        {i.university ? (
                          <>
                            <br />
                            <span className="adm-muted">{i.university}</span>
                          </>
                        ) : null}
                      </td>
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatDisplayDate(i.startDate)} – {formatDisplayDate(i.endDate)}
                      </td>
                      <td>
                        <span className={cn('adm-status', i.status === 'withdrawn' ? 'adm-status--suspended' : 'adm-status--active')}>
                          {STATUS_LABEL[i.status]}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="adm-linkbtn" onClick={() => setEditing(i)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 ? (
            <nav className="adm-pager" aria-label="Pages">
              <button type="button" className="adm-btn adm-btn--ghost" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>
                Previous
              </button>
              <span className="adm-muted">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="adm-btn adm-btn--ghost"
                disabled={page >= totalPages}
                onClick={() => setParam('page', String(page + 1))}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      ) : null}

      {creating ? (
        <CreateInternDrawer
          onCreated={() => {
            setCreating(false);
            list.reload();
          }}
          onClose={() => setCreating(false)}
        />
      ) : null}
      {editing ? (
        <EditInternDrawer
          intern={editing}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </div>
  );
}
