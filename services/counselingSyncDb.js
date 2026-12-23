import { ref, push, set, update, onValue } from 'firebase/database';
import { db } from './firebase';
import { syncChatAssignmentMeta } from './advisorChatDb';

export function subscribeInquiries(cb) {
  if (!db) return () => {};
  return onValue(ref(db, 'inquiries'), (snap) => {
    if (!snap.exists()) {
      cb([]);
      return;
    }
    const list = Object.entries(snap.val()).map(([id, v]) => ({
      id,
      ...(v || {}),
    }));
    cb(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
  });
}

export async function createCounselingRequest(payload) {
  if (!db) throw new Error('Database not connected');
  const inqRef = push(ref(db, 'inquiries'));
  const id = inqRef.key;
  const record = {
    ...payload,
    id,
    status: payload.status || 'New Inquiry',
    admissionCompleted: false,
    createdAt: payload.createdAt || Date.now(),
  };

  await set(inqRef, record);
  await set(ref(db, `leads/${id}`), {
    ...record,
    studentName: record.studentName || record.name || 'Student',
  }).catch(() => {});

  return { id, ...record };
}

export async function assignRequestToCounselor(item, counselor) {
  if (!db) throw new Error('Database not connected');
  const id = item?.id;
  if (!id) throw new Error('Missing request ID');

  const assignment = {
    assignedTo: String(counselor.email || '').trim().toLowerCase(),
    assignedToName: counselor.name || '',
    assignedAt: Date.now(),
    status:
      item.status === 'New Inquiry'
        ? 'Assigned to Counselor'
        : item.status || 'Assigned to Counselor',
  };

  const targets = [
    update(ref(db, `inquiries/${id}`), assignment).catch(() => {}),
    update(ref(db, `leads/${id}`), assignment).catch(() => {}),
  ];

  if (item.uid) {
    targets.push(update(ref(db, `users/${item.uid}`), assignment).catch(() => {}));
  }

  await Promise.all(targets);

  if (item.uid) {
    await syncChatAssignmentMeta(item.uid, assignment.assignedTo, assignment.assignedToName);
  }
}

export async function syncCounselorResponse(
  item,
  { status, remark, collegeName, confirm = false, counselorEmail, counselorName }
) {
  if (!db) throw new Error('Database not connected');
  const id = item?.id;
  const cleanRemark = String(remark || '').trim();
  const cleanCollege = String(collegeName || '').trim();

  const patch = {
    status: confirm ? 'Admission Done' : status || 'New Inquiry',
    counselorRemark: cleanRemark,
    respondedAt: Date.now(),
    respondedBy: counselorEmail || '',
    respondedByName: counselorName || '',
  };

  if (cleanCollege) {
    patch.confirmedCollege = cleanCollege;
  }

  if (confirm) {
    patch.admissionCompleted = true;
    patch.confirmedBy = counselorEmail || '';
    patch.confirmedByName = counselorName || '';
    patch.confirmedAt = Date.now();
  }

  const writes = [];
  if (id) {
    writes.push(update(ref(db, `inquiries/${id}`), patch).catch(() => {}));
    writes.push(update(ref(db, `leads/${id}`), patch).catch(() => {}));
  }
  if (item?.dbPath && !writes.length) {
    writes.push(update(ref(db, item.dbPath), patch));
  }
  if (item?.uid) {
    writes.push(update(ref(db, `users/${item.uid}`), patch).catch(() => {}));
  }

  await Promise.all(writes);
}