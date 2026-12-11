import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminWebinarRegistrantWithWebinar } from '@aiit/shared';
import { formatWhen, useAdminFetch } from './adminData';

/**
 * The sidebar's standalone "every webinar registration, across every
 * webinar" view -- count + full detail, reached directly from the nav
 * instead of drilling into a specific webinar first (that per-webinar view
 * still exists at AdminWebinarRegistrantsPage, reached from the Webinars
 * list).
 */
export default function AdminWebinarRegistrationsPage() {
  const [q, setQ] = useState('');
  const registrations = useAdminFetch<AdminWebinarRegistrantWithWebinar[]>('/admin/webinars/registrations/all');

  const rows =
    registrations.status === 'ready'
      ? registrations.data.filter((r) => {
          const needle = q.trim().toLowerCase();
          if (!needle) return true;
          return (
            r.name.toLowerCase().includes(needle) ||
            r.email.toLowerCase().includes(needle) ||
            (r.webinarTitle ?? '').toLowerCase().includes(needle)
          );
        })
      : [];

  return (
    <div className="adm-page">
      <div className="adm-page__head">
        <div>
          <p className="adm-eyebrow">Content</p>
          <h1 className="adm-title">Webinar registrations</h1>
          <p className="adm-intro">
            Every registration across every webinar, newest first. For reminders or marking attendance on one
            specific webinar, use its own "Registrants" view from the <Link to="/admin/webinars">Webinars</Link> list.
          </p>
        </div>
      </div>

      <div className="adm-grid">
        <label className="adm-field adm-field--wide">
          <span>Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, or webinar…" />
        </label>
      </div>

      {registrations.status === 'loading' ? <p className="adm-muted">Loading…</p> : null}
      {registrations.status === 'error' ? (
        <p className="adm-error" role="alert">
          {registrations.message}
        </p>
      ) : null}

      {registrations.status === 'ready' ? (
        <p className="adm-muted">
          {registrations.data.length} registration{registrations.data.length === 1 ? '' : 's'} total
          {q.trim() ? ` · ${rows.length} matching "${q.trim()}"` : ''}.
        </p>
      ) : null}

      {registrations.status === 'ready' && rows.length === 0 ? <p className="adm-muted">No registrations match this search.</p> : null}
      {registrations.status === 'ready' && rows.length > 0 ? (
        <div className="adm-tablewrap">
          <table className="adm-table adm-table--rows">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Webinar</th>
                <th>Region</th>
                <th>WhatsApp</th>
                <th>Registered</th>
                <th>Attended</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.email}</td>
                  <td>
                    {r.webinarId ? (
                      <Link to={`/admin/webinars/${r.webinarId}/registrants`}>{r.webinarTitle ?? r.webinarSlug}</Link>
                    ) : (
                      r.webinarTitle ?? r.webinarSlug
                    )}
                  </td>
                  <td>{r.region}</td>
                  <td>{r.whatsapp ?? '—'}</td>
                  <td>{formatWhen(r.createdAt)}</td>
                  <td>{r.attendedAt ? 'Attended ✓' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
