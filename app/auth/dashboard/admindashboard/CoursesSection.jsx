'use client';

export default function CoursesSection({ colleges }) {
  return (
    <div className="cc-card overflow-hidden">
      <div className="p-3 border-bottom fw-bold small">
        Courses &amp; Fee Structure ({colleges.length})
      </div>
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="table-light">
            <tr>
              <th>Stream / Course</th>
              <th>College</th>
              <th>Location</th>
              <th>Annual Fees</th>
              <th>Eligibility</th>
            </tr>
          </thead>
          <tbody>
            {colleges.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4 text-muted">
                  No courses published yet.
                </td>
              </tr>
            ) : (
              colleges.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.stream || 'General'}</td>
                  <td>{c.name}</td>
                  <td>{c.location}</td>
                  <td>{c.fees || '—'}</td>
                  <td>{c.minScore ?? 50}%+</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}