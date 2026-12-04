'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ref, push, update, remove } from 'firebase/database';
import { db } from '@/services/firebase';

const EMPTY_EXAM_FORM = {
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
  { key: 'title', col: 'col-md-3', type: 'text', placeholder: 'Exam Title (e.g. JEE Main 2027) *', required: true },
  { key: 'fullName', col: 'col-md-3', type: 'text', placeholder: 'Full Name' },
  { key: 'stream', col: 'col-6 col-md-2', type: 'text', placeholder: 'Stream' },
  { key: 'status', col: 'col-6 col-md-2', type: 'text', placeholder: 'Status' },
  { key: 'mode', col: 'col-md-2', type: 'text', placeholder: 'Mode (e.g. CBT)' },
];

const DATE_FIELDS = [
  { key: 'examDate', label: 'Exam Date' },
  { key: 'applicationDeadline', label: 'Application Deadline' },
  { key: 'resultDate', label: 'Result Date' },
];

function toIsoDateInput(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
}

function slugifyExam(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ExamsSection({ exams = [], onNotify }) {
  const [viewMode, setViewMode] = useState('form'); // 'form' | 'list'
  const [form, setForm] = useState(EMPTY_EXAM_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  function resetForm() {
    setEditId(null);
    setForm(EMPTY_EXAM_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!db) return;

    setSaving(true);
    try {
      const cleanTitle = form.title.trim();
      const payload = {
        title: cleanTitle,
        slug: slugifyExam(cleanTitle),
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
        onNotify?.('Entrance exam updated in database.');
      } else {
        await push(ref(db, 'exams'), {
          ...payload,
          createdAt: Date.now(),
        });
        onNotify?.('Entrance exam published.');
      }
      resetForm();
    } catch (err) {
      onNotify?.(err.message || 'Could not save exam');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(exam) {
    setEditId(exam.id);
    setForm({
      title: exam.title || exam.name || '',
      fullName: exam.fullName || '',
      stream: exam.stream || 'Engineering',
      status: exam.status || 'Registration Open',
      mode: exam.mode || 'CBT',
      examDate: toIsoDateInput(exam.examDate),
      applicationDeadline: toIsoDateInput(exam.applicationDeadline),
      resultDate: toIsoDateInput(exam.resultDate),
      acceptingColleges: exam.acceptingColleges || '',
      syllabus: Array.isArray(exam.syllabus)
        ? exam.syllabus.join(', ')
        : exam.syllabus || '',
      description: exam.description || '',
    });
    setViewMode('form');
  }

  async function handleDelete(id) {
    if (!db) return;
    try {
      await remove(ref(db, `exams/${id}`));
      if (editId === id) {
        resetForm();
      }
      onNotify?.('Entrance exam deleted.');
    } catch (err) {
      onNotify?.(err.message || 'Could not delete exam');
    }
  }

  return (
    <div className="cc-card p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h6 fw-bold mb-0">
          {viewMode === 'list'
            ? `Published Exams (${exams.length})`
            : editId
              ? 'Update Entrance Exam'
              : 'Publish Entrance Exam'}
        </h2>

        <div className="d-flex align-items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('form')}
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${
              viewMode === 'form' ? 'btn-primary' : 'btn-light border text-dark'
            }`}
          >
            <i className="bi bi-plus-circle me-1"></i>
            Add
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`btn btn-sm rounded-pill px-3 fw-semibold ${
              viewMode === 'list' ? 'btn-primary' : 'btn-light border text-dark'
            }`}
          >
            <i className="bi bi-list-ul me-1"></i>
            View ({exams.length})
          </button>
        </div>
      </div>

      {viewMode === 'form' ? (
        <form onSubmit={handleSubmit} className="row g-2 align-items-end">
          {TOP_FIELDS.map((field) => (
            <div key={field.key} className={field.col}>
              <input
                type={field.type}
                className="form-control"
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={setField(field.key)}
                required={field.required}
              />
            </div>
          ))}

          {DATE_FIELDS.map((dt) => (
            <div key={dt.key} className="col-sm-4">
              <label className="form-label small text-muted mb-1">{dt.label}</label>
              <input
                type="date"
                className="form-control"
                value={form[dt.key]}
                onChange={setField(dt.key)}
              />
            </div>
          ))}

          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Accepting Colleges / Institutes"
              value={form.acceptingColleges}
              onChange={setField('acceptingColleges')}
            />
          </div>
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Syllabus points (comma separated)"
              value={form.syllabus}
              onChange={setField('syllabus')}
            />
          </div>

          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Short exam overview description"
              value={form.description}
              onChange={setField('description')}
            />
          </div>

          <div className="col-md-4 d-flex justify-content-md-end align-items-center gap-2">
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="btn btn-link btn-sm text-secondary text-decoration-none px-2"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary px-4 fw-semibold"
            >
              {saving ? 'Saving...' : editId ? 'Update Exam' : '+ Add Exam'}
            </button>
          </div>
        </form>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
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
                        className="fw-semibold text-decoration-none d-block"
                      >
                        {exam.title || exam.name}
                      </Link>
                      <span className="text-muted d-md-none" style={{ fontSize: '0.72rem' }}>
                        {exam.examDate || '—'}
                      </span>
                    </td>
                    <td className="d-none d-sm-table-cell">{exam.stream || '—'}</td>
                    <td className="d-none d-md-table-cell">{exam.examDate || '—'}</td>
                    <td>
                      <span className="badge text-bg-light border text-dark">
                        {exam.status || '—'}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(exam)}
                        className="btn btn-sm btn-outline-primary me-1"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(exam.id)}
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
      )}
    </div>
  );
}