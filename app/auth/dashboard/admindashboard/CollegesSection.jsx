'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  addCollegeToDb,
  updateCollegeInDb,
  deleteCollegeFromDb,
  slugifyCollege,
} from '@/services/collegesDb';
import { uploadImage, optimizeMediaUrl } from '@/services/cloudinaryUpload';

const EMPTY_FORM = {
  name: '',
  location: '',
  stream: 'B.Tech',
  fees: '',
  minScore: '65',
  type: 'Government',
  nirfBadge: '',
  rating: '4.8',
  reviews: '250 reviews',
  accreditation: 'NAAC A+ APPROVED',
  avgPackage: '',
  highestPackage: '',
  placementRate: '95%',
  exams: '',
  description: '',
  highlights: [''],
  image: '',
};

function normalizeHighlightsArray(raw) {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((s) => String(s).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : [''];
  }
  if (typeof raw === 'string' && raw.trim()) {
    const split = raw
      .split(/\r?\n|,|\|/)
      .map((s) => s.trim())
      .filter(Boolean);
    return split.length > 0 ? split : [''];
  }
  return [''];
}

export default function CollegesSection({ colleges = [], onNotify }) {
  const [viewMode, setViewMode] = useState('form'); // 'form' | 'list'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  function resetEdit() {
    setEditId(null);
    setForm(EMPTY_FORM);
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPic(true);
    try {
      const url = await uploadImage(file);
      setForm((prev) => ({ ...prev, image: url }));
      onNotify?.('Image uploaded to Cloudinary.');
    } catch (err) {
      onNotify?.(err.message || 'Image upload failed');
    } finally {
      setUploadingPic(false);
      e.target.value = '';
    }
  }

  function addHighlightField() {
    setForm((prev) => ({ ...prev, highlights: [...prev.highlights, ''] }));
  }

  function updateHighlightField(index, value) {
    setForm((prev) => {
      const next = [...prev.highlights];
      next[index] = value;
      return { ...prev, highlights: next };
    });
  }

  function removeHighlightField(index) {
    setForm((prev) => ({
      ...prev,
      highlights:
        prev.highlights.length <= 1
          ? ['']
          : prev.highlights.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (uploadingPic) return;

    setSaving(true);
    try {
      const cleanName = form.name.trim();
      const minScoreNum = Number(form.minScore) || 50;
      const highlightsList = form.highlights.map((h) => h.trim()).filter(Boolean);

      const payload = {
        name: cleanName,
        slug: slugifyCollege(cleanName),
        location: form.location.trim(),
        stream: form.stream.trim() || 'B.Tech',
        fees: form.fees.trim(),
        firstYearFees: form.fees.trim(),
        minScore: minScoreNum,
        type: form.type.trim() || 'Government',
        nirfBadge: form.nirfBadge.trim() || `MIN ${minScoreNum}%`,
        rating: form.rating.trim() || '4.8',
        reviews: form.reviews.trim() || '250 reviews',
        accreditation: form.accreditation.trim() || 'VERIFIED INSTITUTE',
        avgPackage: form.avgPackage.trim() || '₹14.0 LPA',
        highestPackage: form.highestPackage.trim() || '₹45.0 LPA',
        placementRate: form.placementRate.trim() || '94%',
        exams: form.exams.trim() || 'Entrance / Merit',
        description: form.description.trim(),
        highlights: highlightsList,
        image: form.image.trim(),
      };

      if (editId) {
        await updateCollegeInDb(editId, payload);
        onNotify?.('College updated in database.');
        setEditId(null);
      } else {
        await addCollegeToDb(payload);
        onNotify?.('College added with custom highlights.');
      }
      setForm(EMPTY_FORM);
    } catch (err) {
      onNotify?.(err.message || 'Could not save college');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(col) {
    setEditId(col.id);
    setForm({
      name: col.name || '',
      location: col.location || '',
      stream: col.stream || 'B.Tech',
      fees: col.fees || col.firstYearFees || '',
      minScore: String(col.minScore ?? 65),
      type: col.type || 'Government',
      nirfBadge: col.nirfBadge || '',
      rating: col.rating || '4.8',
      reviews: col.reviews || '250 reviews',
      accreditation: col.accreditation || 'NAAC A+ APPROVED',
      avgPackage: col.avgPackage || '',
      highestPackage: col.highestPackage || '',
      placementRate: col.placementRate || '95%',
      exams: col.exams || '',
      description: col.description || '',
      highlights: normalizeHighlightsArray(col.highlights),
      image: col.image || '',
    });
    setViewMode('form');
  }

  async function handleDelete(id) {
    try {
      await deleteCollegeFromDb(id);
      if (editId === id) {
        resetEdit();
      }
      onNotify?.('College deleted.');
    } catch (err) {
      onNotify?.(err.message || 'Could not delete college');
    }
  }

  return (
    <div className="cc-card p-3 p-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h6 fw-bold mb-0">
          {viewMode === 'list'
            ? `Published Colleges (${colleges.length})`
            : editId
              ? 'Update College'
              : 'Add College for Students'}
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
            View ({colleges.length})
          </button>
        </div>
      </div>

      {viewMode === 'form' ? (
        <form onSubmit={handleSubmit} className="row g-2 align-items-start">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="College Name *"
              value={form.name}
              onChange={setField('name')}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="City / State *"
              value={form.location}
              onChange={setField('location')}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Stream *"
              value={form.stream}
              onChange={setField('stream')}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="1st Year / Annual Fees *"
              value={form.fees}
              onChange={setField('fees')}
              required
            />
          </div>

          <div className="col-6 col-md-2">
            <input
              type="number"
              className="form-control"
              placeholder="Min %"
              value={form.minScore}
              onChange={setField('minScore')}
              required
            />
          </div>
          <div className="col-6 col-md-2">
            <select
              className="form-select"
              value={form.type}
              onChange={setField('type')}
            >
              <option value="Government">Government</option>
              <option value="Private">Private</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Rank (e.g. NIRF #1)"
              value={form.nirfBadge}
              onChange={setField('nirfBadge')}
            />
          </div>
          <div className="col-6 col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Rating (e.g. 4.9)"
              value={form.rating}
              onChange={setField('rating')}
            />
          </div>
          <div className="col-6 col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Reviews (e.g. 310 reviews)"
              value={form.reviews}
              onChange={setField('reviews')}
            />
          </div>
          <div className="col-6 col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Placement % (e.g. 98%)"
              value={form.placementRate}
              onChange={setField('placementRate')}
            />
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Avg Package (e.g. ₹22.5 LPA)"
              value={form.avgPackage}
              onChange={setField('avgPackage')}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Highest Package (e.g. ₹1.20 Cr/yr)"
              value={form.highestPackage}
              onChange={setField('highestPackage')}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Accreditation (e.g. NAAC A+)"
              value={form.accreditation}
              onChange={setField('accreditation')}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Exams (e.g. JEE, CAT, NEET)"
              value={form.exams}
              onChange={setField('exams')}
            />
          </div>

          <div className="col-12">
            <input
              type="text"
              className="form-control"
              placeholder="Short overview / description"
              value={form.description}
              onChange={setField('description')}
            />
          </div>

          <div className="col-12 mt-1">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small fw-semibold text-secondary">
                Highlights &amp; Admissions Points
              </span>
              <button
                type="button"
                onClick={addHighlightField}
                className="btn btn-sm btn-outline-primary fw-bold px-2 py-1"
                title="Add another highlight"
              >
                + Add Highlight
              </button>
            </div>

            <div className="d-flex flex-column gap-2">
              {form.highlights.map((item, idx) => (
                <div key={idx} className="d-flex gap-2 align-items-center">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Highlight ${idx + 1} (e.g. Modern labs & research centers)`}
                    value={item}
                    onChange={(e) => updateHighlightField(idx, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={addHighlightField}
                    className="btn btn-outline-primary fw-bold flex-shrink-0"
                    style={{ minWidth: '38px' }}
                    title="Add highlight"
                    aria-label="Add highlight"
                  >
                    +
                  </button>
                  {form.highlights.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeHighlightField(idx)}
                      className="btn btn-outline-danger fw-bold flex-shrink-0"
                      style={{ minWidth: '38px' }}
                      title="Remove highlight"
                      aria-label="Remove highlight"
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-6 mt-2">
            <div className="d-flex align-items-center gap-2">
              <input
                type="file"
                accept="image/*"
                className="form-control form-control-sm"
                onChange={handleFileChange}
                disabled={uploadingPic || saving}
              />
              {form.image && (
                <img
                  src={optimizeMediaUrl(form.image, 120)}
                  alt="Preview"
                  width={44}
                  height={32}
                  className="flex-shrink-0"
                  style={{ objectFit: 'cover', borderRadius: '6px' }}
                />
              )}
            </div>
          </div>

          <div className="col-md-6 mt-2 d-flex justify-content-md-end align-items-center gap-2">
            {editId && (
              <button
                type="button"
                onClick={resetEdit}
                disabled={saving || uploadingPic}
                className="btn btn-link btn-sm text-secondary text-decoration-none px-2"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving || uploadingPic}
              className="btn btn-primary px-4 fw-semibold"
            >
              {uploadingPic ? 'Uploading...' : saving ? 'Saving...' : editId ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Pic</th>
                <th>College</th>
                <th className="d-none d-md-table-cell">Location</th>
                <th>Stream</th>
                <th className="d-none d-sm-table-cell">Fees</th>
                <th className="d-none d-lg-table-cell">Avg / Highest</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {colleges.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    No colleges added yet.
                  </td>
                </tr>
              ) : (
                colleges.map((col) => (
                  <tr key={col.id}>
                    <td>
                      {col.image ? (
                        <img
                          src={optimizeMediaUrl(col.image, 120)}
                          alt={col.name}
                          width={44}
                          height={32}
                          loading="lazy"
                          style={{ objectFit: 'cover', borderRadius: '6px' }}
                        />
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <Link
                        href={`/colleges/${col.slug || col.id}`}
                        className="fw-semibold text-decoration-none d-block"
                      >
                        {col.name}
                      </Link>
                      <span className="text-muted d-md-none" style={{ fontSize: '0.72rem' }}>
                        {col.location}
                      </span>
                    </td>
                    <td className="d-none d-md-table-cell">{col.location}</td>
                    <td>
                      <span className="badge text-bg-light border text-dark">{col.stream}</span>
                    </td>
                    <td className="d-none d-sm-table-cell">{col.fees || col.firstYearFees || '—'}</td>
                    <td className="d-none d-lg-table-cell">
                      <span className="text-success fw-semibold">{col.avgPackage || '—'}</span>
                      {col.highestPackage ? ` / ${col.highestPackage}` : ''}
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(col)}
                        className="btn btn-sm btn-outline-primary me-1"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(col.id)}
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