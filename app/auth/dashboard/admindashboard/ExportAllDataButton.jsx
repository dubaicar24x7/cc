'use client';

import { useState } from 'react';
import { get, ref } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';

const DEFAULT_NODES = ['colleges', 'exams', 'inquiries', 'leads', 'users'];

function escapeCsv(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function flattenRecord(obj, prefix = '', out = {}) {
  if (obj === null || obj === undefined) {
    if (prefix) out[prefix] = '';
    return out;
  }

  if (typeof obj !== 'object') {
    out[prefix || 'value'] = obj;
    return out;
  }

  if (Array.isArray(obj)) {
    out[prefix || 'items'] = obj.map((v) => (typeof v === 'object' ? JSON.stringify(v) : v)).join(' | ');
    return out;
  }

  const keys = Object.keys(obj);
  if (!keys.length && prefix) {
    out[prefix] = '';
    return out;
  }

  for (const key of keys) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    flattenRecord(obj[key], nextKey, out);
  }
  return out;
}

function buildAllDataCsv(snapshotData) {
  const rows = [];
  const headers = new Set(['node', 'id']);

  for (const [node, records] of Object.entries(snapshotData)) {
    if (!records || typeof records !== 'object') continue;
    for (const [id, record] of Object.entries(records)) {
      const flat = flattenRecord(record);
      const row = { node, id, ...flat };
      Object.keys(row).forEach((k) => headers.add(k));
      rows.push(row);
    }
  }

  const cols = Array.from(headers);
  const lines = [cols.map(escapeCsv).join(',')];

  for (const row of rows) {
    lines.push(cols.map((col) => escapeCsv(row[col])).join(','));
  }

  return lines.join('\n');
}

export default function ExportAllCsvButton({
  nodes = DEFAULT_NODES,
  label = 'Export All CSV',
  className = '',
}) {
  const [exporting, setExporting] = useState(false);

  async function handleExportCsv() {
    if (!db || exporting) return;
    setExporting(true);

    try {
      const snapshotData = {};
      await Promise.all(
        nodes.map(async (node) => {
          const snap = await get(ref(db, node));
          snapshotData[node] = snap.exists() ? snap.val() : {};
        })
      );

      const csv = buildAllDataCsv(snapshotData);
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 10);

      const link = document.createElement('a');
      link.href = url;
      link.download = `careercounselor-all-data-${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      toast.success('Pura data CSV mein export ho gaya.');
    } catch (err) {
      toast.error(err?.message || 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleExportCsv}
      disabled={exporting}
      className={`btn btn-sm fw-bold rounded-pill px-3 py-2 ${className}`}
      style={{
        backgroundColor: '#0b2545',
        color: '#ffffff',
        border: '1px solid #0b2545',
      }}
    >
      <i className={`bi ${exporting ? 'bi-arrow-repeat' : 'bi-filetype-csv'} me-1.5`} />
      {exporting ? 'Exporting CSV...' : label}
    </button>
  );
}