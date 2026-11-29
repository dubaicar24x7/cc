const REVIEWS = [
  {
    name: 'Priya Sharma',
    course: 'B.Tech CSE • Merit Scholarship',
    quote:
      'Instead of confusing sales calls, I got a clear breakdown of fees, hostels, and scholarships so I could pick the right campus with confidence.',
  },
  {
    name: 'Rahul Verma',
    course: 'MBA / PGDM • Counseling Support',
    quote:
      'Comparing program ROI and approvals side-by-side saved me weeks of research. My admission paperwork went through smoothly.',
  },
  {
    name: 'Aditya Rajput',
    course: 'BCA / MCA • Direct Guidance',
    quote:
      'Transparent advice from start to finish—no hidden charges and genuine help matching my budget and target city.',
  },
];

export default function Testimonials() {
  return (
    <section className="section-spacing">
      <div className="container">
        <div className="text-center mb-5">
          <span className="badge badge-soft-blue rounded-pill px-3 py-2 mb-2">
            Student Experiences
          </span>
          <h2 className="fw-bold">Trusted by Students &amp; Parents</h2>
        </div>

        <div className="row g-4">
          {REVIEWS.map((item) => (
            <div key={item.name} className="col-md-4">
              <div className="glass-card p-4 rounded-4 h-100 d-flex flex-column">
                <div className="text-warning mb-2">
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                  <i className="bi bi-star-fill"></i>
                </div>
                <p className="text-secondary small fst-italic mb-4">“{item.quote}”</p>
                <div className="mt-auto pt-2 border-top">
                  <div className="fw-bold">{item.name}</div>
                  <div className="small text-muted">{item.course}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}