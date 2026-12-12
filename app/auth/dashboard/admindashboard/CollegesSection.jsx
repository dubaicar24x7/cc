'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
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
  minScore: '',
  type: 'Government',
  nirfBadge: '',
  rating: '',
  reviews: '',
  accreditation: '',
  avgPackage: '',
  highestPackage: '',
  placementRate: '',
  exams: '',
  description: '',
  highlights: [''],
  image: '',
};

const FORM_FIELDS = [
  { key: 'name', icon: 'bi-building', placeholder: 'College Name *', col: 'col-md-4', required: true },
  { key: 'location', icon: 'bi-geo-alt-fill', placeholder: 'City / State *', col: 'col-md-3', required: true },
  { key: 'stream', icon: 'bi-laptop', placeholder: 'Stream *', col: 'col-md-2', required: true },
  { key: 'fees', icon: 'bi-calendar3', placeholder: '1st Year / Annual Fees *', col: 'col-md-3', required: true },
  { key: 'minScore', icon: 'bi-people-fill', placeholder: 'Min %', type: 'number', col: 'col-6 col-md-2', required: true },
  { key: 'type', icon: 'bi-bank2', type: 'select', col: 'col-6 col-md-2', options: ['Government', 'Private'] },
  { key: 'nirfBadge', icon: 'bi-star-fill', placeholder: 'Rank (e.g. NIRF #1)', col: 'col-6 col-md-2' },
  { key: 'rating', icon: 'bi-trophy-fill', placeholder: 'Rating (e.g. 4.9)', col: 'col-6 col-md-2' },
  { key: 'reviews', icon: 'bi-eye-fill', placeholder: 'Reviews (e.g. 310 reviews)', col: 'col-6 col-md-2' },
  { key: 'placementRate', icon: 'bi-percent', placeholder: 'Placement % (e.g. 98%)', col: 'col-6 col-md-2' },
  { key: 'avgPackage', icon: 'bi-currency-rupee', placeholder: 'Avg Package (e.g. ₹22.5 LPA)', col: 'col-md-3' },
  { key: 'highestPackage', icon: 'bi-star-fill', placeholder: 'Highest Package (e.g. ₹1.20 Cr/yr)', col: 'col-md-3' },
  { key: 'accreditation', icon: 'bi-shield-check', placeholder: 'Accreditation (e.g. NAAC A+)', col: 'col-md-3' },
  { key: 'exams', icon: 'bi-file-earmark-text', placeholder: 'Exams (e.g. JEE, CAT, NEET)', col: 'col-md-3' },
  { key: 'description', icon: 'bi-list-task', placeholder: 'Short overview / description', col: 'col-12' },
];

function normalizeHighlights(raw) {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((s) => String(s).trim()).filter(Boolean);
    return cleaned.length ? cleaned : [''];
  }
  if (typeof raw === 'string' && raw.trim()) {
    const split = raw.split(/\r?\n|,|\|/).map((s) => s.trim()).filter(Boolean);
    return split.length ? split : [''];
  }
  return [''];
}

export default function CollegesSection({ colleges = [] }) {
  const [viewMode, setViewMode] = useState('form');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const fileInputRef = useRef(null);

  const isBusy = uploadingPic || saving;

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const resetForm = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setSelectedFileName('');
  };

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setUploadingPic(true);
    try {
      const url = await uploadImage(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success('Image uploaded to Cloudinary.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploadingPic(false);
      e.target.value = '';
    }
  }

  const updateHighlights = (fn) =>
    setForm((prev) => ({ ...prev, highlights: fn(prev.highlights) }));

  const addHighlight = () => updateHighlights((list) => [...list, '']);
  const editHighlight = (index, value) =>
    updateHighlights((list) => list.map((item, i) => (i === index ? value : item)));
  const removeHighlight = (index) =>
    updateHighlights((list) => (list.length <= 1 ? [''] : list.filter((_, i) => i !== index)));

  async function handleSubmit(e) {
    e.preventDefault();
    if (isBusy) return;

    setSaving(true);
    try {
      const cleanName = form.name.trim();
      const payload = {
        name: cleanName,
        slug: slugifyCollege(cleanName),
        location: form.location.trim(),
        stream: form.stream.trim(),
        fees: form.fees.trim(),
        minScore: Number(form.minScore) || 0,
        type: form.type,
        nirfBadge: form.nirfBadge.trim(),
        rating: form.rating.trim(),
        reviews: form.reviews.trim(),
        accreditation: form.accreditation.trim(),
        avgPackage: form.avgPackage.trim(),
        highestPackage: form.highestPackage.trim(),
        placementRate: form.placementRate.trim(),
        exams: form.exams.trim(),
        description: form.description.trim(),
        highlights: form.highlights.map((h) => h.trim()).filter(Boolean),
        image: form.image.trim(),
      };

      if (editId) {
        await updateCollegeInDb(editId, payload);
        toast.success('College updated in database.');
      } else {
        await addCollegeToDb(payload);
        toast.success('College added to database.');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Could not save college');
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
      fees: col.fees || '',
      minScore: col.minScore ? String(col.minScore) : '',
      type: col.type || 'Government',
      nirfBadge: col.nirfBadge || '',
      rating: col.rating || '',
      reviews: col.reviews || '',
      accreditation: col.accreditation || '',
      avgPackage: col.avgPackage || '',
      highestPackage: col.highestPackage || '',
      placementRate: col.placementRate || '',
      exams: col.exams || '',
      description: col.description || '',
      highlights: normalizeHighlights(col.highlights),
      image: col.image || '',
    });
    setSelectedFileName(col.image ? 'Uploaded image' : '');
    setViewMode('form');
  }

  async function handleDelete(id) {
    try {
      await deleteCollegeFromDb(id);
      if (editId === id) resetForm();
      toast.success('College deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete college');
    }
  }

  const renderField = (field) => (
    <div key={field.key} className={field.col}>
      <div className="d-flex align-items-center bg-white cc-px-sm cc-field-box">
        <i className={`bi ${field.icon} me-2 flex-shrink-0 cc-field-icon`} />
        {field.type === 'select' ? (
          <select
            className="form-select border-0 bg-transparent p-0 shadow-none text-reset"
            value={form[field.key]}
            onChange={setField(field.key)}
          >
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={field.type || 'text'}
            className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
            placeholder={field.placeholder}
            value={form[field.key]}
            onChange={setField(field.key)}
            required={Boolean(field.required)}
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="px-3 px-md-4 pt-3 pb-4 d-flex justify-content-between align-items-center gap-2 cc-sec-hero">
        <div className="d-flex align-items-center gap-2">
          <span className="cc-brand-icon cc-sec-icon">
            <i className={`bi ${viewMode === 'list' ? 'bi-list-ul' : 'bi-mortarboard-fill'}`} />
          </span>
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">
              {viewMode === 'list'
                ? `Published Colleges (${colleges.length})`
                : editId
                  ? 'Update College'
                  : 'Add College for Students'}
            </h2>
            <small className="text-secondary">
              {viewMode === 'list'
                ? 'Manage listed institutes'
                : 'Fill institute details & highlights'}
            </small>
          </div>
        </div>
      </div>

      <div className="px-3 px-md-4">
        <div className="d-grid p-1 mx-auto shadow-sm cc-sec-tabs">
          {[
            { mode: 'form', icon: 'bi-plus-circle-fill', label: 'Add' },
            { mode: 'list', icon: 'bi-list-ul', label: `View (${colleges.length})` },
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
          <form onSubmit={handleSubmit} className="row g-2 align-items-start">
            {FORM_FIELDS.map(renderField)}

            <div className="col-12 mt-1">
              <div className="p-2 p-md-3 rounded-4 bg-light border">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-bold d-inline-flex align-items-center gap-1 cc-link-indigo">
                    <i className="bi bi-star-fill" />
                    Highlights &amp; Admissions Points
                  </span>
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="btn btn-sm bg-white border fw-semibold px-2 py-1 rounded-3 cc-link-indigo"
                  >
                    + Add Highlight
                  </button>
                </div>

                <div className="d-flex flex-column gap-2">
                  {form.highlights.map((item, idx) => (
                    <div key={idx} className="d-flex gap-2 align-items-center">
                      <div className="d-flex align-items-center bg-white cc-px-sm flex-grow-1 cc-field-box">
                        <i className="bi bi-megaphone-fill me-2 flex-shrink-0 cc-field-icon" />
                        <input
                          type="text"
                          className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
                          placeholder={`Highlight ${idx + 1}`}
                          value={item}
                          onChange={(e) => editHighlight(idx, e.target.value)}
                        />
                      </div>

                      {form.highlights.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHighlight(idx)}
                          className="btn btn-sm btn-outline-danger rounded-3 px-2 flex-shrink-0"
                          title="Remove highlight"
                          aria-label="Remove highlight"
                        >
                          <i className="bi bi-trash3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-md-6 mt-2 d-flex align-items-center gap-2 flex-wrap">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="d-none"
                onChange={handleFileChange}
                disabled={isBusy}
              />
              <button
                type="button"
                onClick={() => !isBusy && fileInputRef.current?.click()}
                disabled={isBusy}
                className="btn btn-sm bg-white border rounded-pill px-3 py-1.5 fw-semibold cc-link-indigo"
              >
                <i className="bi bi-cloud-arrow-up-fill me-1.5" />
                {uploadingPic ? 'Uploading...' : 'Choose File'}
              </button>

              {form.image && (
                <img
                  src={optimizeMediaUrl(form.image, 120)}
                  alt="Preview"
                  width={36}
                  height={26}
                  className="rounded object-fit-cover"
                />
              )}

              <span className="text-truncate small text-muted">
                {selectedFileName || (form.image ? 'Image ready' : 'No file chosen')}
              </span>
            </div>

            <div className="col-md-6 mt-2 d-flex justify-content-md-end align-items-center gap-2">
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isBusy}
                  className="btn btn-sm bg-white border rounded-pill px-3 fw-semibold text-secondary"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isBusy}
                className={`btn text-white px-4 fw-semibold rounded-pill d-inline-flex align-items-center justify-content-center gap-2 border-0 shadow-sm w-100 w-md-auto cc-cta-btn ${
                  editId ? 'is-edit' : ''
                }`}
              >
                <i className="bi bi-send-fill" />
                <span>
                  {uploadingPic
                    ? 'Uploading...'
                    : saving
                      ? 'Saving...'
                      : editId
                        ? 'Update'
                        : 'Add'}
                </span>
                <i className="bi bi-chevron-right small" />
              </button>
            </div>
          </form>
        ) : (
          <div className="table-responsive bg-white cc-table-wrap">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="cc-table-head">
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
                            className="rounded object-fit-cover"
                          />
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <Link
                          href={`/colleges/${col.slug || col.id}`}
                          className="fw-semibold text-decoration-none d-block cc-link-indigo"
                        >
                          {col.name}
                        </Link>
                        <span className="text-muted d-md-none small">
                          {col.location}
                        </span>
                      </td>
                      <td className="d-none d-md-table-cell">{col.location}</td>
                      <td>
                        <span className="badge rounded-pill px-2 py-1 fw-semibold cc-badge-indigo">
                          {col.stream}
                        </span>
                      </td>
                      <td className="d-none d-sm-table-cell">{col.fees || '—'}</td>
                      <td className="d-none d-lg-table-cell">
                        <span className="text-success fw-semibold">{col.avgPackage || '—'}</span>
                        {col.highestPackage ? ` / ${col.highestPackage}` : ''}
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          onClick={() => startEdit(col)}
                          className="btn btn-sm btn-outline-primary rounded-pill px-2 me-1"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(col.id)}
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