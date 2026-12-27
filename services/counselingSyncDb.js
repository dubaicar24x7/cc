import { ref, push, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';
import { syncChatAssignmentMeta } from './advisorChatDb';

export function normalizeEmail(email = '') {
  return String(email || '').trim().toLowerCase();
}

export function isCounselorAssignedToItem(item, counselorEmail = '') {
  const target = normalizeEmail(counselorEmail);
  if (!target || !item) return false;
  const assigned = normalizeEmail(item.assignedTo || item.assignedToEmail || '');
  return assigned === target;
}

function subscribeNodeList(path, cb) {
  if (!db) return () => {};
  return onValue(ref(db, path), (snap) => {
    if (!snap.exists()) {
      cb([]);
      return;
    }
    const list = Object.entries(snap.val()).map(([id, v]) => ({
      id,
      dbPath: `${path}/${id}`,
      ...(v || {}),
    }));
    cb(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  });
}

export function subscribeInquiries(cb) {
  return subscribeNodeList('inquiries', cb);
}

export function subscribeAdminNotifications(cb) {
  return subscribeNodeList('adminNotifications', cb);
}

async function writeCanonicalRequest(id, payload) {
  const cleanEmail = normalizeEmail(payload.email || payload.studentEmail);
  const record = {
    ...payload,
    id,
    email: cleanEmail,
    studentName: payload.studentName || payload.name || 'Student',
    status: payload.status || 'New Inquiry',
    admissionCompleted: Boolean(payload.admissionCompleted),
    assignedTo: normalizeEmail(payload.assignedTo || payload.assignedToEmail),
    createdAt: payload.createdAt || Date.now(),
  };

  await update(ref(db), {
    [`inquiries/${id}`]: record,
    [`leads/${id}`]: record,
  });

  return record;
}

export async function createCounselingRequest(payload) {
  if (!db) throw new Error('Database not connected');
  const inqRef = push(ref(db, 'inquiries'));
  const id = inqRef.key;
  return writeCanonicalRequest(id, payload);
}

export async function saveCounselingRequestWithId(id, payload) {
  if (!db) throw new Error('Database not connected');
  const recordId = id || push(ref(db, 'inquiries')).key;
  return writeCanonicalRequest(recordId, payload);
}

export async function assignRequestToCounselor(item, counselor) {
  if (!db) throw new Error('Database not connected');
  const id = item?.id;
  if (!id) throw new Error('Missing request ID');

  const counselorEmail = normalizeEmail(counselor?.email);
  if (!counselorEmail) throw new Error('Counselor email missing');

  const now = Date.now();
  const studentName = item.studentName || item.name || 'Student';
  const studentEmail = normalizeEmail(item.email || item.studentEmail || '');
  const docs = Array.isArray(item.documents) ? item.documents : [];

  const assignment = {
    assignedTo: counselorEmail,
    assignedToEmail: counselorEmail,
    assignedToName: counselor?.name || '',
    assignedAt: now,
    status:
      !item.status || item.status === 'New Inquiry'
        ? 'Assigned to Counselor'
        : item.status,
  };

  const multiUpdates = {};
  for (const [k, v] of Object.entries(assignment)) {
    multiUpdates[`inquiries/${id}/${k}`] = v;
    multiUpdates[`leads/${id}/${k}`] = v;
  }

  if (item.uid) {
    multiUpdates[`users/${item.uid}/activeCounselingRequest`] = {
      requestId: id,
      studentName,
      name: studentName,
      email: studentEmail,
      phone: item.phone || '',
      city: item.city || '',
      qualification: item.qualification || '',
      stream: item.stream || '',
      interestArea: item.interestArea || item.stream || '',
      examScore: item.examScore || '',
      mode: item.mode || '',
      preferredDate: item.preferredDate || '',
      enrollmentRef: item.enrollmentRef || '',
      notes: item.notes || '',
      documents: docs,
      marksheet10Url: item.marksheet10Url || '',
      marksheet12Url: item.marksheet12Url || '',
      ...assignment,
    };
  }

  await update(ref(db), multiUpdates);

  if (item.uid) {
    await syncChatAssignmentMeta(item.uid, counselorEmail, counselor?.name || '').catch(() => {});
  }
}

export async function syncCounselorResponse(
  item,
  { status, remark, collegeName, confirm = false, counselorEmail, counselorName }
) {
  if (!db) throw new Error('Database not connected');

  const id = item?.id || (item?.dbPath ? item.dbPath.split('/')[1] : '');
  const now = Date.now();
  const cleanRemark = String(remark || '').trim();
  const cleanCollege = String(collegeName || '').trim();
  const cleanCounselorEmail = normalizeEmail(counselorEmail);
  const isConfirmed = Boolean(confirm) || status === 'Admission Done';

  const patch = {
    status: isConfirmed ? 'Admission Done' : status || 'New Inquiry',
    counselorRemark: cleanRemark,
    confirmedCollege: cleanCollege,
    admissionCompleted: isConfirmed,
    respondedAt: now,
    updatedAt: now,
    respondedBy: cleanCounselorEmail,
    respondedByName: counselorName || '',
  };

  if (isConfirmed) {
    patch.confirmedBy = cleanCounselorEmail;
    patch.confirmedByName = counselorName || '';
    patch.confirmedAt = now;
  }

  const multiUpdates = {};
  if (id) {
    for (const [k, v] of Object.entries(patch)) {
      multiUpdates[`inquiries/${id}/${k}`] = v;
      multiUpdates[`leads/${id}/${k}`] = v;
    }
  } else if (item?.dbPath) {
    for (const [k, v] of Object.entries(patch)) {
      multiUpdates[`${item.dbPath}/${k}`] = v;
    }
  }

  if (item?.uid) {
    multiUpdates[`users/${item.uid}/activeCounselingRequest/status`] = patch.status;
    multiUpdates[`users/${item.uid}/activeCounselingRequest/confirmedCollege`] = cleanCollege;
    multiUpdates[`users/${item.uid}/activeCounselingRequest/counselorRemark`] = cleanRemark;
    multiUpdates[`users/${item.uid}/activeCounselingRequest/updatedAt`] = now;
  }

  if (isConfirmed) {
    const notifRef = push(ref(db, 'adminNotifications'));
    multiUpdates[`adminNotifications/${notifRef.key}`] = {
      type: 'ADMISSION_CONFIRMED',
      requestId: id || '',
      studentName: item?.studentName || item?.name || 'Student',
      studentEmail: normalizeEmail(item?.email),
      phone: item?.phone || '',
      confirmedCollege: cleanCollege || 'Confirmed',
      counselorEmail: cleanCounselorEmail,
      counselorName: counselorName || '',
      remark: cleanRemark,
      read: false,
      createdAt: now,
    };
  }

  await update(ref(db), multiUpdates);
}

export async function deleteCounselingRequest(id) {
  if (!db || !id) return;
  await Promise.all([
    remove(ref(db, `inquiries/${id}`)).catch(() => {}),
    remove(ref(db, `leads/${id}`)).catch(() => {}),
  ]);
}