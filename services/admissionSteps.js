export const ADMISSION_BASE_STEPS = [
  { key: 'counseling', title: 'Profile & Counseling' },
  { key: 'documents', title: 'Document Verification' },
  { key: 'allotment', title: 'College & Seat Allotment' },
  { key: 'final', title: 'Fee & Final Admission' },
];

export function formatShortDate(input = Date.now()) {
  if (!input) return '';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function normalizeAdmissionSteps(rawSteps = []) {
  return ADMISSION_BASE_STEPS.map((base, idx) => {
    const existing = Array.isArray(rawSteps)
      ? rawSteps.find((s) => s?.key === base.key) || rawSteps[idx]
      : null;

    return {
      key: base.key,
      title: existing?.title || base.title,
      status: existing?.status || 'pending',
      date: existing?.date || '',
    };
  });
}

export function getAdmissionSummary(rawSteps = []) {
  const steps = normalizeAdmissionSteps(rawSteps);
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const total = steps.length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const isFinalized = total > 0 && doneCount === total;

  return { steps, doneCount, total, percent, isFinalized };
}