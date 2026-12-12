'use client';

import { useEffect, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { ref, update } from 'firebase/database';
import { toast } from 'sonner';
import { auth, db } from '@/services/firebase';
import { uploadImage, optimizeMediaUrl } from '@/services/cloudinaryUpload';

const EMPTY_PROFILE = {
  name: '',
  mobile: '',
  about: '',
  experience: '',
  bio: '',
  photoURL: '',
};

const FIELDS = [
  { key: 'name', label: 'Name', icon: 'bi-person-fill', type: 'text', placeholder: 'Full Name *', required: true },
  { key: 'mobile', label: 'Mobile', icon: 'bi-telephone-fill', type: 'tel', placeholder: '+91 98765 43210' },
  { key: 'experience', label: 'Experience', icon: 'bi-award-fill', type: 'text', placeholder: 'e.g. 5+ Years Career Counseling' },
  { key: 'about', label: 'About', icon: 'bi-info-circle-fill', type: 'textarea', rows: 2, placeholder: 'Role, specialization or overview...' },
  { key: 'bio', label: 'Bio', icon: 'bi-card-text', type: 'textarea', rows: 3, placeholder: 'Short bio...' },
];

const mapAdminToForm = (admin) => ({
  name: admin?.name || '',
  mobile: admin?.mobile || admin?.phone || '',
  about: admin?.about || admin?.designation || '',
  experience: admin?.experience || '',
  bio: admin?.bio || '',
  photoURL: admin?.photoURL || '',
});

export default function AdminProfileSection({ admin, onUpdateAdmin, onNotify }) {
  const [editing, setEditing] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_PROFILE);

  useEffect(() => {
    if (admin) setForm(mapAdminToForm(admin));
  }, [admin]);

  const isBusy = saving || uploadingPic;
  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const initials = (form.name || admin?.name || 'AD')
    .split(' ')
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const notify = (msg, isError = false) => {
    (isError ? toast.error : toast.success)(msg);
    onNotify?.(msg);
  };

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPic(true);
    try {
      const url = await uploadImage(file);
      setForm((prev) => ({ ...prev, photoURL: url }));
      notify('Profile photo uploaded.');
    } catch (err) {
      notify(err?.message || 'Photo upload failed', true);
    } finally {
      setUploadingPic(false);
      e.target.value = '';
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (isBusy) return;
    const user = auth?.currentUser;
    if (!user) return;

    setSaving(true);
    try {
      const cleanName = form.name.trim() || 'Admin';
      const payload = {
        name: cleanName,
        mobile: form.mobile.trim(),
        phone: form.mobile.trim(),
        about: form.about.trim(),
        experience: form.experience.trim(),
        bio: form.bio.trim(),
        photoURL: form.photoURL.trim(),
        updatedAt: Date.now(),
      };

      await updateProfile(user, { displayName: cleanName, photoURL: payload.photoURL || null });
      if (db) await update(ref(db, `users/${user.uid}`), payload);

      onUpdateAdmin?.(payload);
      setEditing(false);
      notify('Profile saved.');
    } catch (err) {
      notify(err?.message || 'Could not save profile', true);
    } finally {
      setSaving(false);
    }
  }

  function renderFieldInput(f) {
    if (f.type === 'textarea') {
      return (
        <div className="bg-white cc-px-sm py-2 rounded-3 border" style={{ borderColor: '#dbe4f0' }}>
          <textarea
            rows={f.rows}
            className="form-control border-0 bg-transparent p-0 shadow-none text-reset small"
            placeholder={f.placeholder}
            value={form[f.key]}
            onChange={setField(f.key)}
          />
        </div>
      );
    }

    return (
      <div className="d-flex align-items-center bg-white cc-px-sm cc-field-box">
        <i className={`bi ${f.icon} me-2 cc-field-icon flex-shrink-0`} />
        <input
          type={f.type}
          className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
          placeholder={f.placeholder}
          value={form[f.key]}
          onChange={setField(f.key)}
          required={f.required}
        />
      </div>
    );
  }

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-2 cc-sec-hero">
        <div className="d-flex align-items-center gap-3 min-w-0">
          {form.photoURL ? (
            <img
              src={optimizeMediaUrl(form.photoURL, 160)}
              alt={form.name || 'Admin'}
              width={56}
              height={56}
              className="rounded-circle object-fit-cover flex-shrink-0 border border-2 border-white shadow-sm"
            />
          ) : (
            <span
              className="cc-avatar flex-shrink-0 border border-2 border-white shadow-sm"
              style={{ width: 56, height: 56, fontSize: '1.1rem' }}
            >
              {initials}
            </span>
          )}

          <div className="min-w-0">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="h6 fw-bold mb-0 text-dark text-truncate">{form.name || 'Admin'}</h2>
              <span className="badge rounded-pill px-2 py-1 fw-semibold cc-badge-indigo">
                Admin Profile
              </span>
            </div>
            <small className="text-secondary d-block text-truncate">{admin?.email || ''}</small>
          </div>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn btn-sm bg-white border rounded-circle d-inline-flex align-items-center justify-content-center cc-link-indigo shadow-sm flex-shrink-0"
            style={{ width: 36, height: 36 }}
            title="Edit Profile"
            aria-label="Edit Profile"
          >
            <i className="bi bi-pencil-fill small" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setForm(mapAdminToForm(admin));
              setEditing(false);
            }}
            disabled={isBusy}
            className="cc-pill-btn flex-shrink-0"
          >
            Cancel
          </button>
        )}
      </div>

      {!editing ? (
        <div className="p-3 p-md-4">
          <div className="row g-2 small">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.type === 'textarea' ? 'col-12' : 'col-sm-4'}>
                <div className="p-3 rounded-4 h-100 bg-white bg-opacity-75 border">
                  <div className="d-flex align-items-center gap-2 text-muted small fw-semibold">
                    <i className={`bi ${f.icon} cc-field-icon flex-shrink-0`} />
                    <span>{f.label}</span>
                  </div>
                  <div className="fw-semibold text-dark mt-1">{form[f.key] || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="p-3 p-md-4 row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary mb-1">
              <i className="bi bi-camera-fill me-2 cc-field-icon" />
              Profile Photo
            </label>
            <div className="d-flex align-items-center gap-2 bg-white cc-px-sm cc-field-box">
              <input
                type="file"
                accept="image/*"
                className="form-control form-control-sm border-0 bg-transparent p-0 shadow-none"
                onChange={handlePhotoUpload}
                disabled={isBusy}
              />
            </div>
          </div>

          {FIELDS.map((f) => (
            <div
              key={f.key}
              className={f.type === 'textarea' || f.key === 'experience' ? 'col-12' : 'col-sm-6'}
            >
              <label className="form-label small fw-semibold text-secondary mb-1">
                <i className={`bi ${f.icon} me-2 cc-field-icon`} />
                {f.label}
              </label>
              {renderFieldInput(f)}
            </div>
          ))}

          <div className="col-12 d-flex justify-content-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setForm(mapAdminToForm(admin));
                setEditing(false);
              }}
              disabled={isBusy}
              className="cc-pill-btn px-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="btn text-white rounded-pill px-4 fw-semibold border-0 cc-cta-btn d-inline-flex align-items-center justify-content-center"
            >
              {uploadingPic ? 'Uploading...' : saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}