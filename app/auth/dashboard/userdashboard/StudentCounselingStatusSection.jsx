'use client';

import { useMemo } from 'react';
import Link from 'next/link';

function statusBadge(status = '') {
  const s = String(status).toLowerCase();
  if (/enroll|confirm|schedul|admit|approv/i.test(s)) return 'text-bg-success';
  if (/contact/i.test(s)) return 'text-bg-info text-dark';
  if (/new|inquir|pend|review|submit/i.test(s)) return 'text-bg-warning text-dark';
  if (/clos|reject/i.test(s)) return 'text-bg-secondary';
  return 'text-bg-primary';
}

function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function StudentCounselingStatusSection({ items = [] }) {
  const counselingItems = useMemo(
    () =>
      (Array.isArray(items) ? items : []).filter(
        (item) =>
          item.requestType === 'Counseling Booking' ||
          item.source === 'Counseling Page & Section' ||
          (!item.collegeName && (item.stream || item.interestArea))
      ),
    [items]
  );

  return (
    <div className="ud-glass rounded-4 p-3 p-sm-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <span className="badge ud-section-pill rounded-pill px-3 py-1.5 fw-semibold text-white">
            <i className="bi bi-calendar2-check-fill me-1" />
            Counseling Updates ({counselingItems.length})
          </span>
          <h2 className="h6 fw-bold mb-0 mt-1 text-dark">My Counseling Sessions &amp; Inquiries</h2>
        </div>

        <Link
          href="/counseling#counseling-form"
          className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold shadow-sm"
        >
          + Book New Counseling
        </Link>
      </div>

      {counselingItems.length === 0 ? (
        <div className="text-center py-4 bg-white rounded-4 border">
          <div className="small text-muted mb-2">
            You haven&apos;t submitted a counseling request yet.
          </div>
          <Link
            href="/counseling#counseling-form"
            className="btn btn-sm btn-warning text-dark rounded-pill px-3 fw-semibold"
          >
            Request Free Counseling →
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2.5">
          {counselingItems.map((req) => (
            <div
              key={req.id}
              className="p-3 rounded-3 bg-white shadow-sm d-flex flex-wrap align-items-center justify-content-between gap-2"
            >
              <div className="min-w-0">
                <div className="fw-bold small text-dark">
                  {req.stream || req.interestArea || 'Counseling Session'}
                </div>
                <div className="small text-secondary">
                  {req.city ? `${req.city} • ` : ''}
                  {formatDate(req.createdAt)}
                </div>
                {req.notes && (
                  <div className="small text-muted mt-1 text-break">{req.notes}</div>
                )}
              </div>

              <span className={`badge rounded-pill px-3 py-1.5 ${statusBadge(req.status)}`}>
                {req.status || 'New Inquiry'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}