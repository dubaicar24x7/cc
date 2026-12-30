'use client';

import { useMemo, useState } from 'react';
import {
  DOC_TYPES,
  STUDENT_STATUSES,
  createStudentRecord,
  deleteStudentRecord,
  saveStudentDocuments,
  updateStudentRecord,
  uploadStudentDocument,
} from './freelancerStudentsDb';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  course: '',
  college: '',
  status: 'Pending',
  notes: '',
};

export default function StudentCrudSection({
  uid,
  email,
  students = [],
  initialSelectedStudentId = '',
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [docStudentId, setDocStudentId] = useState(initialSelectedStudentId);
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [docFile, setDocFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploading, setUploading] = useState(false);

  const [alert, setAlert] = useState({ type: '', text: '' });

  const activeDocStudentId = docStudentId || initialSelectedStudentId || students[0]?.id || '';

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const statusOk = statusFilter === 'All' || (s.status || 'Pending') === statusFilter;
      const queryOk =
        !q ||
        [s.name, s.email, s.phone, s.course, s.college, s.notes]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      return statusOk && queryOk;
    });
  }, [students, search, statusFilter]);

  const resetForm = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setAlert({ type: '', text: '' });
    try {
      if (editingId) {
        await updateStudentRecord(uid, editingId, form);
        setAlert({ type: 'success', text: 'Student details updated.' });
      } else {
        const newId = await createStudentRecord(uid, email, form);
        setDocStudentId(newId);
        setAlert({ type: 'success', text: 'New student added.' });
      }
      resetForm();
    } catch (err) {
      setAlert({ type: 'danger', text: err?.message || 'Failed to save student.' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      name: student.name || '',
      email: student.email || '',
      phone: student.phone || '',
      course: student.course || '',
      college: student.college || '',
      status: student.status || 'Pending',
      notes: student.notes || '',
    });
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name || 'this student'} and their documents?`)) return;
    setAlert({ type: '', text: '' });
    try {
      await deleteStudentRecord(uid, student.id);
      if (editingId === student.id) resetForm();
      if (docStudentId === student.id) setDocStudentId('');
      setAlert({ type: 'success', text: 'Student removed.' });
    } catch (err) {
      setAlert({ type: 'danger', text: err?.message || 'Failed to delete student.' });
    }
  };

  const handleDocUpload = async (e) => {
    e.preventDefault();
    if (!activeDocStudentId) {
      return setAlert({ type: 'danger', text: 'Select a student before uploading.' });
    }
    setUploading(true);
    setAlert({ type: '', text: '' });
    try {
      const target = students.find((s) => s.id === activeDocStudentId);
      const uploaded = await uploadStudentDocument(docFile, activeDocStudentId, docType);
      const nextDocs = [...(target?.documents || []), uploaded];
      await saveStudentDocuments(uid, activeDocStudentId, nextDocs);
      setDocFile(null);
      setFileInputKey((k) => k + 1);
      setAlert({ type: 'success', text: `${docType} uploaded for ${target?.name || 'student'}.` });
    } catch (err) {
      setAlert({ type: 'danger', text: err?.message || 'Document upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleDocRemove = async (student, docId) => {
    const nextDocs = (student.documents || []).filter((d) => d.id !== docId);
    try {
      await saveStudentDocuments(uid, student.id, nextDocs);
      setAlert({ type: 'success', text: 'Document removed.' });
    } catch (err) {
      setAlert({ type: 'danger', text: err?.message || 'Could not remove document.' });
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {alert.text && (
        <div className={`alert alert-${alert.type} alert-dismissible rounded-4 mb-0`} role="alert">
          {alert.text}
          <button type="button" className="btn-close" onClick={() => setAlert({ type: '', text: '' })} />
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                  {editingId ? 'Edit Student' : 'Add New Student'}
                </h2>
                <small className="text-muted">Create or update student admission records</small>
              </div>
              {editingId && (
                <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSave} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name *</label>
                <input className="form-control rounded-3" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email *</label>
                <input type="email" className="form-control rounded-3" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Phone *</label>
                <input className="form-control rounded-3" required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Target Course</label>
                <input className="form-control rounded-3" placeholder="B.Tech / BCA / MBA" value={form.course} onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Status</label>
                <select className="form-select rounded-3" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                  {STUDENT_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Preferred College</label>
                <input className="form-control rounded-3" value={form.college} onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Notes</label>
                <input className="form-control rounded-3" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
              </div>
              <div className="col-12">
                <button type="submit" disabled={saving} className="btn btn-primary rounded-pill px-4 fw-semibold">
                  {saving ? 'Saving...' : editingId ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm h-100">
            <h2 className="h6 fw-bold mb-1" style={{ color: '#0b2545' }}>Upload Documents</h2>
            <small className="text-muted d-block mb-3">Attach marksheets, ID proofs, or certificates</small>

            <form onSubmit={handleDocUpload} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Student *</label>
                <select className="form-select rounded-3" value={activeDocStudentId} onChange={(e) => setDocStudentId(e.target.value)} required>
                  <option value="">Select student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Document Type</label>
                <select className="form-select rounded-3" value={docType} onChange={(e) => setDocType(e.target.value)}>
                  {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">File (PDF / JPG / PNG) *</label>
                <input key={fileInputKey} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="form-control rounded-3" onChange={(e) => setDocFile(e.target.files?.[0] || null)} required />
              </div>
              <button type="submit" disabled={uploading || !students.length} className="btn btn-success rounded-pill fw-semibold">
                <i className="bi bi-cloud-upload me-1" />
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
        <div className="row g-2 align-items-center mb-3">
          <div className="col-md-6">
            <input type="search" className="form-control form-control-sm rounded-pill px-3" placeholder="Filter students by name, email, phone, course..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm rounded-pill" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {STUDENT_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
          <div className="col-md-3 text-md-end small text-muted">
            {filteredStudents.length} of {students.length} students
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Student</th>
                <th>Course / College</th>
                <th>Status</th>
                <th>Documents</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-muted py-4">No student records yet. Add one above.</td></tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="fw-semibold">{s.name}</div>
                      <div className="small text-muted">{s.email} • {s.phone}</div>
                    </td>
                    <td>
                      <div>{s.course || '—'}</div>
                      <div className="small text-muted">{s.college || '—'}</div>
                    </td>
                    <td><span className="badge rounded-pill text-bg-primary">{s.status || 'Pending'}</span></td>
                    <td>
                      {s.documents?.length ? (
                        <div className="d-flex flex-wrap gap-1">
                          {s.documents.map((doc) => (
                            <span key={doc.id} className="badge rounded-pill text-bg-light border d-inline-flex align-items-center gap-1">
                              <a href={doc.url} target="_blank" rel="noreferrer" className="text-decoration-none text-dark">{doc.docType}</a>
                              <button type="button" className="btn-close" style={{ width: 8, height: 8 }} aria-label={`Remove ${doc.docType}`} onClick={() => handleDocRemove(s, doc.id)} />
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="small text-muted">No docs</span>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-outline-primary" onClick={() => handleEdit(s)}>Edit</button>
                        <button type="button" className="btn btn-outline-success" onClick={() => setDocStudentId(s.id)}>+ Doc</button>
                        <button type="button" className="btn btn-outline-danger" onClick={() => handleDelete(s)}>Delete</button>
                      </div>
                    </td>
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