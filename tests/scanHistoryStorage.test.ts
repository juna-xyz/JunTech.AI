import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import {
  loadHistoryEnabled,
  loadScanHistory,
  saveHistoryEnabled,
  saveScanHistoryEntry,
} from '../src/services/analyzer/scanHistoryStorage.ts';

const preferenceKey = 'juntech_history_enabled';
const historyKey = 'juntech_scan_history';
const scan = {
  inputText: 'Kelompok belajar bertemu di perpustakaan pukul empat.',
  mode: 'text',
  riskLevel: 'LOW',
  indicatorCount: 0,
  urlCount: 0,
  analyzedAt: '2026-10-21T09:00:00.000Z',
} as const;

function mockStorage(t: TestContext, storage: Pick<Storage, 'getItem' | 'setItem'>) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
}

test('legacy entries survive missing, unknown, and disabled history preferences', (t) => {
  const oldEntry = {
    ...scan,
    id: 'previous-scan',
    inputText: 'Diskusi tugas kelompok dipindah ke ruang kelas.',
    preview: 'Diskusi tugas kelompok dipindah ke ruang kelas.',
    createdAt: 1792573200000,
  };
  const oldHistory = JSON.stringify([oldEntry]);
  const values = new Map([[historyKey, oldHistory]]);
  mockStorage(t, {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
  });

  assert.equal(loadHistoryEnabled(), false);
  assert.deepEqual(loadScanHistory(), [oldEntry]);
  assert.deepEqual(saveScanHistoryEntry(scan), [oldEntry]);
  assert.equal(values.has(preferenceKey), false);
  assert.equal(values.get(historyKey), oldHistory);

  values.set(preferenceKey, 'unknown');
  assert.equal(loadHistoryEnabled(), false);
  assert.deepEqual(saveScanHistoryEntry(scan), [oldEntry]);

  saveHistoryEnabled(true);
  assert.equal(loadHistoryEnabled(), true);
  const updatedHistory = saveScanHistoryEntry(scan);
  assert.deepEqual(loadScanHistory(), updatedHistory);
  assert.equal(updatedHistory[0]?.inputText, scan.inputText);
  assert.deepEqual(updatedHistory[1], oldEntry);

  saveHistoryEnabled(false);
  assert.equal(loadHistoryEnabled(), false);
  assert.deepEqual(saveScanHistoryEntry({ ...scan, inputText: 'Pesan berikutnya.' }), updatedHistory);
  assert.deepEqual(loadScanHistory(), updatedHistory);
});

test('blocked storage defaults to disabled and skips history writes', (t) => {
  const setItem = t.mock.fn(() => { throw new Error('Storage blocked'); });
  mockStorage(t, {
    getItem: () => { throw new Error('Storage blocked'); },
    setItem,
  });

  assert.equal(loadHistoryEnabled(), false);
  assert.doesNotThrow(() => saveHistoryEnabled(true));
  assert.equal(loadHistoryEnabled(), false);
  assert.deepEqual(saveScanHistoryEntry(scan), []);
  assert.equal(setItem.mock.callCount(), 1);
});
