'use client';

import { useMemo, useState } from 'react';

export default function CoursesSection({ colleges = [] }) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Array.isArray(colleges) ? colleges : []).filter((c) => {
      if (!q) return true;
      return [c.name, c.stream, c.fees, c.avgPackage, c.exams].some((v) =>
        (v || '').toLowerCase().includes(q)
      );
    });
  }, [colleges, query]);

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="px-3 px-md-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2 cc-sec-hero">
        <div className="d-flex align-items-center gap-2">
          <span className="cc-brand-icon cc-sec-icon">
            <i className="bi bi-journal-bookmark-fill" />
          </span>
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">Courses, Fees &amp; Packages ({rows.length})</h2>
            <small className="text-secondary">Stream-wise fee &amp; placement summary</small>
          </div>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="form-control form-control-sm rounded-pill px-3 bg-white border"
          placeholder="Search college, stream, fees..."
        />
      </div>

      <div className="p-3 p-md-4">
        <div className="table-responsive bg-white cc-table-wrap">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="cc-table-head">
              <tr>
                <th>College</th>
                <th>Stream</th>
                <th>Fees</th>
                <th className="d-none d-md-table-cell">Avg / Highest</th>
                <th className="d-none d-lg-table-cell">Exams</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    No course fee records found.
                  </td>
                </tr>
              ) : (
                rows.map((col) => (
                  <tr key={col.id}>
                    <td className="fw-semibold text-dark">{col.name}</td>
                    <td>
                      <span className="badge rounded-pill px-2 py-1 fw-semibold cc-badge-indigo">
                        {col.stream || '—'}
                      </span>
                    </td>
                    <td className="fw-semibold">{col.fees || '—'}</td>
                    <td className="d-none d-md-table-cell text-success fw-semibold">
                      {col.avgPackage || '—'}
                      {col.highestPackage ? ` / ${col.highestPackage}` : ''}
                    </td>
                    <td className="d-none d-lg-table-cell text-secondary">{col.exams || '—'}</td>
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