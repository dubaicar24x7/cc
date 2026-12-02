'use client';

export default function StudentsSection({ users }) {
  return (
    <div className="cc-card overflow-hidden">
      <div className="p-3 border-bottom fw-bold small">
        Registered Users &amp; Students ({users.length})
      </div>
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="table-light">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4 text-muted">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u, i) => (
                <tr key={u.uid || i}>
                  <td className="fw-semibold">{u.name || 'Student'}</td>
                  <td>{u.email || '—'}</td>
                  <td>{u.phone || '—'}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'text-bg-dark' : 'text-bg-light border text-dark'}`}>
                      {u.role || 'user'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}