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
  city: '',
  stream: '',
  targetCourse: '',
  about: '',
  bio: '',
  photoURL: '',
};

const FIELDS = [
  {
    key: 'name',
    label: 'Name',
    icon: 'bi-person-fill',
    type: 'text',
    placeholder: 'Full Name *',
    tone: 'indigo',
    required: true,
  },
  {
    key: 'mobile',
    label: 'Mobile',
    icon: 'bi-telephone-fill',
    type: 'tel',
    placeholder: '+91 98765 43210',
    tone: 'cyan',
  },
  {
    key: 'city',
    label: 'City',
    icon: 'bi-geo-alt-fill',
    type: 'text',
    placeholder: 'e.g. Lucknow / Varanasi',
    tone: 'orange',
  },
  {
    key: 'stream',
    label: 'Stream',
    icon: 'bi-journal-bookmark-fill',
    type: 'text',
    placeholder: 'e.g. PCM / PCB / Commerce / Arts',
    tone: 'rose',
  },
  {
    key: 'targetCourse',
    label: 'Target Course',
    icon: 'bi-mortarboard-fill',
    type: 'text',
    placeholder: 'e.g. B.Tech / MBBS / BBA / BCA',
    tone: 'amber',
  },
  {
    key: 'about',
    label: 'About',
    icon: 'bi-info-circle-fill',
    type: 'textarea',
    rows: 2,
    placeholder: 'Class, board, interests or goals...',
    tone: 'indigo',
  },
  {
    key: 'bio',
    label: 'Bio',
    icon: 'bi-card-text',
    type: 'textarea',
    rows: 3,
    placeholder: 'Short bio...',
    tone: 'cyan',
  },
];

const mapStudentToForm = (student) => ({
  name: student?.name || '',
  mobile: student?.mobile || student?.phone || '',
  city: student?.city || '',
  stream: student?.stream || '',
  targetCourse: student?.targetCourse || '',
  about: student?.about || '',
  bio: student?.bio || '',
  photoURL: student?.photoURL || '',
});

const getInitials = (name) =>
  String(name || 'ST')
    .trim()
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'ST';

export default function StudentProfileSection({ student, onUpdateStudent, onNotify }) {
  const [editing, setEditing] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_PROFILE);

  useEffect(() => {
    if (student) setForm(mapStudentToForm(student));
  }, [student]);

  const isBusy = saving || uploadingPic;
  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const notify = (msg, isError = false) => {
    (isError ? toast.error : toast.success)(msg);
    onNotify?.(msg);
  };

  const handleCancel = () => {
    setForm(mapStudentToForm(student));
    setEditing(false);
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
    if (!user) {
      notify('Please log in to update your profile.', true);
      return;
    }

    setSaving(true);
    try {
      const cleanName = form.name.trim() || 'Student';
      const payload = {
        name: cleanName,
        mobile: form.mobile.trim(),
        phone: form.mobile.trim(),
        city: form.city.trim(),
        stream: form.stream.trim(),
        targetCourse: form.targetCourse.trim(),
        about: form.about.trim(),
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

      onUpdateStudent?.(payload);
      setEditing(false);
      notify('Profile saved.');
    } catch (err) {
      notify(err?.message || 'Could not save profile', true);
    } finally {
      setSaving(false);
    }
  }

  function renderFieldInput(f) {
    const toneClass = `sp-tone-${f.tone || 'indigo'}`;
    if (f.type === 'textarea') {
      return (
        <div className={`sp-input-wrap w-100 rounded-3 p-2.5 ${toneClass}`}>
          <textarea
            rows={f.rows}
            className="form-control border-0 bg-transparent p-0 shadow-none text-dark small w-100"
            placeholder={f.placeholder}
            value={form[f.key]}
            onChange={setField(f.key)}
          />
        </div>
      );
    }

    return (
      <div
        className={`sp-input-wrap w-100 d-flex align-items-center rounded-3 px-3 ${toneClass}`}
        style={{ height: 42 }}
      >
        <i className={`bi ${f.icon} me-2 sp-accent-icon flex-shrink-0`} />
        <input
          type={f.type}
          className="form-control border-0 bg-transparent p-0 shadow-none text-dark small w-100"
          placeholder={f.placeholder}
          value={form[f.key]}
          onChange={setField(f.key)}
          required={f.required}
        />
      </div>
    );
  }

  const displayName = form.name || student?.name || 'Student';

  return (
    <section className="sp-shell w-100 flex-grow-1 rounded-4 overflow-hidden">
      <div className="sp-hero w-100 p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3 text-white">
        <div className="d-flex align-items-center gap-3 min-w-0">
          {form.photoURL ? (
            <img
              src={optimizeMediaUrl(form.photoURL, 160)}
              alt={displayName}
              width={60}
              height={60}
              className="rounded-circle object-fit-cover flex-shrink-0 border border-2 border-white shadow"
            />
          ) : (
            <span
              className="sp-avatar flex-shrink-0 rounded-circle border border-2 border-white shadow d-inline-flex align-items-center justify-content-center fw-bold text-white"
              style={{ width: 60, height: 60, fontSize: '1.15rem' }}
            >
              {getInitials(displayName)}
            </span>
          )}

          <div className="min-w-0">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="h5 fw-bold mb-0 text-truncate">{displayName}</h2>
              <span className="badge rounded-pill sp-hero-badge px-3 py-1 fw-semibold">
                Student Profile
              </span>
            </div>
            <small className="sp-hero-sub d-block text-truncate">
              {student?.email || ''}
            </small>
          </div>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn sp-edit-btn rounded-pill px-3 py-1.5 small fw-semibold d-inline-flex align-items-center gap-2 flex-shrink-0"
            title="Edit Profile"
            aria-label="Edit Profile"
          >
            <i className="bi bi-pencil-fill small" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCancel}
            disabled={isBusy}
            className="btn btn-light rounded-pill px-3 py-1.5 small fw-semibold flex-shrink-0"
          >
            Cancel
          </button>
        )}
      </div>

      {!editing ? (
        <div className="w-100 p-3 p-md-4">
          <div className="row g-3 m-0 small">
            {FIELDS.map((f) => {
              const toneClass = `sp-tone-${f.tone || 'indigo'}`;
              return (
                <div
                  key={f.key}
                  className={`${
                    f.type === 'textarea' ? 'col-12' : 'col-12 col-sm-6 col-md-4'
                  } min-w-0`}
                >
                  <div className={`sp-stat-card p-3 rounded-4 h-100 w-100 ${toneClass}`}>
                    <div className="d-flex align-items-center gap-2 small fw-bold sp-stat-label">
                      <span className="sp-dot" aria-hidden="true" />
                      <i className={`bi ${f.icon} sp-accent-icon flex-shrink-0`} />
                      <span>{f.label}</span>
                    </div>
                    <div className="fw-semibold text-dark mt-1.5 text-break">
                      {form[f.key] || '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="w-100 p-3 p-md-4 row g-3 m-0">
          <div className="col-12 min-w-0">
            <label className="form-label small fw-bold text-dark mb-1 d-inline-flex align-items-center gap-2">
              <span className="sp-dot sp-tone-rose" aria-hidden="true" />
              <i className="bi bi-camera-fill text-danger" />
              <span>Profile Photo</span>
            </label>
            <div
              className="sp-input-wrap sp-tone-rose w-100 d-flex align-items-center rounded-3 px-3"
              style={{ height: 42 }}
            >
              <input
                type="file"
                accept="image/*"
                className="form-control form-control-sm border-0 bg-transparent p-0 shadow-none w-100"
                onChange={handlePhotoUpload}
                disabled={isBusy}
              />
            </div>
          </div>

          {FIELDS.map((f) => {
            const toneClass = `sp-tone-${f.tone || 'indigo'}`;
            return (
              <div
                key={f.key}
                className={`${f.type === 'textarea' ? 'col-12' : 'col-12 col-sm-6'} min-w-0`}
              >
                <label
                  className={`form-label small fw-bold text-dark mb-1 d-inline-flex align-items-center gap-2 ${toneClass}`}
                >
                  <span className="sp-dot" aria-hidden="true" />
                  <i className={`bi ${f.icon} sp-accent-icon`} />
                  <span>
                    {f.label} {f.required && <span className="text-danger">*</span>}
                  </span>
                </label>
                {renderFieldInput(f)}
              </div>
            );
          })}

          <div className="col-12 d-flex flex-column flex-sm-row justify-content-end gap-2 pt-3 mt-1 border-top">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isBusy}
              className="btn btn-light border rounded-pill px-4 py-2 fw-semibold w-100 w-sm-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="btn sp-save-btn text-white rounded-pill px-4 py-2 fw-bold border-0 shadow-sm d-inline-flex align-items-center justify-content-center w-100 w-sm-auto"
            >
              {uploadingPic ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Uploading...
                </>
              ) : saving ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle me-2" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      )}

      <style>{`
        .sp-shell {
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          background:
            radial-gradient(circle at 100% 0%, rgba(236, 72, 153, 0.08), transparent 34%),
            radial-gradient(circle at 0% 100%, rgba(6, 182, 212, 0.09), transparent 36%),
            #ffffff;
          border: 1px solid #e2e8f0;
          box-shadow: 0 16px 36px -16px rgba(37, 99, 235, 0.22);
        }

        .sp-shell *,
        .sp-shell *::before,
        .sp-shell *::after {
          box-sizing: border-box;
        }

        .sp-hero {
          background: linear-gradient(
            115deg,
            rgba(29, 78, 216, 0.94) 0%,
            rgba(79, 70, 229, 0.92) 52%,
            rgba(8, 145, 178, 0.92) 100%
          );
        }

        .sp-avatar {
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(6px);
        }

        .sp-hero-badge {
          background: rgba(255, 255, 255, 0.2);
          color: #ffffff;
          font-weight: 600;
        }

        .sp-hero-sub {
          color: rgba(255, 255, 255, 0.88);
        }

        .sp-edit-btn {
          background: #ffffff;
          color: #1d4ed8;
          border: none;
          box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.35);
          transition: transform 0.18s ease, background-color 0.18s ease;
        }

        .sp-edit-btn:hover {
          background: #fef3c7;
          color: #92400e;
          transform: translateY(-1px);
        }

        .sp-tone-indigo {
          --sp-accent: #4f46e5;
          --sp-ring: rgba(79, 70, 229, 0.16);
          --sp-bg: #f8faff;
        }
        .sp-tone-cyan {
          --sp-accent: #0891b2;
          --sp-ring: rgba(8, 145, 178, 0.16);
          --sp-bg: #f4fbfd;
        }
        .sp-tone-orange {
          --sp-accent: #ea580c;
          --sp-ring: rgba(234, 88, 12, 0.16);
          --sp-bg: #fff8f4;
        }
        .sp-tone-rose {
          --sp-accent: #e11d48;
          --sp-ring: rgba(225, 29, 72, 0.16);
          --sp-bg: #fff5f7;
        }
        .sp-tone-amber {
          --sp-accent: #d97706;
          --sp-ring: rgba(217, 119, 6, 0.18);
          --sp-bg: #fffbeb;
        }

        .sp-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--sp-accent);
          flex-shrink: 0;
        }

        .sp-accent-icon {
          color: var(--sp-accent);
        }

        .sp-stat-card {
          background: var(--sp-bg);
          border: 1.5px solid #e2e8f0;
          border-left: 4px solid var(--sp-accent);
          transition: transform 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }

        .sp-stat-card:hover {
          background: #ffffff;
          transform: translateY(-2px);
          box-shadow: 0 10px 22px -12px var(--sp-ring);
        }

        .sp-stat-label {
          color: #334155;
        }

        .sp-input-wrap {
          background: var(--sp-bg);
          border: 1.5px solid #e2e8f0;
          border-left: 3.5px solid var(--sp-accent);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }

        .sp-input-wrap:hover {
          background: #ffffff;
          border-color: #cbd5e1;
          border-left-color: var(--sp-accent);
        }

        .sp-input-wrap:focus-within {
          background: #ffffff;
          border-color: var(--sp-accent);
          border-left-color: var(--sp-accent);
          box-shadow: 0 0 0 4px var(--sp-ring);
        }

        .sp-save-btn {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #ec4899 100%);
          background-size: 160% 160%;
          transition: transform 0.18s ease, background-position 0.3s ease;
        }

        .sp-save-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          background-position: 100% 0;
        }
      `}</style>
    </section>
  );
}