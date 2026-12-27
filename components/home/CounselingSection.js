'use client';

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { createCounselingRequest } from '@/services/counselingSyncDb';
import { uploadMediaFile } from '@/services/cloudinaryUpload';
import heroImage1 from '../../assets/hero-image1.avif';
import './CounselingSection.css';

const STREAM_OPTIONS = [
  'B.Tech / Engineering',
  'MBBS / Medical & Allied',
  'MBA / PGDM / Management',
  'BA LLB / Integrated Law',
  'B.Com / BBA / UG Programs',
];

const MENTORING_SERVICES = [
  {
    tone: 'green',
    icon: 'bi-cpu-fill',
    title: 'Stream & Career Selection',
    desc: 'Choose the optimal career path after Class 10th and 12th aligned with your natural strengths, academic aptitude, and future industry demand.',
    areas: ['Stream Selection (Class 10/12)', 'Aptitude & Interest Review', 'Career Roadmap Planning'],
  },
  {
    tone: 'blue',
    icon: 'bi-building',
    title: 'College Selection & Real ROI',
    desc: 'Transparent breakdown of official university fees, audited campus placement statistics, UGC approvals, and living expenses.',
    areas: ['Actual Placement Packages', 'Regular vs Online Degrees', 'Budget & Location Filtering'],
  },
  {
    tone: 'orange',
    icon: 'bi-person-badge-fill',
    title: 'Direct Admission Assistance',
    desc: 'Complete counselor support across central counseling rounds, institutional merit quotas, and direct admission applications.',
    areas: ['Application Form Support', 'Seat Allotment Guidance', 'Direct Merit Quotas'],
  },
  {
    tone: 'green',
    icon: 'bi-cash-stack',
    title: 'Scholarship & Fee Concession',
    desc: 'Institutional fee waivers and government scholarship assistance based on board marks, sports, defense background, and rank.',
    areas: ['Up to 100% Merit Scholarships', 'Category & Defense Quotas', 'Zero-Collateral Bank Loans'],
  },
  {
    tone: 'blue',
    icon: 'bi-file-earmark-text-fill',
    title: 'Document & Paperwork Support',
    desc: 'Step-by-step verification of seat allotment orders, domicile certificates, migration documents, and final admission letters.',
    areas: ['Eligibility Verification', 'Certificate Checklist', 'Seat Booking Confirmation'],
  },
  {
    tone: 'orange',
    icon: 'bi-book-half',
    title: 'Entrance Exam Guidance',
    desc: 'Expert guidance on JEE Main, NEET, CUET, CAT, and MAT expected cutoffs, counseling timelines, and choice filling strategies.',
    areas: ['Cutoff Trends & Analysis', 'Choice Filling Strategy', 'Alternative Backup Colleges'],
  },
];

const PREFILL_STORAGE_KEY = 'cc_counseling_prefill_v1';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  qualification: '',
  examScore: '',
  course: 'B.Tech / Engineering',
  message: '',
};

function readSavedPrefill() {
  if (typeof window === 'undefined') return { fullName: '', email: '', phone: '', city: '' };
  try {
    const raw = window.localStorage.getItem(PREFILL_STORAGE_KEY);
    if (!raw) return { fullName: '', email: '', phone: '', city: '' };
    const parsed = JSON.parse(raw);
    return {
      fullName: String(parsed.fullName || '').trim(),
      email: String(parsed.email || '').trim(),
      phone: String(parsed.phone || '').trim(),
      city: String(parsed.city || '').trim(),
    };
  } catch {
    return { fullName: '', email: '', phone: '', city: '' };
  }
}

function savePrefill(data) {
  if (typeof window === 'undefined') return;
  try {
    const clean = {
      fullName: String(data.fullName || '').trim(),
      email: String(data.email || '').trim(),
      phone: String(data.phone || '').trim(),
      city: String(data.city || '').trim(),
    };
    if (clean.fullName || clean.email || clean.phone || clean.city) {
      window.localStorage.setItem(PREFILL_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {}
}

export default function CounselingSection({ heroImage = heroImage1 }) {
  const sectionRef = useRef(null);
  const nameRef = useRef(null);
  const touchedRef = useRef({ fullName: false, email: false, phone: false, city: false });

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [docFiles, setDocFiles] = useState([]);
  const [savedInfo, setSavedInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const heroSrc = typeof heroImage === 'string' ? heroImage : heroImage?.src || '';

  function handleScrollToForm(e) {
    e.preventDefault();
    const formEl = document.getElementById('counseling-form-desk');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 350);
  }

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;
    const targets = Array.from(root.querySelectorAll('[data-anim]'));
    if (!targets.length || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;

    const applyCandidate = (candidate) => {
      if (!active || !candidate) return;
      const clean = {
        fullName: candidate.fullName || '',
        email: candidate.email || '',
        phone: candidate.phone || '',
        city: candidate.city || '',
      };
      if (clean.fullName || clean.email || clean.phone || clean.city) setSavedInfo(clean);
      setFormData((prev) => ({
        ...prev,
        fullName: !touchedRef.current.fullName && clean.fullName ? clean.fullName : prev.fullName,
        email: !touchedRef.current.email && clean.email ? clean.email : prev.email,
        phone: !touchedRef.current.phone && clean.phone ? clean.phone : prev.phone,
        city: !touchedRef.current.city && clean.city ? clean.city : prev.city,
      }));
    };

    applyCandidate(readSavedPrefill());

    let unsubscribe = () => {};
    if (auth) {
      unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!active) return;
        const latestSaved = readSavedPrefill();
        const merged = {
          fullName: user?.displayName || latestSaved.fullName || '',
          email: user?.email || latestSaved.email || '',
          phone: user?.phoneNumber || latestSaved.phone || '',
          city: latestSaved.city || '',
        };
        if (user && db) {
          try {
            const snap = await get(ref(db, `users/${user.uid}`));
            if (snap.exists() && active) {
              const profile = snap.val() || {};
              merged.fullName = profile.fullName || profile.name || profile.displayName || merged.fullName;
              merged.email = profile.email || merged.email;
              merged.phone = profile.phone || profile.phoneNumber || profile.mobile || merged.phone;
              merged.city = profile.city || merged.city;
            }
          } catch {}
        }
        applyCandidate(merged);
      });
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name in touchedRef.current) touchedRef.current[name] = true;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name in touchedRef.current) savePrefill(next);
      return next;
    });
  }

  function handleApplySavedInfo() {
    if (!savedInfo) return;
    touchedRef.current = { fullName: false, email: false, phone: false, city: false };
    setFormData((prev) => ({
      ...prev,
      fullName: savedInfo.fullName || prev.fullName,
      email: savedInfo.email || prev.email,
      phone: savedInfo.phone || prev.phone,
      city: savedInfo.city || prev.city,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatus(null);

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedCity = formData.city.trim();
    const currentUser = auth?.currentUser || null;

    const identity = { fullName: trimmedName, email: trimmedEmail, phone: trimmedPhone, city: trimmedCity };
    savePrefill(identity);
    setSavedInfo(identity);

    try {
      const folder = `counseling-docs/${currentUser?.uid || 'guest'}`;
      const documents = [];
      for (const file of docFiles) {
        const up = await uploadMediaFile(file, { folder });
        const url = up?.url || up?.secure_url || '';
        if (url) documents.push({ title: file.name, url, fileName: file.name, uploadedAt: Date.now() });
      }

      await createCounselingRequest({
        uid: currentUser?.uid || null,
        name: trimmedName,
        studentName: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail,
        city: trimmedCity,
        qualification: formData.qualification.trim(),
        examScore: formData.examScore.trim(),
        stream: formData.course,
        interestArea: formData.course,
        notes: formData.message.trim(),
        documents,
        requestType: 'Counseling Booking',
        source: 'Counseling Page & Section',
      });

      setStatus({
        type: 'success',
        text: `Thank you, ${trimmedName}! Your counseling request for ${formData.course} has been submitted.`,
      });
      setFormData((prev) => ({ ...INITIAL_FORM, ...identity, course: prev.course }));
      setDocFiles([]);
    } catch {
      setStatus({
        type: 'warning',
        text: 'Request could not be sent right now. Please try again or contact our counseling desk.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section ref={sectionRef} id="counseling-desk" className="git-section">
      <div
        className="git-header-banner py-5 mb-5"
        style={{ '--git-hero-bg': heroSrc ? `url("${heroSrc}")` : 'none' }}
      >
        <div className="git-header-bg-layer" aria-hidden="true" />
        <div className="git-header-tint" aria-hidden="true" />

        <div className="container text-center position-relative" style={{ zIndex: 2 }}>
          <span className="git-header-badge mb-3" data-anim="heading-down">
            ADMISSIONS &amp; COUNSELING DESK 2026
          </span>
          <h1 className="display-6 fw-bold git-heading mb-2" data-anim="heading-down" data-delay="1">
            Personalized College &amp; Career Mentorship
          </h1>
          <p className="git-subtitle" data-anim="subtitle-up" data-delay="2">
            Personalized merit guidance, verified campus recruitment data, and direct
            scholarship evaluation for premier accredited universities across India.
          </p>
          <div className="mt-3" data-anim="subtitle-up" data-delay="3">
            <a href="#counseling-form-desk" onClick={handleScrollToForm} className="btn git-hero-cta">
              Get Free Counseling
            </a>
          </div>
        </div>
      </div>

      <div className="container pb-5">
        <div className="row g-4 align-items-start">
          <div className="col-lg-7">
            <div className="mb-3" data-anim="fade-right">
              <h3 className="h5 fw-bold mb-1 git-left-heading">Our Specialized Mentoring Services</h3>
              <p className="small text-secondary mb-0">
                Complete admission guidance across streams, scholarships, exams, and documentation
              </p>
            </div>

            <div className="row g-3">
              {MENTORING_SERVICES.map((srv, index) => (
                <div key={srv.title} className="col-sm-6">
                  <div
                    className={`git-portal-card git-portal-card--${srv.tone} h-100`}
                    data-anim="fade-up"
                    data-delay={String((index % 4) + 1)}
                  >
                    <div className="git-portal-card-header d-flex align-items-center gap-2">
                      <span className="git-portal-icon">
                        <i className={`bi ${srv.icon}`} />
                      </span>
                      <h4 className="h6 fw-bold mb-0 text-white">{srv.title}</h4>
                    </div>
                    <div className="git-portal-card-body">
                      <p className="small git-portal-desc mb-3">{srv.desc}</p>
                      <div className="git-portal-subbox mt-auto">
                        <div className="git-portal-sublabel mb-1">Key Areas Included</div>
                        <ul className="git-portal-list mb-0">
                          {srv.areas.map((area) => (
                            <li key={area}>{area}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-5" data-anim="fade-left">
            <div id="counseling-form-desk" className="git-card">
              <div className="git-info-panel">
                <div className="git-info-content">
                  <h3 className="h5 fw-bold mb-1 text-white">Counseling Information</h3>
                  <p className="small git-info-copy mb-0">
                    Book a free 1-on-1 session to check course eligibility, real fees, cutoffs, and scholarships.
                  </p>
                </div>
              </div>

              <div className="git-form-panel">
                {savedInfo && (savedInfo.fullName || savedInfo.email || savedInfo.phone) && (
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                    <span className="small text-secondary">
                      Saved detail: <strong>{savedInfo.email || savedInfo.fullName || savedInfo.phone}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleApplySavedInfo}
                      className="btn btn-sm py-1 px-2 rounded-pill fw-semibold"
                      style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.75rem' }}
                    >
                      Auto-fill Saved Info
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {status && (
                    <div className={`alert alert-${status.type} small py-2 px-3 mb-3`} role="alert">
                      {status.text}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csFullName" className="git-field-label">Your Name *</label>
                        <input ref={nameRef} id="csFullName" name="fullName" type="text" autoComplete="name" className="git-underline-control" placeholder="Aarav Verma" value={formData.fullName} onChange={handleChange} required />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csEmail" className="git-field-label">Your Email *</label>
                        <input id="csEmail" name="email" type="email" autoComplete="email" className="git-underline-control" placeholder="student@example.com" value={formData.email} onChange={handleChange} required />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csPhone" className="git-field-label">Phone / WhatsApp *</label>
                        <input id="csPhone" name="phone" type="tel" autoComplete="tel" className="git-underline-control" placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} required />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csCity" className="git-field-label">Current City</label>
                        <input id="csCity" name="city" type="text" className="git-underline-control" placeholder="Noida / Lucknow" value={formData.city} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csQual" className="git-field-label">Qualification</label>
                        <input id="csQual" name="qualification" type="text" className="git-underline-control" placeholder="12th Passed / Graduate" value={formData.qualification} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csScore" className="git-field-label">Marks % / Rank</label>
                        <input id="csScore" name="examScore" type="text" className="git-underline-control" placeholder="85% / JEE 90%ile" value={formData.examScore} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="git-field-group">
                        <label htmlFor="csCourse" className="git-field-label">Target Stream / Course</label>
                        <select id="csCourse" name="course" className="git-underline-control" value={formData.course} onChange={handleChange}>
                          {STREAM_OPTIONS.map((stream) => (
                            <option key={stream} value={stream}>{stream}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="git-field-group">
                        <label htmlFor="csDocs" className="git-field-label">Upload Documents (Optional)</label>
                        <input id="csDocs" type="file" multiple accept=".pdf,image/*" className="form-control form-control-sm" onChange={(e) => setDocFiles(Array.from(e.target.files || []))} />
                        {docFiles.length > 0 && (
                          <small className="text-success d-block mt-1">{docFiles.map((f) => f.name).join(', ')}</small>
                        )}
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="git-field-group">
                        <label htmlFor="csMessage" className="git-field-label git-field-label--active">Message</label>
                        <textarea id="csMessage" name="message" rows="2" className="git-underline-control" placeholder="Write your exam score, budget, or college questions..." value={formData.message} onChange={handleChange} />
                      </div>
                    </div>

                    <div className="col-12 pt-2">
                      <button type="submit" disabled={submitting} className="btn git-submit-btn w-100">
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <span>Send Message</span>
                            <i className="bi bi-send-fill git-send-arrow" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="git-contact-subcard mt-4">
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <a href="tel:+917500100206" className="git-info-item git-info-item--light git-info-nowrap">
                      <span className="git-circle-icon"><i className="bi bi-telephone-fill" /></span>
                      <span>+91 75001 00206</span>
                    </a>
                    <a href="mailto:info@careercounselor.co.in" className="git-info-item git-info-item--light git-info-nowrap">
                      <span className="git-circle-icon"><i className="bi bi-envelope-fill" /></span>
                      <span>info@careercounselor.co.in</span>
                    </a>
                  </div>
                  <div className="git-info-item git-info-item--light git-info-nowrap mb-3">
                    <span className="git-circle-icon"><i className="bi bi-geo-alt-fill" /></span>
                    <span>India Admissions Desk • Mon–Sat (9:30 AM–7:00 PM)</span>
                  </div>
                  <div className="pt-2 border-top d-flex align-items-center justify-content-between gap-2">
                    <div>
                      <div className="git-social-label git-social-label--light mb-1">Connect With Us</div>
                      <div className="d-flex align-items-center gap-2">
                        <a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="git-social-circle"><i className="bi bi-facebook" /></a>
                        <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="git-social-circle"><i className="bi bi-instagram" /></a>
                        <a href="https://wa.me/917500100206" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="git-social-circle"><i className="bi bi-whatsapp" /></a>
                      </div>
                    </div>
                    <div className="small git-info-footer git-info-footer--light text-end">
                      <i className="bi bi-shield-check me-1" />100% Free &amp; Confidential
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}