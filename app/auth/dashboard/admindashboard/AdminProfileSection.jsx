'use client';

import { useEffect, useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { ref, update } from 'firebase/database';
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
  { key: 'name', label: 'Name', type: 'text', placeholder: 'Full Name *', required: true },
  { key: 'mobile', label: 'Mobile', type: 'tel', placeholder: '+91 98765 43210' },
  { key: 'experience', label: 'Experience', type: 'text', placeholder: 'e.g. 5+ Years Career Counseling' },
  { key: 'about', label: 'About', type: 'textarea', rows: 2, placeholder: 'Role, specialization or overview...' },
  { key: 'bio', label: 'Bio', type: 'textarea', rows: 3, placeholder: 'Short bio...' },
];

export default function AdminProfileSection({ admin, onUpdateAdmin, onNotify }) {
  const [editing, setEditing] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_PROFILE);

  useEffect(() => {
    if (!admin) return;
    setForm({
      name: admin.name || '',
      mobile: admin.mobile || admin.phone || '',
      about: admin.about || admin.designation || '',
      experience: admin.experience || '',
      bio: admin.bio || '',
      photoURL: admin.photoURL || '',
    });
  }, [admin]);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const initials = (form.name || admin?.name || 'AD')
    .split(' ')
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPic(true);
    try {
      const url = await uploadImage(file);
      setForm((prev) => ({ ...prev, photoURL: url }));
      onNotify?.('Profile photo uploaded.');
    } catch (err) {
      onNotify?.(err.message || 'Photo upload failed');
    } finally {
      setUploadingPic(false);
      e.target.value = '';
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (uploadingPic) return;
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

      await updateProfile(user, {
        displayName: cleanName,
        photoURL: payload.photoURL || null,
      });

      if (db) {
        await update(ref(db, `users/${user.uid}`), payload);
      }

      onUpdateAdmin?.(payload);
      setEditing(false);
      onNotify?.('Profile saved.');
    } catch (err) {
      onNotify?.(err.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm({
      name: admin?.name || '',
      mobile: admin?.mobile || admin?.phone || '',
      about: admin?.about || admin?.designation || '',
      experience: admin?.experience || '',
      bio: admin?.bio || '',
      photoURL: admin?.photoURL || '',
    });
    setEditing(false);
  }

  return (
    <div className="cc-card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex align-items-center gap-3 min-w-0">
          {form.photoURL ? (
            <img
              src={optimizeMediaUrl(form.photoURL, 160)}
              alt={form.name || 'Admin'}
              width={56}
              height={56}
              className="rounded-circle object-fit-cover flex-shrink-0 border border-white"
            />
          ) : (
            <span
              className="cc-avatar flex-shrink-0"
              style={{ width: 56, height: 56, fontSize: '1.1rem' }}
            >
              {initials}
            </span>
          )}

          <div className="min-w-0">
            <h2 className="h6 fw-bold mb-0 text-truncate">{form.name || 'Admin'}</h2>
            <small className="text-muted d-block text-truncate">{admin?.email || ''}</small>
          </div>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn btn-sm btn-outline-primary rounded-circle d-inline-flex align-items-center justify-content-center"
            style={{ width: 34, height: 34 }}
            title="Edit Profile"
            aria-label="Edit Profile"
          >
            <i className="bi bi-pencil-fill small"></i>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving || uploadingPic}
            className="btn btn-sm btn-light border rounded-pill px-3"
          >
            Cancel
          </button>
        )}
      </div>

      {!editing ? (
        <div className="row g-2 small">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'col-12' : 'col-sm-4'}>
              <div
                className="p-2.5 rounded-3 h-100"
                style={{ background: 'rgba(255, 255, 255, 0.65)' }}
              >
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {f.label}
                </div>
                <div className="fw-semibold text-dark mt-0.5">
                  {form[f.key] || '—'}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave} className="row g-2.5">
          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary mb-1">
              Profile Photo
            </label>
            <input
              type="file"
              accept="image/*"
              className="form-control form-control-sm"
              onChange={handlePhotoUpload}
              disabled={uploadingPic || saving}
            />
          </div>

          {FIELDS.map((f) => (
            <div
              key={f.key}
              className={
                f.type === 'textarea'
                  ? 'col-12'
                  : f.key === 'experience'
                    ? 'col-12'
                    : 'col-sm-6'
              }
            >
              <label className="form-label small fw-semibold text-secondary mb-1">
                {f.label}
              </label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={f.rows}
                  className="form-control form-control-sm"
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={setField(f.key)}
                />
              ) : (
                <input
                  type={f.type}
                  className="form-control form-control-sm"
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={setField(f.key)}
                  required={f.required}
                />
              )}
            </div>
          ))}

          <div className="col-12 d-flex justify-content-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving || uploadingPic}
              className="btn btn-link btn-sm text-secondary text-decoration-none px-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingPic}
              className="btn btn-primary btn-sm px-4 rounded-pill fw-semibold"
            >
              {uploadingPic ? 'Uploading...' : saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}