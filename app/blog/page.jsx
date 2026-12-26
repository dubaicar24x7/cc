'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

const POSTS = [
  {
    id: 'jee-cutoff-guide',
    category: 'Admissions',
    color: '#2563eb',
    readTime: '4 min read',
    date: 'Dec 2026',
    title: 'How to Shortlist Engineering Colleges Using Cutoff Trends',
    excerpt:
      'Compare closing ranks, home-state quotas, and branch placement records before locking your counseling choices.',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)',
    content: [
      'Start by listing safe, target, and dream colleges using the last 2–3 years of closing ranks rather than a single cutoff.',
      'Check branch flexibility and lab infrastructure alongside fee structure—especially if you plan to switch specializations or pursue higher studies.',
      'Keep your 10th/12th marksheets and category certificates ready so your assigned counselor can verify eligibility quickly.',
    ],
  },
  {
    id: 'docs-checklist',
    category: 'Documents',
    color: '#0891b2',
    readTime: '3 min read',
    date: 'Dec 2026',
    title: 'Complete Document Checklist for College Counseling & Verification',
    excerpt:
      'Avoid last-minute rejection during reporting by keeping scanned marksheets, ID proofs, and scorecards synced.',
    image:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)',
    content: [
      'Ensure names, dates of birth, and spelling match across your Class 10th marksheet, Class 12th marksheet, and photo ID.',
      'Upload clear PDFs/images in your student portal so counselors can flag missing attestations early.',
      'Carry both original copies and 2–3 photocopies on physical reporting day.',
    ],
  },
  {
    id: 'counseling-call-prep',
    category: 'Counseling',
    color: '#ea580c',
    readTime: '5 min read',
    date: 'Dec 2026',
    title: '5 Questions to Ask Your Counselor Before Confirming a Seat',
    excerpt:
      'Get clarity on total fee breakdowns, hostel rules, refund timelines, and scholarship eligibility in one call.',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
    content: [
      'Ask for the complete 4-year fee breakup including caution deposits, exam fees, and annual revision clauses.',
      'Confirm seat-withdrawal and refund deadlines before paying booking amounts.',
      'Log every confirmed college name and remark in your counseling chat thread for easy reference.',
    ],
  },
  {
    id: 'campus-placements',
    category: 'Admissions',
    color: '#4f46e5',
    readTime: '4 min read',
    date: 'Dec 2026',
    title: 'Beyond Rankings: Checking Real Placement Stats Before Applying',
    excerpt:
      'Median package, recruiter diversity, and internship support matter more than headline highest-package numbers.',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #4f46e5 0%, #2563eb 100%)',
    content: [
      'Look at the median CTC and percentage of eligible students placed over the last three batches.',
      'Verify whether the reported highest package is domestic or international, and on-campus or off-campus.',
      'Speak with current students or alumni on LinkedIn about faculty support and coding/club culture.',
    ],
  },
  {
    id: 'scholarship-guide',
    category: 'Documents',
    color: '#059669',
    readTime: '3 min read',
    date: 'Dec 2026',
    title: 'How to Apply for Merit & State Scholarships During Admissions',
    excerpt:
      'Keep income certificates, domicile proofs, and fee receipts organized so you never miss renewal deadlines.',
    image:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)',
    content: [
      'Check both National Scholarship Portal (NSP) schemes and your state government tuition-fee waivers.',
      'Most colleges also offer internal merit waivers based on Class 12th board percentages or entrance rank.',
      'Track renewal criteria like minimum attendance and CGPA every semester.',
    ],
  },
  {
    id: 'choice-filling-tips',
    category: 'Counseling',
    color: '#d97706',
    readTime: '4 min read',
    date: 'Dec 2026',
    title: 'Smart Choice Filling Strategy for Round 1 to Mop-Up Rounds',
    excerpt:
      'Always order preferences from most-desired to safe—never by perceived chances of getting a seat.',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
    grad: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
    content: [
      'Counseling software always checks your top preference first—put dream options on top without fear.',
      'Avoid filling branches or cities you would genuinely refuse, so you do not waste a float/slide round.',
      'Keep backups ready before mop-up rounds close and confirm reporting dates immediately after allotment.',
    ],
  },
];

const CATEGORIES = ['All', 'Admissions', 'Documents', 'Counseling'];

export default function BlogPage() {
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');
  const [activePost, setActivePost] = useState(null);
  const [broken, setBroken] = useState({});

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POSTS.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q))
    );
  }, [cat, query]);

  return (
    <main className="bg-light min-vh-100 py-5">
      <div className="container">
        {/* Header */}
        <header className="text-center mx-auto mb-4" style={{ maxWidth: 640 }}>
          <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-2 mb-2 fw-semibold">
            <i className="bi bi-journal-richtext me-1" />
            CareerCounselor Blog
          </span>
          <h1 className="h2 fw-bold mb-2" style={{ color: '#0b2545' }}>
            Admission Guides &amp; Insights
          </h1>
          <p className="text-secondary small mb-3">
            Clear, practical advice on cutoffs, documents, scholarships, and choice filling.
          </p>

          <div className="position-relative mx-auto" style={{ maxWidth: 420 }}>
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted small" />
            <input
              type="search"
              className="form-control rounded-pill ps-5 pe-3 bg-white border"
              placeholder="Search articles..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Category Pills */}
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                cat === c ? 'btn-primary' : 'btn-white bg-white border text-dark'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        {posts.length === 0 ? (
          <div className="bg-white border rounded-4 p-5 text-center mx-auto" style={{ maxWidth: 460 }}>
            <i className="bi bi-journal-x fs-2 text-muted d-block mb-2" />
            <h2 className="h6 fw-bold mb-1">No articles found</h2>
            <p className="small text-muted mb-0">Try another keyword or category.</p>
          </div>
        ) : (
          <div className="row g-3 g-lg-4">
            {posts.map((post) => (
              <div key={post.id} className="col-md-6 col-lg-4">
                <article className="bl-card card h-100 border-0 rounded-4 overflow-hidden bg-white">
                  <div
                    className="position-relative overflow-hidden"
                    style={{ height: 185, background: post.grad }}
                  >
                    {!broken[post.id] && (
                      <img
                        src={post.image}
                        alt={post.title}
                        loading="lazy"
                        className="bl-img w-100 h-100 object-fit-cover"
                        onError={() => setBroken((p) => ({ ...p, [post.id]: true }))}
                      />
                    )}
                    <span
                      className="badge rounded-pill position-absolute top-0 start-0 m-3 fw-semibold"
                      style={{ background: post.color }}
                    >
                      {post.category}
                    </span>
                    <span className="badge rounded-pill bg-dark bg-opacity-50 position-absolute bottom-0 end-0 m-3 fw-normal">
                      {post.readTime}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column p-3 p-md-4">
                    <small className="text-muted mb-1">{post.date}</small>
                    <h2 className="h6 fw-bold mb-2" style={{ color: '#0b2545' }}>
                      {post.title}
                    </h2>
                    <p className="small text-secondary mb-3 flex-grow-1">{post.excerpt}</p>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
                      >
                        Read More
                      </button>
                      <Link href="/counseling" className="small text-decoration-none fw-semibold">
                        Ask Advisor
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reader Modal */}
      {activePost && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15, 23, 42, 0.6)', zIndex: 2070 }}
          onClick={() => setActivePost(null)}
        >
          <div
            className="bg-white rounded-4 overflow-hidden w-100"
            style={{ maxWidth: 620, maxHeight: '88vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            {!broken[activePost.id] && (
              <img
                src={activePost.image}
                alt={activePost.title}
                className="w-100 object-fit-cover"
                style={{ height: 220 }}
              />
            )}
            <div className="p-4">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <span
                    className="badge rounded-pill mb-2"
                    style={{ background: activePost.color }}
                  >
                    {activePost.category} • {activePost.readTime}
                  </span>
                  <h2 className="h5 fw-bold mb-0" style={{ color: '#0b2545' }}>
                    {activePost.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setActivePost(null)}
                />
              </div>

              <div className="d-flex flex-column gap-3 text-secondary small lh-lg">
                {activePost.content.map((para, i) => (
                  <p key={i} className="mb-0">
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-4 pt-3 border-top d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                  onClick={() => setActivePost(null)}
                >
                  Close
                </button>
                <Link
                  href="/counseling"
                  className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                  onClick={() => setActivePost(null)}
                >
                  Book Counseling
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .bl-card {
          border: 1px solid #e2e8f0 !important;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .bl-card:hover {
          transform: translateY(-4px);
          border-color: #93c5fd !important;
        }
        .bl-img {
          transition: transform 0.35s ease;
        }
        .bl-card:hover .bl-img {
          transform: scale(1.04);
        }
      `}</style>
    </main>
  );
}