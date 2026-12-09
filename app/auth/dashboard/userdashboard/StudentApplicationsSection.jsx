'use client';

import Link from 'next/link';

function formatDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function StudentApplicationsSection({
  applications,
  colleges,
  streams,
  stream,
  onStreamChange,
}) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="ud-glass rounded-4 overflow-hidden">
        <div className="p-3 px-md-4 border-bottom d-flex justify-content-between align-items-center">
          <h2 className="h6 fw-bold mb-0">My Applications ({applications.length})</h2>
          <Link href="/colleges" className="small fw-semibold text-decoration-none">
            Apply Now
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>College / Course</th>
                <th>Stream</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    No applications in database.
                  </td>
                </tr>
              ) : (
                applications.map((app, i) => (
                  <tr key={app.id || i}>
                    <td className="fw-semibold">{app.collegeName || app.course || '—'}</td>
                    <td>{app.stream || app.course || '—'}</td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary">{app.status || 'New'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ud-glass rounded-4 overflow-hidden">
        <div className="p-3 px-md-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h2 className="h6 fw-bold mb-0">Colleges ({colleges.length})</h2>
          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={stream}
            onChange={(e) => onStreamChange(e.target.value)}
            aria-label="Filter by stream"
          >
            {streams.map((s) => (
              <option key={s} value={s}>
                {s === 'ALL' ? 'All Streams' : s}
              </option>
            ))}
          </select>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>College</th>
                <th>Location</th>
                <th>Stream</th>
                <th>Fees</th>
                <th>Min %</th>
              </tr>
            </thead>
            <tbody>
              {colleges.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    No colleges in database.
                  </td>
                </tr>
              ) : (
                colleges.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-semibold">
                      <Link href={`/colleges/${c.slug || c.id}`} className="text-decoration-none text-dark">
                        {c.name}
                      </Link>
                    </td>
                    <td>{c.location || '—'}</td>
                    <td>
                      <span className="badge text-bg-light border text-dark">{c.stream || '—'}</span>
                    </td>
                    <td>{c.fees || '—'}</td>
                    <td>{c.minScore ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}