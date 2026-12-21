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
  images: [],
  hidden: false,
};

const FORM_FIELDS = [
  { key: 'name', icon: 'bi-building', placeholder: 'College Name *', col: 'col-sm-6 col-lg-4', required: true },
  { key: 'location', icon: 'bi-geo-alt-fill', placeholder: 'City / State *', col: 'col-sm-6 col-lg-4', required: true },
  { key: 'stream', icon: 'bi-laptop', placeholder: 'Stream (e.g. B.Tech) *', col: 'col-sm-6 col-lg-2', required: true },
  { key: 'fees', icon: 'bi-cash-stack', placeholder: 'Annual Fees *', col: 'col-sm-6 col-lg-2', required: true },
  { key: 'minScore', icon: 'bi-percent', placeholder: 'Min % Criteria', type: 'number', col: 'col-sm-6 col-md-4 col-lg-2', required: true },
  { key: 'type', icon: 'bi-bank2', type: 'select', col: 'col-sm-6 col-md-4 col-lg-2', options: ['Government', 'Private'] },
  { key: 'nirfBadge', icon: 'bi-award-fill', placeholder: 'Rank (NIRF #1)', col: 'col-sm-6 col-md-4 col-lg-2' },
  { key: 'rating', icon: 'bi-star-fill', placeholder: 'Rating (4.9)', col: 'col-sm-6 col-md-4 col-lg-2' },
  { key: 'reviews', icon: 'bi-chat-left-quote-fill', placeholder: 'Reviews (310)', col: 'col-sm-6 col-md-4 col-lg-2' },
  { key: 'placementRate', icon: 'bi-graph-up-arrow', placeholder: 'Placement % (98%)', col: 'col-sm-6 col-md-4 col-lg-2' },
  { key: 'avgPackage', icon: 'bi-currency-rupee', placeholder: 'Avg Package (₹22.5 LPA)', col: 'col-sm-6 col-lg-3' },
  { key: 'highestPackage', icon: 'bi-trophy-fill', placeholder: 'Highest Package (₹1.20 Cr)', col: 'col-sm-6 col-lg-3' },
  { key: 'accreditation', icon: 'bi-shield-check', placeholder: 'Accreditation (NAAC A+)', col: 'col-sm-6 col-lg-3' },
  { key: 'exams', icon: 'bi-journal-check', placeholder: 'Exams (JEE, CAT, NEET)', col: 'col-sm-6 col-lg-3' },
  { key: 'description', icon: 'bi-card-text', placeholder: 'Short overview / description', col: 'col-12' },
];

const getImages = (col) => {
  if (Array.isArray(col?.images) && col.images.length) return col.images.filter(Boolean);
  if (col?.image) return [col.image];
  return [];
};

export default function CollegesSection({ colleges = [] }) {
  const [viewMode, setViewMode] = useState('form');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const isBusy = uploadingPic || saving;
  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const resetForm = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  async function handleFileChange(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingPic(true);
    try {
      const uploadedUrls = await Promise.all(files.map((file) => uploadImage(file)));
      setForm((p) => ({ ...p, images: [...p.images, ...uploadedUrls.filter(Boolean)] }));
      toast.success(`${uploadedUrls.length} image(s) uploaded.`);
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploadingPic(false);
      e.target.value = '';
    }
  }

  const removeImage = (index) =>
    setForm((p) => ({ ...p, images: p.images.filter((_, idx) => idx !== index) }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (isBusy) return;
    setSaving(true);
    try {
      const cleanName = form.name.trim();
      const cleanImages = form.images.map((u) => String(u).trim()).filter(Boolean);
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
        images: cleanImages,
        image: cleanImages[0] || '',
        hidden: Boolean(form.hidden),
      };
      if (editId) {
        await updateCollegeInDb(editId, payload);
        toast.success('College updated.');
      } else {
        await addCollegeToDb(payload);
        toast.success('College added.');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(col) {
    setEditId(col.id);
    setForm({
      ...EMPTY_FORM,
      ...col,
      minScore: col.minScore ? String(col.minScore) : '',
      highlights: Array.isArray(col.highlights) && col.highlights.length ? col.highlights : [''],
      images: getImages(col),
      hidden: Boolean(col.hidden),
    });
    setViewMode('form');
  }

  async function handleToggleHide(col) {
    try {
      const nextHidden = !Boolean(col.hidden);
      await updateCollegeInDb(col.id, { hidden: nextHidden });
      toast.success(nextHidden ? 'College hidden.' : 'College visible.');
    } catch (err) {
      toast.error(err.message || 'Update failed');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteCollegeFromDb(id);
      if (editId === id) resetForm();
      toast.success('College deleted.');
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  }

  return (
    <div className="cc-card overflow-hidden p-0 rounded-4 border bg-white shadow-sm">
      <div className="px-3 px-md-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-2 cc-sec-hero">
        <div>
          <h2 className="h6 fw-bold mb-0 text-dark">
            {viewMode === 'list' ? `Colleges (${colleges.length})` : editId ? 'Update College' : 'Add College'}
          </h2>
          <small className="text-secondary">Manage institutes, multiple photos &amp; visibility</small>
        </div>
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            onClick={() => setViewMode('form')}
            className={`btn ${viewMode === 'form' ? 'btn-primary' : 'btn-outline-primary'}`}
          >
            {editId ? 'Edit' : 'Add'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
          >
            View ({colleges.length})
          </button>
        </div>
      </div>

      <div className="p-3 p-md-4">
        {viewMode === 'form' ? (
          <form onSubmit={handleSubmit} className="row g-3">
            {FORM_FIELDS.map((f) => (
              <div key={f.key} className={f.col}>
                <div className="d-flex align-items-center bg-white rounded-3 border px-3" style={{ minHeight: 42 }}>
                  <i className={`bi ${f.icon} me-2 text-primary`} />
                  {f.type === 'select' ? (
                    <select className="form-select form-select-sm border-0 p-0 shadow-none" value={form[f.key]} onChange={setField(f.key)}>
                      {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type || 'text'}
                      className="form-control form-control-sm border-0 p-0 shadow-none"
                      placeholder={f.placeholder}
                      value={form[f.key]}
                      onChange={setField(f.key)}
                      required={Boolean(f.required)}
                    />
                  )}
                </div>
              </div>
            ))}

            <div className="col-12">
              <div className="p-3 rounded-3 bg-light border">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-bold">Highlights</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, highlights: [...p.highlights, ''] }))}
                    className="btn btn-sm btn-outline-primary py-0 px-2"
                  >
                    + Add
                  </button>
                </div>
                <div className="d-flex flex-column gap-2">
                  {form.highlights.map((h, i) => (
                    <div key={i} className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm bg-white"
                        placeholder={`Highlight ${i + 1}`}
                        value={h}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            highlights: p.highlights.map((x, idx) => (idx === i ? e.target.value : x)),
                          }))
                        }
                      />
                      {form.highlights.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({ ...p, highlights: p.highlights.filter((_, idx) => idx !== i) }))
                          }
                          className="btn btn-sm btn-outline-danger"
                        >
                          <i className="bi bi-trash3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="p-3 rounded-3 bg-light border">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <span className="small fw-bold">College Photos ({form.images.length})</span>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="d-none"
                      onChange={handleFileChange}
                      disabled={isBusy}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isBusy}
                      className="btn btn-sm btn-outline-primary"
                    >
                      <i className="bi bi-images me-1" />
                      {uploadingPic ? 'Uploading...' : 'Add Photos'}
                    </button>
                  </div>
                </div>

                {form.images.length === 0 ? (
                  <small className="text-muted">First photo will be used as the cover image.</small>
                ) : (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {form.images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="position-relative">
                        <img
                          src={optimizeMediaUrl(url, 180)}
                          alt={`College ${idx + 1}`}
                          width={76}
                          height={56}
                          className="rounded-2 object-fit-cover border"
                        />
                        {idx === 0 && (
                          <span
                            className="badge bg-primary position-absolute bottom-0 start-0 m-1"
                            style={{ fontSize: '0.6rem' }}
                          >
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0 rounded-circle d-flex align-items-center justify-content-center"
                          style={{ width: 20, height: 20, transform: 'translate(25%, -25%)' }}
                          aria-label="Remove photo"
                        >
                          <i className="bi bi-x" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-12 d-flex justify-content-end gap-2">
              {editId && (
                <button type="button" onClick={resetForm} disabled={isBusy} className="btn btn-sm btn-outline-secondary px-3">
                  Cancel
                </button>
              )}
              <button type="submit" disabled={isBusy} className="btn btn-primary btn-sm px-4 fw-semibold">
                {saving ? 'Saving...' : editId ? 'Update' : 'Add College'}
              </button>
            </div>
          </form>
        ) : (
          <div className="table-responsive bg-white rounded-3 border">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Pics</th>
                  <th>College</th>
                  <th className="d-none d-md-table-cell">Location</th>
                  <th>Stream</th>
                  <th className="d-none d-sm-table-cell">Fees</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {colleges.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-4 text-muted">No colleges added yet.</td></tr>
                ) : (
                  colleges.map((col) => {
                    const isHidden = Boolean(col.hidden);
                    const pics = getImages(col);
                    return (
                      <tr key={col.id} className={isHidden ? 'opacity-50' : ''}>
                        <td className="text-nowrap">
                          {pics.length > 0 ? (
                            <div className="d-inline-flex align-items-center gap-1">
                              <img
                                src={optimizeMediaUrl(pics[0], 120)}
                                alt={col.name}
                                width={44}
                                height={32}
                                className="rounded object-fit-cover border"
                              />
                              {pics.length > 1 && <span className="badge bg-light text-dark border">+{pics.length - 1}</span>}
                            </div>
                          ) : '—'}
                        </td>
                        <td>
                          <Link href={`/colleges/${col.slug || col.id}`} className="fw-semibold text-decoration-none">
                            {col.name}
                          </Link>
                          {isHidden && <span className="badge bg-secondary ms-2">Hidden</span>}
                        </td>
                        <td className="d-none d-md-table-cell">{col.location}</td>
                        <td><span className="badge bg-primary-subtle text-primary">{col.stream}</span></td>
                        <td className="d-none d-sm-table-cell">{col.fees || '—'}</td>
                        <td className="text-end text-nowrap">
                          <button type="button" onClick={() => startEdit(col)} className="btn btn-sm btn-outline-primary me-1">Edit</button>
                          <button
                            type="button"
                            onClick={() => handleToggleHide(col)}
                            className={`btn btn-sm me-1 ${isHidden ? 'btn-success' : 'btn-outline-secondary'}`}
                          >
                            {isHidden ? 'Unhide' : 'Hide'}
                          </button>
                          <button type="button" onClick={() => handleDelete(col.id)} className="btn btn-sm btn-outline-danger">Delete</button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}