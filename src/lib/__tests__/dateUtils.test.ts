import { describe, it, expect } from 'vitest';
import { formatTimestamp, formatRelative, isExpired } from '@/lib/dateUtils';
import type { Timestamp } from 'firebase/firestore';

const createTimestamp = (date: Date): Timestamp => ({
  toDate: () => date,
  seconds: Math.floor(date.getTime() / 1000),
  nanoseconds: 0,
  toMillis: () => date.getTime(),
  isEqual: () => false,
  valueOf: () => '',
  toJSON: () => ({ seconds: 0, nanoseconds: 0 }),
} as unknown as Timestamp);

describe('dateUtils', () => {
  describe('formatTimestamp', () => {
    it('returns empty string for null', () => {
      expect(formatTimestamp(null)).toBe('');
    });

    it('returns empty string for undefined', () => {
      expect(formatTimestamp(undefined)).toBe('');
    });

    it('formats a valid timestamp', () => {
      const ts = createTimestamp(new Date('2024-06-15'));
      const result = formatTimestamp(ts );
      expect(result).toContain('Jun');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });
  });

  describe('formatRelative', () => {
    it('returns empty string for null', () => {
      expect(formatRelative(null)).toBe('');
    });

    it('returns a relative string for recent date', () => {
      const ts = createTimestamp(new Date(Date.now() - 60 * 60 * 1000)); // 1 hour ago
      const result = formatRelative(ts );
      expect(result).toContain('ago');
    });
  });

  describe('isExpired', () => {
    it('returns false for null', () => {
      expect(isExpired(null)).toBe(false);
    });

    it('returns true for past date', () => {
      const ts = createTimestamp(new Date('2020-01-01'));
      expect(isExpired(ts )).toBe(true);
    });

    it('returns false for future date', () => {
      const ts = createTimestamp(new Date('2099-01-01'));
      expect(isExpired(ts )).toBe(false);
    });
  });
});
