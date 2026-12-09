// services\examsDb.js
import { ref, push, get, set, update, remove, onValue } from 'firebase/database';
import { db } from './firebase';

const TTL = 60_000;
let cache = null;

function readCache() {
    if (cache && Date.now() - cache.t < TTL) return cache.d;
    if (typeof window === 'undefined') return null;
    try {
        const raw = JSON.parse(sessionStorage.getItem('cc_exams') || 'null');
        if (raw && Date.now() - raw.t < TTL) {
            cache = raw;
            return raw.d;
        }
    } catch { }
    return null;
}

function writeCache(d) {
    cache = { d, t: Date.now() };
    if (typeof window === 'undefined') return;
    try {
        sessionStorage.setItem('cc_exams', JSON.stringify(cache));
    } catch { }
}

export function slugifyExam(text = '') {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

const mapExams = (snap) =>
    snap?.exists()
        ? Object.entries(snap.val())
            .map(([id, v]) => ({ id, ...v }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        : [];

export function getCachedExams() {
    return readCache() || [];
}

export function subscribeExams(cb) {
    const cached = readCache();
    if (cached) cb(cached);
    if (!db) return () => { };
    return onValue(ref(db, 'exams'), (snap) => {
        const list = mapExams(snap);
        writeCache(list);
        cb(list);
    });
}

export async function getExamsFromDb() {
    const cached = readCache();
    if (cached) return cached;
    if (!db) return [];
    const list = mapExams(await get(ref(db, 'exams')));
    writeCache(list);
    return list;
}

export async function addExamToDb(exam) {
    if (!db) throw new Error('Database not connected');
    const node = push(ref(db, 'exams'));
    const slug = slugifyExam(exam.slug || exam.title || node.key) || node.key;
    const data = {
        ...exam,
        slug,
        syllabus: Array.isArray(exam.syllabus)
            ? exam.syllabus
            : String(exam.syllabus || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
        createdAt: Date.now(),
    };
    await set(node, data);
    writeCache([{ id: node.key, ...data }, ...getCachedExams()]);
    return node.key;
}

export async function updateExamInDb(id, patch) {
    if (!db) throw new Error('Database not connected');
    const clean = {
        ...patch,
        ...(patch.title || patch.slug
            ? { slug: slugifyExam(patch.slug || patch.title || id) || id }
            : {}),
        ...(patch.syllabus !== undefined && !Array.isArray(patch.syllabus)
            ? {
                syllabus: String(patch.syllabus)
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
            }
            : {}),
        updatedAt: Date.now(),
    };
    await update(ref(db, `exams/${id}`), clean);
    writeCache(
        getCachedExams().map((item) => (item.id === id ? { ...item, ...clean } : item))
    );
}

export async function deleteExamFromDb(id) {
    if (!db) throw new Error('Database not connected');
    await remove(ref(db, `exams/${id}`));
    writeCache(getCachedExams().filter((item) => item.id !== id));
}