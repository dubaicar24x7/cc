'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const SECTIONS = [
  { id: 'overview', label: 'Dashboard Overview', group: 'Section', icon: 'bi-grid-1x2-fill', tab: 'overview' },
  { id: 'colleges', label: 'Universities & Colleges', group: 'Section', icon: 'bi-bank2', tab: 'colleges' },
  { id: 'exams', label: 'Entrance Exams', group: 'Section', icon: 'bi-journal-check', tab: 'exams' },
  { id: 'counseling', label: 'Counseling Requests', group: 'Section', icon: 'bi-calendar2-check-fill', tab: 'counseling' },
  { id: 'leads', label: 'Contact & Enquiries', group: 'Section', icon: 'bi-chat-left-text-fill', tab: 'leads' },
  { id: 'chats', label: 'Advisor Chats', group: 'Section', icon: 'bi-whatsapp', tab: 'chats' },
  { id: 'students', label: 'Registered Students', group: 'Section', icon: 'bi-people-fill', tab: 'students' },
  { id: 'courses', label: 'Courses & Fees', group: 'Section', icon: 'bi-journal-bookmark-fill', tab: 'courses' },
  { id: 'followups', label: 'Follow-ups', group: 'Section', icon: 'bi-telephone-outbound-fill', tab: 'followups' },
  { id: 'profile', label: 'Admin Profile', group: 'Section', icon: 'bi-person-badge-fill', tab: 'profile' },
];

function matchesQuery(q, values) {
  return values.some((v) => String(v || '').toLowerCase().includes(q));
}

export default function GlobalSearchBar({
  value,
  onSearchQuery,
  onSelectTab,
  colleges = [],
  exams = [],
  leads = [],
  users = [],
}) {
  const [internalQuery, setInternalQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef(null);

  const query = value !== undefined ? value : internalQuery;

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      return SECTIONS.slice(0, 5).map((s) => ({
        ...s,
        sub: 'Quick section',
      }));
    }

    const matchedColleges = (Array.isArray(colleges) ? colleges : [])
      .filter((c) => matchesQuery(q, [c.name, c.location, c.stream, c.type]))
      .slice(0, 3)
      .map((c) => ({
        id: `col-${c.id}`,
        label: c.name,
        sub: [c.location, c.stream].filter(Boolean).join(' • ') || 'College',
        group: 'College',
        icon: 'bi-bank2',
        tab: 'colleges',
      }));

    const matchedExams = (Array.isArray(exams) ? exams : [])
      .filter((ex) => matchesQuery(q, [ex.title, ex.fullName, ex.stream, ex.status]))
      .slice(0, 3)
      .map((ex) => ({
        id: `exam-${ex.id}`,
        label: ex.title,
        sub: [ex.stream, ex.status].filter(Boolean).join(' • ') || 'Exam',
        group: 'Exam',
        icon: 'bi-journal-check',
        tab: 'exams',
      }));

    const matchedLeads = (Array.isArray(leads) ? leads : [])
      .filter((l) =>
        matchesQuery(q, [l.studentName, l.phone, l.collegeName, l.city, l.stream, l.status])
      )
      .slice(0, 3)
      .map((l) => ({
        id: `lead-${l.id}`,
        label: l.studentName || 'Student Enquiry',
        sub: [l.phone, l.collegeName || l.stream || l.city].filter(Boolean).join(' • ') || 'Lead',
        group: l.collegeName ? 'Enquiry' : 'Counseling',
        icon: l.collegeName ? 'bi-chat-left-text-fill' : 'bi-calendar2-check-fill',
        tab: l.collegeName ? 'leads' : 'counseling',
      }));

    const matchedStudents = (Array.isArray(users) ? users : [])
      .filter((u) => (u.role || 'user') !== 'admin')
      .filter((u) => matchesQuery(q, [u.name, u.email, u.phone, u.city, u.stream]))
      .slice(0, 2)
      .map((u) => ({
        id: `usr-${u.uid || u.id}`,
        label: u.name || 'Student',
        sub: [u.city, u.stream || u.email].filter(Boolean).join(' • ') || 'Student',
        group: 'Student',
        icon: 'bi-person-fill',
        tab: 'students',
      }));

    const matchedSections = SECTIONS.filter((s) => matchesQuery(q, [s.label])).map((s) => ({
      ...s,
      sub: 'Dashboard section',
    }));

    return [
      ...matchedColleges,
      ...matchedExams,
      ...matchedLeads,
      ...matchedStudents,
      ...matchedSections,
    ].slice(0, 8);
  }, [query, colleges, exams, leads, users]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const setQueryText = (next) => {
    if (value === undefined) setInternalQuery(next);
    onSearchQuery?.(next);
  };

  const selectItem = (item) => {
    if (!item) return;
    onSelectTab?.(item.tab);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      selectItem(items[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="position-relative" style={{ maxWidth: 290, width: '100%' }}>
      <div className="d-flex align-items-center bg-white cc-px-sm cc-field-box">
        <i className="bi bi-search me-2 cc-field-icon flex-shrink-0" />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setQueryText(e.target.value);
            setOpen(true);
          }}
          placeholder="Search colleges, exams, leads..."
          className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
          aria-label="Global dashboard search"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQueryText('')}
            className="btn btn-link p-0 text-muted border-0 ms-1 flex-shrink-0"
            aria-label="Clear search"
          >
            <i className="bi bi-x-circle-fill small" />
          </button>
        )}
      </div>

      {open && (
        <div
          className="position-absolute start-0 end-0 mt-1 bg-white border rounded-4 shadow-lg overflow-hidden"
          style={{ zIndex: 1080 }}
          role="listbox"
        >
          {items.length === 0 ? (
            <div className="p-3 small text-muted text-center">
              No matching college, exam, lead, or section.
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectItem(item)}
                  className={`w-100 btn border-0 border-bottom rounded-0 text-start px-3 py-2 d-flex align-items-center justify-content-between gap-2 small ${
                    isSelected ? 'bg-primary-subtle' : 'bg-white'
                  }`}
                >
                  <span className="d-flex align-items-center gap-2 min-w-0">
                    <i className={`bi ${item.icon} cc-field-icon flex-shrink-0`} />
                    <span className="text-truncate">
                      <span className="fw-semibold text-dark d-block text-truncate">
                        {item.label}
                      </span>
                      {item.sub && (
                        <span className="text-muted small d-block text-truncate">
                          {item.sub}
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="badge rounded-pill px-2 py-1 cc-badge-indigo flex-shrink-0">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}