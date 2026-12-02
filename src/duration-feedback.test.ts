import { describe, it, expect } from 'vitest';
import { checkRequest } from './contract';

// Regression tests for Issue #2 (fictional data only)
const NOW = 540;
const fresh = () => [{ start: 600, end: 660, label: 'Calculus 101' }];

describe('duration feedback (#1, #2)', () => {
  it('121 minutes -> DURATION_TOO_LONG with value and limit in message', () => {
    const r = checkRequest({ start: 720, duration: 121, blocked: false, now: NOW, bookings: fresh() });
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('DURATION_TOO_LONG');
    expect(r.message).toContain('121');
    expect(r.message).toContain('120');
  });

  it('120 minutes (boundary) is not rejected for length', () => {
    const r = checkRequest({ start: 720, duration: 120, blocked: false, now: NOW, bookings: fresh() });
    expect(r.reasonCode).not.toBe('DURATION_TOO_LONG');
    expect(r.available).toBe(true);
  });

  it('0 minutes is still INVALID_DURATION', () => {
    const r = checkRequest({ start: 720, duration: 0, blocked: false, now: NOW, bookings: fresh() });
    expect(r.reasonCode).toBe('INVALID_DURATION');
  });

  it('overlap, blocked room and adjacent interval are unchanged', () => {
    expect(checkRequest({ start: 630, duration: 60, blocked: false, now: NOW, bookings: fresh() }).reasonCode).toBe('OVERLAP');
    expect(checkRequest({ start: 720, duration: 60, blocked: true, now: NOW, bookings: fresh() }).reasonCode).toBe('ROOM_BLOCKED');
    expect(checkRequest({ start: 660, duration: 60, blocked: false, now: NOW, bookings: fresh() }).available).toBe(true);
  });

  it('bookings are unchanged after these checks', () => {
    const bookings = fresh();
    const before = JSON.stringify(bookings);
    for (const d of [0, 120, 121]) checkRequest({ start: 720, duration: d, blocked: false, now: NOW, bookings });
    expect(JSON.stringify(bookings)).toBe(before);
  });
});
