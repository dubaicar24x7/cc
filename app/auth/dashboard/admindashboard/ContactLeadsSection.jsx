'use client';

import { useState } from 'react';
import {
  submitAdmissionLead,
  updateLeadStatusInDb,
  deleteLeadFromDb,
} from '@/services/collegesDb';

const EMPTY_LEAD = { studentName: '', phone: '', notes: '' };

export default function ContactLeadsSection({ leads, onNotify }) {
  const [leadForm, setLeadForm] = useState(EMPTY_LEAD);
  const [saving, setSaving] = useState(false);

  async function handleAddLead(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await submitAdmissionLead({
        studentName: leadForm.studentName.trim(),
        phone: leadForm.phone.trim(),
        notes: leadForm.notes.trim(),
        source: 'Admin Contact',
      });
      setLeadForm(EMPTY_LEAD);
      onNotify('Contact enquiry saved.');
    } catch (err) {
      onNotify(err.message || 'Could not save enquiry');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="cc-card p-3 p-md-4 mb-4">
        <h2 className="h6 fw-bold mb-3">Add Contact / Counseling Enquiry</h2>
        <form onSubmit={handleAddLead} className="row g-2">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Student / Contact Name *"
              value={leadForm.studentName}
              onChange={(e) => setLeadForm({ ...leadForm, studentName: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Phone / Contact *"
              value={leadForm.phone}
              onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Course / Query notes"
              value={leadForm.notes}
              onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" disabled={saving} className="btn btn-primary w-100 fw-semibold">
              {saving ? '...' : '+ Add Lead'}
            </button>
          </div>
        </form>
      </div>

      <div className="cc-card overflow-hidden">
        <div className="p-3 border-bottom fw-bold small">
          Contact &amp; Counseling Enquiries ({leads.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Contact / Student</th>
                <th>Phone</th>
                <th>Message / Notes</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    No contact enquiries yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id}>
                    <td className="fw-semibold">{l.studentName || 'Student'}</td>
                    <td>{l.phone || '—'}</td>
                    <td className="text-muted">{l.notes || '—'}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 'auto' }}
                        value={l.status || 'New Inquiry'}
                        onChange={async (e) => {
                          await updateLeadStatusInDb(l.id, e.target.value);
                          onNotify('Status updated.');
                        }}
                      >
                        <option value="New Inquiry">New Inquiry</option>
                        <option value="In Counseling">In Counseling</option>
                        <option value="Confirmed">Confirmed</option>
                      </select>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteLeadFromDb(l.id);
                          onNotify('Enquiry removed.');
                        }}
                        className="btn btn-sm btn-outline-danger"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}