'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ref, push, update, remove } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';

const EMPTY_FORM = {
  title: '',
  fullName: '',
  stream: 'Engineering',
  status: 'Registration Open',
  mode: 'CBT',
  examDate: '',
  applicationDeadline: '',
  resultDate: '',
  acceptingColleges: '',
  syllabus: '',
  description: '',
};

const TOP_FIELDS = [
  { key: 'title', icon: 'bi-journal-check', col: 'col-md-3', placeholder: 'Exam Title (e.g. JEE Main) *', required: true },
  { key: 'fullName', icon: 'bi-card-heading', col: 'col-md-3', placeholder: 'Full Name' },
  { key: 'stream', icon: 'bi-mortarboard-fill', col: 'col-6 col-md-2', placeholder: 'Stream' },
  { key: 'status', icon: 'bi-activity', col: 'col-6 col-md-2', placeholder: 'Status' },
  { key: 'mode', icon: 'bi-laptop', col: 'col-md-2', placeholder: 'Mode (e.g. CBT)' },
];

const DATE_FIELDS = [
  { key: 'examDate', label: 'Exam Date' },
  { key: 'applicationDeadline', label: 'Application Deadline' },
  { key: 'resultDate', label: 'Result Date' },
];

const EXTRA_FIELDS = [
  { key: 'acceptingColleges', icon: 'bi-bank2', col: 'col-md-6', placeholder: 'Accepting Colleges / Institutes' },
  { key: 'syllabus', icon: 'bi-list-check', col: 'col-md-6', placeholder: 'Syllabus points (comma separated)' },
  { key: 'description', icon: 'bi-card-text', col: 'col-12', placeholder: 'Short exam overview description' },
];

function toIsoDate(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
}

function slugify(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ExamsSection({ exams = [] }) {
  const [viewMode, setViewMode] = useState('form');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const resetForm = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!db || saving) return;

    setSaving(true);
    try {
      const title = form.title.trim();
      const payload = {
        title,
        slug: slugify(title),
        fullName: form.fullName.trim(),
        stream: form.stream.trim() || 'Engineering',
        status: form.status.trim() || 'Registration Open',
        mode: form.mode.trim() || 'CBT',
        examDate: form.examDate,
        applicationDeadline: form.applicationDeadline,
        resultDate: form.resultDate,
        acceptingColleges: form.acceptingColleges.trim(),
        syllabus: form.syllabus.trim(),
        description: form.description.trim(),
        updatedAt: Date.now(),
      };

      if (editId) {
        await update(ref(db, `exams/${editId}`), payload);
        toast.success('Entrance exam updated.');
      } else {
        await push(ref(db, 'exams'), { ...payload, createdAt: Date.now() });
        toast.success('Entrance exam published.');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Could not save exam');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(exam) {
    setEditId(exam.id);
    setForm({
      title: exam.title || '',
      fullName: exam.fullName || '',
      stream: exam.stream || 'Engineering',
      status: exam.status || 'Registration Open',
      mode: exam.mode || 'CBT',
      examDate: toIsoDate(exam.examDate),
      applicationDeadline: toIsoDate(exam.applicationDeadline),
      resultDate: toIsoDate(exam.resultDate),
      acceptingColleges: exam.acceptingColleges || '',
      syllabus: Array.isArray(exam.syllabus) ? exam.syllabus.join(', ') : exam.syllabus || '',
      description: exam.description || '',
    });
    setViewMode('form');
  }

  async function handleDelete(id) {
    if (!db) return;
    try {
      await remove(ref(db, `exams/${id}`));
      if (editId === id) resetForm();
      toast.success('Entrance exam deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete exam');
    }
  }

  const renderInputBox = (field, isDate = false) => (
    <div className="d-flex align-items-center bg-white cc-px-sm cc-field-box">
      {!isDate && <i className={`bi ${field.icon} me-2 flex-shrink-0 cc-field-icon`} />}
      <input
        type={isDate ? 'date' : field.type || 'text'}
        className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
        placeholder={field.placeholder}
        value={form[field.key]}
        onChange={setField(field.key)}
        required={Boolean(field.required)}
      />
    </div>
  );

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="px-3 px-md-4 pt-3 pb-4 d-flex justify-content-between align-items-center gap-2 cc-sec-hero">
        <div className="d-flex align-items-center gap-2">
          <span className="cc-brand-icon cc-sec-icon">
            <i className={`bi ${viewMode === 'list' ? 'bi-list-ul' : 'bi-journal-check'}`} />
          </span>
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">
              {viewMode === 'list'
                ? `Published Exams (${exams.length})`
                : editId
                  ? 'Update Entrance Exam'
                  : 'Publish Entrance Exam'}
            </h2>
            <small className="text-secondary">
              {viewMode === 'list' ? 'Manage entrance exams' : 'Add dates, stream & syllabus'}
            </small>
          </div>
        </div>
      </div>

      <div className="px-3 px-md-4">
        <div className="d-grid p-1 mx-auto shadow-sm cc-sec-tabs">
          {[
            { mode: 'form', icon: 'bi-plus-circle-fill', label: 'Add' },
            { mode: 'list', icon: 'bi-list-ul', label: `View (${exams.length})` },
          ].map((tab) => (
            <button
              key={tab.mode}
              type="button"
              onClick={() => setViewMode(tab.mode)}
              className={`btn btn-sm rounded-pill py-1 px-3 fw-semibold d-flex align-items-center justify-content-center gap-1 border-0 cc-sec-tab-btn ${
                viewMode === tab.mode ? 'active' : ''
              }`}
            >
              <i className={`bi ${tab.icon}`} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 p-md-4 pt-3">
        {viewMode === 'form' ? (
          <form onSubmit={handleSubmit} className="row g-2 align-items-end">
            {TOP_FIELDS.map((field) => (
              <div key={field.key} className={field.col}>
                {renderInputBox(field)}
              </div>
            ))}

            {DATE_FIELDS.map((dt) => (
              <div key={dt.key} className="col-sm-4">
                <label className="form-label small fw-medium mb-1 text-secondary">
                  {dt.label}
                </label>
                {renderInputBox(dt, true)}
              </div>
            ))}

            {EXTRA_FIELDS.map((field) => (
              <div key={field.key} className={field.col}>
                {renderInputBox(field)}
              </div>
            ))}

            <div className="col-12 mt-2 d-flex justify-content-md-end align-items-center gap-2">
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="btn btn-sm bg-white border rounded-pill px-3 fw-semibold text-secondary"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className={`btn text-white px-4 fw-semibold rounded-pill d-inline-flex align-items-center justify-content-center gap-2 border-0 shadow-sm w-100 w-md-auto cc-cta-btn ${
                  editId ? 'is-edit' : ''
                }`}
              >
                <i className="bi bi-send-fill" />
                <span>{saving ? 'Saving...' : editId ? 'Update Exam' : 'Publish Exam'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="table-responsive bg-white cc-table-wrap">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="cc-table-head">
                <tr>
                  <th>Exam</th>
                  <th className="d-none d-sm-table-cell">Stream</th>
                  <th className="d-none d-md-table-cell">Exam Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No exams added yet.
                    </td>
                  </tr>
                ) : (
                  exams.map((exam) => (
                    <tr key={exam.id}>
                      <td>
                        <Link
                          href={`/exams/${exam.slug || exam.id}`}
                          className="fw-semibold text-decoration-none d-block cc-link-indigo"
                        >
                          {exam.title}
                        </Link>
                        <span className="text-muted d-md-none small">
                          {exam.examDate || '—'}
                        </span>
                      </td>
                      <td className="d-none d-sm-table-cell">{exam.stream || '—'}</td>
                      <td className="d-none d-md-table-cell">{exam.examDate || '—'}</td>
                      <td>
                        <span className="badge rounded-pill px-2 py-1 fw-semibold cc-badge-indigo">
                          {exam.status || '—'}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          onClick={() => startEdit(exam)}
                          className="btn btn-sm btn-outline-primary rounded-pill px-2 me-1"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(exam.id)}
                          className="btn btn-sm btn-outline-danger rounded-pill px-2"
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
        )}
      </div>
    </div>
  );
}