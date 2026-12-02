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
  const [form, setForm] = useState(EMPTY_EXAM_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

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
        setEditId(null);
      } else {
        await push(ref(db, 'exams'), {
          ...payload,
          createdAt: Date.now(),
        });
        onNotify?.('Entrance exam published.');
      }
      setForm(EMPTY_EXAM_FORM);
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
  }

  async function handleDelete(id) {
    if (!db) return;
    await remove(ref(db, `exams/${id}`));
    if (editId === id) {
      setEditId(null);
      setForm(EMPTY_EXAM_FORM);
    }
    onNotify?.('Entrance exam deleted.');
  }

  return (
    <>
      <div className="cc-card p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h6 fw-bold mb-0">
            {editId ? 'Update Entrance Exam' : 'Publish Entrance Exam'}
          </h2>
          {editId && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none p-0"
              onClick={() => {
                setEditId(null);
                setForm(EMPTY_EXAM_FORM);
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="row g-2 align-items-center">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Exam Title (e.g. JEE Main 2027) *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Stream"
              value={form.stream}
              onChange={(e) => setForm({ ...form, stream: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Mode (e.g. CBT)"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small text-muted mb-1">Exam Date</label>
            <input
              type="date"
              className="form-control"
              value={form.examDate}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted mb-1">Application Deadline</label>
            <input
              type="date"
              className="form-control"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small text-muted mb-1">Result Date</label>
            <input
              type="date"
              className="form-control"
              value={form.resultDate}
              onChange={(e) => setForm({ ...form, resultDate: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Accepting Colleges / Institutes"
              value={form.acceptingColleges}
              onChange={(e) => setForm({ ...form, acceptingColleges: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <input
              type="text"
              className="form-control"
              placeholder="Syllabus points (comma separated)"
              value={form.syllabus}
              onChange={(e) => setForm({ ...form, syllabus: e.target.value })}
            />
          </div>

          <div className="col-md-9">
            <input
              type="text"
              className="form-control"
              placeholder="Short exam overview description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary w-100 fw-semibold"
            >
              {saving ? 'Saving...' : editId ? 'Update Exam' : '+ Add Exam'}
            </button>
          </div>
        </form>
      </div>

      <div className="cc-card overflow-hidden">
        <div className="p-3 border-bottom fw-bold small">
          Published Exams ({exams.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Exam</th>
                <th>Stream</th>
                <th>Exam Date</th>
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
                    <td className="fw-semibold">
                      <Link
                        href={`/exams/${exam.slug || exam.id}`}
                        className="text-decoration-none"
                      >
                        {exam.title || exam.name}
                      </Link>
                    </td>
                    <td>{exam.stream || '—'}</td>
                    <td>{exam.examDate || '—'}</td>
                    <td>{exam.status || '—'}</td>
                    <td className="text-end">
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
      </div>
    </>
  );
}