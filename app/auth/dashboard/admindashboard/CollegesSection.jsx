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
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);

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
    setForm((prev) => {
      if (prev.highlights.length <= 1) {
        return { ...prev, highlights: [''] };
      }
      return {
        ...prev,
        highlights: prev.highlights.filter((_, i) => i !== index),
      };
    });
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
  }

  async function handleDelete(id) {
    await deleteCollegeFromDb(id);
    if (editId === id) {
      setEditId(null);
      setForm(EMPTY_FORM);
    }
    onNotify?.('College deleted.');
  }

  return (
    <>
      <div className="cc-card p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h6 fw-bold mb-0">
            {editId ? 'Update College' : 'Add College for Students'}
          </h2>
          {editId && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none p-0"
              onClick={() => {
                setEditId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="row g-2 align-items-start">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="College Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="City / State *"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Stream *"
              value={form.stream}
              onChange={(e) => setForm({ ...form, stream: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="1st Year / Annual Fees *"
              value={form.fees}
              onChange={(e) => setForm({ ...form, fees: e.target.value })}
              required
            />
          </div>

          <div className="col-md-2">
            <input
              type="number"
              className="form-control"
              placeholder="Min %"
              value={form.minScore}
              onChange={(e) => setForm({ ...form, minScore: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="Government">Government</option>
              <option value="Private">Private</option>
            </select>
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Rank (e.g. NIRF #1)"
              value={form.nirfBadge}
              onChange={(e) => setForm({ ...form, nirfBadge: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Rating (e.g. 4.9)"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Reviews (e.g. 310 reviews)"
              value={form.reviews}
              onChange={(e) => setForm({ ...form, reviews: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Placement % (e.g. 98%)"
              value={form.placementRate}
              onChange={(e) => setForm({ ...form, placementRate: e.target.value })}
            />
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Avg Package (e.g. ₹22.5 LPA)"
              value={form.avgPackage}
              onChange={(e) => setForm({ ...form, avgPackage: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Highest Package (e.g. ₹1.20 Cr/yr)"
              value={form.highestPackage}
              onChange={(e) => setForm({ ...form, highestPackage: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Accreditation (e.g. NAAC A+)"
              value={form.accreditation}
              onChange={(e) => setForm({ ...form, accreditation: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Exams (e.g. JEE, CAT, NEET)"
              value={form.exams}
              onChange={(e) => setForm({ ...form, exams: e.target.value })}
            />
          </div>

          <div className="col-md-12">
            <input
              type="text"
              className="form-control"
              placeholder="Short overview / description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                    className="btn btn-outline-primary fw-bold"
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
                      className="btn btn-outline-danger fw-bold"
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
                  style={{ objectFit: 'cover', borderRadius: '6px' }}
                />
              )}
            </div>
          </div>

          <div className="col-md-6 mt-2 text-md-end">
            <button
              type="submit"
              disabled={saving || uploadingPic}
              className="btn btn-primary px-4 fw-semibold"
            >
              {uploadingPic ? 'Uploading...' : saving ? 'Saving...' : editId ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>

      <div className="cc-card overflow-hidden">
        <div className="p-3 border-bottom fw-bold small">
          Published Colleges ({colleges.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Pic</th>
                <th>College</th>
                <th>Location</th>
                <th>Stream</th>
                <th>Fees</th>
                <th>Avg / Highest</th>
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
                          width={48}
                          height={34}
                          loading="lazy"
                          style={{ objectFit: 'cover', borderRadius: '6px' }}
                        />
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="fw-semibold">
                      <Link href={`/colleges/${col.slug || col.id}`} className="text-decoration-none">
                        {col.name}
                      </Link>
                    </td>
                    <td>{col.location}</td>
                    <td>
                      <span className="badge text-bg-light border text-dark">{col.stream}</span>
                    </td>
                    <td>{col.fees || col.firstYearFees || '—'}</td>
                    <td>
                      <span className="text-success fw-semibold">{col.avgPackage || '—'}</span>
                      {col.highestPackage ? ` / ${col.highestPackage}` : ''}
                    </td>
                    <td className="text-end">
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
      </div>
    </>
  );
}